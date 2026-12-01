import { CodeBlock } from '@/components/common/CodeBlock';

export function ErrorHandling() {
  return (
    <article className="prose prose-slate dark:prose-invert max-w-none">
      <h1 className="text-3xl font-bold mb-6">Error Handling</h1>
      
      <h2 className="text-xl font-semibold mt-8 mb-4">Error Strategies</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Set <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">errorHandling</code> to choose what happens when a handler throws.
        To listen for <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">'error'</code> on a typed emitter, include it in your event map:
      </p>
      
      <CodeBlock 
        code={`import { createEmitter } from '@oxog/emitter';

type Events = {
  'save': { id: number };
  'error': Error;
};

// Strategy 1: 'emit' (default) - pass errors to 'error' listeners.
// Without an 'error' listener the error is logged with console.error.
const emitter1 = createEmitter<Events>({ errorHandling: 'emit' });

emitter1.on('error', (error) => {
  console.error('Handler error:', error.message);
});

// Strategy 2: 'throw' - re-throw from emit()
const emitter2 = createEmitter<Events>({ errorHandling: 'throw' });
emitter2.on('save', () => {
  throw new Error('Save failed');
});

try {
  emitter2.emit('save', { id: 1 });
} catch (error) {
  console.error('Caught:', error); // Caught: Error: Save failed
}

// Strategy 3: 'silent' - ignore errors
const emitter3 = createEmitter<Events>({ errorHandling: 'silent' });`}
        language="typescript"
        filename="strategies.ts"
      />

      <h2 className="text-xl font-semibold mt-8 mb-4">Custom Error Handler</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Provide an <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">onError</code> function to handle errors yourself. When it is set,
        it is used instead of the <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">errorHandling</code> strategy:
      </p>

      <CodeBlock 
        code={`import { createEmitter } from '@oxog/emitter';

const emitter = createEmitter({
  onError: (error, eventName) => {
    // Forward to your error tracking service
    console.error(\`Handler for "\${eventName}" failed:\`, error.message);
  },
});`}
        language="typescript"
        filename="custom.ts"
      />

      <h2 className="text-xl font-semibold mt-8 mb-4">Async Error Handling</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Errors thrown (or rejected) by async handlers go through the same strategy.
        With <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">'throw'</code>, <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">emitAsync()</code> rejects with the first error and
        skips the remaining handlers; <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">emitParallel()</code> rejects with the first error after
        all handlers have started. With <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">'emit'</code> and <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">'silent'</code> the promise resolves, and a
        failed handler's slot in the results array is <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">undefined</code>.
      </p>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        The synchronous <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">emit()</code> does not wait for async handlers, so it cannot throw their errors:
        with <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">'throw'</code>, a rejection from an async handler started by <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">emit()</code> is
        passed to <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">'error'</code> listeners (or logged with <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">console.error</code> when there are none), as
        in <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">'emit'</code> mode. Use <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">emitAsync()</code> to have it thrown to you.
      </p>

      <CodeBlock 
        code={`import { createEmitter } from '@oxog/emitter';

const emitter = createEmitter<{ save: { id: number } }>({ errorHandling: 'throw' });

emitter.on('save', async () => {
  throw new Error('Save failed');
});

try {
  await emitter.emitAsync('save', { id: 1 });
} catch (error) {
  console.log((error as Error).message); // Save failed
}`}
        language="typescript"
        filename="async-errors.ts"
      />
    </article>
  );
}
