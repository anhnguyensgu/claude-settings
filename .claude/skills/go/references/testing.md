# Go Testing

## Framework

- **Test runner**: Built-in `testing` package
- **Import**: `import "testing"`
- **Assertion**: Use standard `if` checks + `t.Errorf` / `t.Fatalf` — or `testify/assert` for convenience
- **Test binary**: `go test ./...`

## Test File Location & Naming

- Tests live alongside source: `server.go` → `server_test.go`
- Same package for white-box tests: `package auth`
- External test package for black-box tests: `package auth_test`
- Test helpers in `testutil/` or `internal/testutil/`
- Testdata in `testdata/` directory (ignored by `go build`)

## Test Naming Conventions

```go
// Function tests: Test<Function>_<scenario>
func TestParseConfig_EmptyInput(t *testing.T) { ... }
func TestParseConfig_MalformedJSON(t *testing.T) { ... }

// Method tests: Test<Type>_<Method>_<scenario>
func TestServer_Start_PortAlreadyBound(t *testing.T) { ... }
```

## Table-Driven Tests

```go
func TestAdd(t *testing.T) {
    tests := []struct {
        name string
        a, b int
        want int
    }{
        {"positive", 2, 3, 5},
        {"negative", -1, -2, -3},
        {"zero", 0, 0, 0},
    }
    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            got := Add(tt.a, tt.b)
            if got != tt.want {
                t.Errorf("Add(%d, %d) = %d, want %d", tt.a, tt.b, got, tt.want)
            }
        })
    }
}
```

## Mocking

- Define interfaces at the consumer and pass mock implementations in tests
- Use `testify/mock` or hand-written mocks — prefer hand-written for small interfaces
- Use `httptest.NewServer` for HTTP mocking
- Use `t.TempDir()` for filesystem tests
- Use build tags (`//go:build integration`) to separate integration tests

## Patterns

```go
// Test helpers should call t.Helper()
func assertNoError(t *testing.T, err error) {
    t.Helper()
    if err != nil {
        t.Fatalf("unexpected error: %v", err)
    }
}

// Use t.Cleanup for teardown
func TestDB(t *testing.T) {
    db := setupTestDB(t)
    t.Cleanup(func() { db.Close() })
    // ...
}

// Parallel tests
func TestIndependent(t *testing.T) {
    t.Parallel()
    // ...
}
```

## Coverage Expectations

- All exported functions must have tests
- Error paths must be tested
- Table-driven tests for functions with multiple input variations
- Use `go test -race ./...` in CI to catch data races
- Use `go test -cover ./...` to check coverage — no hard percentage target, focus on critical paths
