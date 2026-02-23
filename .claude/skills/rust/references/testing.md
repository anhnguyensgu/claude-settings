# Rust Testing

## Framework

- **Test runner**: Built-in `#[test]` attribute — no external framework required
- **Assertion macros**: `assert!`, `assert_eq!`, `assert_ne!`
- **Run**: `cargo test`
- **Additional**: `proptest` for property-based testing, `criterion` for benchmarks

## Test File Location & Naming

- **Unit tests**: In the same file, inside a `#[cfg(test)] mod tests { ... }` block at the bottom
- **Integration tests**: In `tests/` directory at crate root — each file is a separate test binary
- **Doc tests**: In `///` doc comments — compiled and run by `cargo test`
- **Test fixtures**: In `tests/fixtures/` or use `include_str!`/`include_bytes!`

## Test Naming Conventions

```rust
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parse_config_returns_defaults_for_empty_input() { ... }

    #[test]
    fn parse_config_errors_on_malformed_json() { ... }

    #[test]
    #[should_panic(expected = "index out of bounds")]
    fn get_panics_on_invalid_index() { ... }
}
```

- Function names describe the behavior in `snake_case`
- Pattern: `<unit>_<behavior>_<condition>`
- Use `#[should_panic]` for testing expected panics
- Use `#[ignore]` for slow tests, run with `cargo test -- --ignored`

## Mocking

- Use trait objects for dependency injection — define traits, implement mocks in tests
- `mockall` crate for auto-generating mocks from traits
- Prefer compile-time generics over runtime trait objects when possible
- Use `wiremock` for HTTP mocking in integration tests

```rust
// Define a trait
trait Storage {
    fn get(&self, key: &str) -> Option<String>;
}

// Mock implementation
struct MockStorage {
    data: HashMap<String, String>,
}

impl Storage for MockStorage {
    fn get(&self, key: &str) -> Option<String> {
        self.data.get(key).cloned()
    }
}

#[test]
fn service_returns_cached_value() {
    let mut mock = MockStorage { data: HashMap::new() };
    mock.data.insert("key".into(), "value".into());
    let service = Service::new(Box::new(mock));
    assert_eq!(service.lookup("key"), Some("value".to_string()));
}
```

## Patterns

```rust
// Use Result in tests for cleaner error handling
#[test]
fn parse_valid_input() -> Result<(), Box<dyn std::error::Error>> {
    let result = parse("valid input")?;
    assert_eq!(result.value, 42);
    Ok(())
}

// Temp directories for filesystem tests
#[test]
fn writes_output_file() {
    let dir = tempfile::tempdir().unwrap();
    let path = dir.path().join("output.txt");
    write_output(&path).unwrap();
    assert!(path.exists());
}

// Test error variants
#[test]
fn rejects_negative_input() {
    let err = process(-1).unwrap_err();
    assert!(matches!(err, Error::InvalidInput { .. }));
}
```

## Coverage Expectations

- All public API functions must have tests
- All error variants must be tested
- Use `cargo test` in CI with `--all-features` to test feature-gated code
- Use `cargo tarpaulin` or `llvm-cov` for coverage reports
- Doc examples (`///`) serve as both documentation and tests — keep them up to date
