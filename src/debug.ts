/**
 * @oxog/emitter - Debug Logging
 * @packageDocumentation
 */

import type { EmitterLogger } from './types';

/**
 * Default console logger with [Emitter] prefix.
 *
 * @example
 * ```typescript
 * defaultLogger.log('Subscribed to event');
 * // Output: [Emitter] Subscribed to event
 * ```
 */
export const defaultLogger: EmitterLogger = {
  log: (msg, ...args) => console.log(`[Emitter] ${msg}`, ...args),
  warn: (msg, ...args) => console.warn(`[Emitter] ${msg}`, ...args),
  error: (msg, ...args) => console.error(`[Emitter] ${msg}`, ...args),
};

/**
 * No-op logger that does nothing.
 * Used when debug mode is disabled.
 */
const noopLogger: EmitterLogger = {
  log: () => {},
  warn: () => {},
  error: () => {},
};

/**
 * Create a debug logger that only logs when enabled.
 *
 * @param enabled - Whether debug mode is enabled
 * @param customLogger - Optional custom logger
 * @returns Logger instance
 *
 * @example
 * ```typescript
 * const logger = createDebugLogger(true);
 * logger.log('This will be logged');
 *
 * const silentLogger = createDebugLogger(false);
 * silentLogger.log('This will NOT be logged');
 * ```
 */
export function createDebugLogger(
  enabled: boolean,
  customLogger?: EmitterLogger
): EmitterLogger {
  if (!enabled) {
    return noopLogger;
  }
  return customLogger ?? defaultLogger;
}

/**
 * Debug message templates.
 * Provides consistent messaging across the emitter.
 */
export const DebugMessages = {
  /**
   * Message for subscribing to an event.
   */
  subscribe: (event: string): string => `Subscribed to "${event}"`,

  /**
   * Message for unsubscribing from an event.
   */
  unsubscribe: (event: string): string => `Unsubscribed from "${event}"`,

  /**
   * Message for emitting an event.
   */
  emit: (event: string): string => `Emitting "${event}"`,

  /**
   * Message for async emitting an event.
   */
  emitAsync: (event: string): string => `Emitting async "${event}"`,

  /**
   * Message for clearing handlers.
   */
  clear: (event?: string): string =>
    event ? `Cleared handlers for "${event}"` : 'Cleared all handlers',

  /**
   * Warning message for exceeding max listeners.
   */
  maxListeners: (event: string, count: number): string =>
    `Possible memory leak detected. ${count} listeners for "${event}" event.`,
};
