/**
 * @oxog/emitter - Error Handling
 * @packageDocumentation
 */

import type { ErrorHandling, EmitterLogger } from './types';

/**
 * Error handler context.
 */
export interface ErrorContext {
  /** Error handling strategy */
  strategy: ErrorHandling;
  /** Name of the event that caused the error */
  eventName: string;
  /** Custom error handler function */
  customHandler?: ((error: Error, eventName: string) => void) | undefined;
  /** Logger for error output */
  logger?: EmitterLogger | undefined;
}

/**
 * Marker class to indicate error should be emitted.
 * Used internally to signal that an error should be
 * re-emitted to the 'error' event.
 *
 * @internal
 */
export class EmitErrorMarker extends Error {
  /**
   * Creates a new EmitErrorMarker.
   *
   * @param originalError - The original error that occurred
   * @param eventName - The event where the error occurred
   */
  constructor(
    public readonly originalError: Error,
    public readonly eventName: string
  ) {
    super('EMIT_ERROR_MARKER');
    this.name = 'EmitErrorMarker';
  }
}

/**
 * Handle an error according to the configured strategy.
 *
 * @param error - The error that occurred
 * @param context - Error handling context
 *
 * @throws {Error} If strategy is 'throw'
 * @throws {EmitErrorMarker} If strategy is 'emit'
 *
 * @example
 * ```typescript
 * try {
 *   handler(payload);
 * } catch (e) {
 *   handleError(e, {
 *     strategy: 'emit',
 *     eventName: 'message',
 *   });
 * }
 * ```
 */
export function handleError(error: Error, context: ErrorContext): void {
  const { strategy, eventName, customHandler, logger } = context;

  // Custom handler takes precedence
  if (customHandler) {
    // If custom handler throws (or an async one rejects), log it
    const logFailure = (e: unknown): void => {
      const log = logger ?? console;
      log.error('[Emitter] Error in custom error handler:', e);
    };
    try {
      const result: unknown = customHandler(error, eventName);
      if (result && typeof (result as PromiseLike<unknown>).then === 'function') {
        (result as PromiseLike<unknown>).then(undefined, logFailure);
      }
    } catch (e) {
      logFailure(e);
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
      // Signal that error should be emitted to 'error' event
      throw new EmitErrorMarker(error, eventName);
  }
}

/**
 * Convert unknown error to Error instance.
 *
 * @param error - Unknown error value
 * @returns Error instance
 *
 * @example
 * ```typescript
 * try {
 *   throw 'string error';
 * } catch (e) {
 *   const error = toError(e); // Error('string error')
 * }
 * ```
 */
export function toError(error: unknown): Error {
  // `instanceof` throws for a revoked proxy and String() for a null-prototype object or
  // a throwing toString(); this runs in catch blocks and promise callbacks, where a throw
  // would escape the error strategy (or become an unhandled rejection).
  let message: string;
  try {
    if (error instanceof Error) {
      return error;
    }
    message = String(error);
  } catch {
    message = 'Non-error value thrown (could not be converted to a string)';
  }
  return new Error(message);
}
