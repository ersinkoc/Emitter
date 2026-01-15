/**
 * Example 02: Typed Events
 *
 * Shows how to define typed events for full TypeScript support.
 */

import { createEmitter } from '@oxog/emitter';

// Define your event types
interface AppEvents {
  'user:login': { userId: string; email: string; timestamp: number };
  'user:logout': { userId: string };
  'notification': { title: string; body: string; type: 'info' | 'warning' | 'error' };
}

// Create typed emitter
const emitter = createEmitter<AppEvents>();

// TypeScript knows the exact payload type
emitter.on('user:login', (payload) => {
  // payload is typed as { userId: string; email: string; timestamp: number }
  console.log(`User ${payload.userId} logged in at ${new Date(payload.timestamp)}`);
  console.log(`Email: ${payload.email}`);
});

emitter.on('notification', (payload) => {
  // payload is typed as { title: string; body: string; type: 'info' | 'warning' | 'error' }
  console.log(`[${payload.type.toUpperCase()}] ${payload.title}: ${payload.body}`);
});

// Emit events with correct types
emitter.emit('user:login', {
  userId: 'user_123',
  email: 'user@example.com',
  timestamp: Date.now(),
});

emitter.emit('notification', {
  title: 'Welcome',
  body: 'You have successfully logged in',
  type: 'info',
});

// TypeScript will error on incorrect payloads:
// emitter.emit('user:login', { userId: 123 }); // Error: userId should be string
// emitter.emit('notification', { title: 'Test' }); // Error: missing body and type
