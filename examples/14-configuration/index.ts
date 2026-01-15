/**
 * Example 14: Full Configuration
 *
 * Shows all configuration options and their usage.
 */

import { createEmitter, type EmitterOptions, type EmitterLogger } from '@oxog/emitter';

interface Events {
  'message': string;
  'error': Error;
}

// Full configuration example
const config: EmitterOptions = {
  // Error handling strategy
  // - 'emit': Emit errors to 'error' event (default)
  // - 'throw': Re-throw errors
  // - 'silent': Ignore errors
  errorHandling: 'emit',

  // Custom error handler (overrides errorHandling)
  onError: (error, eventName) => {
    console.log(`[ERROR] Event "${eventName}": ${error.message}`);
    // Could also: send to Sentry, log to file, etc.
  },

  // Max listeners before warning (default: 10)
  // Set to 0 to disable warning
  maxListeners: 20,

  // Enable debug logging (default: false)
  debug: true,

  // Custom logger for debug mode
  logger: {
    log: (msg, ...args) => console.log(`[DEBUG] ${msg}`, ...args),
    warn: (msg, ...args) => console.warn(`[WARN] ${msg}`, ...args),
    error: (msg, ...args) => console.error(`[ERROR] ${msg}`, ...args),
  },
};

console.log('=== Creating Fully Configured Emitter ===\n');
const emitter = createEmitter<Events>(config);

// Demonstrate configuration effects
console.log('--- Subscribing (debug logged) ---');
emitter.on('message', (msg) => console.log('Message:', msg));

console.log('\n--- Emitting (debug logged) ---');
emitter.emit('message', 'Hello!');

console.log('\n--- Error Handling (custom handler) ---');
emitter.on('message', () => {
  throw new Error('Something failed');
});
emitter.emit('message', 'Trigger error');

console.log('\n--- Configuration Getters ---');
console.log('Max listeners:', emitter.getMaxListeners());
console.log('Debug mode:', emitter.isDebug());

console.log('\n--- Runtime Configuration Changes ---');
emitter.setMaxListeners(50);
console.log('New max listeners:', emitter.getMaxListeners());

emitter.setDebug(false);
console.log('New debug mode:', emitter.isDebug());

// Chaining
emitter.setMaxListeners(100).setDebug(true);

console.log('\n=== Different Configurations for Different Use Cases ===\n');

// Production config
const prodEmitter = createEmitter<Events>({
  errorHandling: 'emit',
  maxListeners: 50,
  debug: false,
  onError: (error, event) => {
    // Send to error tracking service
    console.log(`[PROD] Would report: ${event} - ${error.message}`);
  },
});

// Development config
const devEmitter = createEmitter<Events>({
  errorHandling: 'throw', // Fail fast in dev
  maxListeners: 10,
  debug: true,
});

// Test config
const testEmitter = createEmitter<Events>({
  errorHandling: 'silent', // Don't interfere with test assertions
  maxListeners: 0, // No warnings in tests
  debug: false,
});

console.log('Production emitter:', prodEmitter.isDebug() ? 'debug' : 'silent');
console.log('Development emitter:', devEmitter.isDebug() ? 'debug' : 'silent');
console.log('Test emitter:', testEmitter.isDebug() ? 'debug' : 'silent');
