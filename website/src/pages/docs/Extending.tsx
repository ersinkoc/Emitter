import { CodeBlock } from '@/components/common/CodeBlock';

export function Extending() {
  return (
    <article className="prose prose-slate dark:prose-invert max-w-none">
      <h1 className="text-3xl font-bold mb-6">Extending Classes</h1>
      
      <h2 className="text-xl font-semibold mt-8 mb-4">Class Composition</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Add event emitter capabilities to your classes:
      </p>
      
      <CodeBlock 
        code={`import { createEmitter, type EmitterInstance } from '@oxog/emitter';

type UserEvents = {
  'status:change': { status: 'online' | 'offline' };
  'message': string;
};

class User {
  private emitter: EmitterInstance<UserEvents>;
  
  constructor(public name: string) {
    this.emitter = createEmitter<UserEvents>();
  }
  
  // Expose emitter methods
  on = this.emitter.on.bind(this.emitter);
  off = this.emitter.off.bind(this.emitter);
  emit = this.emitter.emit.bind(this.emitter);
  
  setStatus(status: 'online' | 'offline') {
    this.emit('status:change', { status });
  }
}

const user = new User('Alice');
user.on('status:change', ({ status }) => {
  console.log(\`\${user.name} is now \${status}\`);
});
user.setStatus('online');`}
        language="typescript"
        filename="composition.ts"
      />

      <h2 className="text-xl font-semibold mt-8 mb-4">Mixin Pattern</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Use a mixin for cleaner syntax:
      </p>

      <CodeBlock 
        code={`import { createEmitter, type EmitterInstance } from '@oxog/emitter';

function withEvents<T extends object, E extends Record<string, unknown>>(
  target: T
): T & EmitterInstance<E> {
  const emitter = createEmitter<E>();
  return Object.assign(target, {
    on: emitter.on.bind(emitter),
    once: emitter.once.bind(emitter),
    off: emitter.off.bind(emitter),
    emit: emitter.emit.bind(emitter),
    emitAsync: emitter.emitAsync.bind(emitter),
  });
}

type ButtonEvents = {
  'click': { x: number; y: number };
  'hover': void;
};

const button = withEvents<{ label: string }, ButtonEvents>({ 
  label: 'Submit' 
});

button.on('click', ({ x, y }) => {
  console.log(\`Clicked at \${x}, \${y}\`);
});`}
        language="typescript"
        filename="mixin.ts"
      />
    </article>
  );
}
