import { Heart } from 'lucide-react';
import { PACKAGE_NAME, GITHUB_REPO, NPM_PACKAGE } from '@/lib/constants';

export function Footer() {
  return (
    <footer className="border-t border-[hsl(var(--border))] bg-[hsl(var(--background))]">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
          {/* Left side */}
          <div className="flex flex-col items-center gap-2 md:items-start">
            <p className="text-sm text-[hsl(var(--muted-foreground))]">
              {PACKAGE_NAME} - Type-safe event emitter for TypeScript
            </p>
            <div className="flex items-center gap-4 text-sm text-[hsl(var(--muted-foreground))]">
              <a
                href={`https://github.com/${GITHUB_REPO}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[hsl(var(--foreground))] transition-colors"
              >
                GitHub
              </a>
              <a
                href={`https://www.npmjs.com/package/${NPM_PACKAGE}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[hsl(var(--foreground))] transition-colors"
              >
                npm
              </a>
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-1 text-sm text-[hsl(var(--muted-foreground))]">
            <span>Made with</span>
            <Heart className="h-4 w-4 fill-red-500 text-red-500" />
            <span>by</span>
            <a
              href="https://github.com/ersinkoc"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[hsl(var(--foreground))] hover:text-[hsl(var(--primary))] transition-colors"
            >
              Ersin KOC
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
