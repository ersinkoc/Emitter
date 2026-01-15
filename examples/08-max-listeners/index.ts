/**
 * Example 08: Max Listeners Warning
 *
 * Shows memory leak detection via max listeners limit.
 */

import { createEmitter } from '@oxog/emitter';

interface Events {
  'update': unknown;
}

// Default max listeners is 10
const emitter = createEmitter<Events>();

console.log('Default max listeners:', emitter.getMaxListeners());

// Add many listeners - warning after 10
console.log('\nAdding 15 listeners...');
for (let i = 0; i < 15; i++) {
  emitter.on('update', () => {});
}
// Warning: Possible memory leak detected. 11 listeners for "update" event.
// Warning: Possible memory leak detected. 12 listeners for "update" event.
// ... etc

// Adjust limit based on your needs
console.log('\n--- Custom max listeners ---');
const emitter2 = createEmitter<Events>({ maxListeners: 50 });

console.log('Custom max listeners:', emitter2.getMaxListeners());

for (let i = 0; i < 30; i++) {
  emitter2.on('update', () => {});
}
console.log('Added 30 listeners (no warning, limit is 50)');

// Change at runtime
emitter2.setMaxListeners(25);
emitter2.on('update', () => {}); // Will warn (31 > 25)

// Disable warning completely (0 = no limit)
console.log('\n--- Disabled max listeners warning ---');
const emitter3 = createEmitter<Events>({ maxListeners: 0 });

for (let i = 0; i < 100; i++) {
  emitter3.on('update', () => {});
}
console.log('Added 100 listeners (no warning, limit disabled)');

// Use case: When you legitimately need many listeners
// Example: A pub/sub system with many subscribers
// Example: Event bus connecting many modules

console.log('\n--- Inspecting listeners ---');
console.log('Emitter 1 listener count:', emitter.listenerCount('update'));
console.log('Emitter 2 listener count:', emitter2.listenerCount('update'));
console.log('Emitter 3 listener count:', emitter3.listenerCount('update'));
