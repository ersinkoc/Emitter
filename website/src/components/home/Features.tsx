import { Sparkles, CircleDot, Asterisk } from 'lucide-react';

const features = [
  {
    icon: Sparkles,
    title: 'Zero Dependencies',
    description: 'No runtime dependencies. Everything implemented from scratch for maximum control and minimal bundle size.',
  },
  {
    icon: CircleDot,
    title: 'Type-Safe',
    description: 'Full TypeScript support with end-to-end type inference. Catch errors at compile time, not runtime.',
  },
  {
    icon: Asterisk,
    title: 'Wildcard Support',
    description: 'Subscribe to event patterns with wildcards. Listen to user:* or catch all events with *.',
  },
];

export function Features() {
  return (
    <section className="border-t border-[hsl(var(--border))] bg-[hsl(var(--card)/30)]">
      <div className="container mx-auto px-4 py-20 md:py-24">
        <div className="mx-auto max-w-2xl text-center mb-12">
          <h2 className="mb-3 text-2xl font-bold tracking-tight sm:text-3xl font-mono">
            Why @oxog/emitter?
          </h2>
          <p className="text-[hsl(var(--muted-foreground))]">
            Built for developers who value simplicity, type safety, and performance.
          </p>
        </div>

        <div className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 transition-all hover:border-[hsl(var(--primary)/40)]"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-[hsl(var(--primary)/10)]">
                <feature.icon className="h-5 w-5 text-[hsl(var(--primary))]" />
              </div>
              <h3 className="mb-2 text-lg font-semibold">{feature.title}</h3>
              <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
