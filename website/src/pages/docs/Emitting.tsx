import { CodeBlock } from '@/components/common/CodeBlock';

export function Emitting() {
  return (
    <article className="prose prose-slate dark:prose-invert max-w-none">
      <h1 className="text-3xl font-bold mb-6">Emitting Events</h1>
      
      <h2 className="text-xl font-semibold mt-8 mb-4">Synchronous Emit</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Use <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">emit()</code> for synchronous event emission:
      </p>
      
      <CodeBlock 
        code={`// Emit with typed payload
emitter.emit('user:login', { userId: '123', email: 'user@example.com' });

// Emit returns true if there were handlers
const hadListeners = emitter.emit('message', 'Hello!');
console.log(hadListeners); // true or false`}
        language="typescript"
        filename="emit.ts"
      />

      <h2 className="text-xl font-semibold mt-8 mb-4">Asynchronous Emit</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Use <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">emitAsync()</code> when handlers are async:
      </p>

      <CodeBlock 
        code={`// Async handlers
emitter.on('data:save', async (data) => {
  await saveToDatabase(data);
});

// Wait for all handlers to complete
await emitter.emitAsync('data:save', { id: 1, value: 'test' });
console.log('All handlers completed');`}
        language="typescript"
        filename="emitAsync.ts"
      />

      <h2 className="text-xl font-semibold mt-8 mb-4">Emit Strategies</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">emitAsync</code> supports parallel and sequential execution:
      </p>

      <CodeBlock 
        code={`// Parallel execution (default) - all handlers run concurrently
await emitter.emitAsync('event', data);

// Sequential execution - handlers run one after another
await emitter.emitAsync('event', data, { mode: 'sequential' });`}
        language="typescript"
        filename="strategies.ts"
      />
    </article>
  );
}
