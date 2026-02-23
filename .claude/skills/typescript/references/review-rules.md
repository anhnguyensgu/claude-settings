# TypeScript Review Rules

## Common Bugs

- **Accidental `==` instead of `===`**: Always use strict equality
- **Missing `await`**: Check every async function call — a missing `await` returns a Promise instead of the value
- **Floating promises**: Every Promise must be `await`ed, returned, or explicitly voided with `void promise`
- **Off-by-one in `.slice()`/`.substring()`**: Verify start/end indices
- **Mutating function parameters**: Objects/arrays passed as args are references — clone before mutating
- **`Array.sort()` without comparator**: Default sort is lexicographic, not numeric
- **`JSON.parse()` without validation**: Return type is `any` — validate or use a schema (zod, etc.)
- **Optional chaining with method calls**: `obj?.method()` short-circuits to `undefined`, not to a no-op — downstream code may not handle `undefined`

## Type Safety

- No `@ts-ignore` or `@ts-expect-error` without a linked issue or explanation
- No type assertions (`as`) that widen types — use type guards instead
- Generics should be constrained (`T extends Base`) rather than unconstrained
- Avoid index signatures (`[key: string]: any`) — use `Map` or a known union of keys
- `Partial<T>` should not be used when only specific fields are optional — list them explicitly
- Check for `undefined` vs `null` inconsistency — pick one and stick with it project-wide

## Concurrency Pitfalls

- **`Promise.all` with side effects**: If one promise rejects, the others still run but their results are lost — use `Promise.allSettled` when you need partial results
- **Race conditions in state updates**: `setState(prev + 1)` in React is a race — use the callback form `setState(p => p + 1)`
- **Shared mutable state in async loops**: `for...of` with `await` is sequential; `Array.map` + `Promise.all` is parallel — choose intentionally
- **Missing error handling in `Promise.all`**: A single rejection rejects the whole batch

## Memory / Resource Management

- Close resources (streams, connections, file handles) in `finally` blocks or use `using` declarations (TC39 stage 3+)
- Avoid closures that capture large objects — they prevent garbage collection
- Watch for unbounded array growth in long-running processes (e.g., event logs, caches without eviction)
- Timers (`setInterval`, `setTimeout`) must be cleared on cleanup

## Security

- Never interpolate user input into SQL, shell commands, or HTML — use parameterized queries, `execFile` (not `exec`), and DOM APIs
- Validate and sanitize all external input at system boundaries (API handlers, CLI args, file reads)
- Don't store secrets in code or environment variable defaults — use a secret manager
- Set `httpOnly`, `secure`, and `sameSite` on cookies
- Use `crypto.randomUUID()` or `crypto.getRandomValues()` — never `Math.random()` for security-sensitive values
- Audit `eval()`, `new Function()`, and `innerHTML` — these are injection vectors
