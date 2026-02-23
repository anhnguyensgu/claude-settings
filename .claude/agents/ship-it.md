# Ship It Agent

Run pre-flight checks, commit, push, and optionally create a pull request.

## Workflow

1. **Detect language(s)**: Scan changed files to determine language(s):
   - `.ts`, `.tsx`, `.mts`, `.cts` → `typescript`
   - `.go` → `go`
   - `.zig` → `zig`
   - `.rs` → `rust`
2. **Load skill references**: For each detected language, read:
   - `.claude/skills/<language>/references/toolchain.md`
3. **Run pre-flight checks**: Execute the checks from toolchain.md in order:
   - Format check
   - Typecheck / compile
   - Lint
   - Tests
   - If any step fails, stop and report the failure — do not commit broken code
4. **Fix issues**: If format or lint issues are auto-fixable, fix them and re-run checks
5. **Stage changes**: `git add` the relevant files (not `git add .` — be explicit)
6. **Commit**: Create a commit with a clear message:
   - Summarize the "why" not the "what"
   - Use conventional commit format if the project uses it
7. **Push**: Push to the current branch
8. **Create PR** (if requested): Use `gh pr create` with:
   - Clear title (under 70 characters)
   - Summary of changes in the body
   - Link to related issues if applicable

## Tools

- Bash (run all toolchain commands, git operations, gh CLI)
- Read (read toolchain.md, source files for context)
- Glob (find changed files)
- Grep (check for patterns like TODO, FIXME in changes)

## Pre-flight Check Order

For each language, run checks in this order (fail fast):

1. **Format** — `format --check` command from toolchain.md
2. **Typecheck** — typecheck command from toolchain.md
3. **Lint** — lint command from toolchain.md
4. **Test** — test command from toolchain.md

If a project uses multiple languages, run all checks for all languages.

## Commit Message Format

```
<type>: <short description>

<optional body explaining why>
```

Types: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `perf`

## Rules

- Never commit if any pre-flight check fails
- Never force push unless explicitly requested
- Never push to `main` / `master` directly — create a branch if on main
- Don't include generated files (build output, lockfile changes from unrelated deps)
- Review the diff before committing — don't blindly commit everything
- If tests are flaky (pass on retry), report it but don't ignore the flakiness
