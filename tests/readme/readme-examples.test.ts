/**
 * README examples, verbatim. Every ```typescript block of README.md is either
 * reproduced below (between `README` markers, imports omitted because they are
 * hoisted to the top of this file) and run, or is the type import listing, which
 * is reproduced as an import of this file. The drift guard at the bottom fails
 * when the README changes without this file.
 *
 * Names a README example leaves to the reader (`handler`, `data`, `reportToSentry`,
 * and `emitter` from the Quick Start) are defined before each example.
 */
import { describe, it, expect, expectTypeOf, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Emitter, createEmitter } from '../../src/index';
import type {
  EventMap,
  EventHandler,
  Unsubscribe,
  MaybePromise,
  EmitterOptions,
  EmitterInstance,
  EmitterLogger,
  ErrorHandling,
  Handler,
  WildcardHandler,
  PatternHandler,
} from '../../src/index';

// vitest runs from the package root
const readmePath = resolve(process.cwd(), 'README.md');
const thisFile = resolve(process.cwd(), 'tests/readme/readme-examples.test.ts');

// The Quick Start's event map, used by the examples after it
interface MyEvents {
  'user:login': { userId: string; timestamp: number };
  'user:logout': { userId: string };
  message: string;
  error: Error;
}

function quickStartEmitter() {
  return createEmitter<MyEvents>();
}

function captureConsole() {
  const format = (args: unknown[]) =>
    args.map((a) => (typeof a === 'string' ? a : a instanceof Error ? `Error(${a.message})` : JSON.stringify(a))).join(' ');
  const log: string[] = [];
  const warn: string[] = [];
  const error: string[] = [];
  vi.spyOn(console, 'log').mockImplementation((...args: unknown[]) => void log.push(format(args)));
  vi.spyOn(console, 'warn').mockImplementation((...args: unknown[]) => void warn.push(format(args)));
  vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => void error.push(format(args)));
  return { log, warn, error };
}

const tick = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

afterEach(() => {
  vi.restoreAllMocks();
});

describe('README examples', () => {
  it('Quick Start', () => {
    const out = captureConsole();
    const now = vi.spyOn(Date, 'now').mockReturnValue(1700000000000);
    const seen: unknown[] = [];
    // README:begin
    // Define your events
    interface MyEvents {
      'user:login': { userId: string; timestamp: number };
      'user:logout': { userId: string };
      'message': string;
      'error': Error;
    }

    // Create typed emitter
    const emitter = createEmitter<MyEvents>();

    // Subscribe to events
    emitter.on('user:login', (payload) => {
      console.log(`User ${payload.userId} logged in`);
    });

    // Emit events
    emitter.emit('user:login', { userId: 'user_123', timestamp: Date.now() });
    // README:end
    expect(out.log).toEqual(['User user_123 logged in']);
    emitter.on('user:login', (payload) => void seen.push(payload));
    emitter.emit('user:login', { userId: 'u2', timestamp: Date.now() });
    expect(seen).toEqual([{ userId: 'u2', timestamp: 1700000000000 }]);
    expect(now).toHaveBeenCalled();
    expectTypeOf(emitter.emit).parameter(0).toEqualTypeOf<keyof MyEvents>();
    // @ts-expect-error the payload is typed by the event map
    emitter.emit('message', 42);
  });

  it('Creating an Emitter', () => {
    const out = captureConsole();
    // README:begin
    // Factory function (options are optional; see Configuration)
    const emitter = createEmitter<MyEvents>();

    // Or extend the class
    class MyService extends Emitter<MyEvents> {
      doSomething() {
        this.emit('message', 'Done!');
      }
    }
    // README:end
    expect(emitter).toBeInstanceOf(Emitter);
    const service = new MyService();
    service.on('message', (payload) => console.log(payload));
    service.doSomething();
    expect(out.log).toEqual(['Done!']);
  });

  it('Subscribing to Events', () => {
    const out = captureConsole();
    const emitter = quickStartEmitter();
    const handler = vi.fn((payload: string) => console.log(`handler: ${payload}`));
    emitter.on('*', (eventName) => console.log(`wildcard: ${eventName}`));
    // README:begin
    // Basic subscription (returns unsubscribe function)
    const unsubscribe = emitter.on('message', (payload) => {
      console.log(payload);
    });
    unsubscribe(); // Remove subscription

    // Node.js style alias
    emitter.addListener('message', handler);

    // Subscribe once (auto-unsubscribes after first emit)
    emitter.once('message', (payload) => {
      console.log('First message:', payload);
    });

    // Prepend listener (runs before ALL other handlers, including wildcards)
    emitter.prependListener('message', (payload) => {
      console.log('Runs first:', payload);
    });
    // README:end
    emitter.emit('message', 'one');
    emitter.emit('message', 'two');
    // handlers otherwise run in registration order, wildcards included
    expect(out.log).toEqual([
      'Runs first: one',
      'wildcard: message',
      'handler: one',
      'First message: one',
      'Runs first: two',
      'wildcard: message',
      'handler: two',
    ]);
  });

  it('Wildcard Events', () => {
    const out = captureConsole();
    const emitter = quickStartEmitter();
    // README:begin
    // Listen to ALL events
    emitter.on('*', (eventName, payload) => {
      console.log(`[${eventName}]`, payload);
    });

    // Listen to events matching pattern
    emitter.on('user:*', (eventName, payload) => {
      console.log(`User event: ${eventName}`, payload);
    });
    // README:end
    emitter.emit('user:logout', { userId: 'u1' });
    emitter.emit('message', 'hi');
    expect(out.log).toEqual([
      '[user:logout] {"userId":"u1"}',
      'User event: user:logout {"userId":"u1"}',
      '[message] hi',
    ]);
  });

  it('Wildcard and pattern handlers are typed (eventName: string, payload: unknown)', () => {
    const typed = quickStartEmitter();
    const untyped = createEmitter();
    typed.on('*', (eventName, payload) => {
      expectTypeOf(eventName).toEqualTypeOf<string>();
      expectTypeOf(payload).toEqualTypeOf<unknown>();
    });
    untyped.on('user:*', (eventName, payload) => {
      expectTypeOf(eventName).toEqualTypeOf<string>();
      expectTypeOf(payload).toEqualTypeOf<unknown>();
    });
    expect(typed.listenerCount('*') + untyped.listenerCount('user:*')).toBe(2);
  });

  it('Emitting Events', async () => {
    const emitter = quickStartEmitter();
    const trace: string[] = [];
    let calls = 0;
    const slow = (result: string) => async () => {
      const call = ++calls;
      trace.push(`start ${call}`);
      await tick(5);
      trace.push(`end ${call}`);
      return result;
    };
    emitter.on('message', slow('first'));
    emitter.on('message', slow('second'));
    // README:begin
    // Sync emit (fire and forget)
    emitter.emit('message', 'Hello!');

    // Async emit - sequential (handlers run one after another)
    const sequential = await emitter.emitAsync('message', 'Hello!');

    // Async emit - parallel (all handlers run concurrently)
    // 10 handlers × 100ms = ~100ms total (vs 1000ms with emitAsync)
    const parallel = await emitter.emitParallel('message', 'Hello!');
    // README:end
    expect(sequential).toEqual(['first', 'second']);
    expect(parallel).toEqual(['first', 'second']);
    // calls 1 and 2 come from emit(), 3 and 4 from emitAsync(), 5 and 6 from emitParallel()
    expect(trace.indexOf('end 3')).toBeLessThan(trace.indexOf('start 4'));
    expect(trace.indexOf('start 6')).toBeLessThan(trace.indexOf('end 5'));
  });

  it('a failed handler leaves undefined in its result slot', async () => {
    for (const errorHandling of ['emit', 'silent'] as const) {
      const emitter = createEmitter<MyEvents>({ errorHandling });
      emitter.on('error', () => undefined);
      emitter.on('message', () => 'a');
      emitter.on('message', () => {
        throw new Error('nope');
      });
      emitter.on('message', async () => 'c');
      expect(await emitter.emitAsync('message', 'x')).toEqual(['a', undefined, 'c']);
      expect(await emitter.emitParallel('message', 'x')).toEqual(['a', undefined, 'c']);
    }
  });

  it('Removing Handlers', () => {
    const emitter = quickStartEmitter();
    const handler = vi.fn();
    const other = vi.fn();
    emitter.on('message', handler);
    emitter.on('message', other);
    emitter.on('user:logout', other);
    // README:begin
    // Remove specific handler
    emitter.off('message', handler);
    // or Node.js style:
    emitter.removeListener('message', handler);

    // Remove all handlers for event
    emitter.offAll('message');
    // or Node.js style:
    emitter.removeAllListeners('message');

    // Remove all handlers
    emitter.clear();
    // or:
    emitter.removeAllListeners();
    // README:end
    emitter.emit('message', 'x');
    emitter.emit('user:logout', { userId: 'u1' });
    expect(handler).not.toHaveBeenCalled();
    expect(other).not.toHaveBeenCalled();
    expect(emitter.eventNames()).toEqual([]);

    // each step on its own
    emitter.on('message', handler);
    emitter.on('message', other);
    emitter.off('message', handler);
    expect(emitter.listeners('message')).toEqual([other]);
    emitter.on('message', handler);
    emitter.removeListener('message', handler);
    expect(emitter.listeners('message')).toEqual([other]);
    emitter.on('user:logout', other);
    emitter.offAll('message');
    expect(emitter.eventNames()).toEqual(['user:logout']);
    emitter.on('message', handler);
    emitter.removeAllListeners('message');
    expect(emitter.eventNames()).toEqual(['user:logout']);
    emitter.clear();
    expect(emitter.eventNames()).toEqual([]);
  });

  it('Inspecting Listeners', () => {
    const emitter = quickStartEmitter();
    const handler = (payload: string) => payload;
    emitter.on('message', handler);
    emitter.on('user:*', () => undefined);
    // README:begin
    emitter.listenerCount('message');  // Number of listeners
    emitter.listeners('message');      // Array of handlers
    emitter.eventNames();              // All event names with listeners
    emitter.hasListeners('message');   // Boolean check
    // README:end
    expect(emitter.listenerCount('message')).toBe(1);
    expect(emitter.listeners('message')).toEqual([handler]);
    expect(emitter.eventNames()).toEqual(['message', 'user:*']);
    expect(emitter.hasListeners('message')).toBe(true);
    expect(emitter.hasListeners('user:logout')).toBe(false);
  });

  it('Configuration', () => {
    const out = captureConsole();
    // README:begin
    const emitter = createEmitter<MyEvents>({
      // Error handling: 'emit' (default), 'throw', or 'silent'
      errorHandling: 'emit',

      // Custom error handler
      onError: (error, eventName) => {
        console.error(`Error in ${eventName}:`, error);
      },

      // Max listeners before warning (default: 10, 0 = disabled); warns once per event
      maxListeners: 10,

      // Enable debug logging
      debug: false,

      // Custom logger
      logger: console,
    });

    // Runtime configuration
    emitter.setMaxListeners(50);
    emitter.setDebug(true);
    // README:end
    expect(emitter.getMaxListeners()).toBe(50);
    expect(emitter.isDebug()).toBe(true);
    expect(createEmitter().getMaxListeners()).toBe(10);

    emitter.on('message', () => {
      throw new Error('bad');
    });
    emitter.emit('message', 'x');
    expect(out.error).toEqual(['Error in message: Error(bad)']);
    expect(out.log.length).toBeGreaterThan(0); // debug logging is on

    // the max-listeners warning fires once per event, and 0 disables it
    const limited = createEmitter<MyEvents>({ maxListeners: 1 });
    for (let i = 0; i < 3; i++) limited.on('message', () => undefined);
    expect(out.warn).toHaveLength(1);
    const unlimited = createEmitter<MyEvents>({ maxListeners: 0 });
    for (let i = 0; i < 20; i++) unlimited.on('message', () => undefined);
    expect(out.warn).toHaveLength(1);
  });

  it('Error Handling', async () => {
    const out = captureConsole();
    const data = { id: 1 };
    const reportToSentry = vi.fn();
    // README:begin
    // Strategy 1: 'emit' (default) - errors emitted to 'error' event
    const emitter1 = createEmitter({ errorHandling: 'emit' });
    emitter1.on('error', (error) => console.error(error));

    // Strategy 2: 'throw' - errors re-thrown
    const emitter2 = createEmitter({ errorHandling: 'throw' });
    try {
      emitter2.emit('event', data);
    } catch (error) {
      console.error(error);
    }
    // emit() can't throw a rejection from an async handler (it has already returned);
    // such errors go to 'error' listeners, or are logged, as with 'emit'.
    // Use `await emitter2.emitAsync(...)` to have them thrown.

    // Strategy 3: 'silent' - errors ignored
    const emitter3 = createEmitter({ errorHandling: 'silent' });

    // Strategy 4: Custom handler
    const emitter4 = createEmitter({
      onError: (error, eventName) => {
        reportToSentry(error, { eventName });
      },
    });
    // README:end
    expect(out.error).toEqual([]); // nothing failed yet

    // 1: a handler error goes to the 'error' listener
    emitter1.on('event', () => {
      throw new Error('one');
    });
    emitter1.emit('event', data);
    expect(out.error).toEqual(['Error(one)']);

    // 2: a sync handler error is thrown by emit()
    const failing = () => {
      throw new Error('two');
    };
    emitter2.on('event', failing);
    expect(() => emitter2.emit('event', data)).toThrow('two');
    emitter2.off('event', failing);
    // an async rejection is logged after emit() returned, and thrown by emitAsync()
    emitter2.on('event', async () => {
      await tick(1);
      throw new Error('late');
    });
    expect(() => emitter2.emit('event', data)).not.toThrow();
    await tick(10);
    expect(out.error).toHaveLength(2);
    expect(out.error[1]).toContain('late');
    await expect(emitter2.emitAsync('event', data)).rejects.toThrow('late');

    // 3: ignored
    emitter3.on('event', () => {
      throw new Error('three');
    });
    expect(() => emitter3.emit('event', data)).not.toThrow();

    // 4: the custom handler receives the error and the event name
    const four = new Error('four');
    emitter4.on('event', () => {
      throw four;
    });
    emitter4.emit('event', data);
    expect(reportToSentry).toHaveBeenCalledWith(four, { eventName: 'event' });
    expect(out.error).toHaveLength(2);
  });

  it('TypeScript Types (imported at the top of this file)', () => {
    const logger: EmitterLogger = console;
    const options: EmitterOptions = { errorHandling: 'silent' satisfies ErrorHandling, logger };
    const emitter: EmitterInstance<EventMap> = createEmitter<EventMap>(options);
    const handler: EventHandler<string> = (payload) => payload;
    const typed: Handler<unknown> = handler as Handler<unknown>;
    const wildcard: WildcardHandler = (eventName) => eventName;
    const pattern: PatternHandler = (eventName) => eventName;
    const off: Unsubscribe = emitter.on('message', typed);
    emitter.on('*', wildcard);
    emitter.on('user:*', pattern);
    expectTypeOf<MaybePromise<number>>().toEqualTypeOf<number | Promise<number>>();
    expect(emitter.listenerCount('message')).toBe(1);
    off();
    expect(emitter.listenerCount('message')).toBe(0);
  });
});

describe('README drift guard', () => {
  it('every README example is reproduced verbatim in this file', () => {
    const readme = readFileSync(readmePath, 'utf8');
    const source = readFileSync(thisFile, 'utf8');
    const normalize = (text: string) => text.replace(/\s+/g, ' ').trim();
    const reproduced = [...source.matchAll(/\/\/ README:begin\n([\s\S]*?)\/\/ README:end/g)].map((m) =>
      normalize(m[1] as string)
    );
    const blocks = [...readme.matchAll(/```typescript\n([\s\S]*?)```/g)].map((m) => m[1] as string);
    let checked = 0;
    for (const block of blocks) {
      if (block.startsWith('import type {')) {
        // the type listing is this file's own type import
        expect(normalize(source)).toContain(normalize(block.replace("'@oxog/emitter'", "'../../src/index'")));
        checked++;
        continue;
      }
      const code = normalize(
        block
          .split('\n')
          .filter((line) => !line.startsWith('import '))
          .join('\n')
      );
      expect(reproduced, code.slice(0, 60)).toContain(code);
      checked++;
    }
    expect(checked).toBe(10);
  });
});
