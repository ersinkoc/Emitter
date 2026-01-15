import { describe, it, expect, vi } from 'vitest';
import { createEmitter } from '../../src/emitter';
import type { TestEvents } from '../fixtures/test-events';

describe('Edge Cases', () => {
  describe('Handler Self-Removal', () => {
    it('should handle handler removing itself', () => {
      const emitter = createEmitter<TestEvents>();
      const calls: number[] = [];
      let unsubscribed = false;

      const unsub = emitter.on('message', () => {
        calls.push(1);
        if (!unsubscribed) {
          unsubscribed = true;
          unsub();
        }
      });

      emitter.emit('message', 'first');
      emitter.emit('message', 'second');

      expect(calls).toEqual([1]);
    });

    it('should handle handler removing other handlers', () => {
      const emitter = createEmitter<TestEvents>();
      const calls: number[] = [];
      const handler2 = vi.fn(() => calls.push(2));

      emitter.on('message', () => {
        calls.push(1);
        emitter.off('message', handler2);
      });
      emitter.on('message', handler2);
      emitter.on('message', () => calls.push(3));

      emitter.emit('message', 'test');

      // Handler 2 is removed after handler 1 runs, but was already queued
      expect(calls).toContain(1);
      expect(calls).toContain(3);
    });
  });

  describe('Recursive Emit', () => {
    it('should handle recursive emit', () => {
      const emitter = createEmitter<TestEvents>();
      const calls: string[] = [];
      let count = 0;

      emitter.on('message', (msg) => {
        calls.push(msg);
        if (count < 2) {
          count++;
          emitter.emit('message', `recursive${count}`);
        }
      });

      emitter.emit('message', 'start');

      expect(calls).toEqual(['start', 'recursive1', 'recursive2']);
    });

    it('should handle emit to different event from handler', () => {
      const emitter = createEmitter<TestEvents>();
      const calls: string[] = [];

      emitter.on('message', (msg) => {
        calls.push(`message:${msg}`);
        emitter.emit('data', 42);
      });

      emitter.on('data', (num) => {
        calls.push(`data:${num}`);
      });

      emitter.emit('message', 'hello');

      expect(calls).toEqual(['message:hello', 'data:42']);
    });
  });

  describe('Empty and Edge Values', () => {
    it('should handle undefined payload', () => {
      interface Events {
        'empty': undefined;
      }
      const emitter = createEmitter<Events>();
      const handler = vi.fn();

      emitter.on('empty', handler);
      emitter.emit('empty', undefined);

      expect(handler).toHaveBeenCalledWith(undefined);
    });

    it('should handle null payload', () => {
      interface Events {
        'nullable': null;
      }
      const emitter = createEmitter<Events>();
      const handler = vi.fn();

      emitter.on('nullable', handler);
      emitter.emit('nullable', null);

      expect(handler).toHaveBeenCalledWith(null);
    });

    it('should handle complex object payloads', () => {
      interface Events {
        'complex': {
          nested: {
            array: number[];
            map: Map<string, number>;
          };
        };
      }
      const emitter = createEmitter<Events>();
      const handler = vi.fn();

      const payload = {
        nested: {
          array: [1, 2, 3],
          map: new Map([['a', 1]]),
        },
      };

      emitter.on('complex', handler);
      emitter.emit('complex', payload);

      expect(handler).toHaveBeenCalledWith(payload);
    });
  });

  describe('Double Operations', () => {
    it('should handle double unsubscribe safely', () => {
      const emitter = createEmitter<TestEvents>();

      const unsub = emitter.on('message', vi.fn());
      unsub();
      unsub(); // Should not throw

      expect(emitter.listenerCount('message')).toBe(0);
    });

    it('should handle removing non-existing handler', () => {
      const emitter = createEmitter<TestEvents>();
      const handler = vi.fn();

      // Should not throw
      emitter.off('message', handler);
    });

    it('should handle multiple clear calls', () => {
      const emitter = createEmitter<TestEvents>();

      emitter.on('message', vi.fn());
      emitter.clear();
      emitter.clear(); // Should not throw

      expect(emitter.eventNames()).toEqual([]);
    });
  });

  describe('Wildcard Edge Cases', () => {
    it('should not match partial prefix', () => {
      const emitter = createEmitter<TestEvents>();
      const handler = vi.fn();

      emitter.on('user:*', handler);
      emitter.emit('message', 'hello'); // Different prefix

      expect(handler).not.toHaveBeenCalled();
    });

    it('should handle event name that looks like pattern but is not', () => {
      interface Events {
        'test:*fake': string;
      }
      const emitter = createEmitter<Events>();
      const handler = vi.fn();
      const wildcardHandler = vi.fn();

      emitter.on('test:*fake', handler);
      emitter.on('test:*', wildcardHandler);

      emitter.emit('test:*fake', 'hello');

      expect(handler).toHaveBeenCalledWith('hello');
      expect(wildcardHandler).toHaveBeenCalledWith('test:*fake', 'hello');
    });

    it('should handle multiple colons in event name', () => {
      interface Events {
        'a:b:c': string;
      }
      const emitter = createEmitter<Events>();
      const handler = vi.fn();
      const patternHandler = vi.fn();

      emitter.on('a:b:c', handler);
      emitter.on('a:*', patternHandler);

      emitter.emit('a:b:c', 'hello');

      expect(handler).toHaveBeenCalledWith('hello');
      expect(patternHandler).toHaveBeenCalledWith('a:b:c', 'hello');
    });
  });

  describe('Async Edge Cases', () => {
    it('should handle mixed sync and async handlers in emitAsync', async () => {
      const emitter = createEmitter<TestEvents>();
      const results: string[] = [];

      emitter.on('message', (msg) => {
        results.push(`sync:${msg}`);
        return 'sync';
      });

      emitter.on('message', async (msg) => {
        await new Promise((r) => setTimeout(r, 10));
        results.push(`async:${msg}`);
        return 'async';
      });

      const returnValues = await emitter.emitAsync('message', 'test');

      expect(results).toContain('sync:test');
      expect(results).toContain('async:test');
      expect(returnValues).toEqual(['sync', 'async']);
    });

    it('should handle errors in async handlers', async () => {
      const emitter = createEmitter<TestEvents>({ errorHandling: 'silent' });
      const results: string[] = [];

      emitter.on('message', () => {
        throw new Error('Sync error');
      });

      emitter.on('message', async () => {
        results.push('after error');
        return 'success';
      });

      const returnValues = await emitter.emitAsync('message', 'test');

      expect(results).toContain('after error');
      expect(returnValues).toEqual(['success']);
    });
  });

  describe('Type Safety', () => {
    it('should maintain type safety with generics', () => {
      interface TypedEvents {
        'number': number;
        'string': string;
        'object': { id: number; name: string };
      }

      const emitter = createEmitter<TypedEvents>();

      emitter.on('number', (n) => {
        // TypeScript should infer n as number
        const result: number = n * 2;
        return result;
      });

      emitter.on('object', (obj) => {
        // TypeScript should infer obj.id as number, obj.name as string
        return `${obj.id}:${obj.name}`;
      });

      emitter.emit('number', 42);
      emitter.emit('object', { id: 1, name: 'test' });
    });
  });

  describe('Large Scale Operations', () => {
    it('should handle many handlers efficiently', () => {
      const emitter = createEmitter<TestEvents>({ maxListeners: 0 });
      const handlers: Array<() => void> = [];

      for (let i = 0; i < 1000; i++) {
        const handler = vi.fn();
        handlers.push(handler);
        emitter.on('message', handler);
      }

      emitter.emit('message', 'test');

      handlers.forEach((h) => {
        expect(h).toHaveBeenCalledWith('test');
      });
    });

    it('should handle many events efficiently', () => {
      const emitter = createEmitter({ maxListeners: 0 });

      for (let i = 0; i < 100; i++) {
        emitter.on(`event${i}`, vi.fn());
      }

      expect(emitter.eventNames().length).toBe(100);

      emitter.clear();
      expect(emitter.eventNames().length).toBe(0);
    });
  });
});
