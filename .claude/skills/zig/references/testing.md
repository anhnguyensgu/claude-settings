# Zig Testing

## Framework

- **Test runner**: Built-in `test` blocks — no external framework needed
- **Declaration**: `test "description" { ... }`
- **Assertions**: `try std.testing.expect(condition)`, `try std.testing.expectEqual(expected, actual)`
- **Run**: `zig build test` (build system) or `zig test src/main.zig` (single file)

## Test File Location & Naming

- Tests live in the same file as the code they test (idiomatic Zig)
- Place tests at the bottom of the file after all production code
- For large test suites, create a separate `*_test.zig` file and `@import` it
- Test fixtures / data files go in a `testdata/` directory

## Test Naming Conventions

```zig
test "parseConfig returns default values for empty input" {
    // ...
}

test "parseConfig returns error on malformed JSON" {
    // ...
}

test "Server.start fails when port is already bound" {
    // ...
}
```

- Test names are plain English descriptions of the behavior
- Start with the unit under test, then describe the scenario

## Mocking / Test Patterns

```zig
// Use comptime interfaces for dependency injection
fn fetch(comptime HttpClient: type, client: HttpClient, url: []const u8) !Response {
    return client.get(url);
}

// Test with a mock implementation
const MockClient = struct {
    pub fn get(self: @This(), url: []const u8) !Response {
        _ = self;
        _ = url;
        return Response{ .status = 200, .body = "ok" };
    }
};

test "fetch returns response from client" {
    var client = MockClient{};
    const response = try fetch(MockClient, client, "http://example.com");
    try std.testing.expectEqual(@as(u16, 200), response.status);
}
```

## Testing Allocations

```zig
// Use testing allocator to detect leaks
test "no memory leaks in parser" {
    const allocator = std.testing.allocator;
    var result = try parse(allocator, input);
    defer result.deinit();
    // If any allocation isn't freed, the test fails automatically
}
```

## Coverage Expectations

- All public functions should have test blocks
- Error paths must be tested — use `std.testing.expectError`
- Use `std.testing.allocator` to catch memory leaks in tests
- Test comptime functions with `comptime { ... }` blocks in tests
- Focus on edge cases: empty input, max values, allocation failures
