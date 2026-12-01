import { CodeBlock } from '@/components/common/CodeBlock';

export function Examples() {
  return (
    <div className="container mx-auto px-4 py-8">
      <article className="prose prose-slate dark:prose-invert max-w-none">
        <h1 className="text-3xl font-bold mb-6">Examples</h1>

        <h2 className="text-2xl font-semibold mt-8 mb-4">Event Bus Pattern</h2>
        <p className="text-[hsl(var(--muted-foreground))] mb-4">
          Create a global event bus for application-wide communication:
        </p>
        
        <CodeBlock 
          code={`// eventBus.ts
import { createEmitter } from '@oxog/emitter';

type AppEvents = {
  'auth:login': { userId: string; token: string };
  'auth:logout': void;
  'notification': { type: 'info' | 'error'; message: string };
  'theme:change': 'light' | 'dark';
};

export const eventBus = createEmitter<AppEvents>();

// In your auth service
eventBus.emit('auth:login', { userId: '123', token: 'abc' });

// In your UI component
eventBus.on('auth:login', ({ userId }) => {
  showWelcomeMessage(userId);
});`}
          language="typescript"
          filename="eventBus.ts"
        />

        <h2 className="text-2xl font-semibold mt-12 mb-4">React Integration</h2>
        <p className="text-[hsl(var(--muted-foreground))] mb-4">
          Use the emitter with React hooks:
        </p>

        <CodeBlock 
          code={`import { useEffect, useState } from 'react';
import { createEmitter } from '@oxog/emitter';

type NotificationEvents = {
  'show': { id: string; message: string };
  'dismiss': { id: string };
};

const notifications = createEmitter<NotificationEvents>();

function useNotifications() {
  const [items, setItems] = useState<Array<{ id: string; message: string }>>([]);

  useEffect(() => {
    const unsubShow = notifications.on('show', (item) => {
      setItems((prev) => [...prev, item]);
    });

    const unsubDismiss = notifications.on('dismiss', ({ id }) => {
      setItems((prev) => prev.filter((item) => item.id !== id));
    });

    return () => {
      unsubShow();
      unsubDismiss();
    };
  }, []);

  return {
    items,
    show: (message: string) => {
      const id = crypto.randomUUID();
      notifications.emit('show', { id, message });
    },
    dismiss: (id: string) => {
      notifications.emit('dismiss', { id });
    },
  };
}`}
          language="typescript"
          filename="useNotifications.ts"
        />

        <h2 className="text-2xl font-semibold mt-12 mb-4">Logger with Wildcards</h2>
        <p className="text-[hsl(var(--muted-foreground))] mb-4">
          Log all events for debugging:
        </p>

        <CodeBlock 
          code={`import { createEmitter } from '@oxog/emitter';

type ApiEvents = {
  'api:request': { method: string; url: string };
  'api:response': { status: number; data: unknown };
  'api:error': Error;
  'cache:hit': { key: string };
  'cache:miss': { key: string };
};

const emitter = createEmitter<ApiEvents>();

// Log all API events
emitter.on('api:*', (event, data) => {
  console.log(\`[API] \${event}:\`, data);
});

// Log all cache events
emitter.on('cache:*', (event, data) => {
  console.log(\`[Cache] \${event}:\`, data);
});

// Log absolutely everything
emitter.on('*', (event, data) => {
  analytics.track(event, data);
});

emitter.emit('cache:miss', { key: 'user:1' });
// [Cache] cache:miss: { key: 'user:1' }`}
          language="typescript"
          filename="logger.ts"
        />

        <h2 className="text-2xl font-semibold mt-12 mb-4">Async Data Pipeline</h2>
        <p className="text-[hsl(var(--muted-foreground))] mb-4">
          Process data through async handlers:
        </p>

        <CodeBlock 
          code={`import { createEmitter } from '@oxog/emitter';

type PipelineEvents = {
  'data:process': { id: string; payload: unknown };
  'data:complete': { id: string; result: unknown };
  'data:error': { id: string; error: Error };
};

const pipeline = createEmitter<PipelineEvents>();

// Validation step
pipeline.on('data:process', async ({ id, payload }) => {
  await validateData(payload);
});

// Transform step
pipeline.on('data:process', async ({ id, payload }) => {
  const transformed = await transformData(payload);
  pipeline.emit('data:complete', { id, result: transformed });
});

// Process data sequentially through all handlers
await pipeline.emitAsync('data:process', {
  id: '1',
  payload: rawData,
});`}
          language="typescript"
          filename="pipeline.ts"
        />
      </article>
    </div>
  );
}
