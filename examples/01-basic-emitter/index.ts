/**
 * Example 01: Basic Emitter
 *
 * Shows basic usage of createEmitter with simple events.
 */

import { createEmitter } from '@oxog/emitter';

// Create a simple emitter
const emitter = createEmitter<{
  'message': string;
  'count': number;
}>();

// Subscribe to events
emitter.on('message', (msg) => {
  console.log('Received message:', msg);
});

emitter.on('count', (num) => {
  console.log('Count is:', num);
});

// Emit events
emitter.emit('message', 'Hello, World!');
emitter.emit('count', 42);

// Output:
// Received message: Hello, World!
// Count is: 42
