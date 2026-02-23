# Claude Settings — Agent + Skill Architecture

This repository contains reusable Claude Code agents and language-specific skills.

## Architecture

**Agents** handle workflow (what to do). **Skills** handle knowledge (how to do it per language).

Agents are language-agnostic. They detect the language at runtime from file extensions and load the matching skill references.

## Structure

```
.claude/
├── agents/          # Workflow definitions (language-agnostic)
│   ├── code-reviewer.md
│   ├── code-simplifier.md
│   ├── test-writer.md
│   └── ship-it.md
├── commands/        # Slash command shortcuts
│   ├── review.md       → /review
│   ├── simplify.md     → /simplify
│   ├── test.md         → /test
│   ├── ship.md         → /ship
│   └── pr-pipeline.md  → /pr-pipeline
└── skills/          # Language-specific knowledge
    ├── typescript/
    ├── go/
    ├── zig/
    └── rust/
```

## Slash Commands

| Command | Description |
|---------|-------------|
| `/review` | Review current changes for bugs, style, security |
| `/simplify <file>` | Simplify code while preserving behavior |
| `/test <file>` | Write tests for specified code |
| `/ship` | Run checks, commit, push |
| `/pr-pipeline` | Full pipeline: review → simplify → test → ship |

## Adding a New Language

1. Create `.claude/skills/<language>/SKILL.md`
2. Add four reference files in `references/`:
   - `conventions.md` — naming, patterns, do/don't, imports
   - `review-rules.md` — common bugs, type safety, concurrency, memory, security
   - `testing.md` — framework, mocking, patterns, naming
   - `toolchain.md` — build, lint, test, format commands
3. Done — all agents automatically pick it up via file extension detection
