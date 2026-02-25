Run the full PR pipeline: review → simplify → test → ship.

Each step passes its output as context to the next step. Do NOT re-scan the entire codebase at each step — each agent scopes its work to the files and issues identified by the previous agent.

Execute the following agent workflows in sequence:

1. **Review**: Read `.claude/agents/code-reviewer.md` and follow its workflow. Collect the list of flagged files, issues, and severity. If there are critical or warning issues, fix them before proceeding.
2. **Simplify**: Read `.claude/agents/code-simplifier.md` and follow its workflow. Pass the reviewer's output — simplify only the files and areas the reviewer flagged. Verify tests still pass after simplification.
3. **Test**: Read `.claude/agents/test-writer.md` and follow its workflow. Pass the list of files modified by the reviewer and simplifier — write tests targeting those files and functions.
4. **Ship**: Read `.claude/agents/ship-it.md` and follow its workflow. Scope to all files touched in steps 1-3. Run all pre-flight checks, commit, push, and create a PR.

Stop the pipeline if any step fails and report what went wrong.

$ARGUMENTS
