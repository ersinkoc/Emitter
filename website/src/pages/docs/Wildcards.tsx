import { CodeBlock } from '@/components/common/CodeBlock';

export function Wildcards() {
  return (
    <article className="prose prose-slate dark:prose-invert max-w-none">
      <h1 className="text-3xl font-bold mb-6">Wildcards</h1>
      
      <h2 className="text-xl font-semibold mt-8 mb-4">Global Wildcard (*)</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Subscribe to all events with the <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">*</code> wildcard:
      </p>
      
      <CodeBlock 
        code={`// Listen to ALL events
emitter.on('*', (data, eventName) => {
  console.log(\`Event "\${eventName}" fired with:\`, data);
});

emitter.emit('user:login', { userId: '123' });
// Logs: Event "user:login" fired with: { userId: '123' }

emitter.emit('message', 'Hello');
// Logs: Event "message" fired with: Hello`}
        language="typescript"
        filename="wildcard.ts"
      />

      <h2 className="text-xl font-semibold mt-8 mb-4">Pattern Wildcard (prefix:*)</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Subscribe to events matching a prefix pattern:
      </p>

      <CodeBlock 
        code={`// Listen to all events starting with "user:"
emitter.on('user:*', (data, eventName) => {
  console.log(\`User event "\${eventName}":\`, data);
});

emitter.emit('user:login', { userId: '123' });
// Logs: User event "user:login": { userId: '123' }

emitter.emit('user:logout', { userId: '123' });
// Logs: User event "user:logout": { userId: '123' }

emitter.emit('message', 'Hello');
// No log - doesn't match "user:*"`}
        language="typescript"
        filename="pattern.ts"
      />

      <h2 className="text-xl font-semibold mt-8 mb-4">Handler Execution Order</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        When an event is emitted, handlers are called in this order:
      </p>
      <ol className="list-decimal list-inside space-y-2 text-[hsl(var(--muted-foreground))]">
        <li>Specific event handlers (in registration order)</li>
        <li>Pattern wildcard handlers (prefix:*)</li>
        <li>Global wildcard handlers (*)</li>
      </ol>
    </article>
  );
}
