import {deterministic, validateSuggestion} from './ai.js';
import {fail, validate} from './kernel.js';

const model = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';

// These observations correspond to the two completed reports in the judge preview.
const examples = {
  mathematics: {
    observations: [
      {source_id: 'R1', concept_id: 'math.fractions', correct: true, rubric_observations: 'Multiplied both terms of 1/2 by two to get 2/4.'},
      {source_id: 'R2', concept_id: 'math.proportion', correct: false, rubric_observations: 'Given two notebooks for 30 baht, added 15 once and gave 45 baht for four.'},
    ],
    rubric: {
      concept_id: 'math.proportion', objective: 'Use a unit rate to find a proportional total.', difficulty: 'introductory',
      rubric: {required_groups: [['unit rate', 'per item'], ['multiply', 'scale']], misconception_terms: ['add once'],
        misconception: 'Adds the unit amount once regardless of the number of extra items.', explanation: 'Find the unit rate and multiply by the new quantity.'},
    },
  },
  science: {
    observations: [
      {source_id: 'R1', concept_id: 'science.particles', correct: true, rubric_observations: 'Described solid particles as close together and vibrating around fixed positions.'},
      {source_id: 'R2', concept_id: 'science.heat', correct: false, rubric_observations: 'Said a metal spoon in hot water creates its own heat.'},
    ],
    rubric: {
      concept_id: 'science.heat', objective: 'Explain thermal energy transfer from warmer to cooler objects.', difficulty: 'introductory',
      rubric: {required_groups: [['warmer', 'hotter'], ['cooler', 'colder'], ['transfer', 'conduct']], misconception_terms: ['creates heat'],
        misconception: 'Attributes warming to the cooler object creating heat.', explanation: 'Thermal energy transfers from the warmer object to the cooler one.'},
    },
  },
};

export async function judgeAdvisory(ctx) {
  if (ctx.request.method !== 'GET') fail(405, 'Use GET for example advisory requests');
  const {searchParams, origin} = ctx.url;
  const subject = searchParams.get('subject');
  const {operation} = validate(ctx.content.schemas.AIInput, {operation: searchParams.get('operation')});
  if (!Object.hasOwn(examples, subject)) fail(422, 'Choose a supported judge example');

  const key = new Request(`${origin}/__internal/judge-advisory-v2/${subject}/${operation}`);
  const cache = globalThis.caches?.default;
  const cached = await cache?.match(key);
  if (cached) return {status: 200, data: await cached.json()};

  const {observations, rubric} = examples[subject];
  const context = {source_response_ids: observations.map(r => r.source_id), observations, rubrics: [rubric]};
  const result = await generate(ctx, operation, context, rubric);
  if (cache) {
    const maxAge = result.fallback ? 60 : 3600;
    try { await cache.put(key, Response.json(result, {headers: {'Cache-Control': `public, max-age=${maxAge}`}})); }
    catch { /* The advisory still works when the cache is unavailable. */ }
  }
  return {status: 200, data: result};
}

async function generate(ctx, operation, context, reference) {
  const draft = operation === 'verification_candidate';
  const fields = draft ? {
    prompt: {type: 'string', minLength: 1, maxLength: 500},
    answer: {type: 'string', minLength: 1, maxLength: 300},
  } : {};
  const advisorySchema = ctx.content.schemas.AISuggestion;
  const schema = {type: 'object', additionalProperties: false, properties: {
    explanation: advisorySchema.properties.explanation,
    suggestions: advisorySchema.properties.suggestions,
    source_response_ids: {type: 'array', minItems: 1, maxItems: 2, items: {type: 'string', enum: context.source_response_ids}},
    ...fields,
  }, required: ['explanation', 'suggestions', 'source_response_ids', ...Object.keys(fields)]};

  try {
    const {response, model: servedModel} = await ctx.env.JUDGE_AI.run(model, {
      messages: [
        {role: 'system', content: `You assist a teacher reviewing fictional learning evidence. Cite only R1 or R2. Never diagnose or claim causality. Give brief, concrete suggestions for this task: ${operation}.${draft ? ' Include a short-answer question aligned to the supplied objective in a new example, and provide the expected answer.' : ''}`},
        {role: 'user', content: JSON.stringify(context)},
      ],
      response_format: {type: 'json_schema', json_schema: schema},
      max_tokens: 700,
      temperature: 0.2,
    });
    const {prompt, answer, ...advisory} = validate(schema, typeof response === 'string' ? JSON.parse(response) : response);
    const candidate = draft ? {
      ...reference, id: 'judge-verification-draft', version: 'judge-example-v1', stage: 'verification',
      kind: 'short_answer', skill_tags: [], prompt, answers: [answer],
    } : null;
    const suggestion = validateSuggestion({...advisory, candidate}, context, operation, ctx.content);
    return {provider: 'workers-ai', model_id: servedModel || model, operation, prompt_version: 'judge-advisory-v1',
      fallback: false, requires_teacher_review: true, suggestion};
  } catch (error) {
    console.warn(JSON.stringify({event: 'judge_ai_fallback', request_id: ctx.requestId, failure_type: error.name}));
    return {...deterministic(operation, context), fallback_reason: 'Workers AI is unavailable or returned an invalid response'};
  }
}
