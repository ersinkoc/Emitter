import { CodeBlock } from '@/components/common/CodeBlock';

export function Api() {
  return (
    <div className="container mx-auto px-4 py-8">
      <article className="prose prose-slate dark:prose-invert max-w-none">
        <h1 className="text-3xl font-bold mb-6">API Reference</h1>
        
        <h2 className="text-2xl font-semibold mt-8 mb-4">createEmitter</h2>
        <p className="text-[hsl(var(--muted-foreground))] mb-4">
          Creates a new event emitter instance.
        </p>
        
        <CodeBlock 
          code={`function createEmitter<T extends EventMap>(
  options?: EmitterOptions
): EmitterInstance<T>`}
          language="typescript"
          filename="types.d.ts"
        />

        <h3 className="text-xl font-semibold mt-6 mb-3">Options</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[hsl(var(--border))]">
                <th className="text-left py-2 pr-4">Option</th>
                <th className="text-left py-2 pr-4">Type</th>
                <th className="text-left py-2 pr-4">Default</th>
                <th className="text-left py-2">Description</th>
              </tr>
            </thead>
            <tbody className="text-[hsl(var(--muted-foreground))]">
              <tr className="border-b border-[hsl(var(--border))]">
                <td className="py-2 pr-4 font-mono text-[hsl(var(--foreground))]">onError</td>
                <td className="py-2 pr-4 font-mono">'emit' | 'throw' | 'silent' | fn</td>
                <td className="py-2 pr-4">'emit'</td>
                <td className="py-2">Error handling strategy</td>
              </tr>
              <tr className="border-b border-[hsl(var(--border))]">
                <td className="py-2 pr-4 font-mono text-[hsl(var(--foreground))]">maxListeners</td>
                <td className="py-2 pr-4 font-mono">number</td>
                <td className="py-2 pr-4">10</td>
                <td className="py-2">Max listeners per event</td>
              </tr>
              <tr className="border-b border-[hsl(var(--border))]">
                <td className="py-2 pr-4 font-mono text-[hsl(var(--foreground))]">debug</td>
                <td className="py-2 pr-4 font-mono">boolean</td>
                <td className="py-2 pr-4">false</td>
                <td className="py-2">Enable debug logging</td>
              </tr>
              <tr className="border-b border-[hsl(var(--border))]">
                <td className="py-2 pr-4 font-mono text-[hsl(var(--foreground))]">logger</td>
                <td className="py-2 pr-4 font-mono">EmitterLogger</td>
                <td className="py-2 pr-4">console</td>
                <td className="py-2">Custom logger</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 className="text-2xl font-semibold mt-12 mb-4">Instance Methods</h2>

        <h3 className="text-xl font-semibold mt-6 mb-3">on(event, handler)</h3>
        <p className="text-[hsl(var(--muted-foreground))] mb-2">Subscribe to an event. Returns an unsubscribe function.</p>
        <CodeBlock 
          code={`on<K extends keyof T>(event: K, handler: Handler<T[K]>): Unsubscribe`}
          language="typescript"
          filename="types.d.ts"
        />

        <h3 className="text-xl font-semibold mt-6 mb-3">once(event, handler)</h3>
        <p className="text-[hsl(var(--muted-foreground))] mb-2">Subscribe to an event once.</p>
        <CodeBlock 
          code={`once<K extends keyof T>(event: K, handler: Handler<T[K]>): Unsubscribe`}
          language="typescript"
          filename="types.d.ts"
        />

        <h3 className="text-xl font-semibold mt-6 mb-3">off(event, handler)</h3>
        <p className="text-[hsl(var(--muted-foreground))] mb-2">Remove a specific handler.</p>
        <CodeBlock 
          code={`off<K extends keyof T>(event: K, handler: Handler<T[K]>): void`}
          language="typescript"
          filename="types.d.ts"
        />

        <h3 className="text-xl font-semibold mt-6 mb-3">emit(event, data)</h3>
        <p className="text-[hsl(var(--muted-foreground))] mb-2">Emit an event synchronously. Returns true if there were handlers.</p>
        <CodeBlock 
          code={`emit<K extends keyof T>(event: K, data: T[K]): boolean`}
          language="typescript"
          filename="types.d.ts"
        />

        <h3 className="text-xl font-semibold mt-6 mb-3">emitAsync(event, data)</h3>
        <p className="text-[hsl(var(--muted-foreground))] mb-2">Emit an event and run handlers sequentially (waterfall). Returns array of results.</p>
        <CodeBlock
          code={`emitAsync<K extends keyof T>(event: K, data: T[K]): Promise<unknown[]>`}
          language="typescript"
          filename="types.d.ts"
        />

        <h3 className="text-xl font-semibold mt-6 mb-3">emitParallel(event, data)</h3>
        <p className="text-[hsl(var(--muted-foreground))] mb-2">Emit an event and run all handlers in parallel. Returns array of results in registration order.</p>
        <CodeBlock
          code={`emitParallel<K extends keyof T>(event: K, data: T[K]): Promise<unknown[]>`}
          language="typescript"
          filename="types.d.ts"
        />

        <h3 className="text-xl font-semibold mt-6 mb-3">Subscription Methods</h3>
        <ul className="list-disc list-inside space-y-2 text-[hsl(var(--muted-foreground))]">
          <li><code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">prependListener(event, handler)</code> - Add handler to run before all others</li>
          <li><code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">prependOnceListener(event, handler)</code> - Add once-handler to run first</li>
          <li><code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">addListener(event, handler)</code> - Alias for on()</li>
        </ul>

        <h3 className="text-xl font-semibold mt-6 mb-3">Removal Methods</h3>
        <ul className="list-disc list-inside space-y-2 text-[hsl(var(--muted-foreground))]">
          <li><code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">offAll(event?)</code> - Remove all handlers for an event (or all)</li>
          <li><code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">clear()</code> - Remove all handlers</li>
          <li><code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">removeListener(event, handler)</code> - Alias for off()</li>
          <li><code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">removeAllListeners(event?)</code> - Alias for offAll()</li>
        </ul>

        <h3 className="text-xl font-semibold mt-6 mb-3">Inspection Methods</h3>
        <ul className="list-disc list-inside space-y-2 text-[hsl(var(--muted-foreground))]">
          <li><code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">listenerCount(event)</code> - Get handler count for an event</li>
          <li><code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">listeners(event)</code> - Get all handlers for an event</li>
          <li><code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">eventNames()</code> - Get all registered event names</li>
          <li><code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">hasListeners(event)</code> - Check if event has handlers</li>
        </ul>
      </article>
    </div>
  );
}
