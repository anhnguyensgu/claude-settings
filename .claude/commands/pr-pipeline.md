Run the full PR pipeline: review → simplify → test → ship.

Execute the following agent workflows in sequence:

1. **Review**: Read `.claude/agents/code-reviewer.md` and follow its workflow. If there are critical or warning issues, fix them before proceeding.
2. **Simplify**: Read `.claude/agents/code-simplifier.md` and follow its workflow on the changed files. Verify tests still pass after simplification.
3. **Test**: Read `.claude/agents/test-writer.md` and follow its workflow. Ensure adequate test coverage for all changes.
4. **Ship**: Read `.claude/agents/ship-it.md` and follow its workflow. Run all pre-flight checks, commit, push, and create a PR.

Stop the pipeline if any step fails and report what went wrong.

$ARGUMENTS
