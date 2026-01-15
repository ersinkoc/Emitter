import { CodeBlock as CodeshinBlock } from '@oxog/codeshine/react';
import { useTheme } from '@/hooks/useTheme';

interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  showLineNumbers?: boolean;
}

export function CodeBlock({
  code,
  language = 'typescript',
  filename,
  showLineNumbers = true
}: CodeBlockProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  return (
    <div className="my-4 overflow-hidden rounded-lg">
      <CodeshinBlock
        code={code.trim()}
        language={language}
        filename={filename}
        theme={isDark ? 'github-dark' : 'github-light'}
        lineNumbers={showLineNumbers}
        copyButton={true}
        showLanguageBadge={true}
      />
    </div>
  );
}

// Simple inline code component
export function InlineCode({ children }: { children: React.ReactNode }) {
  return (
    <code className="relative rounded bg-[hsl(var(--muted))] px-[0.3rem] py-[0.2rem] font-mono text-sm">
      {children}
    </code>
  );
}
