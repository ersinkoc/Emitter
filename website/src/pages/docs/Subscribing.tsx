import { CodeBlock } from '@/components/common/CodeBlock';

export function Subscribing() {
  return (
    <article className="prose prose-slate dark:prose-invert max-w-none">
      <h1 className="text-3xl font-bold mb-6">Subscribing to Events</h1>
      
      <h2 className="text-xl font-semibold mt-8 mb-4">Basic Subscription</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Use <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">on()</code> to subscribe to events:
      </p>
      
      <CodeBlock 
        code={`// Subscribe to an event
const unsubscribe = emitter.on('user:login', (data) => {
  console.log('User logged in:', data);
});

// Later, unsubscribe when no longer needed
unsubscribe();`}
        language="typescript"
        filename="subscribing.ts"
      />

      <h2 className="text-xl font-semibold mt-8 mb-4">One-Time Subscription</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Use <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">once()</code> for handlers that should only fire once:
      </p>

      <CodeBlock 
        code={`// Handler will be automatically removed after first call
emitter.once('app:ready', () => {
  console.log('App is ready!');
});`}
        language="typescript"
        filename="once.ts"
      />

      <h2 className="text-xl font-semibold mt-8 mb-4">Prepend Handlers</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Add handlers that run before ALL other handlers (including wildcards):
      </p>

      <CodeBlock
        code={`// This handler will run FIRST, before any other handler
emitter.prependListener('message', (msg) => {
  console.log('Runs before everything:', msg);
});

// Also works with once
emitter.prependOnceListener('message', (msg) => {
  console.log('First, but only once:', msg);
});

// Even runs before wildcards registered earlier
emitter.on('*', (event, data) => console.log('Wildcard'));  // Runs second
emitter.prependListener('message', () => console.log('Prepended')); // Runs first`}
        language="typescript"
        filename="prepend.ts"
      />

      <h2 className="text-xl font-semibold mt-8 mb-4">Removing Handlers</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Multiple ways to remove event handlers:
      </p>

      <CodeBlock
        code={`// Method 1: Use the returned unsubscribe function
const unsub = emitter.on('event', handler);
unsub();

// Method 2: Use off() with the handler reference
emitter.off('event', handler);
// Node.js alias:
emitter.removeListener('event', handler);

// Method 3: Remove all handlers for an event
emitter.offAll('event');
// Node.js alias:
emitter.removeAllListeners('event');

// Method 4: Clear all handlers from the emitter
emitter.clear();
// or:
emitter.removeAllListeners();`}
        language="typescript"
        filename="removing.ts"
      />

      <h2 className="text-xl font-semibold mt-8 mb-4">Node.js Compatibility</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Standard Node.js EventEmitter aliases are available:
      </p>

      <CodeBlock
        code={`// These pairs are equivalent:
emitter.on('event', handler);
emitter.addListener('event', handler);

emitter.off('event', handler);
emitter.removeListener('event', handler);

emitter.offAll('event');
emitter.removeAllListeners('event');`}
        language="typescript"
        filename="nodejs-compat.ts"
      />
    </article>
  );
}
