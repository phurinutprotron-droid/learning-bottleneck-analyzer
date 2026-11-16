import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {randomBytes} from 'node:crypto';
import {mkdir} from 'node:fs/promises';

const {chromium} = createRequire(process.env.PLAYWRIGHT_PACKAGE_ROOT + '/package.json')('playwright');
const site = 'https://phurinutprotron-droid.github.io/learning-bottleneck-analyzer/';
const api = 'https://lba-api.lba-phurinut.workers.dev';
const suffix = process.env.GITHUB_RUN_ID + '_' + process.env.GITHUB_RUN_ATTEMPT;
const handle = 'qa_browser_' + suffix;
const password = randomBytes(24).toString('base64url');
const browser = await chromium.launch({headless: true});
const context = await browser.newContext({viewport: {width: 1440, height: 1000}, reducedMotion: 'reduce'});
const page = await context.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.name));
let session;
await mkdir('browser-artifacts', {recursive: true});
async function waitForHighlight(selector) {
  await page.waitForFunction(selector => {
    const group = document.querySelector(selector);
    const selected = group?.querySelector('button[data-slide-active="true"]');
    const marker = group?.querySelector('.sliding-highlight');
    if (!selected || !marker) return false;
    const a = selected.getBoundingClientRect(), b = marker.getBoundingClientRect();
    return Math.abs(a.left - b.left) < 1.5 && Math.abs(a.top - b.top) < 1.5 && Math.abs(a.width - b.width) < 1.5;
  }, selector);
}
try {
  await page.goto(site + '?qa=' + suffix, {waitUntil: 'networkidle', timeout: 60000});
  await page.locator('.landing').waitFor();
  await page.locator('.landing-login').click();
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await page.locator('.portal-picker .sliding-highlight').evaluate(marker => {marker.dataset.smokeIdentity = 'persistent';});
  for (const index of [1, 2, 0]) await page.locator('.portal-picker button').nth(index).click();
  await waitForHighlight('.portal-picker');
  assert.equal(await page.locator('.portal-picker .sliding-highlight').getAttribute('data-smoke-identity'), 'persistent');
  assert.ok(await page.locator('.portal-picker .sliding-highlight').evaluate(marker => getComputedStyle(marker).transitionProperty.includes('transform')));
  await page.emulateMedia({reducedMotion: 'reduce'});
  assert.equal(await page.locator('.portal-picker .sliding-highlight').evaluate(marker => getComputedStyle(marker).transitionDuration), '0s');
  await page.getByRole('button', {name: /New learner|นักเรียนใหม่/}).click();
  await page.locator('input[name="handle"]').fill(handle);
  await page.locator('input[name="password"]').fill(password);
  await page.locator('select[name="grade"]').selectOption('7');
  const registration = page.waitForResponse(response => response.url() === api + '/api/auth/register' && response.request().method() === 'POST', {timeout: 60000});
  const subjects = page.waitForResponse(response => response.url() === api + '/api/subjects', {timeout: 60000});
  const profile = page.waitForResponse(response => response.url().startsWith(api + '/api/students/') && response.request().method() === 'GET', {timeout: 60000});
  await page.locator('form button.primary').click();
  const registered = await registration;
  assert.equal(registered.status(), 201, 'Browser registration must reach the configured backend');
  session = await registered.json();
  assert.equal((await subjects).status(), 200, 'Browser subject request failed');
  assert.equal((await profile).status(), 200, 'Browser profile request failed');
  await page.locator('.app-shell').waitFor({state: 'visible', timeout: 60000});
  assert.equal(errors.length, 0, 'Unexpected browser runtime errors');
  assert.equal((await page.locator('body').innerText()).includes('Backend is not configured'), false);
  await page.screenshot({path: 'browser-artifacts/student-home-desktop-synthetic.png', fullPage: true});
  await page.setViewportSize({width: 390, height: 844});
  await page.waitForTimeout(250);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Mobile page overflows horizontally');
  await page.screenshot({path: 'browser-artifacts/student-home-mobile-synthetic.png', fullPage: true});
  console.log('Live Pages browser registration, CORS, dashboard rendering and mobile layout passed');
  const judgeRequests = [];
  const trackJudgeRequests = request => {
    if (request.url().startsWith(api + '/api/')) judgeRequests.push(request.url());
  };
  page.on('request', trackJudgeRequests);
  try {
    await page.goto(site + '?portal=judge&qa=' + suffix, {waitUntil: 'networkidle', timeout: 60000});
    assert.equal(await page.locator('input[name="judge_handle"]').inputValue(), 'lba_judge');
    assert.equal(await page.locator('input[name="judge_password"]').inputValue(), 'LBA-Judge-2026!');
    await page.locator('.judge-login form button.primary').click();
    await page.locator('.judge-banner').waitFor({state: 'visible'});
    await page.locator('.learning-tree').waitFor({state: 'visible'});
    await page.locator('.home-period button').nth(1).click();
    await waitForHighlight('.home-period');
    await page.locator('.home-period button').nth(0).click();
    await waitForHighlight('.home-period');
    await page.screenshot({path: 'browser-artifacts/judge-student-mobile-example.png', fullPage: true});
    await page.locator('.judge-banner select').selectOption('teacher');
    await page.locator('.learner-list button').first().waitFor({state: 'visible'});
    await page.locator('.workspace-nav .sliding-highlight').evaluate(marker => {marker.dataset.smokeIdentity = 'sidebar-mounted';});
    await page.locator('.workspace-nav button').nth(4).click();
    await page.locator('.dataset-toggle').waitFor({state: 'visible'});
    await waitForHighlight('.workspace-nav');
    assert.equal(await page.locator('.workspace-nav .sliding-highlight').getAttribute('data-smoke-identity'), 'sidebar-mounted', 'Lazy content must not remount the navigation');
    await page.locator('.judge-banner select').selectOption('researcher');
    await page.locator('.dataset-toggle').waitFor({state: 'visible'});
    await page.locator('.dataset-toggle input').uncheck();
    await page.waitForFunction(() => document.querySelector('.stats-grid .stat strong .sr-only')?.textContent === '0');
    await page.locator('.dataset-toggle input').check();
    await page.waitForFunction(() => document.querySelector('.stats-grid .stat strong .sr-only')?.textContent === '1');
    assert.equal(await page.locator('.page-header button').isDisabled(), true, 'Judge data exports must be disabled');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Judge mobile page overflows');
    assert.deepEqual(judgeRequests, [], 'Judge interface must not request real backend records');
    assert.equal(errors.length, 0, 'Judge interface runtime error');
    console.log('Live public judge link, prefilled credentials, all three views and zero backend record requests passed');
    console.log('Sliding highlights, persistent navigation across lazy content and reduced-motion alternatives passed');
  } finally {
    page.off('request', trackJudgeRequests);
  }
  const publicTokenCheck = await context.request.get(api + '/api/auth/me', {headers: {Authorization: 'Bearer lba-public-preview-teacher'}});
  assert.equal(publicTokenCheck.status(), 401, 'Public preview token must not authenticate against the real backend');
  console.log('Real backend rejected the public preview token');
} finally {
  try {
    const cleanup = await page.evaluate(async ({api, session, handle, password}) => {
      if (!session) {
        const login = await fetch(api + '/api/auth/login/student', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({handle, password})});
        if (!login.ok) return {created: false};
        session = await login.json();
      }
      const response = await fetch(api + '/api/students/' + session.user.student_id, {method: 'DELETE', headers: {Authorization: 'Bearer ' + session.access_token}});
      return {created: true, status: response.status};
    }, {api, session, handle, password});
    if (cleanup.created) assert.equal(cleanup.status, 204, 'Synthetic browser account cleanup failed');
    console.log('Synthetic browser account cleanup completed');
  } finally { await browser.close(); }
}
