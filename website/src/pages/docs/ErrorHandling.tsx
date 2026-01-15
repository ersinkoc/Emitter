import { CodeBlock } from '@/components/common/CodeBlock';

export function ErrorHandling() {
  return (
    <article className="prose prose-slate dark:prose-invert max-w-none">
      <h1 className="text-3xl font-bold mb-6">Error Handling</h1>
      
      <h2 className="text-xl font-semibold mt-8 mb-4">Error Strategies</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Configure how errors in handlers are handled:
      </p>
      
      <CodeBlock 
        code={`import { createEmitter } from '@oxog/emitter';

// Strategy 1: 'emit' (default) - emit errors as 'error' events
const emitter1 = createEmitter({ onError: 'emit' });

emitter1.on('error', (error) => {
  console.error('Handler error:', error);
});

// Strategy 2: 'throw' - re-throw errors immediately
const emitter2 = createEmitter({ onError: 'throw' });

try {
  emitter2.emit('event', data);
} catch (error) {
  console.error('Caught:', error);
}

// Strategy 3: 'silent' - ignore errors silently
const emitter3 = createEmitter({ onError: 'silent' });`}
        language="typescript"
        filename="strategies.ts"
      />

      <h2 className="text-xl font-semibold mt-8 mb-4">Custom Error Handler</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Provide a custom function to handle errors:
      </p>

      <CodeBlock 
        code={`const emitter = createEmitter({
  onError: (error, event, handler) => {
    // Log to your error tracking service
    errorTracker.capture(error, {
      event,
      handlerName: handler.name,
    });
  },
});`}
        language="typescript"
        filename="custom.ts"
      />

      <h2 className="text-xl font-semibold mt-8 mb-4">Async Error Handling</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Errors in async handlers are collected and thrown as AggregateError:
      </p>

      <CodeBlock 
        code={`emitter.on('save', async () => {
  throw new Error('Save failed');
});

try {
  await emitter.emitAsync('save', data);
} catch (error) {
  if (error instanceof AggregateError) {
    console.log('Multiple errors:', error.errors);
  }
}`}
        language="typescript"
        filename="async-errors.ts"
      />
    </article>
  );
}
