/**
 * Example 03: Subscribe Once
 *
 * Shows how to use once() for one-time event handling.
 */

import { createEmitter } from '@oxog/emitter';

const emitter = createEmitter<{
  'ready': void;
  'data': number[];
}>();

// Subscribe once - handler auto-removes after first emit
emitter.once('ready', () => {
  console.log('Application is ready! (This only prints once)');
});

// You can also unsubscribe before the event fires
const unsubscribe = emitter.once('data', (data) => {
  console.log('Received data:', data);
});

// Emit ready multiple times - handler only fires once
emitter.emit('ready', undefined);
emitter.emit('ready', undefined);
emitter.emit('ready', undefined);

// Unsubscribe before emit
unsubscribe();
emitter.emit('data', [1, 2, 3]); // Handler won't fire

// Output:
// Application is ready! (This only prints once)

// Common use case: waiting for initialization
async function waitForReady(): Promise<void> {
  return new Promise((resolve) => {
    emitter.once('ready', () => {
      resolve();
    });
  });
}

console.log('Waiting for ready event...');
waitForReady().then(() => {
  console.log('Ready event received!');
});
emitter.emit('ready', undefined);
