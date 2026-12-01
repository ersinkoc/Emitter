import { CodeBlock } from '@/components/common/CodeBlock';
import { NPM_PACKAGE } from '@/lib/constants';

export function GettingStarted() {
  return (
    <article className="prose prose-slate dark:prose-invert max-w-none">
      <h1 className="text-3xl font-bold mb-6">Getting Started</h1>
      
      <h2 className="text-xl font-semibold mt-8 mb-4">Installation</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Install the package using your preferred package manager:
      </p>
      
      <CodeBlock code={`npm install ${NPM_PACKAGE}`} language="bash" filename="Terminal" />
      
      <p className="text-[hsl(var(--muted-foreground))] my-4">Or with other package managers:</p>
      
      <CodeBlock code={`pnpm add ${NPM_PACKAGE}\nyarn add ${NPM_PACKAGE}\nbun add ${NPM_PACKAGE}`} language="bash" filename="Terminal" />

      <h2 className="text-xl font-semibold mt-8 mb-4">Quick Start</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Create a type-safe event emitter in just a few lines:
      </p>

      <CodeBlock 
        code={`import { createEmitter } from '${NPM_PACKAGE}';

// Define your event types
type MyEvents = {
  'user:login': { userId: string; email: string };
  'user:logout': { userId: string };
  'message': string;
};

// Create a typed emitter
const emitter = createEmitter<MyEvents>();

// Subscribe to events
emitter.on('user:login', (data) => {
  console.log(\`User \${data.userId} logged in with \${data.email}\`);
});

// Emit events with type checking
emitter.emit('user:login', { userId: '123', email: 'user@example.com' });`}
        language="typescript"
        filename="example.ts"
      />

      <h2 className="text-xl font-semibold mt-8 mb-4">Key Features</h2>
      <ul className="list-disc list-inside space-y-2 text-[hsl(var(--muted-foreground))]">
        <li><strong className="text-[hsl(var(--foreground))]">Type-Safe:</strong> Full TypeScript support with inferred event types</li>
        <li><strong className="text-[hsl(var(--foreground))]">Wildcards:</strong> Subscribe to multiple events with <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">*</code> and <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">prefix:*</code></li>
        <li><strong className="text-[hsl(var(--foreground))]">Async Support:</strong> Use <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">emitAsync()</code> (sequential) or <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">emitParallel()</code> (concurrent) for async handlers</li>
        <li><strong className="text-[hsl(var(--foreground))]">Error Handling:</strong> Three strategies - emit, throw, or silent</li>
        <li><strong className="text-[hsl(var(--foreground))]">Zero Dependencies:</strong> No runtime dependencies</li>
      </ul>
    </article>
  );
}
