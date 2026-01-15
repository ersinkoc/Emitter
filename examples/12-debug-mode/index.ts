/**
 * Example 12: Debug Mode
 *
 * Shows how to enable debug logging for development.
 */

import { createEmitter, type EmitterLogger } from '@oxog/emitter';

interface Events {
  'user:action': { action: string };
  'system:status': { status: string };
}

// 1. Enable debug mode with default logger
console.log('=== Default Debug Logger ===');
const emitter1 = createEmitter<Events>({ debug: true });

emitter1.on('user:action', () => {});
emitter1.emit('user:action', { action: 'click' });
emitter1.off('user:action', () => {});

// Output:
// [Emitter] Subscribed to "user:action"
// [Emitter] Emitting "user:action"
// [Emitter] Unsubscribed from "user:action"

// 2. Custom logger
console.log('\n=== Custom Logger ===');
const customLogger: EmitterLogger = {
  log: (msg, ...args) => console.log(`[CUSTOM LOG] ${msg}`, ...args),
  warn: (msg, ...args) => console.warn(`[CUSTOM WARN] ${msg}`, ...args),
  error: (msg, ...args) => console.error(`[CUSTOM ERROR] ${msg}`, ...args),
};

const emitter2 = createEmitter<Events>({
  debug: true,
  logger: customLogger,
});

emitter2.on('system:status', () => {});
emitter2.emit('system:status', { status: 'ready' });

// Output:
// [CUSTOM LOG] Subscribed to "system:status"
// [CUSTOM LOG] Emitting "system:status"

// 3. Toggle debug at runtime
console.log('\n=== Runtime Debug Toggle ===');
const emitter3 = createEmitter<Events>();

emitter3.on('user:action', () => {});
console.log('Debug mode:', emitter3.isDebug());

emitter3.emit('user:action', { action: 'initial' }); // No log

emitter3.setDebug(true);
console.log('Debug mode:', emitter3.isDebug());

emitter3.emit('user:action', { action: 'with-debug' }); // Logged!

emitter3.setDebug(false);
emitter3.emit('user:action', { action: 'without-debug' }); // No log

// 4. Integration with logging libraries
console.log('\n=== Integration Example (Winston-like) ===');
const winstonLikeLogger: EmitterLogger = {
  log: (msg, ...args) => {
    const timestamp = new Date().toISOString();
    console.log(JSON.stringify({ timestamp, level: 'info', message: msg, meta: args }));
  },
  warn: (msg, ...args) => {
    const timestamp = new Date().toISOString();
    console.warn(JSON.stringify({ timestamp, level: 'warn', message: msg, meta: args }));
  },
  error: (msg, ...args) => {
    const timestamp = new Date().toISOString();
    console.error(JSON.stringify({ timestamp, level: 'error', message: msg, meta: args }));
  },
};

const emitter4 = createEmitter<Events>({
  debug: true,
  logger: winstonLikeLogger,
});

emitter4.on('system:status', () => {});
emitter4.emit('system:status', { status: 'operational' });
