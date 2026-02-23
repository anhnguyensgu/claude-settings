# TypeScript Conventions

## Naming

- **Files**: `kebab-case.ts` for modules, `PascalCase.tsx` for React components
- **Variables/functions**: `camelCase`
- **Types/interfaces/classes**: `PascalCase`
- **Constants**: `UPPER_SNAKE_CASE` for true constants, `camelCase` for derived values
- **Enums**: `PascalCase` for name, `PascalCase` for members
- **Generics**: Single uppercase letter (`T`, `K`, `V`) for simple cases, descriptive `PascalCase` with `T` prefix (`TResult`, `TInput`) for complex cases

## Preferred Patterns

- Prefer `interface` over `type` for object shapes (interfaces are extendable and produce better error messages)
- Prefer `const` over `let`; never use `var`
- Prefer `unknown` over `any`; if `any` is unavoidable, add a `// eslint-disable` comment explaining why
- Prefer `readonly` for properties that shouldn't change
- Prefer discriminated unions over optional fields for modeling variants
- Prefer flat functions over classes unless managing stateful lifecycles
- Prefer early returns over nested conditionals
- Prefer `Array<T>` for complex types, `T[]` for simple primitives
- Prefer `satisfies` over `as` for type narrowing — it validates without widening
- Prefer `Map`/`Set` over plain objects when keys are dynamic

## Do / Don't

### Do

```typescript
// Use explicit return types on exported functions
export function parseConfig(raw: string): Config { ... }

// Use discriminated unions
type Result<T> =
  | { ok: true; value: T }
  | { ok: false; error: Error };

// Use nullish coalescing
const name = input ?? "default";

// Destructure with defaults
function init({ port = 3000, host = "localhost" }: Options) { ... }
```

### Don't

```typescript
// Don't use `any` as a lazy escape hatch
function process(data: any) { ... }

// Don't use non-null assertion without justification
const el = document.getElementById("root")!;

// Don't use `enum` with string values — use `as const` objects instead
// Bad:
enum Color { Red = "red", Blue = "blue" }
// Good:
const Color = { Red: "red", Blue: "blue" } as const;

// Don't re-export barrel files from barrel files (causes circular imports)
```

## Import / Export Rules

- Use named exports; avoid default exports (makes refactoring and auto-import reliable)
- Group imports: (1) node builtins, (2) external packages, (3) internal aliases, (4) relative imports — separated by blank lines
- Use path aliases (`@/` or `~/`) over deep relative paths (`../../../`)
- Never import from `index.ts` files within the same package — import from the source module
- Side-effect imports (`import "./polyfill"`) must have a comment explaining the side effect
