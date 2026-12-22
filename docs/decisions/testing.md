# Tests

A test earns its place when its failure would hurt and nobody would notice otherwise. A personal site needs few.

## What earns a test

- An outside contract. Crawlers, agents, link previews and redirects read the served output, and a break there is silent. The robots meta, canonical links, Open Graph cards, the sitemap, `llms.txt`, the Markdown twins and the redirects each have a test. So does the root layout, which must keep Analytics and Speed Insights mounted and the document `lang="en"`.
- Privacy and the no-offerings rule. His employer does not allow outside offerings, so the site must never read as one, whether to a future employer or to a peer. An e2e scan matches a fixed list of offering patterns and private details. They must not reach a page, a Markdown twin or `llms.txt`, and a unit test holds the JSON-LD to the same rule. The JSON-LD place-name check is case-sensitive on purpose, so the restaurant's lowercase domain may appear while a capitalised place name may not. The scan checks patterns only. Whether the copy reads well stays a judgement for review.
- Logic with real branches. A project twin shows a section only when the entry has something for it. A role's published pieces sort newest first. Tenure arithmetic has edge cases.
- A regression with a known cause, named in the test. The two follower tests in `e2e/follower.spec.ts` guard 9107702, where a late or restarted frame jumped the dots.
- A structural rule that a tool cannot hold. `app/styles.test.ts` is described in `architecture.md`. `repo.test.ts` guards two repo rules: no `pnpm-workspace.yaml`, which Vercel reads as a monorepo root and fails the deployment (see `package-manager.md`), and no plan-marker comments in any tracked file.

## What does not

- Copy strings, CSS values and element counts. They change with every edit and prove nothing about whether the site works.
- Framework behaviour. Next.js tests its own routing, metadata and rendering.
- Animation internals. A test that reads frame timing breaks under load and finds nothing a visitor would see.
- A second test of a fact that another layer already proves.

## How tests are written

- A loop over pages goes inside one test, with the path in each assertion message. `e2e/routes.ts` holds the list of pages. One test per page would report one broken fact once per page.
- E2E checks the served output. Unit tests check pure logic. One fact gets one of them, never both. The same goes for headers: the no-`X-Robots-Tag` check lives in one e2e test and nowhere else.
- The sideways overflow test launches Chromium with classic scrollbars and checks every page at 375px. On CI's Linux the scrollbar takes layout width, so an element sized to `100vw` overflows and the test fails. On Linux the test also asserts the scrollbar width is above zero, so a launch flag that stops working fails loudly instead of leaving the test blind to `100vw` overflow. On macOS the scrollbars overlay even with the flag, so that assertion is skipped there and the test still catches content wider than the viewport.

## Considered

- We rejected one `test()` per page. The loop inside one test finds the same break and reports it once.
- We rejected fixed image baselines (snapshot and visual tests). They fail on every design change and teach the owner to update them without looking. The reduced-motion test compares two frames from the same run, so it is not a baseline.
- We rejected keeping the follower timing tests. They were flaky under load, and the two `page.clock` tests catch the real bug deterministically.
