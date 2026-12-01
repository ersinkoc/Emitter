import { CodeBlock } from '@/components/common/CodeBlock';

export function Configuration() {
  return (
    <article className="prose prose-slate dark:prose-invert max-w-none">
      <h1 className="text-3xl font-bold mb-6">Configuration</h1>
      
      <h2 className="text-xl font-semibold mt-8 mb-4">Options</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Configure the emitter behavior with these options:
      </p>
      
      <CodeBlock 
        code={`import { createEmitter } from '@oxog/emitter';

const emitter = createEmitter({
  // Error handling strategy
  errorHandling: 'emit', // 'emit' | 'throw' | 'silent' (default: 'emit')

  // Custom error handler; takes precedence over errorHandling
  onError: (error, eventName) => console.error(eventName, error),

  // Warn when an event has more listeners than this
  maxListeners: 10, // default: 10, use 0 to disable the warning

  // Enable debug logging
  debug: false,

  // Logger for debug output, warnings and unhandled errors
  logger: console,
});`}
        language="typescript"
        filename="options.ts"
      />

      <h2 className="text-xl font-semibold mt-8 mb-4">Max Listeners Warning</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Spot listener leaks with a warning threshold. Listeners are never rejected; a warning is
        logged once per event name, when its listener count first exceeds the limit:
      </p>

      <CodeBlock 
        code={`import { createEmitter } from '@oxog/emitter';

const emitter = createEmitter({ maxListeners: 5 });

for (let i = 0; i < 8; i++) {
  emitter.on('event', () => {});
}
// Logged once, for the 6th listener:
// [Emitter] Possible memory leak detected. 6 listeners for "event" event.

emitter.setMaxListeners(0); // disable the warning`}
        language="typescript"
        filename="maxListeners.ts"
      />

      <h2 className="text-xl font-semibold mt-8 mb-4">Debug Mode</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Enable debug logging to see subscriptions and emits. A custom logger needs
        <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">log</code>, <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">warn</code> and <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">error</code>:
      </p>

      <CodeBlock 
        code={`import { createEmitter } from '@oxog/emitter';

const emitter = createEmitter({
  debug: true,
  logger: {
    log: (...args) => console.log('[Emitter]', ...args),
    warn: (...args) => console.warn('[Emitter]', ...args),
    error: (...args) => console.error('[Emitter]', ...args),
  },
});

emitter.on('test', () => {});
// [Emitter] Subscribed to "test"

emitter.emit('test', 'data');
// [Emitter] Emitting "test"`}
        language="typescript"
        filename="debug.ts"
      />
    </article>
  );
}
