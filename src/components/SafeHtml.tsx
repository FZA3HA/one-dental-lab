export function SafeHtml({ html, className = '' }: { html: string | null | undefined; className?: string }) {
  if (!html) return null;
  // Server sanitizes rich text. Public comments are rendered as text, not HTML.
  return <div className={`body-pretty prose prose-slate max-w-none ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
