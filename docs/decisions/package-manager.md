# Package manager

CI pins pnpm 10.x, currently 10.15.1. pnpm 10.15.1 installs the lockfile and runs the scripts cleanly. pnpm 11 makes a skipped dependency build script a hard error, and under `CI=true` it checks again on every `pnpm run`, so each job fails before its gate. The skipped scripts of `esbuild`, `sharp` and `@vercel/speed-insights` aren't needed here.

## Considered

- We rejected pnpm 11 with an allowlist in `pnpm-workspace.yaml` because Vercel reads that file as a monorepo root and the deployment fails.
- We rejected pnpm 11 with the error overridden on the install command because the override doesn't reach the install that `pnpm run` starts.
- We rejected a `packageManager` field in `package.json` so that Vercel's install resolves as before. The CI workflow pins the version instead.
