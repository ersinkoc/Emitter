import { describe, it, expect, vi } from 'vitest';
import { HandlerStore } from '../../src/handlers';

describe('HandlerStore', () => {
  describe('add', () => {
    it('should add regular event handlers', () => {
      const store = new HandlerStore();
      const handler = vi.fn();

      store.add('message', handler);

      expect(store.get('message')).toContain(handler);
      expect(store.count('message')).toBe(1);
    });

    it('should add multiple handlers to same event', () => {
      const store = new HandlerStore();
      const handler1 = vi.fn();
      const handler2 = vi.fn();

      store.add('message', handler1);
      store.add('message', handler2);

      expect(store.count('message')).toBe(2);
      expect(store.get('message')).toEqual([handler1, handler2]);
    });

    it('should prepend handlers when prepend is true', () => {
      const store = new HandlerStore();
      const handler1 = vi.fn();
      const handler2 = vi.fn();

      store.add('message', handler1);
      store.add('message', handler2, true);

      expect(store.get('message')).toEqual([handler2, handler1]);
    });

    it('should add wildcard handlers', () => {
      const store = new HandlerStore();
      const handler = vi.fn();

      store.add('*', handler);

      expect(store.get('*')).toContain(handler);
      expect(store.count('*')).toBe(1);
    });

    it('should prepend wildcard handlers', () => {
      const store = new HandlerStore();
      const handler1 = vi.fn();
      const handler2 = vi.fn();

      store.add('*', handler1);
      store.add('*', handler2, true);

      expect(store.get('*')).toEqual([handler2, handler1]);
    });

    it('should add pattern handlers', () => {
      const store = new HandlerStore();
      const handler = vi.fn();

      store.add('user:*', handler);

      expect(store.get('user:*')).toContain(handler);
      expect(store.count('user:*')).toBe(1);
    });

    it('should prepend pattern handlers', () => {
      const store = new HandlerStore();
      const handler1 = vi.fn();
      const handler2 = vi.fn();

      store.add('user:*', handler1);
      store.add('user:*', handler2, true);

      expect(store.get('user:*')).toEqual([handler2, handler1]);
    });
  });

  describe('remove', () => {
    it('should remove regular event handlers', () => {
      const store = new HandlerStore();
      const handler = vi.fn();

      store.add('message', handler);
      const result = store.remove('message', handler);

      expect(result).toBe(true);
      expect(store.count('message')).toBe(0);
    });

    it('should return false when handler not found', () => {
      const store = new HandlerStore();
      const handler = vi.fn();

      const result = store.remove('message', handler);

      expect(result).toBe(false);
    });

    it('should remove event from map when last handler removed', () => {
      const store = new HandlerStore();
      const handler = vi.fn();

      store.add('message', handler);
      store.remove('message', handler);

      expect(store.events()).not.toContain('message');
    });

    it('should remove wildcard handlers', () => {
      const store = new HandlerStore();
      const handler = vi.fn();

      store.add('*', handler);
      const result = store.remove('*', handler);

      expect(result).toBe(true);
      expect(store.count('*')).toBe(0);
    });

    it('should return false for an unknown handler on a registered event', () => {
      const store = new HandlerStore();
      const registered = vi.fn();

      store.add('message', registered);

      expect(store.remove('message', vi.fn())).toBe(false);
      expect(store.get('message')).toEqual([registered]);
    });

    it('should return false for a pattern that has no handlers', () => {
      const store = new HandlerStore();

      expect(store.remove('user:*', vi.fn())).toBe(false);
    });

    it('should return false for an unknown handler on a registered pattern', () => {
      const store = new HandlerStore();
      const registered = vi.fn();

      store.add('user:*', registered);

      expect(store.remove('user:*', vi.fn())).toBe(false);
      expect(store.count('user:*')).toBe(1);
    });

    it('should return false when wildcard handler not found', () => {
      const store = new HandlerStore();
      const handler = vi.fn();

      const result = store.remove('*', handler);

      expect(result).toBe(false);
    });

    it('should remove pattern handlers', () => {
      const store = new HandlerStore();
      const handler = vi.fn();

      store.add('user:*', handler);
      const result = store.remove('user:*', handler);

      expect(result).toBe(true);
      expect(store.count('user:*')).toBe(0);
    });

    it('should return false when pattern handler not found', () => {
      const store = new HandlerStore();
      const handler = vi.fn();

      const result = store.remove('user:*', handler);

      expect(result).toBe(false);
    });

    it('should remove pattern from map when last handler removed', () => {
      const store = new HandlerStore();
      const handler = vi.fn();

      store.add('user:*', handler);
      store.remove('user:*', handler);

      expect(store.events()).not.toContain('user:*');
    });
  });

  describe('once wrapper matching', () => {
    it('removes a once wrapper by its original handler', () => {
      const store = new HandlerStore();
      const original = vi.fn();
      const wrapper = Object.assign(vi.fn(), { listener: original });
      store.add('event', wrapper);

      expect(store.remove('event', original)).toBe(true);
      expect(store.count('event')).toBe(0);
    });

    it('removes the most recent registration first', () => {
      const store = new HandlerStore();
      const handler = vi.fn();
      const wrapper = Object.assign(vi.fn(), { listener: handler });
      store.add('event', handler);
      store.add('event', wrapper);

      store.remove('event', handler);
      expect(store.get('event')).toEqual([handler]);
    });
  });

  describe('getMatching', () => {
    it('should return regular handlers for event', () => {
      const store = new HandlerStore();
      const handler = vi.fn();

      store.add('message', handler);
      const result = store.getMatching('message');

      expect(result).toHaveLength(1);
      expect(result[0]?.handler).toBe(handler);
      expect(result[0]?.isWildcard).toBe(false);
      expect(result[0]).toHaveProperty('priority');
    });

    it('should include wildcard handlers', () => {
      const store = new HandlerStore();
      const regularHandler = vi.fn();
      const wildcardHandler = vi.fn();

      store.add('message', regularHandler);
      store.add('*', wildcardHandler);

      const result = store.getMatching('message');

      expect(result).toHaveLength(2);
      expect(result[0]?.handler).toBe(regularHandler);
      expect(result[0]?.isWildcard).toBe(false);
      expect(result[1]?.handler).toBe(wildcardHandler);
      expect(result[1]?.isWildcard).toBe(true);
    });

    it('should include matching pattern handlers', () => {
      const store = new HandlerStore();
      const regularHandler = vi.fn();
      const patternHandler = vi.fn();

      store.add('user:login', regularHandler);
      store.add('user:*', patternHandler);

      const result = store.getMatching('user:login');

      expect(result).toHaveLength(2);
      expect(result[0]?.handler).toBe(regularHandler);
      expect(result[0]?.isWildcard).toBe(false);
      expect(result[1]?.handler).toBe(patternHandler);
      expect(result[1]?.isWildcard).toBe(false);
      expect(result[1]?.pattern).toBe('user:*');
    });

    it('should not include non-matching pattern handlers', () => {
      const store = new HandlerStore();
      const handler = vi.fn();
      const patternHandler = vi.fn();

      store.add('message', handler);
      store.add('user:*', patternHandler);

      const result = store.getMatching('message');

      expect(result).toHaveLength(1);
      expect(result[0]?.handler).toBe(handler);
      expect(result[0]?.isWildcard).toBe(false);
    });

    it('should return all matching handlers in order', () => {
      const store = new HandlerStore();
      const h1 = vi.fn();
      const h2 = vi.fn();
      const h3 = vi.fn();
      const h4 = vi.fn();

      store.add('user:login', h1);
      store.add('user:login', h2);
      store.add('*', h3);
      store.add('user:*', h4);

      const result = store.getMatching('user:login');

      expect(result).toHaveLength(4);
      expect(result.map((r) => r.handler)).toEqual([h1, h2, h3, h4]);
    });

    it('should respect prepend priority across handler types', () => {
      const store = new HandlerStore();
      const h1 = vi.fn(); // regular - priority 1
      const h2 = vi.fn(); // wildcard - priority 2
      const h3 = vi.fn(); // prepended wildcard - priority -1 (should be first)

      store.add('user:login', h1);
      store.add('*', h2);
      store.add('*', h3, true); // prepend - should run first

      const result = store.getMatching('user:login');

      expect(result).toHaveLength(3);
      // h3 (prepended) should be first
      expect(result[0]?.handler).toBe(h3);
      expect(result[1]?.handler).toBe(h1);
      expect(result[2]?.handler).toBe(h2);
    });
  });

  describe('clear', () => {
    it('should clear all handlers when no event specified', () => {
      const store = new HandlerStore();

      store.add('message', vi.fn());
      store.add('error', vi.fn());
      store.add('*', vi.fn());
      store.add('user:*', vi.fn());

      store.clear();

      expect(store.events()).toHaveLength(0);
    });

    it('should clear handlers for specific event', () => {
      const store = new HandlerStore();

      store.add('message', vi.fn());
      store.add('error', vi.fn());

      store.clear('message');

      expect(store.events()).toEqual(['error']);
    });

    it('should clear wildcard handlers', () => {
      const store = new HandlerStore();

      store.add('*', vi.fn());
      store.add('message', vi.fn());

      store.clear('*');

      expect(store.count('*')).toBe(0);
      expect(store.count('message')).toBe(1);
    });

    it('should clear pattern handlers', () => {
      const store = new HandlerStore();

      store.add('user:*', vi.fn());
      store.add('message', vi.fn());

      store.clear('user:*');

      expect(store.count('user:*')).toBe(0);
      expect(store.count('message')).toBe(1);
    });
  });

  describe('count', () => {
    it('should return 0 for events with no handlers', () => {
      const store = new HandlerStore();

      expect(store.count('message')).toBe(0);
      expect(store.count('*')).toBe(0);
      expect(store.count('user:*')).toBe(0);
    });

    it('should return correct count for events', () => {
      const store = new HandlerStore();

      store.add('message', vi.fn());
      store.add('message', vi.fn());
      store.add('message', vi.fn());

      expect(store.count('message')).toBe(3);
    });
  });

  describe('events', () => {
    it('should return empty array when no handlers', () => {
      const store = new HandlerStore();

      expect(store.events()).toEqual([]);
    });

    it('should return all event names', () => {
      const store = new HandlerStore();

      store.add('message', vi.fn());
      store.add('error', vi.fn());
      store.add('*', vi.fn());
      store.add('user:*', vi.fn());

      const events = store.events();

      expect(events).toContain('message');
      expect(events).toContain('error');
      expect(events).toContain('*');
      expect(events).toContain('user:*');
    });
  });

  describe('get', () => {
    it('should return empty array for non-existing event', () => {
      const store = new HandlerStore();

      expect(store.get('message')).toEqual([]);
    });

    it('should return handlers for existing event', () => {
      const store = new HandlerStore();
      const handler = vi.fn();

      store.add('message', handler);

      expect(store.get('message')).toEqual([handler]);
    });

    it('should return copy of handlers array', () => {
      const store = new HandlerStore();
      const handler = vi.fn();

      store.add('message', handler);
      const handlers = store.get('message');
      handlers.push(vi.fn());

      expect(store.get('message')).toHaveLength(1);
    });

    it('should return pattern handlers', () => {
      const store = new HandlerStore();
      const handler = vi.fn();

      store.add('user:*', handler);

      expect(store.get('user:*')).toEqual([handler]);
    });

    it('should return empty for non-existing pattern', () => {
      const store = new HandlerStore();

      expect(store.get('user:*')).toEqual([]);
    });

    it('should handle invalid pattern gracefully', () => {
      const store = new HandlerStore();

      // :* has no prefix (length <= 2), so isPatternWildcard returns false
      // This means it gets added as a regular event with name ':*'
      const handler = vi.fn();
      store.add(':*', handler);

      // Since it's treated as a regular event, get(':*') returns it as a regular handler
      expect(store.get(':*')).toEqual([handler]);
      expect(store.events()).toContain(':*');
    });
  });
});
