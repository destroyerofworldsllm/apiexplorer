import { useMemo } from "react";

interface SyntaxHighlighterProps {
  data: any;
  maxLines?: number;
  prettified?: boolean;
  className?: string;
}

export function SyntaxHighlighter({ data, maxLines, prettified = true, className = "" }: SyntaxHighlighterProps) {
  const highlightedJson = useMemo(() => {
    if (!data) return "";

    const jsonString = prettified 
      ? JSON.stringify(data, null, 2)
      : JSON.stringify(data);

    // Apply syntax highlighting
    return jsonString
      .replace(/"([^"]+)":\s*/g, '<span class="key">"$1"</span>: ')  // Keys
      .replace(/:\s*"([^"]*)"/g, ': <span class="string">"$1"</span>')  // String values
      .replace(/:\s*(\d+\.?\d*)/g, ': <span class="number">$1</span>')  // Numbers
      .replace(/:\s*(true|false)/g, ': <span class="boolean">$1</span>')  // Booleans
      .replace(/:\s*(null)/g, ': <span class="null">$1</span>');  // Null
  }, [data, prettified]);

  const lines = highlightedJson.split('\n');
  const displayLines = maxLines && lines.length > maxLines 
    ? [...lines.slice(0, maxLines), '...']
    : lines;

  return (
    <pre className={`syntax-highlight overflow-x-auto ${className}`} data-testid="syntax-highlighter">
      <code dangerouslySetInnerHTML={{ __html: displayLines.join('\n') }} />
    </pre>
  );
}
