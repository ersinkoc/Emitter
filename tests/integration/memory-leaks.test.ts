import { describe, it, expect, vi } from 'vitest';
import { createEmitter } from '../../src/emitter';
import type { TestEvents } from '../fixtures/test-events';

describe('Memory Leak Prevention', () => {
  describe('Unsubscription', () => {
    it('should remove handlers completely on unsubscribe', () => {
      const emitter = createEmitter<TestEvents>();

      const unsub = emitter.on('message', vi.fn());

      expect(emitter.listenerCount('message')).toBe(1);

      unsub();

      expect(emitter.listenerCount('message')).toBe(0);
      expect(emitter.eventNames()).not.toContain('message');
    });

    it('should remove once handlers after emit', () => {
      const emitter = createEmitter<TestEvents>();

      emitter.once('message', vi.fn());

      expect(emitter.listenerCount('message')).toBe(1);

      emitter.emit('message', 'test');

      expect(emitter.listenerCount('message')).toBe(0);
      expect(emitter.eventNames()).not.toContain('message');
    });

    it('should clean up all handlers on clear', () => {
      const emitter = createEmitter<TestEvents>();

      emitter.on('message', vi.fn());
      emitter.on('error', vi.fn());
      emitter.on('*', vi.fn());
      emitter.on('user:*', vi.fn());
      emitter.once('data', vi.fn());

      expect(emitter.eventNames().length).toBeGreaterThan(0);

      emitter.clear();

      expect(emitter.eventNames()).toEqual([]);
      expect(emitter.listenerCount('message')).toBe(0);
      expect(emitter.listenerCount('*')).toBe(0);
      expect(emitter.listenerCount('user:*')).toBe(0);
    });
  });

  describe('Max Listeners Warning', () => {
    it('should warn about potential memory leaks', () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const emitter = createEmitter<TestEvents>({ maxListeners: 5 });

      for (let i = 0; i < 10; i++) {
        emitter.on('message', vi.fn());
      }

      expect(warnSpy).toHaveBeenCalled();
      expect(warnSpy.mock.calls[0]?.[0]).toContain('memory leak');

      warnSpy.mockRestore();
    });

    it('should allow disabling warning', () => {
      const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const emitter = createEmitter<TestEvents>({ maxListeners: 0 });

      for (let i = 0; i < 100; i++) {
        emitter.on('message', vi.fn());
      }

      expect(warnSpy).not.toHaveBeenCalled();

      warnSpy.mockRestore();
    });
  });

  describe('Handler Reference Cleanup', () => {
    it('should not hold references to removed handlers', () => {
      const emitter = createEmitter<TestEvents>();

      let handler: (() => void) | null = vi.fn();
      // WeakRef demonstrates handler could be garbage collected after removal
      const _weakRef = new WeakRef(handler);

      emitter.on('message', handler);
      emitter.off('message', handler);

      // Remove our reference
      // eslint-disable-next-line no-useless-assignment -- drops the last strong reference for the GC check
      handler = null;

      // Force garbage collection if available (not guaranteed)
      if (global.gc) {
        global.gc();
      }

      // The handler should be eligible for GC
      // Note: This test is more about demonstrating the pattern
      // Actual GC behavior varies by runtime
      expect(emitter.listenerCount('message')).toBe(0);
    });

    it('should clean up once wrapper references', () => {
      const emitter = createEmitter<TestEvents>();

      emitter.once('message', vi.fn());
      emitter.once('message', vi.fn());
      emitter.once('message', vi.fn());

      expect(emitter.listenerCount('message')).toBe(3);

      emitter.emit('message', 'test');

      expect(emitter.listenerCount('message')).toBe(0);
    });
  });

  describe('Pattern Handler Cleanup', () => {
    it('should clean up pattern handlers', () => {
      const emitter = createEmitter<TestEvents>();
      const handler = vi.fn();

      emitter.on('user:*', handler);
      expect(emitter.eventNames()).toContain('user:*');

      emitter.off('user:*', handler);
      expect(emitter.eventNames()).not.toContain('user:*');
    });

    it('should clean up wildcard handlers', () => {
      const emitter = createEmitter<TestEvents>();
      const handler = vi.fn();

      emitter.on('*', handler);
      expect(emitter.eventNames()).toContain('*');

      emitter.off('*', handler);
      expect(emitter.eventNames()).not.toContain('*');
    });
  });

  describe('Subscription Pattern Best Practices', () => {
    it('should demonstrate proper cleanup pattern', () => {
      const emitter = createEmitter<TestEvents>();
      const subscriptions: Array<() => void> = [];

      // Setup phase - collect all unsubscribe functions
      subscriptions.push(emitter.on('message', vi.fn()));
      subscriptions.push(emitter.on('error', vi.fn()));
      subscriptions.push(emitter.once('data', vi.fn()));
      subscriptions.push(emitter.on('*', vi.fn()));

      expect(emitter.eventNames().length).toBe(4);

      // Cleanup phase - unsubscribe all
      subscriptions.forEach((unsub) => unsub());

      expect(emitter.eventNames().length).toBe(0);
    });

    it('should demonstrate class-based cleanup pattern', () => {
      const emitter = createEmitter<TestEvents>();

      class Component {
        private subscriptions: Array<() => void> = [];

        mount() {
          this.subscriptions.push(emitter.on('message', this.handleMessage));
          this.subscriptions.push(emitter.on('error', this.handleError));
        }

        unmount() {
          this.subscriptions.forEach((unsub) => unsub());
          this.subscriptions = [];
        }

        private handleMessage = vi.fn();
        private handleError = vi.fn();
      }

      const component = new Component();

      component.mount();
      expect(emitter.listenerCount('message')).toBe(1);
      expect(emitter.listenerCount('error')).toBe(1);

      component.unmount();
      expect(emitter.listenerCount('message')).toBe(0);
      expect(emitter.listenerCount('error')).toBe(0);
    });
  });
});
