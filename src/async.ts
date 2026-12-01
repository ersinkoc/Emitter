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
 * Execute handlers asynchronously in sequence (waterfall).
 * Each handler waits for the previous one to complete.
 *
 * @param handlers - Array of handlers to execute
 * @param onError - Error callback
 * @returns Promise resolving to array of results (`undefined` for a handler that failed)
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
      const result = handler(...args) as unknown;
      // Await if it's a promise, otherwise just use the value
      results.push(await Promise.resolve(result));
    } catch (error) {
      onError(error instanceof Error ? error : new Error(String(error)));
      // Keep the failed handler's slot so results line up with handlers (same as parallel).
      results.push(undefined);
    }
  }

  return results;
}

/**
 * Execute handlers asynchronously in parallel.
 * All handlers start immediately and run concurrently.
 *
 * @param handlers - Array of handlers to execute
 * @param onError - Error callback
 * @returns Promise resolving to array of results (in original order)
 *
 * @example
 * ```typescript
 * // With 3 handlers each taking 100ms, this completes in ~100ms (not 300ms)
 * const results = await executeHandlersParallel(
 *   [
 *     { handler: async () => { await delay(100); return 1; }, args: [] },
 *     { handler: async () => { await delay(100); return 2; }, args: [] },
 *     { handler: async () => { await delay(100); return 3; }, args: [] },
 *   ],
 *   (error) => console.error(error)
 * );
 * // results = [1, 2, 3]
 * ```
 */
export async function executeHandlersParallel(
  handlers: HandlerExecution[],
  onError: (error: Error) => void
): Promise<unknown[]> {
  const promises = handlers.map(async ({ handler, args }) => {
    try {
      const result = handler(...args) as unknown;
      return await Promise.resolve(result);
    } catch (error) {
      onError(error instanceof Error ? error : new Error(String(error)));
      return undefined;
    }
  });

  return Promise.all(promises);
}

/**
 * Execute handlers synchronously (fire and forget for async).
 * Does not wait for async handlers to complete.
 *
 * @param handlers - Array of handlers to execute
 * @param onError - Error callback
 * @param onAsyncError - Callback for rejections of async handlers (defaults to `onError`).
 *   It runs after the caller has returned, so it must not throw.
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
  onError: (error: Error) => void,
  onAsyncError: (error: Error) => void = onError
): void {
  for (const { handler, args } of handlers) {
    try {
      const result = handler(...args) as unknown;
      // If result is a promise, catch errors but don't wait
      if (result && typeof result === 'object' && 'catch' in result) {
        (result as Promise<unknown>).catch((e: unknown) => {
          onAsyncError(e instanceof Error ? e : new Error(String(e)));
        });
      }
    } catch (error) {
      onError(error instanceof Error ? error : new Error(String(error)));
    }
  }
}
