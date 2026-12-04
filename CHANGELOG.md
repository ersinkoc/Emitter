# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.3.4] - 2026-12-04

### Fixed
- An `onError` option that threw was caught and logged (`[Emitter] Error in custom error handler:`), but an async `onError` that rejected, for example while reporting the error to a remote service, escaped as an unhandled promise rejection, which stops the process on Node 15 and later. The rejection is now logged the same way.

## [1.3.3] - 2026-12-02

### Fixed
- An emitter assigned to an `EmitterInstance` annotation now compiles: `const e: EmitterInstance<EventMap> = createEmitter()` (or `new Emitter()`) failed with TS2322, because TypeScript inferred the event map from the annotation as `{ [x: string]: {} }`. The annotation's event map is now inferred, also for a typed map (`const e: EmitterInstance<MyEvents> = createEmitter()`). This adds an optional, type-only `'~events'` member to `EmitterInstance` and `Emitter`, which is never set at runtime. As a side effect, two `Emitter` classes whose event maps differ only by extra events are now assignable to each other (`Emitter<{ a: string }>` and `Emitter<{ a: string; b: number }>`, both ways); previously the class's event map was compared invariantly.

### Documentation
- Every README example is now type-checked and run by `tests/readme/readme-examples.test.ts`, which also fails when a README example changes without the test. Fixed the examples that did not compile: *Creating an Emitter* called `createEmitter<MyEvents>(options?)`, which is not valid TypeScript, and *Emitting Events* declared `const results` twice. The *Subscribing to Events* `prependListener` handler now uses its `payload` argument.

## [1.3.2] - 2026-12-02

### Fixed
- The unsubscribe function returned by `on()`/`addListener()`/`prependListener()` now removes exactly the registration it was returned for. Previously it removed the most recent registration of the same function: after `const off = emitter.on('x', h); emitter.once('x', h); off();` the `once()` was cancelled and `h` stayed subscribed for good, unsubscribing a prepended handler could leave it running first, and calling the same unsubscribe twice (or after `offAll()` and a new `on()`) removed another registration. A second call is now a no-op. `off(event, handler)` still removes the most recent registration, as in Node.
- A handler that threw or rejected with a value that cannot be converted to a string (an `Object.create(null)` object, an object whose `toString()` throws, a revoked proxy) made the error conversion throw: `emitAsync()`/`emitParallel()` rejected with a `TypeError` even with `errorHandling: 'silent'`, and an async handler started by `emit()` caused an unhandled promise rejection, which terminates Node. Such values now become an `Error` ("Non-error value thrown …") and follow the configured error strategy.

## [1.3.1] - 2026-12-02

### Fixed
- A pattern with more than one segment before the `*` (for example `'user:profile:*'`) was accepted by `on()`/`once()` and counted by `listenerCount()`, but never fired: only the part before the first colon (`'user'`) was looked up. It now fires for every event that starts with its prefix (`'user:profile:update'`), alongside any shorter pattern such as `'user:*'`.
- A `once()` or `prependOnceListener()` handler could run more than once when the event was emitted again before the first emit reached it: from an earlier listener (re-entrant `emit()`), or by two `emitAsync()` calls in flight at the same time. It now runs exactly once, as in Node's EventEmitter; the later emit gets `undefined` in that handler's slot of the `emitAsync()`/`emitParallel()` results.

## [1.3.0] - 2026-12-02

### Changed
- The package now ships `LICENSE` (MIT), `README.md` and `CHANGELOG.md` explicitly, and
  `package.json` has a `bugs` URL. The JavaScript and declaration files are unchanged.

### Internal
- Tooling: adopted oxog-standard. Lint is ESLint 10 with typescript-eslint
  recommended-type-checked (plus the strict rules kept from 1.x); managed CI (Node 18
  to 26) and Trusted Publishing release workflow; packed-archive checks with publint and
  Are The Types Wrong.

## [1.2.1] - 2026-12-01

### Fixed
- Pattern (`'user:*'`) and wildcard (`'*'`) handlers on an emitter without an event map (`createEmitter()`) are now typed `(eventName: string, payload: unknown)`. Previously a two-parameter handler failed strict type checking (implicit `any`), and a one-parameter handler's argument was typed as the payload although it receives the event name. `prependListener()` and `prependOnceListener()` accept `'*'` and `'prefix:*'` with the same handler type.
- With `errorHandling: 'throw'`, an async handler that rejected after a synchronous `emit()` caused an unhandled promise rejection, which terminates Node. `emit()` has already returned by then, so the error is now passed to `'error'` listeners, or logged with the configured logger (default `console.error`) when there are none — the same as `'emit'`. An `onError` handler still receives it. Use `emitAsync()`/`emitParallel()` to have async errors thrown to you.
- The max-listeners warning was logged for every listener added beyond the limit; it is now logged once per event name (as in Node's EventEmitter), and again only after that event's listeners are removed with `offAll()`/`removeAllListeners()`/`clear()`.

### Changed
- `emitAsync()` now keeps an `undefined` entry for a handler that failed (with `errorHandling: 'emit'` or `'silent'`), like `emitParallel()` already did, so the result at index *i* always belongs to the *i*-th handler. Previously the failed handler's entry was dropped (`['a', 'c']` instead of `['a', undefined, 'c']`). Code that relied on the shorter array needs to filter out `undefined`.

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
