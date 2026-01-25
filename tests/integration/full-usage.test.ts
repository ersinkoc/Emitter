import { describe, it, expect, vi } from 'vitest';
import { createEmitter, Emitter } from '../../src/emitter';
import type { TestEvents } from '../fixtures/test-events';

describe('Full Usage Integration Tests', () => {
  describe('Complete Event Flow', () => {
    it('should handle a complete event lifecycle', async () => {
      const emitter = createEmitter<TestEvents>();
      const events: string[] = [];

      // Subscribe to various events
      // Note: Handlers are executed in registration order (by priority)
      emitter.on('user:login', (payload) => {
        events.push(`login:${payload.userId}`);
      });

      emitter.on('user:logout', (payload) => {
        events.push(`logout:${payload.userId}`);
      });

      emitter.on('user:*', (eventName) => {
        events.push(`pattern:${eventName}`);
      });

      emitter.on('*', (eventName) => {
        events.push(`wildcard:${eventName}`);
      });

      // Emit events
      emitter.emit('user:login', { userId: 'user1', timestamp: Date.now() });
      emitter.emit('user:logout', { userId: 'user1' });

      // Handlers run in registration order:
      // - user:login handler (registered first)
      // - user:* pattern handler (registered third)
      // - * wildcard handler (registered fourth)
      expect(events).toEqual([
        'login:user1',
        'pattern:user:login',
        'wildcard:user:login',
        'logout:user1',
        'pattern:user:logout',
        'wildcard:user:logout',
      ]);
    });

    it('should handle async workflow', async () => {
      const emitter = createEmitter<TestEvents>();
      const results: string[] = [];

      emitter.on('message', async (msg) => {
        await new Promise((r) => setTimeout(r, 10));
        results.push(`async1:${msg}`);
        return 'result1';
      });

      emitter.on('message', async (msg) => {
        results.push(`async2:${msg}`);
        return 'result2';
      });

      const returnValues = await emitter.emitAsync('message', 'hello');

      // emitAsync runs handlers sequentially (awaits each one)
      expect(results).toEqual(['async1:hello', 'async2:hello']);
      expect(returnValues).toEqual(['result1', 'result2']);
    });
  });

  describe('Extending Emitter Class', () => {
    it('should work with class extension', () => {
      interface ChatEvents {
        message: { from: string; text: string };
        join: { userId: string };
        leave: { userId: string };
      }

      class ChatRoom extends Emitter<ChatEvents> {
        private users = new Set<string>();

        join(userId: string): void {
          this.users.add(userId);
          this.emit('join', { userId });
        }

        leave(userId: string): void {
          this.users.delete(userId);
          this.emit('leave', { userId });
        }

        send(from: string, text: string): void {
          this.emit('message', { from, text });
        }

        getUsers(): string[] {
          return [...this.users];
        }
      }

      const chat = new ChatRoom();
      const events: string[] = [];

      chat.on('join', ({ userId }) => events.push(`join:${userId}`));
      chat.on('leave', ({ userId }) => events.push(`leave:${userId}`));
      chat.on('message', ({ from, text }) => events.push(`${from}:${text}`));

      chat.join('alice');
      chat.send('alice', 'Hello!');
      chat.join('bob');
      chat.send('bob', 'Hi Alice!');
      chat.leave('alice');

      expect(events).toEqual([
        'join:alice',
        'alice:Hello!',
        'join:bob',
        'bob:Hi Alice!',
        'leave:alice',
      ]);
      expect(chat.getUsers()).toEqual(['bob']);
    });
  });

  describe('Error Handling Strategies', () => {
    it('should emit errors by default', () => {
      const emitter = createEmitter<TestEvents>();
      const errorHandler = vi.fn();
      const error = new Error('Handler error');

      emitter.on('error', errorHandler);
      emitter.on('message', () => {
        throw error;
      });

      emitter.emit('message', 'hello');

      expect(errorHandler).toHaveBeenCalledWith(error);
    });

    it('should throw errors with throw strategy', () => {
      const emitter = createEmitter<TestEvents>({ errorHandling: 'throw' });

      emitter.on('message', () => {
        throw new Error('Handler error');
      });

      expect(() => emitter.emit('message', 'hello')).toThrow('Handler error');
    });

    it('should use custom error handler', () => {
      const errors: Array<{ error: Error; event: string }> = [];
      const emitter = createEmitter<TestEvents>({
        onError: (error, eventName) => {
          errors.push({ error, event: eventName });
        },
      });

      emitter.on('message', () => {
        throw new Error('Error 1');
      });
      emitter.on('data', () => {
        throw new Error('Error 2');
      });

      emitter.emit('message', 'hello');
      emitter.emit('data', 42);

      expect(errors).toHaveLength(2);
      expect(errors[0]?.event).toBe('message');
      expect(errors[1]?.event).toBe('data');
    });
  });

  describe('Once Handler Behavior', () => {
    it('should handle multiple once subscriptions', () => {
      const emitter = createEmitter<TestEvents>();
      const calls: string[] = [];

      emitter.once('message', () => calls.push('once1'));
      emitter.once('message', () => calls.push('once2'));
      emitter.on('message', () => calls.push('regular'));

      emitter.emit('message', 'first');
      emitter.emit('message', 'second');

      expect(calls).toEqual(['once1', 'once2', 'regular', 'regular']);
    });

    it('should allow unsubscribe before first emit', () => {
      const emitter = createEmitter<TestEvents>();
      const handler = vi.fn();

      const unsub = emitter.once('message', handler);
      unsub();

      emitter.emit('message', 'hello');

      expect(handler).not.toHaveBeenCalled();
    });
  });

  describe('Prepend Behavior', () => {
    it('should maintain correct order with prepend', () => {
      const emitter = createEmitter<TestEvents>();
      const order: number[] = [];

      emitter.on('message', () => order.push(1));
      emitter.on('message', () => order.push(2));
      emitter.prependListener('message', () => order.push(0));
      emitter.prependOnceListener('message', () => order.push(-1));

      emitter.emit('message', 'hello');
      emitter.emit('message', 'world');

      expect(order).toEqual([-1, 0, 1, 2, 0, 1, 2]);
    });
  });

  describe('Configuration Changes', () => {
    it('should respond to runtime configuration changes', () => {
      const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      const emitter = createEmitter<TestEvents>();

      // Debug off initially
      emitter.emit('message', 'no log');
      expect(consoleSpy).not.toHaveBeenCalled();

      // Enable debug
      emitter.setDebug(true);
      emitter.emit('message', 'with log');
      expect(consoleSpy).toHaveBeenCalled();

      consoleSpy.mockRestore();
    });

    it('should respect max listeners changes', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const emitter = createEmitter<TestEvents>();

      // Default is 10, add 5 handlers (no warning)
      for (let i = 0; i < 5; i++) {
        emitter.on('message', vi.fn());
      }
      expect(consoleSpy).not.toHaveBeenCalled();

      // Set max to 5, add one more (warning)
      emitter.setMaxListeners(5);
      emitter.on('message', vi.fn());
      expect(consoleSpy).toHaveBeenCalled();

      consoleSpy.mockRestore();
    });
  });

  describe('Cleanup Patterns', () => {
    it('should properly cleanup subscriptions', () => {
      const emitter = createEmitter<TestEvents>();
      const unsubs: Array<() => void> = [];

      for (let i = 0; i < 10; i++) {
        unsubs.push(emitter.on('message', vi.fn()));
      }

      expect(emitter.listenerCount('message')).toBe(10);

      // Cleanup all
      unsubs.forEach((unsub) => unsub());

      expect(emitter.listenerCount('message')).toBe(0);
    });

    it('should handle mixed cleanup methods', () => {
      const emitter = createEmitter<TestEvents>();
      const handler1 = vi.fn();
      const handler2 = vi.fn();

      emitter.on('message', handler1);
      const unsub = emitter.on('message', handler2);

      emitter.off('message', handler1);
      unsub();

      expect(emitter.listenerCount('message')).toBe(0);
    });
  });
});
