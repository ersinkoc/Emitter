import { Link } from 'react-router-dom';
import { ArrowRight, Github } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GITHUB_REPO, VERSION, NPM_PACKAGE } from '@/lib/constants';

export function Hero() {
  return (
    <section className="hero-gradient relative overflow-hidden">
      <div className="container mx-auto px-4 py-20 md:py-28 lg:py-32">
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          {/* Version Badge */}
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-4 py-1.5">
            <span className="text-sm font-medium text-[hsl(var(--primary))]">v{VERSION}</span>
            <span className="text-[hsl(var(--muted-foreground))]">·</span>
            <span className="text-sm text-[hsl(var(--foreground))]">Now Available</span>
          </div>

          {/* Title */}
          <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
            Zero-Dependency{' '}
            <span className="gradient-text">Event</span>
            <br />
            <span className="gradient-text">Emitter</span>
          </h1>

          {/* Description */}
          <p className="mb-10 max-w-2xl text-base text-[hsl(var(--muted-foreground))] md:text-lg">
            Type-safe events, wildcard subscriptions, and async emit.
            <br className="hidden sm:block" />
            The only event emitter you&apos;ll ever need for building reactive TypeScript apps.
          </p>

          {/* CTA Buttons */}
          <div className="mb-10 flex flex-wrap items-center justify-center gap-4">
            <Link to="/docs">
              <Button size="lg" className="gap-2 px-6">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <a
              href={`https://github.com/${GITHUB_REPO}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="outline" size="lg" className="gap-2 px-6">
                <Github className="h-5 w-5" />
                GitHub
              </Button>
            </a>
          </div>

          {/* Install Command */}
          <div className="inline-flex items-center text-sm text-[hsl(var(--muted-foreground))] font-mono">
            npm install {NPM_PACKAGE}
          </div>
        </div>
      </div>
    </section>
  );
}
