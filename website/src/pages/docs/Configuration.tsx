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
  onError: 'emit', // 'emit' | 'throw' | 'silent' | function
  
  // Maximum listeners per event (memory leak warning)
  maxListeners: 10, // default: 10, use 0 for unlimited
  
  // Enable debug logging
  debug: false,
  
  // Custom logger for debug mode
  logger: console,
});`}
        language="typescript"
        filename="options.ts"
      />

      <h2 className="text-xl font-semibold mt-8 mb-4">Max Listeners Warning</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Prevent memory leaks with listener limits:
      </p>

      <CodeBlock 
        code={`const emitter = createEmitter({ maxListeners: 5 });

// Adding more than 5 listeners will log a warning
for (let i = 0; i < 10; i++) {
  emitter.on('event', () => {});
}
// Warning: Possible memory leak detected. 10 listeners added for event "event".`}
        language="typescript"
        filename="maxListeners.ts"
      />

      <h2 className="text-xl font-semibold mt-8 mb-4">Debug Mode</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Enable debug logging to see all emitter activity:
      </p>

      <CodeBlock 
        code={`const emitter = createEmitter({ 
  debug: true,
  logger: {
    log: (...args) => console.log('[Emitter]', ...args),
    warn: (...args) => console.warn('[Emitter]', ...args),
  },
});

emitter.on('test', () => {});
// [Emitter] Subscribed to "test"

emitter.emit('test', 'data');
// [Emitter] Emitting "test" with data: "data"`}
        language="typescript"
        filename="debug.ts"
      />
    </article>
  );
}
