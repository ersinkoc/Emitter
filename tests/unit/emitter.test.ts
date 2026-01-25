import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Emitter, createEmitter } from '../../src/emitter';
import type { TestEvents } from '../fixtures/test-events';

describe('Emitter', () => {
  let emitter: Emitter<TestEvents>;

  beforeEach(() => {
    emitter = new Emitter<TestEvents>();
  });

  describe('constructor', () => {
    it('should create emitter with default options', () => {
      const emitter = new Emitter();

      expect(emitter.getMaxListeners()).toBe(10);
      expect(emitter.isDebug()).toBe(false);
    });

    it('should create emitter with custom options', () => {
      const emitter = new Emitter({
        maxListeners: 50,
        debug: true,
      });

      expect(emitter.getMaxListeners()).toBe(50);
      expect(emitter.isDebug()).toBe(true);
    });
  });

  describe('on', () => {
    it('should subscribe to events', () => {
      const handler = vi.fn();

      emitter.on('message', handler);
      emitter.emit('message', 'hello');

      expect(handler).toHaveBeenCalledWith('hello');
    });

    it('should return unsubscribe function', () => {
      const handler = vi.fn();

      const unsubscribe = emitter.on('message', handler);
      unsubscribe();
      emitter.emit('message', 'hello');

      expect(handler).not.toHaveBeenCalled();
    });

    it('should subscribe multiple handlers', () => {
      const handler1 = vi.fn();
      const handler2 = vi.fn();

      emitter.on('message', handler1);
      emitter.on('message', handler2);
      emitter.emit('message', 'hello');

      expect(handler1).toHaveBeenCalledWith('hello');
      expect(handler2).toHaveBeenCalledWith('hello');
    });

    it('should throw on empty event name', () => {
      expect(() => emitter.on('' as keyof TestEvents, vi.fn())).toThrow(
        'Event name must be a non-empty string'
      );
    });

    it('should throw on non-string event name', () => {
      expect(() => emitter.on(123 as unknown as keyof TestEvents, vi.fn())).toThrow(
        'Event name must be a non-empty string'
      );
    });

    it('should throw on non-function handler', () => {
      expect(() => emitter.on('message', 'not a function' as unknown as () => void)).toThrow(
        'Handler must be a function'
      );
    });

    it('should subscribe to wildcard events', () => {
      const handler = vi.fn();

      emitter.on('*', handler);
      emitter.emit('message', 'hello');

      expect(handler).toHaveBeenCalledWith('message', 'hello');
    });

    it('should subscribe to pattern events', () => {
      const handler = vi.fn();

      emitter.on('user:*', handler);
      emitter.emit('user:login', { userId: '123', timestamp: Date.now() });

      expect(handler).toHaveBeenCalledWith('user:login', expect.any(Object));
    });
  });

  describe('once', () => {
    it('should fire handler only once', () => {
      const handler = vi.fn();

      emitter.once('message', handler);
      emitter.emit('message', 'first');
      emitter.emit('message', 'second');

      expect(handler).toHaveBeenCalledTimes(1);
      expect(handler).toHaveBeenCalledWith('first');
    });

    it('should return unsubscribe function', () => {
      const handler = vi.fn();

      const unsubscribe = emitter.once('message', handler);
      unsubscribe();
      emitter.emit('message', 'hello');

      expect(handler).not.toHaveBeenCalled();
    });

    it('should handle unsubscribe after handler fires', () => {
      const handler = vi.fn();

      const unsubscribe = emitter.once('message', handler);
      emitter.emit('message', 'first'); // Handler fires and removes itself
      unsubscribe(); // Calling unsubscribe after handler already fired

      expect(handler).toHaveBeenCalledTimes(1);
    });

    it('should work with wildcard', () => {
      const handler = vi.fn();

      emitter.once('*', handler);
      emitter.emit('message', 'first');
      emitter.emit('message', 'second');

      expect(handler).toHaveBeenCalledTimes(1);
    });

    it('should work with pattern', () => {
      const handler = vi.fn();

      emitter.once('user:*', handler);
      emitter.emit('user:login', { userId: '123', timestamp: Date.now() });
      emitter.emit('user:logout', { userId: '123' });

      expect(handler).toHaveBeenCalledTimes(1);
    });

    it('should throw on empty event name', () => {
      expect(() => emitter.once('' as keyof TestEvents, vi.fn())).toThrow();
    });

    it('should throw on non-function handler', () => {
      expect(() => emitter.once('message', null as unknown as () => void)).toThrow();
    });
  });

  describe('prependListener', () => {
    it('should add handler to beginning', () => {
      const order: number[] = [];
      const handler1 = vi.fn(() => order.push(1));
      const handler2 = vi.fn(() => order.push(2));

      emitter.on('message', handler1);
      emitter.prependListener('message', handler2);
      emitter.emit('message', 'hello');

      expect(order).toEqual([2, 1]);
    });

    it('should return unsubscribe function', () => {
      const handler = vi.fn();

      const unsubscribe = emitter.prependListener('message', handler);
      unsubscribe();
      emitter.emit('message', 'hello');

      expect(handler).not.toHaveBeenCalled();
    });
  });

  describe('prependOnceListener', () => {
    it('should add once handler to beginning', () => {
      const order: number[] = [];
      const handler1 = vi.fn(() => order.push(1));
      const handler2 = vi.fn(() => order.push(2));

      emitter.on('message', handler1);
      emitter.prependOnceListener('message', handler2);
      emitter.emit('message', 'first');
      emitter.emit('message', 'second');

      expect(order).toEqual([2, 1, 1]);
    });

    it('should return unsubscribe function', () => {
      const handler = vi.fn();

      const unsubscribe = emitter.prependOnceListener('message', handler);
      unsubscribe();
      emitter.emit('message', 'hello');

      expect(handler).not.toHaveBeenCalled();
    });

    it('should handle unsubscribe after handler fires', () => {
      const handler = vi.fn();

      const unsubscribe = emitter.prependOnceListener('message', handler);
      emitter.emit('message', 'first'); // Handler fires and removes itself
      unsubscribe(); // Calling unsubscribe after handler already fired

      expect(handler).toHaveBeenCalledTimes(1);
    });
  });

  describe('off', () => {
    it('should remove handler', () => {
      const handler = vi.fn();

      emitter.on('message', handler);
      emitter.off('message', handler);
      emitter.emit('message', 'hello');

      expect(handler).not.toHaveBeenCalled();
    });

    it('should remove once handler via off', () => {
      const handler = vi.fn();

      emitter.once('message', handler);
      emitter.off('message', handler);
      emitter.emit('message', 'hello');

      expect(handler).not.toHaveBeenCalled();
    });

    it('should remove wildcard handler', () => {
      const handler = vi.fn();

      emitter.on('*', handler);
      emitter.off('*', handler);
      emitter.emit('message', 'hello');

      expect(handler).not.toHaveBeenCalled();
    });

    it('should remove pattern handler', () => {
      const handler = vi.fn();

      emitter.on('user:*', handler);
      emitter.off('user:*', handler);
      emitter.emit('user:login', { userId: '123', timestamp: Date.now() });

      expect(handler).not.toHaveBeenCalled();
    });

    it('should handle removing non-existing handler', () => {
      const handler = vi.fn();

      // Should not throw
      emitter.off('message', handler);
    });
  });

  describe('offAll', () => {
    it('should remove all handlers for event', () => {
      const handler1 = vi.fn();
      const handler2 = vi.fn();

      emitter.on('message', handler1);
      emitter.on('message', handler2);
      emitter.offAll('message');
      emitter.emit('message', 'hello');

      expect(handler1).not.toHaveBeenCalled();
      expect(handler2).not.toHaveBeenCalled();
    });

    it('should remove all handlers when no event specified', () => {
      const handler1 = vi.fn();
      const handler2 = vi.fn();

      emitter.on('message', handler1);
      emitter.on('error', handler2);
      emitter.offAll();
      emitter.emit('message', 'hello');
      emitter.emit('error', new Error('test'));

      expect(handler1).not.toHaveBeenCalled();
      expect(handler2).not.toHaveBeenCalled();
    });
  });

  describe('clear', () => {
    it('should remove all handlers', () => {
      const handler1 = vi.fn();
      const handler2 = vi.fn();

      emitter.on('message', handler1);
      emitter.on('error', handler2);
      emitter.on('*', vi.fn());
      emitter.on('user:*', vi.fn());
      emitter.clear();

      expect(emitter.eventNames()).toEqual([]);
    });
  });

  describe('emit', () => {
    it('should emit to all handlers', () => {
      const handler1 = vi.fn();
      const handler2 = vi.fn();

      emitter.on('message', handler1);
      emitter.on('message', handler2);
      emitter.emit('message', 'hello');

      expect(handler1).toHaveBeenCalledWith('hello');
      expect(handler2).toHaveBeenCalledWith('hello');
    });

    it('should emit to wildcard handlers with event name', () => {
      const handler = vi.fn();

      emitter.on('*', handler);
      emitter.emit('message', 'hello');

      expect(handler).toHaveBeenCalledWith('message', 'hello');
    });

    it('should emit to pattern handlers with event name', () => {
      const handler = vi.fn();

      emitter.on('user:*', handler);
      emitter.emit('user:login', { userId: '123', timestamp: Date.now() });

      expect(handler).toHaveBeenCalledWith('user:login', expect.any(Object));
    });

    it('should handle typed payloads', () => {
      const handler = vi.fn();

      emitter.on('user:login', handler);
      emitter.emit('user:login', { userId: '123', timestamp: 12345 });

      expect(handler).toHaveBeenCalledWith({ userId: '123', timestamp: 12345 });
    });
  });

  describe('emitAsync', () => {
    it('should wait for all handlers', async () => {
      const results: string[] = [];
      const handler1 = vi.fn(async () => {
        await new Promise((r) => setTimeout(r, 10));
        results.push('handler1');
      });
      const handler2 = vi.fn(async () => {
        results.push('handler2');
      });

      emitter.on('message', handler1);
      emitter.on('message', handler2);
      await emitter.emitAsync('message', 'hello');

      // emitAsync runs handlers sequentially (awaits each), so order is handler1 then handler2
      expect(results).toEqual(['handler1', 'handler2']);
    });

    it('should return handler results', async () => {
      emitter.on('message', () => 'result1');
      emitter.on('message', async () => 'result2');

      const results = await emitter.emitAsync('message', 'hello');

      expect(results).toEqual(['result1', 'result2']);
    });

    it('should pass payload to wildcard handlers with event name', async () => {
      const handler = vi.fn();

      emitter.on('*', handler);
      await emitter.emitAsync('message', 'hello');

      expect(handler).toHaveBeenCalledWith('message', 'hello');
    });
  });

  describe('emitParallel', () => {
    it('should run all handlers in parallel', async () => {
      const startTime = Date.now();
      const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

      emitter.on('message', async () => {
        await delay(30);
        return 'result1';
      });
      emitter.on('message', async () => {
        await delay(30);
        return 'result2';
      });

      const results = await emitter.emitParallel('message', 'hello');
      const elapsed = Date.now() - startTime;

      expect(results).toEqual(['result1', 'result2']);
      // Should complete in ~30ms, not ~60ms (sequential would be 60ms+)
      expect(elapsed).toBeLessThan(60);
    });

    it('should return results in registration order', async () => {
      const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

      // First handler takes longer but should still be first in results
      emitter.on('message', async () => {
        await delay(20);
        return 'slow';
      });
      emitter.on('message', async () => {
        await delay(5);
        return 'fast';
      });

      const results = await emitter.emitParallel('message', 'hello');

      expect(results).toEqual(['slow', 'fast']);
    });

    it('should pass payload to wildcard handlers with event name', async () => {
      const handler = vi.fn();

      emitter.on('*', handler);
      await emitter.emitParallel('message', 'hello');

      expect(handler).toHaveBeenCalledWith('message', 'hello');
    });

    it('should pass payload to pattern handlers with event name', async () => {
      const handler = vi.fn();

      emitter.on('user:*', handler);
      await emitter.emitParallel('user:login', { userId: '123', timestamp: Date.now() });

      expect(handler).toHaveBeenCalledWith('user:login', expect.any(Object));
    });

    it('should handle errors without stopping other handlers', async () => {
      const handler1 = vi.fn(() => {
        throw new Error('Handler 1 error');
      });
      const handler2 = vi.fn(() => 'result2');

      emitter.on('message', handler1);
      emitter.on('message', handler2);

      const results = await emitter.emitParallel('message', 'hello');

      expect(results).toEqual([undefined, 'result2']);
      expect(handler2).toHaveBeenCalled();
    });
  });

  describe('addListener (alias for on)', () => {
    it('should subscribe to events', () => {
      const handler = vi.fn();

      emitter.addListener('message', handler);
      emitter.emit('message', 'hello');

      expect(handler).toHaveBeenCalledWith('hello');
    });

    it('should return unsubscribe function', () => {
      const handler = vi.fn();

      const unsubscribe = emitter.addListener('message', handler);
      unsubscribe();
      emitter.emit('message', 'hello');

      expect(handler).not.toHaveBeenCalled();
    });

    it('should work with wildcard', () => {
      const handler = vi.fn();

      emitter.addListener('*', handler);
      emitter.emit('message', 'hello');

      expect(handler).toHaveBeenCalledWith('message', 'hello');
    });

    it('should work with pattern', () => {
      const handler = vi.fn();

      emitter.addListener('user:*', handler);
      emitter.emit('user:login', { userId: '123', timestamp: Date.now() });

      expect(handler).toHaveBeenCalledWith('user:login', expect.any(Object));
    });
  });

  describe('removeListener (alias for off)', () => {
    it('should remove handler', () => {
      const handler = vi.fn();

      emitter.on('message', handler);
      emitter.removeListener('message', handler);
      emitter.emit('message', 'hello');

      expect(handler).not.toHaveBeenCalled();
    });

    it('should remove wildcard handler', () => {
      const handler = vi.fn();

      emitter.on('*', handler);
      emitter.removeListener('*', handler);
      emitter.emit('message', 'hello');

      expect(handler).not.toHaveBeenCalled();
    });

    it('should remove pattern handler', () => {
      const handler = vi.fn();

      emitter.on('user:*', handler);
      emitter.removeListener('user:*', handler);
      emitter.emit('user:login', { userId: '123', timestamp: Date.now() });

      expect(handler).not.toHaveBeenCalled();
    });
  });

  describe('removeAllListeners (alias for offAll)', () => {
    it('should remove all handlers for event', () => {
      const handler1 = vi.fn();
      const handler2 = vi.fn();

      emitter.on('message', handler1);
      emitter.on('message', handler2);
      emitter.removeAllListeners('message');
      emitter.emit('message', 'hello');

      expect(handler1).not.toHaveBeenCalled();
      expect(handler2).not.toHaveBeenCalled();
    });

    it('should remove all handlers when no event specified', () => {
      const handler1 = vi.fn();
      const handler2 = vi.fn();

      emitter.on('message', handler1);
      emitter.on('error', handler2);
      emitter.removeAllListeners();
      emitter.emit('message', 'hello');
      emitter.emit('error', new Error('test'));

      expect(handler1).not.toHaveBeenCalled();
      expect(handler2).not.toHaveBeenCalled();
    });
  });

  describe('error handling', () => {
    it('should emit errors to error event by default', () => {
      const errorHandler = vi.fn();
      const error = new Error('Test error');

      emitter.on('error', errorHandler);
      emitter.on('message', () => {
        throw error;
      });
      emitter.emit('message', 'hello');

      expect(errorHandler).toHaveBeenCalledWith(error);
    });

    it('should throw errors when strategy is throw', () => {
      const emitter = new Emitter<TestEvents>({ errorHandling: 'throw' });
      const error = new Error('Test error');

      emitter.on('message', () => {
        throw error;
      });

      expect(() => emitter.emit('message', 'hello')).toThrow('Test error');
    });

    it('should ignore errors when strategy is silent', () => {
      const emitter = new Emitter<TestEvents>({ errorHandling: 'silent' });

      emitter.on('message', () => {
        throw new Error('Test error');
      });

      // Should not throw
      emitter.emit('message', 'hello');
    });

    it('should call custom error handler', () => {
      const onError = vi.fn();
      const emitter = new Emitter<TestEvents>({ onError });
      const error = new Error('Test error');

      emitter.on('message', () => {
        throw error;
      });
      emitter.emit('message', 'hello');

      expect(onError).toHaveBeenCalledWith(error, 'message');
    });

    it('should not emit error to error event for error event', () => {
      const errorHandler = vi.fn();

      emitter.on('error', errorHandler);
      emitter.on('error', () => {
        throw new Error('Error in error handler');
      });
      emitter.emit('error', new Error('Original error'));

      // Should only be called once with original error
      expect(errorHandler).toHaveBeenCalledTimes(1);
    });

    it('should not emit error when no error handlers', () => {
      emitter.on('message', () => {
        throw new Error('Test error');
      });

      // Should not throw (no error handlers registered)
      expect(() => emitter.emit('message', 'hello')).not.toThrow();
    });
  });

  describe('max listeners warning', () => {
    it('should warn when exceeding max listeners', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const emitter = new Emitter<TestEvents>({ maxListeners: 2 });

      emitter.on('message', vi.fn());
      emitter.on('message', vi.fn());
      emitter.on('message', vi.fn());

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('should not warn when maxListeners is 0', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const emitter = new Emitter<TestEvents>({ maxListeners: 0 });

      for (let i = 0; i < 100; i++) {
        emitter.on('message', vi.fn());
      }

      expect(consoleSpy).not.toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('should use custom logger for warning', () => {
      const customLogger = {
        log: vi.fn(),
        warn: vi.fn(),
        error: vi.fn(),
      };
      const emitter = new Emitter<TestEvents>({
        maxListeners: 2,
        logger: customLogger,
      });

      emitter.on('message', vi.fn());
      emitter.on('message', vi.fn());
      emitter.on('message', vi.fn());

      expect(customLogger.warn).toHaveBeenCalled();
    });
  });

  describe('listenerCount', () => {
    it('should return correct count', () => {
      emitter.on('message', vi.fn());
      emitter.on('message', vi.fn());
      emitter.on('error', vi.fn());

      expect(emitter.listenerCount('message')).toBe(2);
      expect(emitter.listenerCount('error')).toBe(1);
      expect(emitter.listenerCount('data')).toBe(0);
    });
  });

  describe('listeners', () => {
    it('should return all listeners', () => {
      const handler1 = vi.fn();
      const handler2 = vi.fn();

      emitter.on('message', handler1);
      emitter.on('message', handler2);

      expect(emitter.listeners('message')).toEqual([handler1, handler2]);
    });

    it('should return empty array for event with no listeners', () => {
      expect(emitter.listeners('message')).toEqual([]);
    });
  });

  describe('eventNames', () => {
    it('should return all event names', () => {
      emitter.on('message', vi.fn());
      emitter.on('error', vi.fn());
      emitter.on('*', vi.fn());
      emitter.on('user:*', vi.fn());

      const names = emitter.eventNames();

      expect(names).toContain('message');
      expect(names).toContain('error');
      expect(names).toContain('*');
      expect(names).toContain('user:*');
    });

    it('should return empty array when no listeners', () => {
      expect(emitter.eventNames()).toEqual([]);
    });
  });

  describe('hasListeners', () => {
    it('should return true when event has listeners', () => {
      emitter.on('message', vi.fn());

      expect(emitter.hasListeners('message')).toBe(true);
    });

    it('should return false when event has no listeners', () => {
      expect(emitter.hasListeners('message')).toBe(false);
    });
  });

  describe('getMaxListeners', () => {
    it('should return current max listeners', () => {
      expect(emitter.getMaxListeners()).toBe(10);
    });
  });

  describe('setMaxListeners', () => {
    it('should set max listeners', () => {
      emitter.setMaxListeners(50);

      expect(emitter.getMaxListeners()).toBe(50);
    });

    it('should return this for chaining', () => {
      const result = emitter.setMaxListeners(50);

      expect(result).toBe(emitter);
    });
  });

  describe('isDebug', () => {
    it('should return debug status', () => {
      expect(emitter.isDebug()).toBe(false);

      const debugEmitter = new Emitter({ debug: true });
      expect(debugEmitter.isDebug()).toBe(true);
    });
  });

  describe('setDebug', () => {
    it('should enable/disable debug mode', () => {
      emitter.setDebug(true);
      expect(emitter.isDebug()).toBe(true);

      emitter.setDebug(false);
      expect(emitter.isDebug()).toBe(false);
    });

    it('should return this for chaining', () => {
      const result = emitter.setDebug(true);

      expect(result).toBe(emitter);
    });

    it('should log when debug is enabled', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      emitter.setDebug(true);
      emitter.emit('message', 'hello');

      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });
});

describe('createEmitter', () => {
  it('should create a new Emitter instance', () => {
    const emitter = createEmitter<TestEvents>();

    expect(emitter).toBeInstanceOf(Emitter);
  });

  it('should pass options to Emitter', () => {
    const emitter = createEmitter<TestEvents>({
      maxListeners: 50,
      debug: true,
    });

    expect(emitter.getMaxListeners()).toBe(50);
    expect(emitter.isDebug()).toBe(true);
  });

  it('should work with default EventMap', () => {
    const emitter = createEmitter();

    emitter.on('anyEvent', (payload) => {
      // payload is unknown
      console.log(payload);
    });

    emitter.emit('anyEvent', 'any payload');
  });
});
