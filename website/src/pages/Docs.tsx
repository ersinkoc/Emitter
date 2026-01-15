import { Link, Outlet, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';

const sidebarItems = [
  { href: '/docs', label: 'Getting Started', exact: true },
  { href: '/docs/subscribing', label: 'Subscribing to Events' },
  { href: '/docs/emitting', label: 'Emitting Events' },
  { href: '/docs/wildcards', label: 'Wildcards' },
  { href: '/docs/error-handling', label: 'Error Handling' },
  { href: '/docs/configuration', label: 'Configuration' },
  { href: '/docs/extending', label: 'Extending Classes' },
];

export function DocsLayout() {
  const location = useLocation();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col gap-8 lg:flex-row">
        {/* Sidebar */}
        <aside className="lg:w-64 lg:shrink-0">
          <nav className="sticky top-20 space-y-1">
            {sidebarItems.map((item) => {
              const isActive = item.exact 
                ? location.pathname === item.href
                : location.pathname.startsWith(item.href);
              
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    'block rounded-lg px-3 py-2 text-sm transition-colors',
                    isActive
                      ? 'bg-[hsl(var(--primary)/10)] font-medium text-[hsl(var(--primary))]'
                      : 'text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--accent))] hover:text-[hsl(var(--foreground))]'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
