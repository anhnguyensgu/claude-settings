# Zig Toolchain

## Commands

| Action | Command | Notes |
|--------|---------|-------|
| **Build** | `zig build` | Uses `build.zig` build script |
| **Build (release)** | `zig build -Doptimize=ReleaseSafe` | Or `ReleaseFast`, `ReleaseSmall` |
| **Typecheck** | `zig build` | Compilation is the type checker |
| **Test** | `zig build test` | Run all tests via build system |
| **Test (single)** | `zig test src/file.zig` | Test a specific file |
| **Format** | `zig fmt .` | Format all Zig files |
| **Format (check)** | `zig fmt --check .` | Check without modifying |
| **Run** | `zig build run` | Build and run the main binary |

## Pre-flight Checks (before commit)

Run in order — fail fast:

```bash
zig fmt --check .         # Format must be clean
zig build                 # Must compile
zig build test            # Tests must pass
```

## Build System

- `build.zig` is the build script — it's Zig code, not a config file
- `build.zig.zon` is the package manifest (Zig 0.12+)
- Dependencies are fetched by the build system — no separate package manager

## Common Build Options

```bash
# Debug build (default) — safety checks enabled, debug symbols
zig build

# Release builds
zig build -Doptimize=ReleaseSafe    # Optimized + safety checks
zig build -Doptimize=ReleaseFast    # Max speed, no safety
zig build -Doptimize=ReleaseSmall   # Min size, no safety

# Cross-compilation
zig build -Dtarget=x86_64-linux-gnu
zig build -Dtarget=aarch64-macos
```

## Project Layout

```
src/
├── main.zig              # Entry point
├── lib.zig               # Library root (if applicable)
└── module/
    └── feature.zig       # Feature module (tests at bottom of file)
build.zig                 # Build script
build.zig.zon             # Package manifest
```
