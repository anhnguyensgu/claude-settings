# TypeScript Testing

## Framework

- **Test runner**: Vitest (preferred) or Jest
- **Import**: `import { describe, it, expect, vi } from "vitest"`
- **Assertion style**: `expect(value).toBe(expected)` — use the most specific matcher available

## Test File Location & Naming

- Co-locate tests next to source: `src/utils/parse.ts` → `src/utils/parse.test.ts`
- For integration/e2e tests: `tests/` directory at project root
- File naming: `<module>.test.ts` (unit), `<module>.integration.test.ts` (integration), `<feature>.e2e.test.ts` (end-to-end)

## Test Naming Conventions

```typescript
describe("parseConfig", () => {
  it("returns default values when input is empty", () => { ... });
  it("throws on malformed JSON", () => { ... });
  it("merges partial config with defaults", () => { ... });
});
```

- `describe` block = unit under test (function, class, or module name)
- `it` block = behavior in plain English, starting with a verb
- No `test` keyword — use `it` for consistency

## Mocking

- Use `vi.fn()` for function mocks, `vi.spyOn()` to wrap existing implementations
- Use `vi.mock("module")` for module-level mocks — place at top of file
- Prefer dependency injection over module mocking when possible
- Always restore mocks: `vi.restoreAllMocks()` in `afterEach`
- Mock external services (HTTP, DB, filesystem) — never hit real services in unit tests
- Use `msw` (Mock Service Worker) for HTTP mocking in integration tests

## Patterns

```typescript
// Arrange-Act-Assert
it("calculates total with tax", () => {
  // Arrange
  const items = [{ price: 100 }, { price: 200 }];
  const taxRate = 0.1;

  // Act
  const total = calculateTotal(items, taxRate);

  // Assert
  expect(total).toBe(330);
});

// Testing async code
it("fetches user profile", async () => {
  const profile = await fetchProfile("user-123");
  expect(profile.name).toBe("Alice");
});

// Testing errors
it("rejects invalid input", () => {
  expect(() => parse("bad")).toThrow("Invalid format");
});

// Snapshot testing (use sparingly — only for stable serializable output)
it("renders the config summary", () => {
  expect(renderSummary(config)).toMatchSnapshot();
});
```

## Coverage Expectations

- Aim for meaningful coverage, not a percentage target
- All public API functions must have tests
- All error paths and edge cases must be tested
- Happy path + 2-3 edge cases per function minimum
- Don't test private/internal functions directly — test through public interfaces
