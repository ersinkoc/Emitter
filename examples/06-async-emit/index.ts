/**
 * Example 06: Async Emit
 *
 * Shows how to use emitAsync to wait for all handlers to complete.
 */

import { createEmitter } from '@oxog/emitter';

interface Events {
  'task:start': { taskId: string };
  'data:save': { id: number; data: unknown };
}

const emitter = createEmitter<Events>();

// Simulate async operations
async function saveToDatabase(data: unknown): Promise<string> {
  await new Promise((r) => setTimeout(r, 100));
  console.log('  Saved to database:', data);
  return 'db_saved';
}

async function sendNotification(message: string): Promise<string> {
  await new Promise((r) => setTimeout(r, 50));
  console.log('  Notification sent:', message);
  return 'notified';
}

async function logToAnalytics(event: string): Promise<string> {
  await new Promise((r) => setTimeout(r, 25));
  console.log('  Logged to analytics:', event);
  return 'logged';
}

// Register async handlers
emitter.on('data:save', async ({ id, data }) => {
  return await saveToDatabase({ id, data });
});

emitter.on('data:save', async ({ id }) => {
  return await sendNotification(`Data ${id} saved`);
});

emitter.on('data:save', async ({ id }) => {
  return await logToAnalytics(`data_save_${id}`);
});

// Using regular emit (fire and forget)
console.log('1. Regular emit (fire and forget):');
emitter.emit('data:save', { id: 1, data: { name: 'test' } });
console.log('   Emit returned immediately!\n');

// Using emitAsync (wait for completion)
console.log('2. Async emit (wait for all handlers):');
(async () => {
  await new Promise((r) => setTimeout(r, 200)); // Wait for previous

  const results = await emitter.emitAsync('data:save', { id: 2, data: { name: 'test2' } });
  console.log('   All handlers completed!');
  console.log('   Results:', results);
})();

// Output:
// 1. Regular emit (fire and forget):
//    Emit returned immediately!
//    Logged to analytics: data_save_1
//    Notification sent: Data 1 saved
//    Saved to database: { id: 1, data: { name: 'test' } }
//
// 2. Async emit (wait for all handlers):
//    Logged to analytics: data_save_2
//    Notification sent: Data 2 saved
//    Saved to database: { id: 2, data: { name: 'test2' } }
//    All handlers completed!
//    Results: [ 'db_saved', 'notified', 'logged' ]
