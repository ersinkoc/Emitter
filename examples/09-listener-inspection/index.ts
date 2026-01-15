/**
 * Example 09: Listener Inspection
 *
 * Shows how to inspect registered listeners.
 */

import { createEmitter } from '@oxog/emitter';

interface Events {
  'message': string;
  'error': Error;
  'data': number;
}

const emitter = createEmitter<Events>();

// Define some handlers
const messageHandler1 = (msg: string) => console.log('Handler 1:', msg);
const messageHandler2 = (msg: string) => console.log('Handler 2:', msg);
const errorHandler = (err: Error) => console.log('Error:', err.message);
const wildcardHandler = (event: string, payload: unknown) => {
  console.log(`[${event}]`, payload);
};

// Register handlers
emitter.on('message', messageHandler1);
emitter.on('message', messageHandler2);
emitter.on('error', errorHandler);
emitter.on('*', wildcardHandler);

// Inspect listeners

// 1. Get all event names with listeners
console.log('Event names:', emitter.eventNames());
// Output: ['message', 'error', '*']

// 2. Count listeners for a specific event
console.log('Message listener count:', emitter.listenerCount('message'));
// Output: 2

console.log('Error listener count:', emitter.listenerCount('error'));
// Output: 1

console.log('Data listener count:', emitter.listenerCount('data'));
// Output: 0 (no listeners)

// 3. Check if event has listeners
console.log('Has message listeners:', emitter.hasListeners('message'));
// Output: true

console.log('Has data listeners:', emitter.hasListeners('data'));
// Output: false

// 4. Get all listeners for an event
const messageListeners = emitter.listeners('message');
console.log('Message listeners:', messageListeners);
// Output: [messageHandler1, messageHandler2]

// 5. Verify specific handlers are registered
console.log('messageHandler1 is registered:', messageListeners.includes(messageHandler1));
// Output: true

// Use cases:
// - Debugging event subscriptions
// - Conditional behavior based on listener presence
// - Testing that handlers are properly registered
// - Preventing duplicate registrations

// Example: Conditional emit
if (emitter.hasListeners('data')) {
  emitter.emit('data', 42);
} else {
  console.log('\nNo data listeners registered, skipping emit');
}
