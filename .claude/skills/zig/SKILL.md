# Zig Skill

Auto-invoke when files match: `**/*.zig`, `**/build.zig`, `**/build.zig.zon`

This skill provides Zig-specific conventions, review rules, testing patterns, and toolchain commands. Agents should read the relevant reference files from `references/` based on their task.

## Reference Files

| File | Used by |
|------|---------|
| `conventions.md` | code-reviewer, code-simplifier |
| `review-rules.md` | code-reviewer |
| `testing.md` | test-writer |
| `toolchain.md` | test-writer, ship-it |
