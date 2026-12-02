/**
 * @oxog/emitter - Emitter Implementation
 * @packageDocumentation
 */

import { HandlerStore, type OnceWrapper } from './handlers';
import { handleError, EmitErrorMarker } from './errors';
import { createDebugLogger, DebugMessages, defaultLogger } from './debug';
import { executeHandlersAsync, executeHandlersParallel, executeHandlersSync } from './async';
import type {
  EventMap,
  Unsubscribe,
  EmitterOptions,
  EmitterInstance,
  Handler,
  WildcardHandler,
  PatternHandler,
  EmitterLogger,
  AnyFunction,
} from './types';

/**
 * Internal options type with resolved defaults.
 */
interface ResolvedOptions {
  errorHandling: 'emit' | 'throw' | 'silent';
  maxListeners: number;
  debug: boolean;
  onError: ((error: Error, eventName: string) => void) | undefined;
  logger: EmitterLogger | undefined;
}

/**
 * Type-safe event emitter class.
 *
 * Supports:
 * - Typed events with full TypeScript support
 * - Wildcard patterns (`*`, `prefix:*`)
 * - Async emission with `emitAsync`
 * - Configurable error handling
 * - Memory leak detection
 *
 * @typeParam TEvents - The event map type
 *
 * @example Basic Usage
 * ```typescript
 * interface MyEvents {
 *   'message': string;
 *   'user:login': { userId: string };
 * }
 *
 * const emitter = new Emitter<MyEvents>();
 *
 * emitter.on('message', (msg) => console.log(msg));
 * emitter.emit('message', 'Hello!');
 * ```
 *
 * @example Extending
 * ```typescript
 * class MyService extends Emitter<MyEvents> {
 *   doSomething() {
 *     this.emit('message', 'Done!');
 *   }
 * }
 * ```
 */
export class Emitter<TEvents extends object = EventMap> implements EmitterInstance<TEvents> {
  /** Type-only marker for event map inference; see {@link EmitterInstance}. Never set. */
  declare readonly '~events'?: (events: Partial<TEvents>) => void;

  /** Handler storage */
  private store: HandlerStore;

  /** Resolved options */
  private options: ResolvedOptions;

  /** Debug logger instance */
  private debugLogger: EmitterLogger;

  /** Event names that already triggered the max-listeners warning */
  private warnedEvents = new Set<string>();

  /**
   * Create a new Emitter instance.
   *
   * @param options - Configuration options
   *
   * @example
   * ```typescript
   * const emitter = new Emitter({
   *   errorHandling: 'emit',
   *   maxListeners: 20,
   *   debug: true,
   * });
   * ```
   */
  constructor(options?: EmitterOptions) {
    this.store = new HandlerStore();
    this.options = {
      errorHandling: options?.errorHandling ?? 'emit',
      maxListeners: options?.maxListeners ?? 10,
      debug: options?.debug ?? false,
      onError: options?.onError,
      logger: options?.logger,
    };
    this.debugLogger = createDebugLogger(this.options.debug, this.options.logger);
  }

  // ============================================================
  // Subscription Methods
  // ============================================================

  /**
   * Subscribe to an event.
   *
   * @param event - Event name, `*` for all events, or `prefix:*` for pattern
   * @param handler - Handler function
   * @returns Unsubscribe function
   *
   * @example Regular event
   * ```typescript
   * const unsubscribe = emitter.on('message', (msg) => {
   *   console.log(msg);
   * });
   * // Later: unsubscribe();
   * ```
   *
   * @example Wildcard
   * ```typescript
   * emitter.on('*', (eventName, payload) => {
   *   console.log(`Event: ${eventName}`, payload);
   * });
   * ```
   *
   * @example Pattern
   * ```typescript
   * emitter.on('user:*', (eventName, payload) => {
   *   console.log(`User event: ${eventName}`, payload);
   * });
   * ```
   */
  on(event: '*', handler: WildcardHandler): Unsubscribe;
  on(event: `${string}:*`, handler: PatternHandler): Unsubscribe;
  on<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): Unsubscribe;
  on(event: string, handler: AnyFunction): Unsubscribe {
    this.validateEvent(event);
    this.validateHandler(handler);

    const entry = this.store.add(event, handler);
    this.checkMaxListeners(event);
    this.debugLogger.log(DebugMessages.subscribe(event));

    return this.unsubscriber(event, entry);
  }

  /**
   * Subscribe to an event once.
   * Handler is automatically removed after first emission.
   *
   * @param event - Event name, `*` for all events, or `prefix:*` for pattern
   * @param handler - Handler function
   * @returns Unsubscribe function
   *
   * @example
   * ```typescript
   * emitter.once('message', (msg) => {
   *   console.log('First message:', msg);
   *   // Handler is automatically removed after this
   * });
   * ```
   */
  once(event: '*', handler: WildcardHandler): Unsubscribe;
  once(event: `${string}:*`, handler: PatternHandler): Unsubscribe;
  once<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): Unsubscribe;
  once(event: string, handler: AnyFunction): Unsubscribe {
    this.validateEvent(event);
    this.validateHandler(handler);

    // `fired` guards against a second call from an emit that snapshotted the
    // handlers before this wrapper removed itself (re-entrant emit, or an
    // overlapping emitAsync()).
    let fired = false;
    const wrapper: OnceWrapper = (...args: unknown[]) => {
      if (fired) return undefined;
      fired = true;
      this.store.remove(event, wrapper);
      return handler(...args) as unknown;
    };
    wrapper.listener = handler;

    this.store.add(event, wrapper);
    this.checkMaxListeners(event);
    this.debugLogger.log(DebugMessages.subscribe(event));

    return () => {
      this.store.remove(event, wrapper);
    };
  }

  /**
   * Add handler to the beginning of the listener queue.
   *
   * @param event - Event name
   * @param handler - Handler function
   * @returns Unsubscribe function
   *
   * @example
   * ```typescript
   * emitter.on('message', () => console.log('Second'));
   * emitter.prependListener('message', () => console.log('First'));
   * emitter.emit('message', 'Hi');
   * // Output: First, Second
   * ```
   */
  prependListener(event: '*', handler: WildcardHandler): Unsubscribe;
  prependListener(event: `${string}:*`, handler: PatternHandler): Unsubscribe;
  prependListener<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): Unsubscribe;
  prependListener(event: string, handler: AnyFunction): Unsubscribe {
    this.validateEvent(event);
    this.validateHandler(handler);

    const entry = this.store.add(event, handler, true);
    this.checkMaxListeners(event);
    this.debugLogger.log(DebugMessages.subscribe(event));

    return this.unsubscriber(event, entry);
  }

  /**
   * Add once-handler to the beginning of the listener queue.
   *
   * @param event - Event name
   * @param handler - Handler function
   * @returns Unsubscribe function
   *
   * @example
   * ```typescript
   * emitter.prependOnceListener('message', () => {
   *   console.log('Runs first, only once');
   * });
   * ```
   */
  prependOnceListener(event: '*', handler: WildcardHandler): Unsubscribe;
  prependOnceListener(event: `${string}:*`, handler: PatternHandler): Unsubscribe;
  prependOnceListener<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): Unsubscribe;
  prependOnceListener(event: string, handler: AnyFunction): Unsubscribe {
    this.validateEvent(event);
    this.validateHandler(handler);

    // `fired` guards against a second call from an emit that snapshotted the
    // handlers before this wrapper removed itself (re-entrant emit, or an
    // overlapping emitAsync()).
    let fired = false;
    const wrapper: OnceWrapper = (...args: unknown[]) => {
      if (fired) return undefined;
      fired = true;
      this.store.remove(event, wrapper);
      return handler(...args) as unknown;
    };
    wrapper.listener = handler;

    this.store.add(event, wrapper, true);
    this.checkMaxListeners(event);
    this.debugLogger.log(DebugMessages.subscribe(event));

    return () => {
      this.store.remove(event, wrapper);
    };
  }

  // ============================================================
  // Unsubscription Methods
  // ============================================================

  /**
   * Remove a specific handler from an event.
   *
   * @param event - Event name
   * @param handler - Handler to remove
   *
   * @example
   * ```typescript
   * const handler = (msg) => console.log(msg);
   * emitter.on('message', handler);
   * emitter.off('message', handler);
   * ```
   */
  off(event: '*', handler: WildcardHandler): void;
  off(event: `${string}:*`, handler: PatternHandler): void;
  off<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): void;
  off(event: string, handler: AnyFunction): void {
    // Check for once wrapper first
    // Removes the most recent registration of `handler`, including `once` wrappers.
    this.store.remove(event, handler);
    this.debugLogger.log(DebugMessages.unsubscribe(event));
  }

  /**
   * Alias for `on`. Node.js EventEmitter compatibility.
   *
   * @param event - Event name
   * @param handler - Handler function
   * @returns Unsubscribe function
   */
  addListener(event: '*', handler: WildcardHandler): Unsubscribe;
  addListener(event: `${string}:*`, handler: PatternHandler): Unsubscribe;
  addListener<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): Unsubscribe;
  addListener(event: string, handler: AnyFunction): Unsubscribe {
    return this.on(event as keyof TEvents, handler as Handler<TEvents[keyof TEvents]>);
  }

  /**
   * Alias for `off`. Node.js EventEmitter compatibility.
   *
   * @param event - Event name
   * @param handler - Handler to remove
   */
  removeListener(event: '*', handler: WildcardHandler): void;
  removeListener(event: `${string}:*`, handler: PatternHandler): void;
  removeListener<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): void;
  removeListener(event: string, handler: AnyFunction): void {
    this.off(event as keyof TEvents, handler as Handler<TEvents[keyof TEvents]>);
  }

  /**
   * Alias for `offAll`. Node.js EventEmitter compatibility.
   *
   * @param event - Optional event name. If omitted, removes all handlers.
   */
  removeAllListeners<K extends keyof TEvents>(event?: K): void {
    this.offAll(event);
  }

  /**
   * Remove all handlers for an event.
   *
   * @param event - Optional event name. If omitted, removes all handlers.
   *
   * @example
   * ```typescript
   * emitter.offAll('message'); // Remove all 'message' handlers
   * emitter.offAll();          // Remove ALL handlers
   * ```
   */
  offAll<K extends keyof TEvents>(event?: K): void {
    this.store.clear(event as string | undefined);
    if (event === undefined) {
      this.warnedEvents.clear();
    } else {
      this.warnedEvents.delete(event as string);
    }
    this.debugLogger.log(DebugMessages.clear(event as string | undefined));
  }

  /**
   * Remove all handlers for all events.
   * Alias for `offAll()`.
   *
   * @example
   * ```typescript
   * emitter.clear();
   * ```
   */
  clear(): void {
    this.store.clear();
    this.warnedEvents.clear();
    this.debugLogger.log(DebugMessages.clear());
  }

  // ============================================================
  // Emission Methods
  // ============================================================

  /**
   * Emit an event synchronously.
   * Does not wait for async handlers.
   *
   * @param event - Event name
   * @param payload - Event payload
   *
   * @example
   * ```typescript
   * emitter.emit('message', 'Hello!');
   * emitter.emit('user:login', { userId: '123' });
   * ```
   */
  emit<K extends keyof TEvents>(event: K, payload: TEvents[K]): void {
    this.debugLogger.log(DebugMessages.emit(event as string));

    const matchingHandlers = this.store.getMatching(event as string);
    const handlersWithArgs = matchingHandlers.map(({ handler, isWildcard, pattern }) => ({
      handler,
      args: isWildcard || pattern ? [event, payload] : [payload],
    }));

    executeHandlersSync(
      handlersWithArgs,
      (error) => this.handleEmitError(error, event as string),
      (error) => this.handleLateEmitError(error, event as string)
    );
  }

  /**
   * Emit an event and wait for all handlers to complete (sequential).
   * Handlers are executed one after another (waterfall pattern).
   *
   * @param event - Event name
   * @param payload - Event payload
   * @returns Promise resolving to array of handler results
   *
   * @example
   * ```typescript
   * emitter.on('save', async (data) => {
   *   await saveToDatabase(data);
   *   return 'saved';
   * });
   *
   * const results = await emitter.emitAsync('save', { id: 1 });
   * // results = ['saved']
   * ```
   */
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

  /**
   * Emit an event and run all handlers in parallel.
   * All handlers start immediately and run concurrently.
   * Results are returned in the original handler registration order.
   *
   * @param event - Event name
   * @param payload - Event payload
   * @returns Promise resolving to array of handler results
   *
   * @example
   * ```typescript
   * // With 3 handlers each taking 100ms, this completes in ~100ms
   * emitter.on('notify', async (data) => {
   *   await sendEmail(data);
   *   return 'email';
   * });
   * emitter.on('notify', async (data) => {
   *   await sendSMS(data);
   *   return 'sms';
   * });
   *
   * const results = await emitter.emitParallel('notify', { userId: '123' });
   * // results = ['email', 'sms'] - completed in parallel
   * ```
   */
  async emitParallel<K extends keyof TEvents>(event: K, payload: TEvents[K]): Promise<unknown[]> {
    this.debugLogger.log(DebugMessages.emitAsync(event as string));

    const matchingHandlers = this.store.getMatching(event as string);
    const handlersWithArgs = matchingHandlers.map(({ handler, isWildcard, pattern }) => ({
      handler,
      args: isWildcard || pattern ? [event, payload] : [payload],
    }));

    return executeHandlersParallel(handlersWithArgs, (error) =>
      this.handleEmitError(error, event as string)
    );
  }

  // ============================================================
  // Inspection Methods
  // ============================================================

  /**
   * Get the number of listeners for an event.
   *
   * @param event - Event name
   * @returns Number of listeners
   *
   * @example
   * ```typescript
   * emitter.on('message', handler1);
   * emitter.on('message', handler2);
   * emitter.listenerCount('message'); // 2
   * ```
   */
  listenerCount<K extends keyof TEvents>(event: K | '*' | `${string}:*`): number {
    return this.store.count(event as string);
  }

  /**
   * Get all listeners for an event.
   *
   * @param event - Event name
   * @returns Array of handler functions
   *
   * @example
   * ```typescript
   * const handlers = emitter.listeners('message');
   * ```
   */
  listeners<K extends keyof TEvents>(event: K): Handler<TEvents[K]>[] {
    return this.store
      .get(event as string)
      .map((handler) => (handler as OnceWrapper).listener ?? handler) as Handler<TEvents[K]>[];
  }

  /**
   * Get all event names that have listeners.
   *
   * @returns Array of event names
   *
   * @example
   * ```typescript
   * emitter.on('message', handler);
   * emitter.on('user:login', handler);
   * emitter.eventNames(); // ['message', 'user:login']
   * ```
   */
  // eslint-disable-next-line @typescript-eslint/no-redundant-type-constituents -- documents the '*' wildcard
  eventNames(): (keyof TEvents | '*' | string)[] {
    return this.store.events();
  }

  /**
   * Check if an event has any listeners.
   *
   * @param event - Event name
   * @returns True if event has listeners
   *
   * @example
   * ```typescript
   * emitter.hasListeners('message'); // false
   * emitter.on('message', handler);
   * emitter.hasListeners('message'); // true
   * ```
   */
  hasListeners<K extends keyof TEvents>(event: K | '*' | `${string}:*`): boolean {
    return this.store.count(event as string) > 0;
  }

  // ============================================================
  // Configuration Methods
  // ============================================================

  /**
   * Get the current max listeners limit.
   *
   * @returns Max listeners value
   *
   * @example
   * ```typescript
   * emitter.getMaxListeners(); // 10 (default)
   * ```
   */
  getMaxListeners(): number {
    return this.options.maxListeners;
  }

  /**
   * Set the max listeners limit.
   *
   * @param n - New limit (0 to disable warning)
   * @returns this for chaining
   *
   * @example
   * ```typescript
   * emitter.setMaxListeners(50);
   * emitter.setMaxListeners(0); // Disable warning
   * ```
   */
  setMaxListeners(n: number): this {
    this.options.maxListeners = n;
    return this;
  }

  /**
   * Check if debug mode is enabled.
   *
   * @returns True if debug mode is enabled
   *
   * @example
   * ```typescript
   * emitter.isDebug(); // false (default)
   * ```
   */
  isDebug(): boolean {
    return this.options.debug;
  }

  /**
   * Enable or disable debug mode.
   *
   * @param enabled - Whether to enable debug mode
   * @returns this for chaining
   *
   * @example
   * ```typescript
   * emitter.setDebug(true);
   * emitter.emit('message', 'Hi');
   * // [Emitter] Emitting "message"
   * ```
   */
  setDebug(enabled: boolean): this {
    this.options.debug = enabled;
    this.debugLogger = createDebugLogger(enabled, this.options.logger);
    return this;
  }

  // ============================================================
  // Private Methods
  // ============================================================

  /**
   * Unsubscribe function bound to one registration: it removes exactly that entry
   * (not the most recent registration of the same function), and only once.
   */
  private unsubscriber(event: string, entry: object): Unsubscribe {
    return () => {
      if (this.store.removeEntry(event, entry)) {
        this.debugLogger.log(DebugMessages.unsubscribe(event));
      }
    };
  }

  /**
   * Validate event name.
   * @throws Error if event is invalid
   */
  private validateEvent(event: string): void {
    if (!event || typeof event !== 'string') {
      throw new Error('Event name must be a non-empty string');
    }
  }

  /**
   * Validate handler function.
   * @throws Error if handler is invalid
   */
  private validateHandler(handler: unknown): void {
    if (typeof handler !== 'function') {
      throw new Error('Handler must be a function');
    }
  }

  /**
   * Check and warn if max listeners exceeded.
   */
  private checkMaxListeners(event: string): void {
    const { maxListeners } = this.options;
    if (maxListeners > 0 && !this.warnedEvents.has(event)) {
      const count = this.store.count(event);
      if (count > maxListeners) {
        // Warn once per event name (like Node's EventEmitter), not for every extra listener.
        this.warnedEvents.add(event);
        const logger = this.options.logger ?? defaultLogger;
        logger.warn(DebugMessages.maxListeners(event, count));
      }
    }
  }

  /**
   * Handle errors during emission.
   */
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
        this.dispatchError(e.originalError, eventName);
      } else {
        throw e;
      }
    }
  }

  /**
   * Handle a rejection from an async handler started by the synchronous `emit()`.
   *
   * `emit()` has already returned, so the error cannot be thrown to its caller: with
   * `errorHandling: 'throw'` it is passed to `'error'` listeners (or logged) as in
   * `'emit'` mode. This runs inside a promise callback and must never throw, or the
   * rejection would become an unhandled rejection that terminates Node.
   */
  private handleLateEmitError(error: Error, eventName: string): void {
    try {
      if (this.options.errorHandling === 'throw' && !this.options.onError) {
        this.dispatchError(error, eventName);
      } else {
        this.handleEmitError(error, eventName);
      }
    } catch (fatal) {
      defaultLogger.error(`Error while handling a rejected '${eventName}' handler:`, fatal);
    }
  }

  /**
   * Pass an error to 'error' listeners (never re-entering 'error' itself). Without a
   * listener, log the error instead of dropping it silently.
   */
  private dispatchError(error: Error, eventName: string): void {
    const report = (unhandled: Error, detail: string): void => {
      (this.options.logger ?? defaultLogger).error(detail, unhandled);
    };
    const errorHandlers = eventName === 'error' ? [] : this.store.get('error');
    if (errorHandlers.length > 0) {
      executeHandlersSync(
        errorHandlers.map((h) => ({ handler: h, args: [error] })),
        (handlerError) =>
          report(handlerError, `Error in 'error' handler while handling '${eventName}':`)
      );
    } else {
      report(error, `Unhandled error in '${eventName}' handler:`);
    }
  }
}

/**
 * Create a new typed event emitter.
 *
 * Factory function alternative to `new Emitter()`.
 *
 * @typeParam TEvents - The event map type
 * @param options - Configuration options
 * @returns Emitter instance
 *
 * @example
 * ```typescript
 * interface MyEvents {
 *   'message': string;
 *   'error': Error;
 * }
 *
 * const emitter = createEmitter<MyEvents>();
 *
 * emitter.on('message', (msg) => {
 *   console.log(msg); // msg is typed as string
 * });
 *
 * emitter.emit('message', 'Hello!');
 * ```
 *
 * @example With options
 * ```typescript
 * const emitter = createEmitter<MyEvents>({
 *   errorHandling: 'throw',
 *   maxListeners: 50,
 *   debug: true,
 * });
 * ```
 */
export function createEmitter<TEvents extends object = EventMap>(
  options?: EmitterOptions
): Emitter<TEvents> {
  return new Emitter<TEvents>(options);
}
