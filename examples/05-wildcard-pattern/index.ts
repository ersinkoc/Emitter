/**
 * Example 05: Wildcard Pattern (prefix:*)
 *
 * Shows how to listen to groups of events using prefix patterns.
 */

import { createEmitter } from '@oxog/emitter';

interface Events {
  'user:login': { userId: string };
  'user:logout': { userId: string };
  'user:update': { userId: string; changes: Record<string, unknown> };
  'order:create': { orderId: string };
  'order:ship': { orderId: string; carrier: string };
  'order:deliver': { orderId: string };
  'payment:process': { amount: number };
  'payment:complete': { transactionId: string };
}

const emitter = createEmitter<Events>();

// Listen to all user events
emitter.on('user:*', (eventName, payload) => {
  console.log(`[USER] ${eventName}:`, payload);
});

// Listen to all order events
emitter.on('order:*', (eventName, payload) => {
  console.log(`[ORDER] ${eventName}:`, payload);
});

// Listen to all payment events
emitter.on('payment:*', (eventName, payload) => {
  console.log(`[PAYMENT] ${eventName}:`, payload);
});

// Emit events
emitter.emit('user:login', { userId: 'user_1' });
emitter.emit('order:create', { orderId: 'order_1' });
emitter.emit('payment:process', { amount: 99.99 });
emitter.emit('order:ship', { orderId: 'order_1', carrier: 'FedEx' });
emitter.emit('payment:complete', { transactionId: 'txn_abc123' });
emitter.emit('user:logout', { userId: 'user_1' });

// Output:
// [USER] user:login: { userId: 'user_1' }
// [ORDER] order:create: { orderId: 'order_1' }
// [PAYMENT] payment:process: { amount: 99.99 }
// [ORDER] order:ship: { orderId: 'order_1', carrier: 'FedEx' }
// [PAYMENT] payment:complete: { transactionId: 'txn_abc123' }
// [USER] user:logout: { userId: 'user_1' }

// Useful for:
// - Domain-specific logging
// - Feature module isolation
// - Namespace-based event routing
