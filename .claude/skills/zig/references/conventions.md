# Zig Conventions

## Naming

- **Files**: `snake_case.zig`
- **Functions**: `camelCase` (`parseConfig`, `readFile`)
- **Types**: `PascalCase` (`ArrayList`, `Allocator`, `HttpClient`)
- **Constants**: `snake_case` for module-level constants, following Zig standard library convention
- **Fields/variables**: `snake_case`
- **Compile-time parameters** (comptime): `PascalCase` if type, `snake_case` otherwise
- **Error names**: `PascalCase` in error sets (`error.OutOfMemory`, `error.InvalidArgument`)

## Preferred Patterns

- Prefer explicit allocation — pass `Allocator` as the first parameter to anything that allocates
- Prefer `errdefer` for cleanup on error paths
- Prefer sentinel-terminated slices (`[:0]const u8`) for C interop, regular slices otherwise
- Prefer returning errors over using `catch unreachable` — reserve `unreachable` for truly impossible states
- Prefer `comptime` for metaprogramming over runtime reflection
- Prefer tagged unions over separate type + value fields
- Prefer iterators over collecting into arrays
- Prefer `std.debug.assert` for invariants that indicate programmer error

## Do / Don't

### Do

```zig
// Use errdefer for cleanup
fn openAndProcess(allocator: Allocator, path: []const u8) !Result {
    const file = try std.fs.cwd().openFile(path, .{});
    errdefer file.close();
    // ... if anything below fails, file is still closed
}

// Use tagged unions for variants
const Token = union(enum) {
    number: f64,
    string: []const u8,
    eof,
};

// Pass allocator explicitly
fn createList(allocator: Allocator) !ArrayList(u8) {
    return ArrayList(u8).init(allocator);
}
```

### Don't

```zig
// Don't use catch unreachable for fallible operations
const value = riskyOperation() catch unreachable; // bad if this can actually fail

// Don't use @panic for expected error conditions
if (input.len == 0) @panic("empty input"); // bad — return an error instead

// Don't use global/static state for allocators
var gpa = std.heap.GeneralPurposeAllocator(.{}){};
// bad as global — pass allocator through function params

// Don't ignore error payloads
_ = mayFail(); // bad — handle the error or use try
```

## Import Rules

- Use `@import` for all imports — there is no other mechanism
- Standard library: `const std = @import("std");`
- Local files: `const config = @import("config.zig");`
- Import specific namespaces to reduce verbosity: `const Allocator = std.mem.Allocator;`
- Keep `@import` declarations at the top of the file
