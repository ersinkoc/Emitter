import { describe, it, expect, expectTypeOf, vi } from 'vitest';
import { Emitter, createEmitter } from '../../src/emitter';
import type { EmitterInstance, EventMap } from '../../src/types';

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

describe('1.2.1 regressions', () => {
  it('types pattern handlers as (eventName, payload) on an untyped emitter', () => {
    const emitter = createEmitter();
    const seen: Array<[string, unknown]> = [];
    // Before 1.2.1 these parameters were implicitly `any` (TS7006 under strict) and a
    // one-parameter handler's argument was typed as the payload.
    emitter.on('user:*', (event, payload) => {
      expectTypeOf(event).toEqualTypeOf<string>();
      seen.push([event, payload]);
    });
    emitter.once('user:*', (event) => {
      expectTypeOf(event).toEqualTypeOf<string>();
    });
    emitter.prependListener('user:*', (event: string) => event);
    emitter.prependOnceListener('*', (event: string) => event);
    emitter.on('plain', (payload) => {
      expectTypeOf(payload).toEqualTypeOf<unknown>();
    });

    emitter.emit('user:login', { id: 1 });
    expect(seen).toEqual([['user:login', { id: 1 }]]);
  });

  it('types pattern handlers as (eventName, payload) on a typed emitter', () => {
    const emitter = createEmitter<{ 'user:login': { id: number }; msg: string }>();
    emitter.on('user:*', (event, payload) => {
      expectTypeOf(event).toEqualTypeOf<string>();
      expectTypeOf(payload).toEqualTypeOf<unknown>();
    });
    emitter.on('msg', (msg) => {
      expectTypeOf(msg).toEqualTypeOf<string>();
    });
    expect(emitter.listenerCount('user:*')).toBe(1);
  });

  it("routes async rejections from emit() to 'error' listeners with errorHandling 'throw'", async () => {
    const emitter = createEmitter<{ save: number; error: Error }>({ errorHandling: 'throw' });
    const boom = new Error('async failure');
    const onErrorEvent = vi.fn();
    emitter.on('error', onErrorEvent);
    emitter.on('save', async () => {
      throw boom;
    });

    expect(() => emitter.emit('save', 1)).not.toThrow();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(onErrorEvent).toHaveBeenCalledWith(boom);
  });

  it("logs async rejections from emit() with errorHandling 'throw' and no error listener", async () => {
    const logger = { log: vi.fn(), warn: vi.fn(), error: vi.fn() };
    const emitter = createEmitter<{ save: number }>({ errorHandling: 'throw', logger });
    const boom = new Error('async failure');
    emitter.on('save', async () => {
      throw boom;
    });

    emitter.emit('save', 1);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(logger.error).toHaveBeenCalledWith("Unhandled error in 'save' handler:", boom);
  });

  it('still throws synchronous errors from emit() with errorHandling throw', () => {
    const emitter = createEmitter<{ save: number }>({ errorHandling: 'throw' });
    emitter.on('save', () => {
      throw new Error('sync failure');
    });
    expect(() => emitter.emit('save', 1)).toThrow('sync failure');
  });

  it('passes async rejections from emit() to onError and the other strategies', async () => {
    const onError = vi.fn();
    const custom = createEmitter<{ save: number }>({ errorHandling: 'throw', onError });
    const boom = new Error('async failure');
    custom.on('save', async () => {
      throw boom;
    });
    const logger = { log: vi.fn(), warn: vi.fn(), error: vi.fn() };
    const silent = createEmitter<{ save: number }>({ errorHandling: 'silent', logger });
    silent.on('save', async () => {
      throw boom;
    });

    custom.emit('save', 1);
    silent.emit('save', 1);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(onError).toHaveBeenCalledWith(boom, 'save');
    expect(logger.error).not.toHaveBeenCalled();
  });

  it('never turns a failing logger into an unhandled rejection', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const logger = {
      log: vi.fn(),
      warn: vi.fn(),
      error: () => {
        throw new Error('logger broke');
      },
    };
    const emitter = createEmitter<{ save: number }>({ errorHandling: 'throw', logger });
    emitter.on('save', async () => {
      throw new Error('async failure');
    });

    emitter.emit('save', 1);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(consoleError).toHaveBeenCalledWith(
      "[Emitter] Error while handling a rejected 'save' handler:",
      expect.objectContaining({ message: 'logger broke' })
    );
    consoleError.mockRestore();
  });

  it('emitAsync keeps an undefined slot for a failed handler, like emitParallel', async () => {
    const emitter = createEmitter<{ s: number }>({ errorHandling: 'silent' });
    emitter.on('s', () => 'a');
    emitter.on('s', () => {
      throw new Error('x');
    });
    emitter.on('s', () => 'c');

    expect(await emitter.emitAsync('s', 1)).toEqual(['a', undefined, 'c']);
    expect(await emitter.emitParallel('s', 1)).toEqual(['a', undefined, 'c']);
  });

  it('warns about too many listeners once per event name', () => {
    const logger = { log: vi.fn(), warn: vi.fn(), error: vi.fn() };
    const emitter = createEmitter({ maxListeners: 2, logger });
    for (let i = 0; i < 5; i++) emitter.on('tick', () => {});
    for (let i = 0; i < 4; i++) emitter.on('tock', () => {});

    expect(logger.warn).toHaveBeenCalledTimes(2);
    expect(logger.warn).toHaveBeenNthCalledWith(
      1,
      'Possible memory leak detected. 3 listeners for "tick" event.'
    );
    expect(logger.warn).toHaveBeenNthCalledWith(
      2,
      'Possible memory leak detected. 3 listeners for "tock" event.'
    );
  });

  it('warns again after an event is cleared', () => {
    const logger = { log: vi.fn(), warn: vi.fn(), error: vi.fn() };
    const emitter = createEmitter({ maxListeners: 1, logger });
    const fill = (): void => {
      emitter.on('tick', () => {});
      emitter.on('tick', () => {});
    };

    fill();
    emitter.offAll('tick');
    fill();
    emitter.clear();
    fill();
    emitter.removeAllListeners();
    fill();

    expect(logger.warn).toHaveBeenCalledTimes(4);
  });
});

describe('multi-segment patterns', () => {
  it('a pattern with a nested prefix fires for matching events only', () => {
    const emitter = createEmitter();
    const names: string[] = [];
    emitter.on('user:profile:*', (name) => void names.push(name));

    emitter.emit('user:profile:update', {});
    emitter.emit('user:login', {});
    emitter.emit('user:profile', {});

    expect(names).toEqual(['user:profile:update']);
  });

  it('nested and outer patterns both fire, in registration order', () => {
    const emitter = createEmitter();
    const order: string[] = [];
    emitter.on('a:b:*', () => void order.push('a:b:*'));
    emitter.on('a:*', () => void order.push('a:*'));

    emitter.emit('a:b:c', {});

    expect(order).toEqual(['a:b:*', 'a:*']);
  });

  it('skips the empty prefix of an event name with a leading colon', () => {
    const emitter = createEmitter();
    const names: string[] = [];
    emitter.on('::*', (name) => void names.push(name));

    emitter.emit('::z', {});
    emitter.emit(':z', {});

    expect(names).toEqual(['::z']);
  });
});

describe('once() under overlapping emits', () => {
  it('fires once when an earlier listener re-emits the event', () => {
    const emitter = createEmitter<{ tick: number }>();
    const handler = vi.fn();
    emitter.on('tick', (n) => {
      if (n === 1) emitter.emit('tick', 2);
    });
    emitter.once('tick', handler);

    emitter.emit('tick', 1);

    expect(handler.mock.calls).toEqual([[2]]);
  });

  it('prependOnceListener() fires once when a listener prepended later re-emits', () => {
    const emitter = createEmitter<{ tick: number }>();
    const handler = vi.fn();
    emitter.prependOnceListener('tick', handler);
    emitter.prependListener('tick', (n) => {
      if (n === 1) emitter.emit('tick', 2);
    });

    emitter.emit('tick', 1);

    expect(handler.mock.calls).toEqual([[2]]);
  });

  it('fires once across overlapping emitAsync() calls', async () => {
    const emitter = createEmitter<{ tick: number }>();
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    const handler = vi.fn();
    emitter.on('tick', () => gate);
    emitter.once('tick', handler);

    const first = emitter.emitAsync('tick', 1);
    const second = emitter.emitAsync('tick', 2);
    release();
    await Promise.all([first, second]);

    expect(handler.mock.calls).toEqual([[1]]);
  });
});

describe('unsubscribe function is bound to its own registration', () => {
  it('does not remove a later once() registration of the same handler', () => {
    const emitter = createEmitter<{ x: number }>();
    const handler = vi.fn();
    const unsubscribe = emitter.on('x', handler);
    emitter.once('x', handler);

    unsubscribe();
    emitter.emit('x', 1);
    emitter.emit('x', 2);

    expect(handler.mock.calls).toEqual([[1]]);
    expect(emitter.eventNames()).toEqual([]);
  });

  it('removes the prepended registration, not a later appended one', () => {
    const emitter = createEmitter<{ x: number }>();
    const order: string[] = [];
    const handler = () => void order.push('h');
    const unsubscribe = emitter.prependListener('x', handler);
    emitter.on('x', () => void order.push('g'));
    emitter.on('x', handler);

    unsubscribe();
    emitter.emit('x', 1);

    expect(order).toEqual(['g', 'h']);
  });

  it('is a no-op when called again or after offAll()', () => {
    const emitter = createEmitter<{ x: number }>();
    const handler = vi.fn();
    const first = emitter.on('x', handler);
    emitter.on('x', handler);
    first();
    first();
    expect(emitter.listenerCount('x')).toBe(1);

    const stale = emitter.on('x', handler);
    emitter.offAll('x');
    emitter.on('x', handler);
    stale();
    emitter.emit('x', 1);
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('works for wildcard and pattern registrations', () => {
    const emitter = createEmitter();
    const handler = vi.fn();
    const offWildcard = emitter.on('*', handler);
    const offPattern = emitter.on('a:b:*', handler);
    emitter.on('a:b:*', handler);

    offWildcard();
    offWildcard();
    offPattern();
    offPattern();
    emitter.emit('a:b:c', 1);

    expect(handler.mock.calls).toEqual([['a:b:c', 1]]);
    expect(emitter.eventNames()).toEqual(['a:b:*']);
  });
});

describe('thrown values that cannot be converted to a string', () => {
  const unconvertible = () => [
    Object.create(null) as object,
    {
      toString(): string {
        throw new Error('no string');
      },
    },
    (() => {
      const revocable = Proxy.revocable({}, {});
      revocable.revoke();
      return revocable.proxy;
    })(),
  ];

  it('stay inside the error strategy for emitAsync() and emitParallel()', async () => {
    for (const value of unconvertible()) {
      const emitter = createEmitter<{ x: number }>({ errorHandling: 'silent' });
      emitter.on('x', () => {
        // eslint-disable-next-line @typescript-eslint/only-throw-error -- covers non-Error throws
        throw value;
      });
      emitter.on('x', () => Promise.reject(value as Error));
      emitter.on('x', () => 'after');

      await expect(emitter.emitAsync('x', 1)).resolves.toEqual([undefined, undefined, 'after']);
      await expect(emitter.emitParallel('x', 1)).resolves.toEqual([undefined, undefined, 'after']);
    }
  });

  it('reach error listeners from emit() without an unhandled rejection', async () => {
    const unhandled = vi.fn();
    process.on('unhandledRejection', unhandled);
    try {
      for (const value of unconvertible()) {
        const emitter = createEmitter<{ x: number; error: Error }>();
        const onError = vi.fn();
        emitter.on('error', onError);
        emitter.on('x', () => {
          // eslint-disable-next-line @typescript-eslint/only-throw-error -- covers non-Error throws
          throw value;
        });
        emitter.on('x', () => Promise.reject(value as Error));

        emitter.emit('x', 1);
        await new Promise((resolve) => setImmediate(resolve));

        expect(onError).toHaveBeenCalledTimes(2);
        for (const [error] of onError.mock.calls as [Error][]) {
          expect(error).toBeInstanceOf(Error);
          expect(error.message).toMatch(/Non-error value thrown/);
        }
      }
      await new Promise((resolve) => setImmediate(resolve));
    } finally {
      process.off('unhandledRejection', unhandled);
    }
    expect(unhandled).not.toHaveBeenCalled();
  });
});

describe('an emitter assigned to an EmitterInstance annotation', () => {
  // Type checked by `npm run typecheck`. TypeScript inferred the event map from the
  // annotation as `{ [x: string]: {} }`, which is not assignable to it (TS2322).
  interface AppEvents {
    ready: undefined;
    'user:login': { userId: string };
  }

  it('compiles for the untyped and typed factory and constructor', () => {
    const fromFactory: EmitterInstance<EventMap> = createEmitter();
    const fromClass: EmitterInstance<EventMap> = new Emitter();
    const typedFactory: EmitterInstance<AppEvents> = createEmitter();
    const typedClass: EmitterInstance<AppEvents> = new Emitter();
    const explicit: EmitterInstance<AppEvents> = createEmitter<AppEvents>();

    const seen: unknown[] = [];
    fromFactory.on('anything', (payload) => void seen.push(payload));
    fromFactory.emit('anything', 1);
    fromClass.on('x:*', (eventName, payload) => void seen.push([eventName, payload]));
    fromClass.emit('x:y', 2);
    typedFactory.on('user:login', (payload) => {
      expectTypeOf(payload).toEqualTypeOf<{ userId: string }>();
      seen.push(payload.userId);
    });
    typedFactory.emit('user:login', { userId: 'u1' });
    // @ts-expect-error the payload is still checked against the annotation's event map
    typedClass.emit('user:login', { id: 1 });
    // @ts-expect-error unknown event names are still rejected
    explicit.emit('nope', undefined);

    expect(seen).toEqual([1, ['x:y', 2], 'u1']);
  });

  it('keeps the inferred types of unannotated emitters', () => {
    expectTypeOf(createEmitter()).toEqualTypeOf<Emitter<EventMap>>();
    expectTypeOf(new Emitter()).toEqualTypeOf<Emitter<EventMap>>();
    expectTypeOf(createEmitter<AppEvents>()).toEqualTypeOf<Emitter<AppEvents>>();
    expectTypeOf<Emitter<AppEvents>>().toMatchTypeOf<EmitterInstance<AppEvents>>();
    expect(Object.keys(createEmitter())).not.toContain('~events');
    expect('~events' in createEmitter()).toBe(false);
  });
});

describe('async onError', () => {
  it('logs a rejecting async onError instead of leaving an unhandled rejection', async () => {
    const unhandled: unknown[] = [];
    const probe = (reason: unknown): void => {
      unhandled.push(reason);
    };
    process.on('unhandledRejection', probe);
    try {
      const failure = new Error('report failed');
      const logger = { error: vi.fn(), warn: vi.fn(), log: vi.fn() };
      const emitter = createEmitter<{ a: number; b: number }>({
        // eslint-disable-next-line @typescript-eslint/no-misused-promises -- an async onError is what this test covers
        onError: async () => {
          await Promise.resolve();
          throw failure;
        },
        logger,
      });
      emitter.on('a', () => {
        throw new Error('listener failed');
      });
      emitter.on('b', async () => {
        await Promise.resolve();
        throw new Error('async listener failed');
      });

      emitter.emit('a', 1);
      emitter.emit('b', 1);
      await new Promise((resolve) => setTimeout(resolve, 10));

      expect(logger.error).toHaveBeenCalledTimes(2);
      expect(logger.error).toHaveBeenCalledWith(
        '[Emitter] Error in custom error handler:',
        failure
      );
      expect(unhandled).toEqual([]);
    } finally {
      process.off('unhandledRejection', probe);
    }
  });
});
