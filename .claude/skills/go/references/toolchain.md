# Go Toolchain

## Commands

| Action | Command | Notes |
|--------|---------|-------|
| **Build** | `go build ./...` | Compiles all packages |
| **Typecheck** | `go vet ./...` | Static analysis for common mistakes |
| **Lint** | `golangci-lint run` | Meta-linter — check `.golangci.yml` for config |
| **Format** | `gofmt -w .` or `goimports -w .` | `goimports` also manages import grouping |
| **Test** | `go test ./...` | Run all tests |
| **Test (race)** | `go test -race ./...` | Detect data races |
| **Test (coverage)** | `go test -cover ./...` | Show coverage summary |
| **Test (verbose)** | `go test -v ./...` | Show individual test results |
| **Tidy deps** | `go mod tidy` | Remove unused, add missing deps |
| **Verify deps** | `go mod verify` | Verify dependency checksums |

## Pre-flight Checks (before commit)

Run in order — fail fast:

```bash
go vet ./...              # Static analysis
golangci-lint run         # Lint
go test -race ./...       # Tests with race detection
go mod tidy               # Clean dependencies
git diff --exit-code go.mod go.sum  # Ensure deps are committed
```

## Build Tags

- `//go:build integration` — separate integration tests, run with `go test -tags=integration ./...`
- `//go:build !windows` — platform-specific code
- Check for build tags in CI configuration

## Common Project Layouts

```
cmd/             # Entry points (main packages)
internal/        # Private packages (not importable by other modules)
pkg/             # Public library packages (if applicable)
api/             # API definitions (proto, OpenAPI)
testdata/        # Test fixtures (ignored by go build)
```
