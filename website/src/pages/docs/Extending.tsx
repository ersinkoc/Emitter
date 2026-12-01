import { CodeBlock } from '@/components/common/CodeBlock';

export function Extending() {
  return (
    <article className="prose prose-slate dark:prose-invert max-w-none">
      <h1 className="text-3xl font-bold mb-6">Extending Classes</h1>
      
      <h2 className="text-xl font-semibold mt-8 mb-4">Class Inheritance</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        <code className="px-1 py-0.5 bg-[hsl(var(--muted))] rounded">Emitter</code> is a class, so your own classes can extend it:
      </p>
      
      <CodeBlock 
        code={`import { Emitter } from '@oxog/emitter';

type UserEvents = {
  'status:change': { status: 'online' | 'offline' };
  'message': string;
};

class User extends Emitter<UserEvents> {
  constructor(public name: string) {
    super();
  }

  setStatus(status: 'online' | 'offline') {
    this.emit('status:change', { status });
  }
}

const user = new User('Alice');
user.on('status:change', ({ status }) => {
  console.log(\`\${user.name} is now \${status}\`);
});
user.setStatus('online'); // Alice is now online`}
        language="typescript"
        filename="inheritance.ts"
      />

      <h2 className="text-xl font-semibold mt-8 mb-4">Composition</h2>
      <p className="text-[hsl(var(--muted-foreground))] mb-4">
        Or keep the emitter private and expose only what you need:
      </p>

      <CodeBlock 
        code={`import { createEmitter, type Handler, type Unsubscribe } from '@oxog/emitter';

type ButtonEvents = {
  'click': { x: number; y: number };
};

class Button {
  private events = createEmitter<ButtonEvents>();

  constructor(public label: string) {}

  onClick(handler: Handler<ButtonEvents['click']>): Unsubscribe {
    return this.events.on('click', handler);
  }

  click(x: number, y: number) {
    this.events.emit('click', { x, y });
  }
}

const button = new Button('Submit');
button.onClick(({ x, y }) => {
  console.log(\`Clicked at \${x}, \${y}\`);
});
button.click(10, 20); // Clicked at 10, 20`}
        language="typescript"
        filename="composition.ts"
      />
    </article>
  );
}
