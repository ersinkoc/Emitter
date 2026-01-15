/**
 * Example 04: Wildcard All (*)
 *
 * Shows how to listen to all events using the wildcard pattern.
 */

import { createEmitter } from '@oxog/emitter';

interface Events {
  'user:login': { userId: string };
  'user:logout': { userId: string };
  'order:create': { orderId: string };
  'order:complete': { orderId: string };
}

const emitter = createEmitter<Events>();

// Listen to ALL events with wildcard
emitter.on('*', (eventName, payload) => {
  console.log(`[LOG] Event: ${eventName}`, JSON.stringify(payload));
});

// Regular handlers still work
emitter.on('user:login', ({ userId }) => {
  console.log(`Welcome, user ${userId}!`);
});

// Emit various events
emitter.emit('user:login', { userId: 'alice' });
emitter.emit('order:create', { orderId: 'order_123' });
emitter.emit('order:complete', { orderId: 'order_123' });
emitter.emit('user:logout', { userId: 'alice' });

// Output:
// [LOG] Event: user:login {"userId":"alice"}
// Welcome, user alice!
// [LOG] Event: order:create {"orderId":"order_123"}
// [LOG] Event: order:complete {"orderId":"order_123"}
// [LOG] Event: user:logout {"userId":"alice"}

// Useful for:
// - Logging/debugging all events
// - Analytics tracking
// - Event auditing
// - Middleware patterns
