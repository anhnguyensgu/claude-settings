# Go Review Rules

## Common Bugs

- **Unchecked errors**: Every `error` return must be handled — no `_` without justification
- **Goroutine leaks**: Every goroutine must have a termination path (context cancellation, done channel, or guaranteed return)
- **Loop variable capture in goroutines**: `go func() { use(v) }()` captures by reference — pass `v` as an argument or use Go 1.22+ loop semantics
- **Nil pointer dereference**: Check interface values and pointer returns before use
- **Slice append gotcha**: `append` may or may not allocate a new backing array — don't hold references to pre-append slices
- **Map concurrent access**: Maps are not goroutine-safe — use `sync.Map` or protect with a mutex
- **`defer` in loops**: `defer` runs at function exit, not loop iteration — use a closure or explicit cleanup

## Type Safety

- Use strong types over `string` / `int` for domain concepts (`type UserID string`)
- Use `any` (`interface{}`) only at package boundaries — internal code should use concrete types
- Check type assertions: use the two-value form `v, ok := x.(T)` — never single-value assertions in production code
- Avoid `reflect` unless writing serialization/framework code

## Concurrency Pitfalls

- **Mutex ordering**: Document lock ordering when multiple mutexes are held — deadlocks are hard to debug
- **Buffered vs unbuffered channels**: Unbuffered channels synchronize; buffered channels decouple — choose intentionally
- **`select` without `default`**: Blocks until a case is ready — add `default` only if non-blocking is intended
- **`WaitGroup.Add` in wrong place**: Call `wg.Add(1)` before `go func()`, not inside the goroutine
- **Context cancellation ignored**: Always check `ctx.Err()` or `select` on `ctx.Done()` in long-running operations

## Memory / Resource Management

- Close `io.Closer` resources with `defer` immediately after opening
- Use `context.WithCancel` / `context.WithTimeout` and defer the cancel function
- Avoid `string([]byte)` conversions in hot paths — they allocate
- Pool expensive objects with `sync.Pool` when allocation is a proven bottleneck
- Watch for unbounded slice/map growth — set capacity hints or evict

## Security

- Use `crypto/rand` not `math/rand` for security-sensitive randomness
- Use `exec.Command` with explicit args — never pass user input through shell interpolation
- Validate all external input at API boundaries (HTTP handlers, CLI args, config files)
- Use `html/template` not `text/template` for HTML output
- Set timeouts on all `http.Server` and `http.Client` instances — defaults are unlimited
- Pin dependencies with `go.sum` — run `go mod verify` in CI
