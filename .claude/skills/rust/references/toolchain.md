# Rust Toolchain

## Commands

| Action | Command | Notes |
|--------|---------|-------|
| **Build** | `cargo build` | Debug build by default |
| **Build (release)** | `cargo build --release` | Optimized build |
| **Typecheck** | `cargo check` | Fast type-check without codegen |
| **Lint** | `cargo clippy -- -D warnings` | Treat warnings as errors |
| **Format** | `cargo fmt` | Format all source files |
| **Format (check)** | `cargo fmt -- --check` | Check without modifying |
| **Test** | `cargo test` | Run all tests |
| **Test (specific)** | `cargo test test_name` | Filter by test name |
| **Test (all features)** | `cargo test --all-features` | Test all feature combinations |
| **Doc** | `cargo doc --open` | Generate and open documentation |
| **Audit** | `cargo audit` | Check for known vulnerabilities |
| **Deny** | `cargo deny check` | License and security policy checks |

## Pre-flight Checks (before commit)

Run in order — fail fast:

```bash
cargo fmt -- --check         # Format must be clean
cargo check                  # Types must compile
cargo clippy -- -D warnings  # No lint warnings
cargo test                   # All tests must pass
cargo audit                  # No known vulnerabilities (if installed)
```

## Cargo Configuration

- `Cargo.toml` — package manifest, dependencies, features
- `Cargo.lock` — exact dependency versions (commit for binaries, gitignore for libraries)
- `.cargo/config.toml` — local cargo configuration overrides
- `rust-toolchain.toml` — pin Rust version for the project

## Common Project Layouts

```
src/
├── main.rs               # Binary entry point
├── lib.rs                # Library root
├── config.rs             # Module
└── utils/
    ├── mod.rs            # Module directory
    └── helpers.rs        # Submodule
tests/
├── integration_test.rs   # Integration tests
└── fixtures/             # Test data
benches/
└── benchmark.rs          # Criterion benchmarks
```

## Feature Flags

```toml
# Cargo.toml
[features]
default = ["json"]
json = ["dep:serde_json"]
async = ["dep:tokio"]
```

- Test with `--all-features` in CI
- Use `#[cfg(feature = "name")]` for conditional compilation
