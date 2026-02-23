# Zig Review Rules

## Common Bugs

- **Missing `errdefer`**: If a function acquires a resource and can fail after acquisition, an `errdefer` is needed to release on error
- **Use-after-free**: Zig has no GC — verify ownership and lifetime of all pointers
- **Dangling slices**: Slices don't own their memory — ensure the backing allocation outlives the slice
- **Integer overflow**: Zig's default integer operations trap on overflow — use `@addWithOverflow` or `std.math` functions when overflow is expected
- **Uninitialized memory**: `undefined` is a valid initializer but reads from it are illegal — ensure all paths initialize before read
- **Forgetting to free**: Every `alloc` needs a corresponding `free` — check all exit paths including error paths
- **Sentinel confusion**: `[:0]const u8` (sentinel-terminated) vs `[]const u8` (plain slice) — mixing them up causes subtle bugs at C boundaries

## Type Safety

- Use tagged unions over bare unions — bare unions are unsafe and rarely necessary
- Use `comptime` type parameters rather than `anytype` when the set of valid types is known
- Avoid `@ptrCast` and `@intFromPtr` unless doing low-level/systems work — document why
- Check optional unwrapping: use `orelse` or `if (opt) |val|` — never `opt.?` without a preceding null check
- Error sets should be specific — avoid `anyerror` in public APIs

## Memory Safety

- **Allocator discipline**: Functions that allocate must accept an `Allocator` parameter and document whether the caller or callee owns the returned memory
- **Double free**: Track ownership — only the owner frees
- **Stack vs heap**: Don't return pointers to stack-allocated data
- **Arena pattern**: Use `ArenaAllocator` for batch allocations with shared lifetime — free the arena instead of individual allocations
- **Comptime vs runtime**: Ensure comptime-known values aren't accidentally forced to runtime evaluation

## Concurrency Pitfalls

- **Data races**: Zig has no built-in race detector — be explicit about shared state
- **`@atomicLoad` / `@atomicStore`**: Required for cross-thread access to shared variables
- **Event loop**: If using `std.event`, understand that it's cooperative — blocking calls stall the loop
- **Thread-local storage**: Use `threadlocal` keyword — don't use global state for per-thread data

## Security

- Use `std.crypto` for cryptographic operations — don't roll your own
- Zero sensitive memory before freeing: `@memset(secret_buf, 0)` then `allocator.free(secret_buf)`
- Validate all external input — slice bounds, integer ranges, string encoding
- Avoid `@embedFile` for secrets — embedded data is visible in the binary
- Use `std.os.execvpe` over shell invocation for running external commands — no shell injection risk
