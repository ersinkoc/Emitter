# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.2.0] - 2026-11-30

### Fixed
- `off(event, handler)` could leave a handler subscribed when the same function was also registered with `once()` for another event, and `once()` unsubscribe functions could remove the wrong registration. Once wrappers now reference their handler directly (as in Node's EventEmitter), so each registration is removed precisely.
- Errors thrown by handlers were silently discarded with the default `errorHandling: 'emit'` when no `'error'` listener existed, and errors thrown by `'error'` listeners were always discarded. Both are now logged through the configured logger (default: `console.error`).
- Event maps declared as plain `interface`s were rejected by the `EventMap` constraint; any object type is now accepted.
- CommonJS and ESM type declarations are verified against the packed package.

### Changed
- `listeners()` returns the original handlers for `once()` registrations.
- `listenerCount()` and `hasListeners()` accept `'*'` and `'prefix:*'` patterns in their types.
- Tests are type-checked and linted; `prepublishOnly` runs lint, type checks, coverage, build and an installed-package check.

## [1.1.0] - 2026-01-25

### Added

- **`emitParallel()` method** - Run all async handlers concurrently instead of sequentially
  - 10 handlers × 100ms = ~100ms (vs 1000ms with `emitAsync`)
  - Results maintain registration order regardless of completion order

- **Node.js EventEmitter aliases** for better compatibility:
  - `addListener()` - alias for `on()`
  - `removeListener()` - alias for `off()`
  - `removeAllListeners()` - alias for `offAll()`

- **Global priority system for `prependListener`** - Prepended handlers now run before ALL other handlers, including wildcards and patterns registered earlier

### Changed

- **O(1) pattern matching** - Pattern handlers (`user:*`) now use direct prefix lookup instead of iterating all patterns
  - Before: O(P) where P = number of patterns
  - After: O(1) constant time lookup

- **Zero-allocation pattern matching** - `matchesPattern()` no longer creates intermediate strings via `slice()`
  - Uses `charCodeAt()` for character comparison
  - Reduces GC pressure in high-frequency emit scenarios

- **Handler execution order** - Handlers now execute in registration order (by priority), not by type (regular → wildcard → pattern)

### Performance

| Operation | Before | After |
|-----------|--------|-------|
| Pattern matching | O(P) per emit | O(1) per emit |
| String allocations | 1-2 per pattern check | 0 |
| Prepend priority | Same-type only | Global |

## [1.0.0] - 2026-01-16

### Added

- Initial release
- Type-safe event emitter with full TypeScript support
- Wildcard events (`*`) and pattern events (`prefix:*`)
- `emit()` for sync emission
- `emitAsync()` for sequential async emission
- `on()`, `once()`, `off()`, `offAll()`, `clear()`
- `prependListener()`, `prependOnceListener()`
- Configurable error handling: `emit`, `throw`, `silent`
- Custom error handler support via `onError`
- Max listeners warning for memory leak detection
- Debug mode with custom logger support
- `listenerCount()`, `listeners()`, `eventNames()`, `hasListeners()`
- `getMaxListeners()`, `setMaxListeners()`, `isDebug()`, `setDebug()`
