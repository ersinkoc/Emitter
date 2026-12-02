/**
 * @oxog/emitter - Type Definitions
 * @packageDocumentation
 */

// ============================================================
// Types from @oxog/types (re-exported for convenience)
// ============================================================

/**
 * Event map interface - defines the shape of events.
 * Keys are event names, values are payload types.
 *
 * @example
 * ```typescript
 * interface MyEvents extends EventMap {
 *   'user:login': { userId: string };
 *   'message': string;
 * }
 * ```
 */
export type EventMap = Record<string, unknown>;

/**
 * Event handler function type.
 *
 * @typeParam T - The event payload type
 */
export type EventHandler<T = unknown> = (payload: T) => MaybePromise<unknown>;

/**
 * Unsubscribe function type - call to remove subscription.
 */
export type Unsubscribe = () => void;

/**
 * Type that can be either sync or async.
 */
export type MaybePromise<T> = T | Promise<T>;

/**
 * Generic function type for internal use.
 * Used for handler storage where we need to accept any function signature.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyFunction = (...args: any[]) => any;

// ============================================================
// Package-specific types
// ============================================================

/**
 * Error handling strategy.
 *
 * - `'emit'` - Emit errors as 'error' event (default)
 * - `'throw'` - Re-throw errors to caller
 * - `'silent'` - Silently ignore errors
 */
export type ErrorHandling = 'emit' | 'throw' | 'silent';

/**
 * Handler for regular events.
 *
 * @typeParam T - The event payload type
 *
 * @example
 * ```typescript
 * const handler: Handler<string> = (payload) => {
 *   console.log(payload); // payload is string
 * };
 * ```
 */
export type Handler<T> = (payload: T) => MaybePromise<unknown>;

/**
 * Handler for wildcard events (*).
 * Receives event name and payload.
 *
 * @example
 * ```typescript
 * const handler: WildcardHandler = (eventName, payload) => {
 *   console.log(`Event: ${eventName}`, payload);
 * };
 * ```
 */
export type WildcardHandler = (eventName: string, payload: unknown) => MaybePromise<unknown>;

/**
 * Handler for pattern events (prefix:*).
 * Receives event name and payload.
 *
 * @example
 * ```typescript
 * const handler: PatternHandler = (eventName, payload) => {
 *   // eventName matches 'user:*' pattern
 *   console.log(`User event: ${eventName}`, payload);
 * };
 * ```
 */
export type PatternHandler = (eventName: string, payload: unknown) => MaybePromise<unknown>;

/**
 * Logger interface for debug mode.
 *
 * @example
 * ```typescript
 * const customLogger: EmitterLogger = {
 *   log: (msg, ...args) => myLogger.info(msg, ...args),
 *   warn: (msg, ...args) => myLogger.warn(msg, ...args),
 *   error: (msg, ...args) => myLogger.error(msg, ...args),
 * };
 * ```
 */
export interface EmitterLogger {
  log(message: string, ...args: unknown[]): void;
  warn(message: string, ...args: unknown[]): void;
  error(message: string, ...args: unknown[]): void;
}

/**
 * Emitter configuration options.
 *
 * @example
 * ```typescript
 * const options: EmitterOptions = {
 *   errorHandling: 'emit',
 *   maxListeners: 20,
 *   debug: true,
 * };
 * ```
 */
export interface EmitterOptions {
  /**
   * Error handling strategy.
   * @default 'emit'
   */
  errorHandling?: ErrorHandling;

  /**
   * Custom error handler. Overrides errorHandling strategy.
   */
  onError?: (error: Error, eventName: string) => void;

  /**
   * Maximum number of listeners per event before warning.
   * Set to 0 to disable warning.
   * @default 10
   */
  maxListeners?: number;

  /**
   * Enable debug logging.
   * @default false
   */
  debug?: boolean;

  /**
   * Custom logger for debug mode.
   */
  logger?: EmitterLogger;
}

/**
 * Emitter instance interface.
 * Defines all methods available on an emitter.
 *
 * @typeParam TEvents - The event map type
 */
export interface EmitterInstance<TEvents extends object> {
  /**
   * Type-only marker, never set at runtime. It lets TypeScript infer the event map from an
   * annotation: without it, `const e: EmitterInstance<EventMap> = createEmitter()` inferred
   * `{ [x: string]: {} }` from the `keyof TEvents` constraints and did not compile.
   */
  '~events'?(events: Partial<TEvents>): void;

  // === Subscription Methods ===

  /**
   * Subscribe to an event.
   * @param event - Event name
   * @param handler - Handler function
   * @returns Unsubscribe function
   */
  on(event: '*', handler: WildcardHandler): Unsubscribe;
  on(event: `${string}:*`, handler: PatternHandler): Unsubscribe;
  on<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): Unsubscribe;

  /**
   * Subscribe to an event once (auto-unsubscribe after first emit).
   * @param event - Event name
   * @param handler - Handler function
   * @returns Unsubscribe function
   */
  once(event: '*', handler: WildcardHandler): Unsubscribe;
  once(event: `${string}:*`, handler: PatternHandler): Unsubscribe;
  once<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): Unsubscribe;

  /**
   * Add handler to the beginning of the listener queue.
   * @param event - Event name
   * @param handler - Handler function
   * @returns Unsubscribe function
   */
  prependListener(event: '*', handler: WildcardHandler): Unsubscribe;
  prependListener(event: `${string}:*`, handler: PatternHandler): Unsubscribe;
  prependListener<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): Unsubscribe;

  /**
   * Add once-handler to the beginning of the listener queue.
   * @param event - Event name
   * @param handler - Handler function
   * @returns Unsubscribe function
   */
  prependOnceListener(event: '*', handler: WildcardHandler): Unsubscribe;
  prependOnceListener(event: `${string}:*`, handler: PatternHandler): Unsubscribe;
  prependOnceListener<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): Unsubscribe;

  // === Unsubscription Methods ===

  /**
   * Remove a specific handler from an event.
   * @param event - Event name
   * @param handler - Handler to remove
   */
  off(event: '*', handler: WildcardHandler): void;
  off(event: `${string}:*`, handler: PatternHandler): void;
  off<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): void;

  /**
   * Alias for `on`. Node.js EventEmitter compatibility.
   * @param event - Event name
   * @param handler - Handler function
   * @returns Unsubscribe function
   */
  addListener(event: '*', handler: WildcardHandler): Unsubscribe;
  addListener(event: `${string}:*`, handler: PatternHandler): Unsubscribe;
  addListener<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): Unsubscribe;

  /**
   * Alias for `off`. Node.js EventEmitter compatibility.
   * @param event - Event name
   * @param handler - Handler to remove
   */
  removeListener(event: '*', handler: WildcardHandler): void;
  removeListener(event: `${string}:*`, handler: PatternHandler): void;
  removeListener<K extends keyof TEvents>(event: K, handler: Handler<TEvents[K]>): void;

  /**
   * Alias for `offAll`. Node.js EventEmitter compatibility.
   * @param event - Optional event name. If omitted, removes all handlers.
   */
  removeAllListeners<K extends keyof TEvents>(event?: K): void;

  /**
   * Remove all handlers for an event.
   * @param event - Optional event name. If omitted, removes all handlers.
   */
  offAll<K extends keyof TEvents>(event?: K): void;

  /**
   * Remove all handlers for all events.
   */
  clear(): void;

  // === Emission Methods ===

  /**
   * Emit an event synchronously.
   * @param event - Event name
   * @param payload - Event payload
   */
  emit<K extends keyof TEvents>(event: K, payload: TEvents[K]): void;

  /**
   * Emit an event and wait for all handlers to complete (sequential).
   * @param event - Event name
   * @param payload - Event payload
   * @returns Promise resolving to array of handler results
   */
  emitAsync<K extends keyof TEvents>(event: K, payload: TEvents[K]): Promise<unknown[]>;

  /**
   * Emit an event and run all handlers in parallel.
   * @param event - Event name
   * @param payload - Event payload
   * @returns Promise resolving to array of handler results
   */
  emitParallel<K extends keyof TEvents>(event: K, payload: TEvents[K]): Promise<unknown[]>;

  // === Inspection Methods ===

  /**
   * Get the number of listeners for an event.
   * @param event - Event name
   */
  listenerCount<K extends keyof TEvents>(event: K | '*' | `${string}:*`): number;

  /**
   * Get all listeners for an event.
   * @param event - Event name
   */
  listeners<K extends keyof TEvents>(event: K): Handler<TEvents[K]>[];

  /**
   * Get all event names that have listeners.
   */
  // eslint-disable-next-line @typescript-eslint/no-redundant-type-constituents -- documents the '*' wildcard
  eventNames(): (keyof TEvents | '*' | string)[];

  /**
   * Check if an event has any listeners.
   * @param event - Event name
   */
  hasListeners<K extends keyof TEvents>(event: K | '*' | `${string}:*`): boolean;

  // === Configuration Methods ===

  /**
   * Get the current max listeners limit.
   */
  getMaxListeners(): number;

  /**
   * Set the max listeners limit.
   * @param n - New limit (0 to disable)
   * @returns this for chaining
   */
  setMaxListeners(n: number): this;

  /**
   * Check if debug mode is enabled.
   */
  isDebug(): boolean;

  /**
   * Enable or disable debug mode.
   * @param enabled - Whether to enable debug mode
   * @returns this for chaining
   */
  setDebug(enabled: boolean): this;
}

/**
 * Default emitter options.
 */
export const DEFAULT_OPTIONS: Required<
  Pick<EmitterOptions, 'errorHandling' | 'maxListeners' | 'debug'>
> = {
  errorHandling: 'emit',
  maxListeners: 10,
  debug: false,
};
