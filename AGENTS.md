# This repo is Dawid Dao Xuan's personal site, a Next.js app deployed on Vercel.

Verify your change before you hand it off.

- The local pnpm may be too old for the lockfile. Run scripts as `npx -y pnpm@10.15.1 <script>`, the version CI pins.
- Before your first `test:e2e`, run `npx -y pnpm@10.15.1 exec playwright install chromium` once.
- Every commit runs `pnpm check` (lint, format check, typecheck, knip, architecture rules) through a git hook. Fix what it reports; `pnpm format` fixes the formatting. CI runs the same checks plus unit tests and e2e.
- On macOS, headless Chromium has overlay scrollbars, so the e2e test "does not scroll sideways at 375px with classic scrollbars" fails there and passes on CI's Linux. A local failure of that test alone is expected.

## Read before you change

- Before you add, change or remove anything visible on the site (layout, colour, type, motion, particles, copy), read DESIGN.md.
- Before you add a file, move code between folders or import across folders under `app/`, read docs/decisions/architecture.md.
- Before you change robots.txt, the sitemap, the robots meta or the redirects, read docs/decisions/indexing.md.
- Before you change a lint rule or the formatter settings (`.oxlintrc.json`, `.oxfmtrc.json`, `lint/`), read docs/decisions/linting.md.
- Before you change the package manager, the pnpm version or the CI install steps, or add `pnpm-workspace.yaml`, read docs/decisions/package-manager.md.

Decision docs in docs/decisions/ keep one current doc per topic, with a title, the decision that stands and a Considered list.
