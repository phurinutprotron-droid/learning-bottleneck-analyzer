# Public home

Added 16 November 2026 following the owner's reference, https://linear.app.
The reference was measured in live Chrome: a near-black surface, 64px hero type,
restrained borders and a spacious product-led presentation. LBA uses its own logo,
green palette, original educational copy and illustrative learning-path scene.

The root now shows a public introduction before authentication. Real query links
`?portal=student`, `?portal=teacher`, `?portal=researcher` and `?portal=judge` open
the existing sign-in experience. Legacy `/teacher/login`, `/researcher/login` and
`/judge/login` remain supported. Role selection synchronizes the query so reload
preserves the selected portal. Home and browser-back navigation are supported.

The illustrative product panel has three interactive subject choices and a
permanent sample-data label. It neither reads private records nor performs AI
analysis. There are no fabricated performance counters or endorsements. The
page explains the research-MVP status and advisory role of AI.

Materials are scoped by `.landing` in `frontend/src/landing.css`; authenticated
workspaces retain their existing styles. Thai/English use the existing language
provider. Motion uses brief hero entry, persistent selection highlighting and
subject-path entry. `prefers-reduced-motion` disables public-page animations and
transitions. No additional dependency or remote font is required.

## Verification

- All 21 frontend tests passed, including public/private routing, language,
  demonstration subject selection and existing learner/judge flows.
- TypeScript and Vite production build passed.
- Native Chrome checked eight layouts (English/Thai at 320, 390, 768 and 1440px),
  with 24 top/roles/footer screenshots. There was no horizontal document overflow,
  runtime exception or private API request during the public-page checks.
- Teacher entry, return Home, browser Back and judge entry passed. Reduced motion
  produced static content and zero-second highlight transitions. Keyboard focus
  was exercised. Independent review found a role/query mismatch; it was fixed
  and reload behavior was independently rechecked for normal and legacy paths.
- Scoped OpenDesigner preflight reported zero errors and one typography warning
  for tight hero tracking. Whole-app preflight also reports pre-existing unrelated
  styles. The design engine reports existing token/style debt; this was not a
  whole-application design-system rewrite.

Screenshots and measurements are local under `opendesigner/review/landing`.
Safari/iOS, screen-reader operation, forced-colors and a full accessibility audit
were not exercised. This change does not verify live AI generation or backend
capacity. Deployment verification is recorded in BUILD_STATUS.md.

Pages deployment [43873633793](https://github.com/phurinutprotron-droid/learning-bottleneck-analyzer/actions/runs/43873633793) passed the fresh 21-test suite, production build, deployment and public assets. The same native Chrome probe then passed against the deployed HTTPS site across all eight layouts and route/reduced-motion checks. The separate full browser smoke workflow runs independently; this report does not assume its result.
