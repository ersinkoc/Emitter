# @oxog/emitter - Specification

## Overview

**@oxog/emitter** is a type-safe event emitter library for the @oxog ecosystem. It provides a familiar EventEmitter-like API with modern TypeScript support, wildcard event patterns, async emit capabilities, and configurable error handling.

## Package Identity

| Field | Value |
|-------|-------|
| **Package Name** | `@oxog/emitter` |
| **Version** | `1.0.0` |
| **Author** | Ersin Koç |
| **License** | MIT |
| **Repository** | `https://github.com/ersinkoc/emitter` |
| **Website** | `https://emitter.oxog.dev` |

## Dependencies

### Runtime Dependencies
- `@oxog/types` - Core type definitions

### Dev Dependencies
- `typescript` ^5.0.0
- `vitest` ^2.0.0
- `@vitest/coverage-v8` ^2.0.0
- `tsup` ^8.0.0
- `@types/node` ^20.0.0
- `prettier` ^3.0.0
- `eslint` ^9.0.0

## Technical Requirements

| Requirement | Value |
|-------------|-------|
| Runtime | Universal (Node.js + Browser) |
| Module Format | ESM + CJS |
| Node.js | >= 18 |
| TypeScript | >= 5.0 |
| Bundle (core) | < 2KB gzipped |
| Test Coverage | 100% |

---

## Core Features

### 1. createEmitter() Factory Function

Creates a new typed event emitter instance.

**Signature:**
```typescript
function createEmitter<TEvents extends EventMap = EventMap>(
  options?: EmitterOptions
): EmitterInstance<TEvents>
```

**Parameters:**
- `TEvents` - Generic type parameter defining the event map
- `options` - Optional configuration object

**Returns:** `EmitterInstance<TEvents>`

### 2. Emitter Class

Base class for creating custom emitters through extension.

**Signature:**
```typescript
class Emitter<TEvents extends EventMap = EventMap>
  implements EmitterInstance<TEvents> {
  constructor(options?: EmitterOptions);
}
```

### 3. Event Subscription Methods

#### on(event, handler)
Subscribe to an event with a handler function.

**Signature:**
```typescript
on<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): Unsubscribe
on(event: '*', handler: WildcardHandler): Unsubscribe
on(event: `${string}:*`, handler: PatternHandler): Unsubscribe
```

**Returns:** `Unsubscribe` - Function to remove the subscription

#### once(event, handler)
Subscribe to an event, auto-unsubscribe after first emission.

**Signature:**
```typescript
once<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): Unsubscribe
once(event: '*', handler: WildcardHandler): Unsubscribe
once(event: `${string}:*`, handler: PatternHandler): Unsubscribe
```

#### off(event, handler)
Remove a specific handler from an event.

**Signature:**
```typescript
off<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): void
off(event: '*', handler: WildcardHandler): void
off(event: `${string}:*`, handler: PatternHandler): void
```

#### offAll(event?)
Remove all handlers for an event, or all handlers if no event specified.

**Signature:**
```typescript
offAll<K extends keyof TEvents>(event?: K): void
```

#### clear()
Remove all handlers for all events.

**Signature:**
```typescript
clear(): void
```

### 4. Prepend Listener Methods

#### prependListener(event, handler)
Add handler to the beginning of the listener queue.

**Signature:**
```typescript
prependListener<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): Unsubscribe
```

#### prependOnceListener(event, handler)
Add once-handler to the beginning of the listener queue.

**Signature:**
```typescript
prependOnceListener<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): Unsubscribe
```

### 5. Event Emission Methods

#### emit(event, payload)
Synchronously emit an event to all handlers.

**Signature:**
```typescript
emit<K extends keyof TEvents>(event: K, payload: TEvents[K]): void
```

**Behavior:**
- Calls all matching handlers synchronously
- Handlers may be async but emit doesn't wait
- Triggers wildcard handlers with (eventName, payload)
- Triggers pattern handlers if event matches prefix:*

#### emitAsync(event, payload)
Asynchronously emit an event and wait for all handlers.

**Signature:**
```typescript
emitAsync<K extends keyof TEvents>(event: K, payload: TEvents[K]): Promise<unknown[]>
```

**Returns:** Promise resolving to array of handler return values

### 6. Listener Inspection Methods

#### listenerCount(event)
Get the number of listeners for an event.

**Signature:**
```typescript
listenerCount<K extends keyof TEvents>(event: K): number
```

#### listeners(event)
Get all listeners for an event.

**Signature:**
```typescript
listeners<K extends keyof TEvents>(event: K): Handler<TEvents[K]>[]
```

#### eventNames()
Get all event names that have listeners.

**Signature:**
```typescript
eventNames(): (keyof TEvents | '*' | string)[]
```

#### hasListeners(event)
Check if an event has any listeners.

**Signature:**
```typescript
hasListeners<K extends keyof TEvents>(event: K): boolean
```

### 7. Configuration Methods

#### getMaxListeners()
Get the current max listeners limit.

**Signature:**
```typescript
getMaxListeners(): number
```

#### setMaxListeners(n)
Set the max listeners limit.

**Signature:**
```typescript
setMaxListeners(n: number): this
```

#### isDebug()
Check if debug mode is enabled.

**Signature:**
```typescript
isDebug(): boolean
```

#### setDebug(enabled)
Enable or disable debug mode.

**Signature:**
```typescript
setDebug(enabled: boolean): this
```

---

## Wildcard Events

### Global Wildcard (`*`)
Matches ALL events. Handler receives `(eventName, payload)`.

```typescript
emitter.on('*', (eventName, payload) => {
  console.log(`Event: ${eventName}`, payload);
});
```

### Pattern Wildcard (`prefix:*`)
Matches events starting with `prefix:`. Handler receives `(eventName, payload)`.

```typescript
emitter.on('user:*', (eventName, payload) => {
  // Matches: user:login, user:logout, user:update
  console.log(`User event: ${eventName}`, payload);
});
```

---

## Error Handling

### Strategies

| Strategy | Behavior |
|----------|----------|
| `'emit'` | Emit errors as 'error' event (default) |
| `'throw'` | Re-throw errors to caller |
| `'silent'` | Silently ignore errors |

### Custom Error Handler

```typescript
createEmitter({
  onError: (error, eventName) => {
    // Custom handling
  }
});
```

When `onError` is provided, it overrides the `errorHandling` strategy.

---

## Configuration Options

```typescript
interface EmitterOptions {
  /** Error handling strategy (default: 'emit') */
  errorHandling?: 'emit' | 'throw' | 'silent';

  /** Custom error handler (overrides errorHandling) */
  onError?: (error: Error, eventName: string) => void;

  /** Max listeners before warning (default: 10, 0 = disabled) */
  maxListeners?: number;

  /** Enable debug logging (default: false) */
  debug?: boolean;

  /** Custom logger for debug mode */
  logger?: EmitterLogger;
}
```

---

## Max Listeners Warning

When the number of listeners for a single event exceeds `maxListeners`:
- A warning is logged to console
- Warning format: `Possible memory leak detected. {count} listeners for '{event}' event.`
- Set `maxListeners: 0` to disable warnings

---

## Type Definitions

### Imported from @oxog/types

```typescript
import type {
  EventMap,           // Event map interface
  EventHandler,       // Handler function type
  TypedEventEmitter,  // Emitter interface
  Unsubscribe,        // Cleanup function type
  MaybePromise        // Sync/async return type
} from '@oxog/types';
```

### Package-Specific Types

```typescript
// Error handling strategy
type ErrorHandling = 'emit' | 'throw' | 'silent';

// Handler for regular events
type Handler<T> = (payload: T) => MaybePromise<unknown>;

// Handler for wildcard events (*)
type WildcardHandler = (eventName: string, payload: unknown) => MaybePromise<unknown>;

// Handler for pattern events (prefix:*)
type PatternHandler = (eventName: string, payload: unknown) => MaybePromise<unknown>;

// Logger interface
interface EmitterLogger {
  log(message: string, ...args: unknown[]): void;
  warn(message: string, ...args: unknown[]): void;
  error(message: string, ...args: unknown[]): void;
}

// Full emitter instance interface
interface EmitterInstance<TEvents extends EventMap> {
  // All methods as specified above
}
```

---

## Exports

### Named Exports

```typescript
// Factory function
export { createEmitter };

// Class for extension
export { Emitter };

// Type re-exports from @oxog/types
export type { EventMap, EventHandler, Unsubscribe, MaybePromise };

// Package-specific types
export type {
  EmitterOptions,
  EmitterInstance,
  EmitterLogger,
  ErrorHandling,
  Handler,
  WildcardHandler,
  PatternHandler
};
```

---

## Edge Cases & Behaviors

1. **Empty Event Names**: Throw error for empty string event names
2. **Null/Undefined Handlers**: Throw error if handler is not a function
3. **Double Unsubscribe**: Calling unsubscribe multiple times is safe (no-op)
4. **Handler Errors**: Follow configured error handling strategy
5. **Once Handler Removal**: Remove handler BEFORE calling it
6. **Prepend Order**: Later prepended handlers run first
7. **Wildcard + Regular**: Both receive events, regular handlers run first
8. **emitAsync with sync handlers**: Wraps return values in Promise.resolve
9. **Circular Emit**: Handlers can emit events (no protection needed)
10. **Memory Leaks**: Warn when listener count exceeds maxListeners

---

## Non-Functional Requirements

1. **Performance**: O(1) handler lookup, O(n) emission where n = handler count
2. **Memory**: Minimal memory footprint, proper cleanup on clear()
3. **Thread Safety**: Not required (JavaScript is single-threaded)
4. **Tree Shaking**: ESM exports enable proper tree shaking
5. **Source Maps**: Included in distribution
