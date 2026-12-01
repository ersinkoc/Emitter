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

// emit() returns nothing; check for listeners first if you need to know
if (emitter.hasListeners('message')) {
  emitter.emit('message', 'Hello!');
}`}
        language="typescript"
        filename="emit.ts"
      />

      <h2 className="text-xl font-semibold mt-8 mb-4">Sequential Async Emit</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Use <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">emitAsync()</code> to run handlers one after another (waterfall pattern):
      </p>

      <CodeBlock
        code={`// Async handlers run sequentially
emitter.on('data:save', async (data) => {
  await saveToDatabase(data);  // Runs first
  return 'saved';
});

emitter.on('data:save', async (data) => {
  await notifyUser(data);      // Runs after first completes
  return 'notified';
});

// Wait for all handlers to complete in sequence
const results = await emitter.emitAsync('data:save', { id: 1 });
// results = ['saved', 'notified']`}
        language="typescript"
        filename="emitAsync.ts"
      />

      <h2 className="text-xl font-semibold mt-8 mb-4">Parallel Async Emit</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Use <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">emitParallel()</code> to run all handlers concurrently:
      </p>

      <CodeBlock
        code={`// All handlers start immediately and run in parallel
emitter.on('notify', async (data) => {
  await sendEmail(data);       // Starts immediately
  return 'email';
});

emitter.on('notify', async (data) => {
  await sendSMS(data);         // Starts immediately (parallel)
  return 'sms';
});

// Handlers run concurrently, so total time is roughly that of the slowest one
const results = await emitter.emitParallel('notify', { userId: '123' });
// results = ['email', 'sms'] - maintains registration order`}
        language="typescript"
        filename="emitParallel.ts"
      />

      <h2 className="text-xl font-semibold mt-8 mb-4">When to Use Which</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Choose the right emit method based on your needs:
      </p>

      <CodeBlock
        code={`// emitAsync - Sequential execution
// Use when: Handler order matters, or handlers depend on each other
await emitter.emitAsync('pipeline', data);

// emitParallel - Concurrent execution
// Use when: Handlers are independent and speed matters
await emitter.emitParallel('notifications', data);

// emit - Fire and forget
// Use when: You don't need to wait for handlers
emitter.emit('analytics', data);`}
        language="typescript"
        filename="comparison.ts"
      />
    </article>
  );
}
