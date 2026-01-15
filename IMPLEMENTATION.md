# @oxog/emitter - Implementation Architecture

## Module Overview

```
src/
├── index.ts           # Public exports
├── emitter.ts         # Emitter class implementation
├── handlers.ts        # Handler storage & management
├── wildcards.ts       # Wildcard & pattern matching
├── async.ts           # Async emit implementation
├── errors.ts          # Error handling strategies
├── debug.ts           # Debug logging
└── types.ts           # Internal types
```

---

## Module Dependencies Graph

```
index.ts
    └── emitter.ts
            ├── handlers.ts
            │       └── types.ts
            ├── wildcards.ts
            ├── async.ts
            ├── errors.ts
            │       └── types.ts
            ├── debug.ts
            │       └── types.ts
            └── types.ts
```

---

## Module Details

### 1. types.ts

Internal type definitions that extend @oxog/types.

```typescript
import type { EventMap, Unsubscribe, MaybePromise } from '@oxog/types';

// Re-export for internal use
export type { EventMap, Unsubscribe, MaybePromise };

// Error handling strategy
export type ErrorHandling = 'emit' | 'throw' | 'silent';

// Handler types
export type Handler<T> = (payload: T) => MaybePromise<unknown>;
export type WildcardHandler = (eventName: string, payload: unknown) => MaybePromise<unknown>;
export type PatternHandler = (eventName: string, payload: unknown) => MaybePromise<unknown>;

// Logger interface
export interface EmitterLogger {
  log(message: string, ...args: unknown[]): void;
  warn(message: string, ...args: unknown[]): void;
  error(message: string, ...args: unknown[]): void;
}

// Configuration options
export interface EmitterOptions {
  errorHandling?: ErrorHandling;
  onError?: (error: Error, eventName: string) => void;
  maxListeners?: number;
  debug?: boolean;
  logger?: EmitterLogger;
}

// Default options
export const DEFAULT_OPTIONS: Required<Omit<EmitterOptions, 'onError' | 'logger'>> = {
  errorHandling: 'emit',
  maxListeners: 10,
  debug: false,
};
```

---

### 2. handlers.ts

Manages handler storage with support for regular, wildcard, and pattern handlers.

```typescript
/**
 * HandlerStore - Internal handler storage
 *
 * Data Structures:
 * - handlers: Map<string, Set<Function>> - Regular event handlers
 * - wildcardHandlers: Set<WildcardHandler> - Global wildcard (*) handlers
 * - patternHandlers: Map<string, Set<PatternHandler>> - Pattern (prefix:*) handlers
 * - onceWrappers: WeakMap<Function, Function> - Maps original to wrapped handlers
 */

export class HandlerStore<TEvents extends EventMap> {
  private handlers = new Map<string, Set<Function>>();
  private wildcardHandlers = new Set<WildcardHandler>();
  private patternHandlers = new Map<string, Set<PatternHandler>>();
  private onceWrappers = new WeakMap<Function, Function>();

  /**
   * Add a handler to the store
   * @param event - Event name or pattern
   * @param handler - Handler function
   * @param prepend - Add to beginning if true
   */
  add(event: string, handler: Function, prepend = false): void;

  /**
   * Add a once wrapper mapping
   * @param original - Original handler
   * @param wrapper - Wrapped handler
   */
  addOnceWrapper(original: Function, wrapper: Function): void;

  /**
   * Get the once wrapper for a handler
   * @param original - Original handler
   */
  getOnceWrapper(original: Function): Function | undefined;

  /**
   * Remove once wrapper mapping
   * @param original - Original handler
   */
  removeOnceWrapper(original: Function): void;

  /**
   * Remove a handler from the store
   * @param event - Event name or pattern
   * @param handler - Handler to remove
   * @returns true if handler was found and removed
   */
  remove(event: string, handler: Function): boolean;

  /**
   * Get all handlers for a specific event (exact match only)
   * @param event - Event name
   */
  get(event: string): Function[];

  /**
   * Get all handlers that should receive an event (including wildcards)
   * @param event - Event name
   */
  getMatching(event: string): Array<{
    handler: Function;
    isWildcard: boolean;
    pattern?: string;
  }>;

  /**
   * Clear handlers for an event or all handlers
   * @param event - Optional event name
   */
  clear(event?: string): void;

  /**
   * Count handlers for an event
   * @param event - Event name
   */
  count(event: string): number;

  /**
   * Get all event names with handlers
   */
  events(): string[];

  /**
   * Check if event is a wildcard pattern
   */
  isWildcard(event: string): boolean;

  /**
   * Check if event is a prefix pattern
   */
  isPattern(event: string): boolean;
}
```

---

### 3. wildcards.ts

Pattern matching utilities for wildcard events.

```typescript
/**
 * Check if an event name matches a pattern
 * @param eventName - The actual event name
 * @param pattern - The pattern to match against
 *
 * Patterns:
 * - '*' matches everything
 * - 'prefix:*' matches events starting with 'prefix:'
 * - exact string matches exactly
 */
export function matchesPattern(eventName: string, pattern: string): boolean {
  if (pattern === '*') return true;
  if (pattern.endsWith(':*')) {
    const prefix = pattern.slice(0, -2);
    return eventName.startsWith(prefix + ':');
  }
  return eventName === pattern;
}

/**
 * Extract prefix from a pattern
 * @param pattern - Pattern like 'user:*'
 * @returns Prefix like 'user' or null if not a pattern
 */
export function extractPrefix(pattern: string): string | null {
  if (pattern.endsWith(':*')) {
    return pattern.slice(0, -2);
  }
  return null;
}

/**
 * Check if a string is a wildcard pattern
 */
export function isWildcard(event: string): boolean {
  return event === '*';
}

/**
 * Check if a string is a prefix pattern
 */
export function isPatternWildcard(event: string): boolean {
  return event.endsWith(':*') && event.length > 2;
}
```

---

### 4. errors.ts

Error handling implementation.

```typescript
import type { ErrorHandling, EmitterLogger } from './types';

/**
 * Error handler context
 */
export interface ErrorContext {
  strategy: ErrorHandling;
  eventName: string;
  customHandler?: (error: Error, eventName: string) => void;
  logger?: EmitterLogger;
}

/**
 * Handle an error according to the configured strategy
 * @param error - The error that occurred
 * @param context - Error handling context
 */
export function handleError(error: Error, context: ErrorContext): void {
  const { strategy, eventName, customHandler, logger } = context;

  // Custom handler takes precedence
  if (customHandler) {
    try {
      customHandler(error, eventName);
    } catch (e) {
      // If custom handler throws, log it
      (logger ?? console).error('Error in custom error handler:', e);
    }
    return;
  }

  switch (strategy) {
    case 'throw':
      throw error;

    case 'silent':
      // Do nothing
      break;

    case 'emit':
    default:
      // This will be handled by the emitter to emit 'error' event
      // We return a special marker to indicate this
      throw new EmitErrorMarker(error, eventName);
  }
}

/**
 * Marker class to indicate error should be emitted
 */
export class EmitErrorMarker extends Error {
  constructor(
    public readonly originalError: Error,
    public readonly eventName: string
  ) {
    super('EMIT_ERROR_MARKER');
    this.name = 'EmitErrorMarker';
  }
}
```

---

### 5. debug.ts

Debug logging utilities.

```typescript
import type { EmitterLogger } from './types';

/**
 * Default console logger
 */
export const defaultLogger: EmitterLogger = {
  log: (msg, ...args) => console.log(`[Emitter] ${msg}`, ...args),
  warn: (msg, ...args) => console.warn(`[Emitter] ${msg}`, ...args),
  error: (msg, ...args) => console.error(`[Emitter] ${msg}`, ...args),
};

/**
 * Create a debug logger that only logs when enabled
 */
export function createDebugLogger(
  enabled: boolean,
  customLogger?: EmitterLogger
): EmitterLogger {
  const logger = customLogger ?? defaultLogger;

  if (!enabled) {
    return {
      log: () => {},
      warn: () => {},
      error: () => {},
    };
  }

  return logger;
}

/**
 * Debug message types
 */
export const DebugMessages = {
  subscribe: (event: string) => `Subscribed to "${event}"`,
  unsubscribe: (event: string) => `Unsubscribed from "${event}"`,
  emit: (event: string) => `Emitting "${event}"`,
  emitAsync: (event: string) => `Emitting async "${event}"`,
  clear: (event?: string) => event ? `Cleared "${event}"` : 'Cleared all',
  maxListeners: (event: string, count: number) =>
    `Possible memory leak detected. ${count} listeners for "${event}" event.`,
};
```

---

### 6. async.ts

Async emission utilities.

```typescript
import type { MaybePromise } from './types';

/**
 * Execute handlers and collect results
 * @param handlers - Array of handler functions to execute
 * @param args - Arguments to pass to handlers
 * @returns Promise resolving to array of results
 */
export async function executeHandlersAsync(
  handlers: Array<{ handler: Function; args: unknown[] }>,
  onError: (error: Error) => void
): Promise<unknown[]> {
  const results: unknown[] = [];

  for (const { handler, args } of handlers) {
    try {
      const result = handler(...args);
      // Await if it's a promise
      results.push(await Promise.resolve(result));
    } catch (error) {
      onError(error instanceof Error ? error : new Error(String(error)));
    }
  }

  return results;
}

/**
 * Execute handlers synchronously (fire and forget for async)
 */
export function executeHandlersSync(
  handlers: Array<{ handler: Function; args: unknown[] }>,
  onError: (error: Error) => void
): void {
  for (const { handler, args } of handlers) {
    try {
      const result = handler(...args);
      // If result is a promise, catch errors
      if (result && typeof result === 'object' && 'catch' in result) {
        (result as Promise<unknown>).catch(onError);
      }
    } catch (error) {
      onError(error instanceof Error ? error : new Error(String(error)));
    }
  }
}
```

---

### 7. emitter.ts

Main Emitter class implementation.

```typescript
import { HandlerStore } from './handlers';
import { matchesPattern, isWildcard, isPatternWildcard, extractPrefix } from './wildcards';
import { handleError, EmitErrorMarker } from './errors';
import { createDebugLogger, DebugMessages, defaultLogger } from './debug';
import { executeHandlersAsync, executeHandlersSync } from './async';
import type {
  EventMap,
  Unsubscribe,
  EmitterOptions,
  Handler,
  WildcardHandler,
  PatternHandler,
  EmitterLogger,
  ErrorHandling,
  DEFAULT_OPTIONS,
} from './types';

export class Emitter<TEvents extends EventMap = EventMap> {
  private store: HandlerStore<TEvents>;
  private options: Required<Omit<EmitterOptions, 'onError' | 'logger'>> & {
    onError?: (error: Error, eventName: string) => void;
    logger?: EmitterLogger;
  };
  private debugLogger: EmitterLogger;

  constructor(options?: EmitterOptions) {
    this.store = new HandlerStore();
    this.options = {
      ...DEFAULT_OPTIONS,
      ...options,
    };
    this.debugLogger = createDebugLogger(this.options.debug, this.options.logger);
  }

  // === Subscription Methods ===

  on<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): Unsubscribe;
  on(event: '*', handler: WildcardHandler): Unsubscribe;
  on(event: `${string}:*`, handler: PatternHandler): Unsubscribe;
  on(event: string, handler: Function): Unsubscribe {
    this.validateEvent(event);
    this.validateHandler(handler);

    this.store.add(event, handler);
    this.checkMaxListeners(event);
    this.debugLogger.log(DebugMessages.subscribe(event));

    return () => this.off(event as any, handler as any);
  }

  once<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): Unsubscribe;
  once(event: '*', handler: WildcardHandler): Unsubscribe;
  once(event: `${string}:*`, handler: PatternHandler): Unsubscribe;
  once(event: string, handler: Function): Unsubscribe {
    this.validateEvent(event);
    this.validateHandler(handler);

    const wrapper = (...args: unknown[]) => {
      this.store.remove(event, wrapper);
      this.store.removeOnceWrapper(handler);
      return handler(...args);
    };

    this.store.addOnceWrapper(handler, wrapper);
    this.store.add(event, wrapper);
    this.checkMaxListeners(event);
    this.debugLogger.log(DebugMessages.subscribe(event));

    return () => {
      const actualWrapper = this.store.getOnceWrapper(handler) ?? handler;
      this.store.remove(event, actualWrapper);
      this.store.removeOnceWrapper(handler);
    };
  }

  prependListener<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): Unsubscribe {
    this.validateEvent(event as string);
    this.validateHandler(handler);

    this.store.add(event as string, handler, true);
    this.checkMaxListeners(event as string);
    this.debugLogger.log(DebugMessages.subscribe(event as string));

    return () => this.off(event, handler);
  }

  prependOnceListener<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): Unsubscribe {
    this.validateEvent(event as string);
    this.validateHandler(handler);

    const wrapper = (...args: unknown[]) => {
      this.store.remove(event as string, wrapper);
      this.store.removeOnceWrapper(handler);
      return (handler as Function)(...args);
    };

    this.store.addOnceWrapper(handler, wrapper);
    this.store.add(event as string, wrapper, true);
    this.checkMaxListeners(event as string);
    this.debugLogger.log(DebugMessages.subscribe(event as string));

    return () => {
      const actualWrapper = this.store.getOnceWrapper(handler) ?? handler;
      this.store.remove(event as string, actualWrapper);
      this.store.removeOnceWrapper(handler);
    };
  }

  // === Unsubscription Methods ===

  off<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): void;
  off(event: '*', handler: WildcardHandler): void;
  off(event: `${string}:*`, handler: PatternHandler): void;
  off(event: string, handler: Function): void {
    // Also check for once wrapper
    const wrapper = this.store.getOnceWrapper(handler);
    if (wrapper) {
      this.store.remove(event, wrapper);
      this.store.removeOnceWrapper(handler);
    } else {
      this.store.remove(event, handler);
    }
    this.debugLogger.log(DebugMessages.unsubscribe(event));
  }

  offAll<K extends keyof TEvents>(event?: K): void {
    this.store.clear(event as string | undefined);
    this.debugLogger.log(DebugMessages.clear(event as string | undefined));
  }

  clear(): void {
    this.store.clear();
    this.debugLogger.log(DebugMessages.clear());
  }

  // === Emission Methods ===

  emit<K extends keyof TEvents>(event: K, payload: TEvents[K]): void {
    this.debugLogger.log(DebugMessages.emit(event as string));

    const matchingHandlers = this.store.getMatching(event as string);
    const handlersWithArgs = matchingHandlers.map(({ handler, isWildcard, pattern }) => ({
      handler,
      args: isWildcard || pattern ? [event, payload] : [payload],
    }));

    executeHandlersSync(handlersWithArgs, (error) => this.handleEmitError(error, event as string));
  }

  async emitAsync<K extends keyof TEvents>(event: K, payload: TEvents[K]): Promise<unknown[]> {
    this.debugLogger.log(DebugMessages.emitAsync(event as string));

    const matchingHandlers = this.store.getMatching(event as string);
    const handlersWithArgs = matchingHandlers.map(({ handler, isWildcard, pattern }) => ({
      handler,
      args: isWildcard || pattern ? [event, payload] : [payload],
    }));

    return executeHandlersAsync(handlersWithArgs, (error) =>
      this.handleEmitError(error, event as string)
    );
  }

  // === Inspection Methods ===

  listenerCount<K extends keyof TEvents>(event: K): number {
    return this.store.count(event as string);
  }

  listeners<K extends keyof TEvents>(event: K): Handler<TEvents[K]>[] {
    return this.store.get(event as string) as Handler<TEvents[K]>[];
  }

  eventNames(): (keyof TEvents | '*' | string)[] {
    return this.store.events();
  }

  hasListeners<K extends keyof TEvents>(event: K): boolean {
    return this.store.count(event as string) > 0;
  }

  // === Configuration Methods ===

  getMaxListeners(): number {
    return this.options.maxListeners;
  }

  setMaxListeners(n: number): this {
    this.options.maxListeners = n;
    return this;
  }

  isDebug(): boolean {
    return this.options.debug;
  }

  setDebug(enabled: boolean): this {
    this.options.debug = enabled;
    this.debugLogger = createDebugLogger(enabled, this.options.logger);
    return this;
  }

  // === Private Methods ===

  private validateEvent(event: string): void {
    if (!event || typeof event !== 'string') {
      throw new Error('Event name must be a non-empty string');
    }
  }

  private validateHandler(handler: unknown): void {
    if (typeof handler !== 'function') {
      throw new Error('Handler must be a function');
    }
  }

  private checkMaxListeners(event: string): void {
    const { maxListeners } = this.options;
    if (maxListeners > 0) {
      const count = this.store.count(event);
      if (count > maxListeners) {
        (this.options.logger ?? defaultLogger).warn(
          DebugMessages.maxListeners(event, count)
        );
      }
    }
  }

  private handleEmitError(error: Error, eventName: string): void {
    try {
      handleError(error, {
        strategy: this.options.errorHandling,
        eventName,
        customHandler: this.options.onError,
        logger: this.options.logger,
      });
    } catch (e) {
      if (e instanceof EmitErrorMarker) {
        // Emit to 'error' event, but avoid infinite loop
        if (eventName !== 'error') {
          const errorHandlers = this.store.get('error');
          if (errorHandlers.length > 0) {
            executeHandlersSync(
              errorHandlers.map((h) => ({ handler: h, args: [e.originalError] })),
              () => {} // Ignore errors in error handlers
            );
          }
        }
      } else {
        throw e;
      }
    }
  }
}
```

---

### 8. index.ts

Public exports.

```typescript
// Main exports
export { Emitter } from './emitter';
export { createEmitter } from './emitter';

// Type exports
export type {
  EventMap,
  EventHandler,
  Unsubscribe,
  MaybePromise,
} from '@oxog/types';

export type {
  EmitterOptions,
  EmitterInstance,
  EmitterLogger,
  ErrorHandling,
  Handler,
  WildcardHandler,
  PatternHandler,
} from './types';
```

---

## Handler Store Implementation Detail

The `HandlerStore` uses three separate data structures:

1. **handlers** (`Map<string, Set<Function>>`)
   - Stores regular event handlers
   - Key: event name, Value: Set of handler functions
   - O(1) lookup by event name

2. **wildcardHandlers** (`Set<WildcardHandler>`)
   - Stores global wildcard (*) handlers
   - Always included when any event is emitted

3. **patternHandlers** (`Map<string, Set<PatternHandler>>`)
   - Stores prefix pattern handlers (prefix:*)
   - Key: prefix (without :*), Value: Set of handlers
   - Matched against event names on emit

4. **onceWrappers** (`WeakMap<Function, Function>`)
   - Maps original handlers to their once wrappers
   - WeakMap allows garbage collection when handler is removed
   - Used to properly remove once handlers via off()

---

## Error Flow

```
Handler throws error
        │
        ▼
handleError(error, context)
        │
        ├─► customHandler exists? ──► Call customHandler
        │
        ├─► strategy === 'silent' ──► Return (ignore)
        │
        ├─► strategy === 'throw' ──► Re-throw error
        │
        └─► strategy === 'emit' ──► Throw EmitErrorMarker
                                            │
                                            ▼
                                   Caught by emitter
                                            │
                                            ▼
                                   Emit to 'error' event
                                   (if eventName !== 'error')
```

---

## Testing Strategy

### Unit Tests (per module)

1. **handlers.test.ts**
   - Add/remove handlers
   - Prepend functionality
   - Once wrapper mapping
   - Pattern vs wildcard detection
   - Clear functionality

2. **wildcards.test.ts**
   - matchesPattern() with various inputs
   - extractPrefix()
   - isWildcard() and isPatternWildcard()

3. **errors.test.ts**
   - Each error handling strategy
   - Custom error handler
   - EmitErrorMarker behavior

4. **debug.test.ts**
   - createDebugLogger enabled/disabled
   - Custom logger usage
   - DebugMessages format

5. **async.test.ts**
   - executeHandlersAsync with sync handlers
   - executeHandlersAsync with async handlers
   - executeHandlersSync fire-and-forget
   - Error handling in both

6. **emitter.test.ts**
   - All public methods
   - Event name validation
   - Handler validation
   - Max listeners warning
   - Integration with all modules

### Integration Tests

1. **full-usage.test.ts** - Complete usage scenarios
2. **memory-leaks.test.ts** - Verify cleanup
3. **edge-cases.test.ts** - Edge case handling
