# Go Conventions

## Naming

- **Packages**: short, lowercase, single-word (`http`, `fmt`, `auth`) — no underscores, no camelCase
- **Exported identifiers**: `PascalCase` — this is enforced by the language
- **Unexported identifiers**: `camelCase`
- **Interfaces**: named by behavior with `-er` suffix (`Reader`, `Writer`, `Closer`, `Stringer`)
- **Acronyms**: all caps when exported (`HTTPClient`, `XMLParser`), all lower when unexported (`httpClient`)
- **Files**: `snake_case.go`, test files end in `_test.go`
- **Receivers**: short (1-2 letters) abbreviation of the type name, consistent across methods (`func (s *Server) Start()`)

## Preferred Patterns

- Prefer returning `(result, error)` over panicking — panics are for truly unrecoverable situations
- Prefer small interfaces (1-2 methods) — define interfaces at the consumer, not the producer
- Prefer composition over inheritance — embed structs instead of deep hierarchies
- Prefer table-driven tests
- Prefer `context.Context` as the first parameter for any function that does I/O or may be cancelled
- Prefer `errors.New()` or `fmt.Errorf()` with `%w` for error wrapping
- Prefer `sync.Once` over `init()` for lazy initialization
- Prefer channels for coordination, mutexes for state protection

## Do / Don't

### Do

```go
// Return errors, don't panic
func ParseConfig(path string) (Config, error) {
    data, err := os.ReadFile(path)
    if err != nil {
        return Config{}, fmt.Errorf("reading config %s: %w", path, err)
    }
    // ...
}

// Use functional options for complex constructors
type Option func(*Server)

func WithPort(port int) Option {
    return func(s *Server) { s.port = port }
}

// Define interfaces where they're used
type Storage interface {
    Get(ctx context.Context, key string) ([]byte, error)
}
```

### Don't

```go
// Don't use naked returns in non-trivial functions
func bad() (x int, err error) {
    // ... lots of code ...
    return // unclear what's being returned
}

// Don't use package-level variables for mutable state
var globalDB *sql.DB // bad — use dependency injection

// Don't ignore errors
result, _ := doSomething() // bad — handle or explicitly document why

// Don't use init() for complex setup — hard to test, unclear ordering
func init() { /* bad */ }
```

## Import Rules

- Group imports: (1) standard library, (2) external packages, (3) internal packages — separated by blank lines
- Use `goimports` to auto-manage import grouping
- Never use dot imports (`import . "pkg"`) except in test files using a DSL
- Avoid aliasing imports unless there's a name collision
