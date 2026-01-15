/**
 * Example 10: Prepend Listeners
 *
 * Shows how to add listeners to the beginning of the queue.
 */

import { createEmitter } from '@oxog/emitter';

interface Events {
  'request': { path: string; method: string };
}

const emitter = createEmitter<Events>();

// Regular listeners are added to the end
emitter.on('request', (req) => {
  console.log('3. Request handler:', req.path);
});

emitter.on('request', (req) => {
  console.log('4. Another handler:', req.method);
});

// Prepend adds to the beginning
emitter.prependListener('request', (req) => {
  console.log('2. Auth middleware:', 'Checking permissions for', req.path);
});

// Prepend once - runs first, only once
emitter.prependOnceListener('request', () => {
  console.log('1. First request detected! (only once)');
});

console.log('=== First request ===');
emitter.emit('request', { path: '/api/users', method: 'GET' });

console.log('\n=== Second request ===');
emitter.emit('request', { path: '/api/posts', method: 'POST' });

// Output:
// === First request ===
// 1. First request detected! (only once)
// 2. Auth middleware: Checking permissions for /api/users
// 3. Request handler: /api/users
// 4. Another handler: GET
//
// === Second request ===
// 2. Auth middleware: Checking permissions for /api/posts
// 3. Request handler: /api/posts
// 4. Another handler: POST

// Use cases:
// - Middleware that must run first (auth, logging, validation)
// - Interceptors that need to run before other handlers
// - Priority-based event handling
// - First-time initialization handlers
