# Rust Review Rules

## Common Bugs

- **`.unwrap()` / `.expect()` in production paths**: Must have a comment proving the value is always `Some`/`Ok`, or use `?`
- **Deadlocks from lock ordering**: When acquiring multiple locks, document and enforce consistent ordering
- **Iterator invalidation**: Modifying a collection while iterating — the compiler catches most cases, but interior mutability (`RefCell`, `Mutex`) can bypass this
- **Off-by-one with ranges**: `0..n` excludes `n`, `0..=n` includes `n` — verify boundary conditions
- **Silent integer overflow**: In release mode, integer overflow wraps — use `checked_*`, `saturating_*`, or `wrapping_*` methods when overflow matters
- **Forgetting to handle all enum variants**: Use `#[non_exhaustive]` on public enums, match all variants without `_` catch-all in critical matches
- **`async` footguns**: Futures do nothing until polled — ensure `.await` is called or the future is spawned

## Type Safety

- Prefer newtype pattern for domain types: `struct UserId(u64)` over bare `u64`
- Use `#[must_use]` on functions whose return values should not be ignored
- Avoid `as` casts for numeric conversions — use `TryFrom`/`TryInto` which return `Result`
- Avoid `unsafe` blocks — when necessary, document the safety invariant with `// SAFETY:` comment
- Prefer `enum` over boolean parameters: `fn render(mode: RenderMode)` over `fn render(compact: bool)`
- Use `PhantomData` for type-state patterns rather than runtime checks

## Ownership & Lifetimes

- **Borrow checker fights**: If you're fighting the borrow checker, restructure the code — don't reach for `Rc`/`Arc`/`Clone` as a first resort
- **Lifetime elision**: Let the compiler elide lifetimes when possible — only annotate when required
- **`'static` lifetimes**: Verify that `'static` bounds are actually needed — they prevent borrowed data
- **Arc<Mutex<T>>**: Valid pattern but signals possible design issue — consider channels or actor pattern
- **Drop order**: Struct fields drop in declaration order — this matters when fields reference each other

## Concurrency Pitfalls

- **`Send` + `Sync` bounds**: Verify that types shared across threads implement these traits
- **Mutex poisoning**: Handle `PoisonError` from `mutex.lock()` — decide whether to propagate or recover
- **Async runtime mixing**: Don't mix Tokio and async-std — pick one runtime
- **Blocking in async context**: Never call blocking I/O in async functions — use `spawn_blocking`
- **Channel capacity**: Unbounded channels can consume unlimited memory — prefer bounded channels

## Security

- Use `secrecy` crate for sensitive values — prevents accidental logging
- Use `ring` or `rustls` for cryptography — not custom implementations
- Validate all external input at API boundaries — use strong types and validation libraries
- Audit all `unsafe` blocks — each must have a `// SAFETY:` comment explaining the invariant
- Use `cargo audit` to check for known vulnerabilities in dependencies
- Use `cargo deny` to enforce license and security policies
