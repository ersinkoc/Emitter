/**
 * Example 07: Error Handling
 *
 * Shows different error handling strategies.
 */

import { createEmitter } from '@oxog/emitter';

interface Events {
  'process': string;
  'error': Error;
}

// Strategy 1: 'emit' (default) - errors are emitted to 'error' event
console.log('=== Strategy: emit (default) ===');
const emitter1 = createEmitter<Events>({ errorHandling: 'emit' });

emitter1.on('error', (error) => {
  console.log('Caught error via error event:', error.message);
});

emitter1.on('process', () => {
  throw new Error('Handler failed!');
});

emitter1.emit('process', 'data');
// Output: Caught error via error event: Handler failed!

// Strategy 2: 'throw' - errors are re-thrown
console.log('\n=== Strategy: throw ===');
const emitter2 = createEmitter<Events>({ errorHandling: 'throw' });

emitter2.on('process', () => {
  throw new Error('Handler failed!');
});

try {
  emitter2.emit('process', 'data');
} catch (error) {
  console.log('Caught thrown error:', (error as Error).message);
}
// Output: Caught thrown error: Handler failed!

// Strategy 3: 'silent' - errors are ignored
console.log('\n=== Strategy: silent ===');
const emitter3 = createEmitter<Events>({ errorHandling: 'silent' });

emitter3.on('process', () => {
  console.log('Handler 1 running');
  throw new Error('Handler 1 failed!');
});

emitter3.on('process', () => {
  console.log('Handler 2 running (still runs!)');
});

emitter3.emit('process', 'data');
// Output:
// Handler 1 running
// Handler 2 running (still runs!)

// Strategy 4: Custom error handler
console.log('\n=== Custom Error Handler ===');
const errors: Array<{ error: Error; event: string }> = [];

const emitter4 = createEmitter<Events>({
  onError: (error, eventName) => {
    errors.push({ error, event: eventName });
    console.log(`Custom handler: Error in "${eventName}": ${error.message}`);
    // Could also: send to error tracking service, log to file, etc.
  },
});

emitter4.on('process', () => {
  throw new Error('Something went wrong');
});

emitter4.emit('process', 'data');
console.log('Collected errors:', errors.length);
// Output:
// Custom handler: Error in "process": Something went wrong
// Collected errors: 1
