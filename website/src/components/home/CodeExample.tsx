import { CodeBlock } from '@oxog/codeshine/react';
import { useTheme } from '@/hooks/useTheme';

const exampleCode = `import { createEmitter } from '@oxog/emitter';

// Define your events with TypeScript
type Events = {
  'user:login': { userId: string; timestamp: Date };
  'user:logout': { userId: string };
  'message': string;
};

// Create a type-safe emitter
const emitter = createEmitter<Events>();

// Subscribe to events
emitter.on('user:login', ({ userId, timestamp }) => {
  console.log(\`User \${userId} logged in at \${timestamp}\`);
});

// Use wildcards to catch all user events
emitter.on('user:*', (data, event) => {
  console.log(\`User event: \${event}\`, data);
});

// Emit events with full type checking
emitter.emit('user:login', {
  userId: '123',
  timestamp: new Date()
});`;

export function CodeExample() {
  const { resolvedTheme } = useTheme();

  return (
    <section className="bg-[hsl(var(--card)/50)]">
      <div className="container mx-auto px-4 py-20 md:py-24">
        <div className="mx-auto max-w-2xl text-center mb-10">
          <h2 className="mb-3 text-2xl font-bold tracking-tight sm:text-3xl font-mono">
            Quick Start
          </h2>
          <p className="text-[hsl(var(--muted-foreground))]">
            Create your first event emitter in seconds with our intuitive API.
          </p>
        </div>

        <div className="mx-auto max-w-4xl">
          <CodeBlock
            code={exampleCode}
            language="typescript"
            filename="emitter.ts"
            theme={resolvedTheme === 'dark' ? 'github-dark' : 'github-light'}
            lineNumbers={true}
            copyButton={true}
            showLanguageBadge={true}
          />
        </div>
      </div>
    </section>
  );
}
