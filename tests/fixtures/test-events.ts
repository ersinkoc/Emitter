/**
 * Test fixtures for @oxog/emitter tests.
 */

/**
 * Test event map for typed emitter tests.
 */
export interface TestEvents {
  'message': string;
  'user:login': { userId: string; timestamp: number };
  'user:logout': { userId: string };
  'user:update': { userId: string; changes: Record<string, unknown> };
  'post:create': { postId: string; title: string };
  'post:delete': { postId: string };
  'error': Error;
  'data': number;
  'empty': undefined;
}

/**
 * Simple event map for basic tests.
 */
export interface SimpleEvents {
  'ping': string;
  'pong': string;
}

/**
 * Create a delay promise.
 */
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Create a mock function that tracks calls.
 */
export function createMockFn<T extends (...args: unknown[]) => unknown>() {
  const calls: Parameters<T>[] = [];
  const fn = ((...args: Parameters<T>) => {
    calls.push(args);
  }) as T & { calls: Parameters<T>[]; callCount: number };

  Object.defineProperty(fn, 'calls', { get: () => calls });
  Object.defineProperty(fn, 'callCount', { get: () => calls.length });

  return fn;
}

/**
 * Create a mock async function.
 */
export function createAsyncMockFn<T>(returnValue: T, delayMs = 10) {
  const calls: unknown[][] = [];
  const fn = async (...args: unknown[]) => {
    calls.push(args);
    await delay(delayMs);
    return returnValue;
  };

  Object.defineProperty(fn, 'calls', { get: () => calls });
  Object.defineProperty(fn, 'callCount', { get: () => calls.length });

  return fn as typeof fn & { calls: unknown[][]; callCount: number };
}
