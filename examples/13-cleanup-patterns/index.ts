/**
 * Example 13: Cleanup Patterns
 *
 * Shows best practices for cleaning up event subscriptions.
 */

import { createEmitter, type Unsubscribe } from '@oxog/emitter';

interface Events {
  'data': unknown;
  'error': Error;
  'status': string;
}

const emitter = createEmitter<Events>();

// Pattern 1: Store unsubscribe functions
console.log('=== Pattern 1: Array of Unsubscribers ===');
const subscriptions: Unsubscribe[] = [];

subscriptions.push(emitter.on('data', () => console.log('Data handler')));
subscriptions.push(emitter.on('error', () => console.log('Error handler')));
subscriptions.push(emitter.on('status', () => console.log('Status handler')));

// Cleanup all at once
function cleanup() {
  subscriptions.forEach((unsubscribe) => unsubscribe());
  subscriptions.length = 0;
}

emitter.emit('data', 'test');
cleanup();
emitter.emit('data', 'test'); // No output - cleaned up

// Pattern 2: Class-based cleanup (React component style)
console.log('\n=== Pattern 2: Class-based Cleanup ===');
class DataComponent {
  private subscriptions: Unsubscribe[] = [];

  mount() {
    this.subscriptions.push(emitter.on('data', this.handleData));
    this.subscriptions.push(emitter.on('error', this.handleError));
    console.log('Component mounted');
  }

  unmount() {
    this.subscriptions.forEach((unsub) => unsub());
    this.subscriptions = [];
    console.log('Component unmounted');
  }

  private handleData = (data: unknown) => {
    console.log('Component received data:', data);
  };

  private handleError = (error: Error) => {
    console.log('Component received error:', error.message);
  };
}

const component = new DataComponent();
component.mount();
emitter.emit('data', 'hello');
component.unmount();
emitter.emit('data', 'world'); // No output

// Pattern 3: AbortController-like pattern
console.log('\n=== Pattern 3: Controller Pattern ===');
function createSubscriptionController() {
  const subs: Unsubscribe[] = [];
  let aborted = false;

  return {
    add(unsub: Unsubscribe) {
      if (aborted) {
        unsub(); // Immediately cleanup if already aborted
      } else {
        subs.push(unsub);
      }
    },
    abort() {
      aborted = true;
      subs.forEach((unsub) => unsub());
      subs.length = 0;
    },
    get isAborted() {
      return aborted;
    },
  };
}

const controller = createSubscriptionController();
controller.add(emitter.on('data', () => console.log('Controlled handler 1')));
controller.add(emitter.on('data', () => console.log('Controlled handler 2')));

emitter.emit('data', 'test');
controller.abort();
emitter.emit('data', 'test'); // No output

// Pattern 4: Using clear() for complete cleanup
console.log('\n=== Pattern 4: Complete Clear ===');
const localEmitter = createEmitter<Events>();

localEmitter.on('data', () => console.log('Handler 1'));
localEmitter.on('error', () => console.log('Handler 2'));
localEmitter.on('*', () => console.log('Wildcard'));

console.log('Events before clear:', localEmitter.eventNames());
localEmitter.clear();
console.log('Events after clear:', localEmitter.eventNames());

// Pattern 5: Selective cleanup with offAll
console.log('\n=== Pattern 5: Selective offAll ===');
const emitter5 = createEmitter<Events>();

emitter5.on('data', () => console.log('Data 1'));
emitter5.on('data', () => console.log('Data 2'));
emitter5.on('error', () => console.log('Error'));

console.log('Data listeners:', emitter5.listenerCount('data'));
emitter5.offAll('data');
console.log('Data listeners after offAll:', emitter5.listenerCount('data'));
console.log('Error listeners still exist:', emitter5.listenerCount('error'));
