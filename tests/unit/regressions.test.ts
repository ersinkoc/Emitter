import { describe, it, expect, vi } from 'vitest';
import { createEmitter } from '../../src/emitter';

describe('once/off interplay', () => {
  it('off() removes a once handler only for that event', () => {
    const emitter = createEmitter<{ a: string; b: string }>();
    const handler = vi.fn();
    emitter.once('a', handler);
    emitter.once('b', handler);

    emitter.off('a', handler);
    emitter.emit('a', 'A');
    emitter.emit('b', 'B');

    expect(handler.mock.calls).toEqual([['B']]);
  });

  it('off() removes an on() handler even if the same handler is a once handler elsewhere', () => {
    const emitter = createEmitter<{ x: string; y: string }>();
    const handler = vi.fn();
    emitter.on('x', handler);
    emitter.once('y', handler);

    emitter.off('x', handler);
    emitter.emit('x', 'X');
    emitter.emit('y', 'Y');

    expect(handler.mock.calls).toEqual([['Y']]);
  });

  it('each once() unsubscribe removes its own registration', () => {
    const emitter = createEmitter<{ s: number }>();
    const first = vi.fn();
    const second = vi.fn();
    const unsubscribeFirst = emitter.once('s', first);
    emitter.once('s', second);

    unsubscribeFirst();
    emitter.emit('s', 1);

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledWith(1);
  });

  it('listeners() returns the original handlers', () => {
    const emitter = createEmitter<{ e: number }>();
    const handler = vi.fn();
    emitter.once('e', handler);
    expect(emitter.listeners('e')).toEqual([handler]);
  });

  it('prependOnceListener handlers can be removed with off()', () => {
    const emitter = createEmitter<{ e: number }>();
    const handler = vi.fn();
    emitter.prependOnceListener('e', handler);
    emitter.off('e', handler);
    emitter.emit('e', 1);
    expect(handler).not.toHaveBeenCalled();
  });
});

describe('unhandled handler errors', () => {
  it('are logged when there is no error listener', () => {
    const logger = { log: vi.fn(), warn: vi.fn(), error: vi.fn() };
    const emitter = createEmitter<{ z: number }>({ logger });
    const boom = new Error('boom');
    emitter.on('z', () => {
      throw boom;
    });

    expect(() => emitter.emit('z', 1)).not.toThrow();
    expect(logger.error).toHaveBeenCalledWith("Unhandled error in 'z' handler:", boom);
  });

  it('log failures inside error listeners', () => {
    const logger = { log: vi.fn(), warn: vi.fn(), error: vi.fn() };
    const emitter = createEmitter<{ z: number; error: Error }>({ logger });
    emitter.on('z', () => {
      throw new Error('first');
    });
    emitter.on('error', () => {
      throw new Error('second');
    });

    emitter.emit('z', 1);
    expect(logger.error).toHaveBeenCalledWith(
      "Error in 'error' handler while handling 'z':",
      expect.objectContaining({ message: 'second' })
    );
  });

  it('log errors thrown by error listeners themselves', () => {
    const logger = { log: vi.fn(), warn: vi.fn(), error: vi.fn() };
    const emitter = createEmitter<{ error: Error }>({ logger });
    emitter.on('error', () => {
      throw new Error('inner');
    });
    emitter.emit('error', new Error('outer'));
    expect(logger.error).toHaveBeenCalledWith(
      "Unhandled error in 'error' handler:",
      expect.objectContaining({ message: 'inner' })
    );
  });
});
