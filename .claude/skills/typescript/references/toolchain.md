# TypeScript Toolchain

## Commands

| Action | Command | Notes |
|--------|---------|-------|
| **Build** | `npm run build` or `npx tsc` | Check `tsconfig.json` for outDir |
| **Typecheck** | `npx tsc --noEmit` | Fast type-only check, no output files |
| **Lint** | `npx eslint .` | Use `--fix` for auto-fixable issues |
| **Format** | `npx prettier --write .` | Check with `--check` flag |
| **Test** | `npx vitest run` | Or `npx jest` — check package.json |
| **Test (watch)** | `npx vitest` | Interactive watch mode |
| **Test (coverage)** | `npx vitest run --coverage` | Requires `@vitest/coverage-v8` |

## Pre-flight Checks (before commit)

Run in order — fail fast:

```bash
npx tsc --noEmit          # Types must pass
npx eslint .              # Lint must pass
npx prettier --check .    # Format must be clean
npx vitest run            # Tests must pass
```

## Package Manager Detection

Check for lockfile to determine the package manager:

| Lockfile | Manager | Run command |
|----------|---------|-------------|
| `pnpm-lock.yaml` | pnpm | `pnpm run` |
| `yarn.lock` | yarn | `yarn run` |
| `bun.lockb` | bun | `bun run` |
| `package-lock.json` | npm | `npm run` |

## Common tsconfig Settings to Verify

- `"strict": true` — must be enabled
- `"noUncheckedIndexedAccess": true` — recommended
- `"exactOptionalPropertyTypes": true` — recommended
- `"moduleResolution": "bundler"` or `"node16"` — avoid `"node"`
