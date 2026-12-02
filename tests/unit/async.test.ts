import { describe, it, expect, vi } from 'vitest';
import {
  executeHandlersAsync,
  executeHandlersParallel,
  executeHandlersSync,
} from '../../src/async';

describe('async', () => {
  describe('executeHandlersAsync', () => {
    it('should execute sync handlers and return results', async () => {
      const handler1 = vi.fn(() => 'result1');
      const handler2 = vi.fn(() => 'result2');
      const onError = vi.fn();

      const results = await executeHandlersAsync(
        [
          { handler: handler1, args: [] },
          { handler: handler2, args: [] },
        ],
        onError
      );

      expect(results).toEqual(['result1', 'result2']);
      expect(handler1).toHaveBeenCalled();
      expect(handler2).toHaveBeenCalled();
      expect(onError).not.toHaveBeenCalled();
    });

    it('should execute async handlers and return results', async () => {
      const handler1 = vi.fn(async () => 'async1');
      const handler2 = vi.fn(async () => 'async2');
      const onError = vi.fn();

      const results = await executeHandlersAsync(
        [
          { handler: handler1, args: [] },
          { handler: handler2, args: [] },
        ],
        onError
      );

      expect(results).toEqual(['async1', 'async2']);
    });

    it('should pass arguments to handlers', async () => {
      const handler = vi.fn((a, b) => a + b);
      const onError = vi.fn();

      const results = await executeHandlersAsync([{ handler, args: [1, 2] }], onError);

      expect(results).toEqual([3]);
      expect(handler).toHaveBeenCalledWith(1, 2);
    });

    it('should call onError for sync errors', async () => {
      const error = new Error('Sync error');
      const handler = vi.fn(() => {
        throw error;
      });
      const onError = vi.fn();

      const results = await executeHandlersAsync([{ handler, args: [] }], onError);

      expect(results).toEqual([undefined]);
      expect(onError).toHaveBeenCalledWith(error);
    });

    it('should call onError for async errors', async () => {
      const error = new Error('Async error');
      const handler = vi.fn(async () => {
        throw error;
      });
      const onError = vi.fn();

      const results = await executeHandlersAsync([{ handler, args: [] }], onError);

      expect(results).toEqual([undefined]);
      expect(onError).toHaveBeenCalledWith(error);
    });

    it('should convert non-Error exceptions to Error', async () => {
      const handler = vi.fn(() => {
        // eslint-disable-next-line @typescript-eslint/only-throw-error -- covers non-Error throws
        throw 'string error';
      });
      const onError = vi.fn();

      await executeHandlersAsync([{ handler, args: [] }], onError);

      expect(onError).toHaveBeenCalledWith(expect.any(Error));
      expect(onError.mock.calls[0]?.[0]?.message).toBe('string error');
    });

    it('should continue execution after error', async () => {
      const handler1 = vi.fn(() => {
        throw new Error('Error');
      });
      const handler2 = vi.fn(() => 'result2');
      const onError = vi.fn();

      const results = await executeHandlersAsync(
        [
          { handler: handler1, args: [] },
          { handler: handler2, args: [] },
        ],
        onError
      );

      expect(results).toEqual([undefined, 'result2']);
      expect(handler2).toHaveBeenCalled();
    });
  });

  describe('executeHandlersParallel', () => {
    it('should execute all handlers in parallel', async () => {
      const startTime = Date.now();
      const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

      const handler1 = vi.fn(async () => {
        await delay(50);
        return 'result1';
      });
      const handler2 = vi.fn(async () => {
        await delay(50);
        return 'result2';
      });
      const onError = vi.fn();

      const results = await executeHandlersParallel(
        [
          { handler: handler1, args: [] },
          { handler: handler2, args: [] },
        ],
        onError
      );

      const elapsed = Date.now() - startTime;

      expect(results).toEqual(['result1', 'result2']);
      // Should complete in ~50ms, not ~100ms (sequential would be 100ms+)
      expect(elapsed).toBeLessThan(100);
    });

    it('should pass arguments to handlers', async () => {
      const handler = vi.fn((a, b) => a + b);
      const onError = vi.fn();

      const results = await executeHandlersParallel([{ handler, args: [1, 2] }], onError);

      expect(results).toEqual([3]);
      expect(handler).toHaveBeenCalledWith(1, 2);
    });

    it('should handle sync handlers', async () => {
      const handler = vi.fn(() => 'sync-result');
      const onError = vi.fn();

      const results = await executeHandlersParallel([{ handler, args: [] }], onError);

      expect(results).toEqual(['sync-result']);
    });

    it('should call onError for errors and return undefined for that handler', async () => {
      const error = new Error('Handler error');
      const handler1 = vi.fn(() => {
        throw error;
      });
      const handler2 = vi.fn(() => 'result2');
      const onError = vi.fn();

      const results = await executeHandlersParallel(
        [
          { handler: handler1, args: [] },
          { handler: handler2, args: [] },
        ],
        onError
      );

      expect(results).toEqual([undefined, 'result2']);
      expect(onError).toHaveBeenCalledWith(error);
    });

    it('should handle async errors', async () => {
      const error = new Error('Async error');
      const handler = vi.fn(async () => {
        throw error;
      });
      const onError = vi.fn();

      const results = await executeHandlersParallel([{ handler, args: [] }], onError);

      expect(results).toEqual([undefined]);
      expect(onError).toHaveBeenCalledWith(error);
    });

    it('should convert non-Error exceptions to Error', async () => {
      const handler = vi.fn(() => {
        // eslint-disable-next-line @typescript-eslint/only-throw-error -- covers non-Error throws
        throw 'string error';
      });
      const onError = vi.fn();

      await executeHandlersParallel([{ handler, args: [] }], onError);

      expect(onError).toHaveBeenCalledWith(expect.any(Error));
      expect(onError.mock.calls[0]?.[0]?.message).toBe('string error');
    });

    it('should maintain result order regardless of completion order', async () => {
      const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

      // handler1 takes longer but should still be first in results
      const handler1 = vi.fn(async () => {
        await delay(30);
        return 'slow';
      });
      const handler2 = vi.fn(async () => {
        await delay(10);
        return 'fast';
      });
      const onError = vi.fn();

      const results = await executeHandlersParallel(
        [
          { handler: handler1, args: [] },
          { handler: handler2, args: [] },
        ],
        onError
      );

      expect(results).toEqual(['slow', 'fast']);
    });
  });

  describe('executeHandlersSync', () => {
    it('should execute sync handlers', () => {
      const handler1 = vi.fn();
      const handler2 = vi.fn();
      const onError = vi.fn();

      executeHandlersSync(
        [
          { handler: handler1, args: [] },
          { handler: handler2, args: [] },
        ],
        onError
      );

      expect(handler1).toHaveBeenCalled();
      expect(handler2).toHaveBeenCalled();
      expect(onError).not.toHaveBeenCalled();
    });

    it('should pass arguments to handlers', () => {
      const handler = vi.fn();
      const onError = vi.fn();

      executeHandlersSync([{ handler, args: ['a', 'b'] }], onError);

      expect(handler).toHaveBeenCalledWith('a', 'b');
    });

    it('should call onError for sync errors', () => {
      const error = new Error('Sync error');
      const handler = vi.fn(() => {
        throw error;
      });
      const onError = vi.fn();

      executeHandlersSync([{ handler, args: [] }], onError);

      expect(onError).toHaveBeenCalledWith(error);
    });

    it('should convert non-Error exceptions to Error in sync', () => {
      const handler = vi.fn(() => {
        // eslint-disable-next-line @typescript-eslint/only-throw-error -- covers non-Error throws
        throw 'string error';
      });
      const onError = vi.fn();

      executeHandlersSync([{ handler, args: [] }], onError);

      expect(onError).toHaveBeenCalledWith(expect.any(Error));
      expect(onError.mock.calls[0]?.[0]?.message).toBe('string error');
    });

    it('should catch promise rejections from async handlers', async () => {
      const error = new Error('Async error');
      const handler = vi.fn(() => Promise.reject(error));
      const onError = vi.fn();

      executeHandlersSync([{ handler, args: [] }], onError);

      // Wait for promise rejection to be caught
      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(onError).toHaveBeenCalledWith(error);
    });

    it('should convert non-Error promise rejections to Error', async () => {
      // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- covers non-Error rejections
      const handler = vi.fn(() => Promise.reject('string error'));
      const onError = vi.fn();

      executeHandlersSync([{ handler, args: [] }], onError);

      // Wait for promise rejection to be caught
      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(onError).toHaveBeenCalledWith(expect.any(Error));
      expect(onError.mock.calls[0]?.[0]?.message).toBe('string error');
    });

    it('should continue execution after error', () => {
      const handler1 = vi.fn(() => {
        throw new Error('Error');
      });
      const handler2 = vi.fn();
      const onError = vi.fn();

      executeHandlersSync(
        [
          { handler: handler1, args: [] },
          { handler: handler2, args: [] },
        ],
        onError
      );

      expect(handler2).toHaveBeenCalled();
    });

    it('should handle handlers that return non-promise objects', () => {
      const handler = vi.fn(() => ({ foo: 'bar' }));
      const onError = vi.fn();

      executeHandlersSync([{ handler, args: [] }], onError);

      expect(onError).not.toHaveBeenCalled();
    });

    it('should handle handlers that return objects with catch method', () => {
      const catchFn = vi.fn();
      const handler = vi.fn(() => ({
        catch: catchFn,
      }));
      const onError = vi.fn();

      executeHandlersSync([{ handler, args: [] }], onError);

      expect(catchFn).toHaveBeenCalled();
    });
  });
});
