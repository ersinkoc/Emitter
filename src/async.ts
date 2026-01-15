/**
 * @oxog/emitter - Async Execution
 * @packageDocumentation
 */

import type { AnyFunction } from './types';

/**
 * Handler execution entry.
 */
export interface HandlerExecution {
  /** The handler function to execute */
  handler: AnyFunction;
  /** Arguments to pass to the handler */
  args: unknown[];
}

/**
 * Execute handlers asynchronously and collect results.
 * Waits for all handlers to complete before returning.
 *
 * @param handlers - Array of handlers to execute
 * @param onError - Error callback
 * @returns Promise resolving to array of results
 *
 * @example
 * ```typescript
 * const results = await executeHandlersAsync(
 *   [{ handler: async (x) => x * 2, args: [5] }],
 *   (error) => console.error(error)
 * );
 * // results = [10]
 * ```
 */
export async function executeHandlersAsync(
  handlers: HandlerExecution[],
  onError: (error: Error) => void
): Promise<unknown[]> {
  const results: unknown[] = [];

  for (const { handler, args } of handlers) {
    try {
      const result = handler(...args);
      // Await if it's a promise, otherwise just use the value
      results.push(await Promise.resolve(result));
    } catch (error) {
      onError(error instanceof Error ? error : new Error(String(error)));
    }
  }

  return results;
}

/**
 * Execute handlers synchronously (fire and forget for async).
 * Does not wait for async handlers to complete.
 *
 * @param handlers - Array of handlers to execute
 * @param onError - Error callback
 *
 * @example
 * ```typescript
 * executeHandlersSync(
 *   [{ handler: (x) => console.log(x), args: ['hello'] }],
 *   (error) => console.error(error)
 * );
 * // Logs: hello
 * ```
 */
export function executeHandlersSync(
  handlers: HandlerExecution[],
  onError: (error: Error) => void
): void {
  for (const { handler, args } of handlers) {
    try {
      const result = handler(...args);
      // If result is a promise, catch errors but don't wait
      if (result && typeof result === 'object' && 'catch' in result) {
        (result as Promise<unknown>).catch((e: unknown) => {
          onError(e instanceof Error ? e : new Error(String(e)));
        });
      }
    } catch (error) {
      onError(error instanceof Error ? error : new Error(String(error)));
    }
  }
}
