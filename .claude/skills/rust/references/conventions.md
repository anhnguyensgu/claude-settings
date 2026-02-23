# Rust Conventions

## Naming

- **Crates/modules**: `snake_case`
- **Types/traits/enums**: `PascalCase` (`HashMap`, `Display`, `Option`)
- **Functions/methods/variables**: `snake_case`
- **Constants**: `UPPER_SNAKE_CASE`
- **Lifetimes**: short lowercase (`'a`, `'b`), descriptive for complex cases (`'input`, `'conn`)
- **Type parameters**: single uppercase (`T`, `K`, `V`), descriptive for complex cases (`Item`, `Error`)
- **Macros**: `snake_case!` (e.g., `vec!`, `println!`)
- **Feature flags**: `kebab-case` in Cargo.toml

## Preferred Patterns

- Prefer `Result<T, E>` over panicking — reserve `panic!`/`unwrap()` for truly unreachable states
- Prefer `&str` over `String` in function parameters — accept the most general type
- Prefer iterators and combinators over manual loops
- Prefer `impl Trait` in argument position for simple cases, generics for complex bounds
- Prefer `#[derive]` for standard traits (`Debug`, `Clone`, `PartialEq`)
- Prefer enums with data over struct hierarchies for modeling variants
- Prefer `?` operator over `match` on `Result`/`Option` for early returns
- Prefer `clippy::pedantic` — treat clippy warnings as errors in CI

## Do / Don't

### Do

```rust
// Use the ? operator for clean error propagation
fn read_config(path: &Path) -> Result<Config, Error> {
    let contents = fs::read_to_string(path)?;
    let config: Config = serde_json::from_str(&contents)?;
    Ok(config)
}

// Use enums for state machines
enum ConnectionState {
    Disconnected,
    Connecting { attempt: u32 },
    Connected(TcpStream),
}

// Use builder pattern for complex construction
let client = ClientBuilder::new()
    .timeout(Duration::from_secs(30))
    .retry(3)
    .build()?;

// Accept borrowed types in function signatures
fn process(data: &[u8], name: &str) -> Result<Output> { ... }
```

### Don't

```rust
// Don't use unwrap() in library/production code
let value = map.get("key").unwrap(); // bad — use ? or expect() with context

// Don't clone to satisfy the borrow checker without trying to restructure
let data = expensive_data.clone(); // bad if restructuring would avoid it

// Don't use String where &str suffices
fn greet(name: String) { ... } // bad — fn greet(name: &str) is more flexible

// Don't use Box<dyn Error> when you can define specific error types
fn process() -> Result<(), Box<dyn Error>> { ... } // bad for libraries — use thiserror
```

## Import Rules

- Use `use` declarations at the top of the file
- Group: (1) `std`, (2) external crates, (3) internal crates/modules — separated by blank lines
- Prefer importing types directly: `use std::collections::HashMap;`
- Prefer importing parent modules for functions: `use std::fs;` then `fs::read_to_string()`
- Avoid glob imports (`use module::*`) except for prelude patterns and test imports
- Re-exports in `lib.rs` should be intentional — they form your public API
