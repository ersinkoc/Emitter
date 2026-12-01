import { CodeBlock } from '@/components/common/CodeBlock';

export function Api() {
  return (
    <div className="container mx-auto px-4 py-8">
      <article className="prose prose-slate dark:prose-invert max-w-none">
        <h1 className="text-3xl font-bold mb-6">API Reference</h1>
        
        <h2 className="text-2xl font-semibold mt-8 mb-4">createEmitter</h2>
        <p className="text-[hsl(var(--muted-foreground))] mb-4">
          Creates a new event emitter instance. Equivalent to <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">new Emitter&lt;T&gt;(options)</code>;
          the <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">Emitter</code> class can also be extended.
        </p>
        
        <CodeBlock 
          code={`function createEmitter<T extends object = EventMap>(
  options?: EmitterOptions
): Emitter<T>`}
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
                <td className="py-2 pr-4 font-mono text-[hsl(var(--foreground))]">errorHandling</td>
                <td className="py-2 pr-4 font-mono">'emit' | 'throw' | 'silent'</td>
                <td className="py-2 pr-4">'emit'</td>
                <td className="py-2">What to do when a handler throws</td>
              </tr>
              <tr className="border-b border-[hsl(var(--border))]">
                <td className="py-2 pr-4 font-mono text-[hsl(var(--foreground))]">onError</td>
                <td className="py-2 pr-4 font-mono">(error: Error, eventName: string) =&gt; void</td>
                <td className="py-2 pr-4">-</td>
                <td className="py-2">Custom error handler; replaces the strategy when set</td>
              </tr>
              <tr className="border-b border-[hsl(var(--border))]">
                <td className="py-2 pr-4 font-mono text-[hsl(var(--foreground))]">maxListeners</td>
                <td className="py-2 pr-4 font-mono">number</td>
                <td className="py-2 pr-4">10</td>
                <td className="py-2">Warn when an event has more listeners (0 disables)</td>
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
                <td className="py-2 pr-4">console, prefixed [Emitter]</td>
                <td className="py-2">Logger with log, warn and error</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 className="text-2xl font-semibold mt-12 mb-4">Instance Methods</h2>

        <h3 className="text-xl font-semibold mt-6 mb-3">on(event, handler)</h3>
        <p className="text-[hsl(var(--muted-foreground))] mb-2">Subscribe to an event. Returns an unsubscribe function.</p>
        <CodeBlock 
          code={`on(event: '*', handler: WildcardHandler): Unsubscribe
on(event: \`\${string}:*\`, handler: PatternHandler): Unsubscribe
on<K extends keyof T>(event: K, handler: Handler<T[K]>): Unsubscribe

type Handler<T> = (payload: T) => MaybePromise<unknown>
type WildcardHandler = (eventName: string, payload: unknown) => MaybePromise<unknown>
type PatternHandler = (eventName: string, payload: unknown) => MaybePromise<unknown>`}
          language="typescript"
          filename="types.d.ts"
        />

        <h3 className="text-xl font-semibold mt-6 mb-3">once(event, handler)</h3>
        <p className="text-[hsl(var(--muted-foreground))] mb-2">Subscribe to an event once. Also accepts <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">'*'</code> and <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">'prefix:*'</code>.</p>
        <CodeBlock 
          code={`once<K extends keyof T>(event: K, handler: Handler<T[K]>): Unsubscribe`}
          language="typescript"
          filename="types.d.ts"
        />

        <h3 className="text-xl font-semibold mt-6 mb-3">off(event, handler)</h3>
        <p className="text-[hsl(var(--muted-foreground))] mb-2">Remove a specific handler. Also accepts <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">'*'</code> and <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">'prefix:*'</code>.</p>
        <CodeBlock 
          code={`off<K extends keyof T>(event: K, handler: Handler<T[K]>): void`}
          language="typescript"
          filename="types.d.ts"
        />

        <h3 className="text-xl font-semibold mt-6 mb-3">emit(event, data)</h3>
        <p className="text-[hsl(var(--muted-foreground))] mb-2">Emit an event synchronously. Async handlers are started but not awaited; their rejections go to <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">onError</code>, or to <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">'error'</code> listeners (logged if there are none) even with <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">errorHandling: 'throw'</code>.</p>
        <CodeBlock 
          code={`emit<K extends keyof T>(event: K, data: T[K]): void`}
          language="typescript"
          filename="types.d.ts"
        />

        <h3 className="text-xl font-semibold mt-6 mb-3">emitAsync(event, data)</h3>
        <p className="text-[hsl(var(--muted-foreground))] mb-2">Emit an event and run handlers sequentially (waterfall). Returns the handlers' return values in registration order, with <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">undefined</code> for a handler that failed.</p>
        <CodeBlock
          code={`emitAsync<K extends keyof T>(event: K, data: T[K]): Promise<unknown[]>`}
          language="typescript"
          filename="types.d.ts"
        />

        <h3 className="text-xl font-semibold mt-6 mb-3">emitParallel(event, data)</h3>
        <p className="text-[hsl(var(--muted-foreground))] mb-2">Emit an event and run all handlers in parallel. Returns array of results in registration order, with <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">undefined</code> for a handler that failed.</p>
        <CodeBlock
          code={`emitParallel<K extends keyof T>(event: K, data: T[K]): Promise<unknown[]>`}
          language="typescript"
          filename="types.d.ts"
        />

        <h3 className="text-xl font-semibold mt-6 mb-3">Subscription Methods</h3>
        <ul className="list-disc list-inside space-y-2 text-[hsl(var(--muted-foreground))]">
          <li><code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">prependListener(event, handler)</code> - Add handler to run before all others (event names only, no wildcards)</li>
          <li><code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">prependOnceListener(event, handler)</code> - Add once-handler to run first (event names only, no wildcards)</li>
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
          <li><code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">listenerCount(event)</code> - Get handler count for an event, <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">'*'</code> or <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">'prefix:*'</code></li>
          <li><code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">listeners(event)</code> - Get the handlers for an event (original functions for <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">once()</code>)</li>
          <li><code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">eventNames()</code> - Get all registered event names</li>
          <li><code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">hasListeners(event)</code> - Check if event has handlers</li>
        </ul>

        <h3 className="text-xl font-semibold mt-6 mb-3">Configuration Methods</h3>
        <ul className="list-disc list-inside space-y-2 text-[hsl(var(--muted-foreground))]">
          <li><code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">getMaxListeners()</code> / <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">setMaxListeners(n)</code> - Read or change the warning threshold</li>
          <li><code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">isDebug()</code> / <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">setDebug(enabled)</code> - Read or toggle debug logging</li>
        </ul>
      </article>
    </div>
  );
}
