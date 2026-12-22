# Architecture of the site

The site under `app/` is built in layers, and imports flow one way, down the layers. Tools check the layers and the rules below on every commit, so a break fails at once instead of turning into drift. How the site looks is in `DESIGN.md`; this doc is about how the code is put together.

## Layers

Each layer may import from the layers below it, never from one above or beside it.

| Layer      | Folders                                                                                                                                 | Holds                                                                                                  | May import                                            |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| Routes     | every file outside an underscore folder: `page.tsx`, `layout.tsx`, `opengraph-image.tsx`, `md/`, `llms.txt/`, `robots.ts`, `sitemap.ts` | Pages, metadata, the Markdown and image routes                                                         | Anything below. No shipped module imports a route.    |
| Features   | `_hero`, `_focus`, `_built`, `_article`                                                                                                 | One part of a page each, with its own CSS and canvas                                                   | Components, lib, data, images. Never another feature. |
| Components | `_components`                                                                                                                           | UI every page shares: the shell, nav, marks, star badge, toasts                                        | Lib, data, images                                     |
| Lib        | `_lib`                                                                                                                                  | Helpers with no UI: site paths, Markdown, link-preview images, dot geometry and colours, stars wording | Data, images                                          |
| Data       | `_data`                                                                                                                                 | Every fact and every line of copy                                                                      | Images, `_lib/site.ts` (paths)                        |
| Images     | `_images`                                                                                                                               | Screenshots, marks, the portrait                                                                       | Nothing                                               |

- **Shared code goes down a layer.** Two features that need the same code get it from `_lib` (logic) or `_components` (UI). This is why the dot utilities live in `_lib/dots.ts` and the focus shapes in `_focus`.
- **No shipped module imports a route.** Tests sit outside this rule because a test imports what it tests.
- **Shipped code imports no devDependency.**
- **No import cycles.**
- **One route imports another.** `projects/[slug]/opengraph-image/card/route.ts` prerenders the cards that `opengraph-image.tsx` declares and draws, at the URL it declares. Next.js 16 replaces that file's `generateStaticParams` with its own because the file exports `generateImageMetadata`, so it prerenders no slug ([vercel/next.js#100899](https://github.com/vercel/next.js/pull/100899)). Delete the card route when Next.js fixes this.

## Rules the tools hold

- **Lint:** oxlint holds the controls, colours and static-pages rules below (`pnpm lint`). How it is set up is in `docs/decisions/linting.md`.
- **Architecture:** `.dependency-cruiser.cjs` encodes the layers above (`pnpm check:arch`).
- **Unused code:** `knip` fails on unused files, exports and dependencies (`pnpm knip`). A file used only by its own test counts as unused.
- **Controls:** buttons and form controls come from `@ui-sdk/react`. oxlint forbids raw `<button>`, `<input>`, `<select>`, `<textarea>` and `<dialog>` in `app/`.
- **Colours:** come from the CSS tokens. oxlint forbids colour literals in `app/`. Only the link-preview images (`_lib/og.tsx`, `opengraph-image.tsx`), which cannot read CSS, use hex.
- **Static pages:** pages read no query string. oxlint forbids `searchParams`, `useSearchParams` and `URLSearchParams` in `app/`, so every page builds as static.
- **Styles:** `app/styles.test.ts` fails when a CSS custom property is defined and never read, read and never defined, or when a CSS class is styled but rendered by no component.

## When the checks run

- **On every commit:** a git hook runs `pnpm check`: lint, format check, typecheck, knip and the architecture rules. It installs on `pnpm install` (the `prepare` script).
- **In CI, on every pull request:** lint, format check, knip and the architecture rules, then typecheck, unit tests (including the styles test) and e2e, each as its own job.

## Considered

- We rejected rendering the project cards on demand because the build then ships without them, and a slug with no card gets an empty 404 instead of the 404 page.
- We rejected dropping `generateImageMetadata` because each card would lose its own alt text and its URL would change.
- We rejected moving the card pictures out of the route file because they draw from two features, and no layer below the routes may import a feature.
- We rejected running unit tests, the build or e2e in a git hook because they are slow; CI runs them on every pull request.
- We rejected a pre-push hook because the pre-commit checks and CI cover it.
- We rejected judging copy quality by test, because whether a sentence is wrong is a judgement, not a check a tool can make reliably. The exception is a scan for fixed offering patterns and private details, described in `testing.md`.
- We deferred a test that every path named in `DESIGN.md` exists.
- We deferred stylelint. It would hold the CSS to the tokens (colours, sizes, radii, timings); today `styles.test.ts` and review cover that.
