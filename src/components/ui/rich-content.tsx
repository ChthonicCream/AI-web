import React from "react";
import he from "he";

interface RichContentProps {
  html?: string | null;
  className?: string;
}

function sanitizeRichHtml(rawHtml: string): string {
  const decoded = he.decode(rawHtml);
  return decoded
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
}

export const RichContent: React.FC<RichContentProps> = ({
  html,
  className = "",
}) => {
  if (!html || !html.trim()) return null;

  return (
    <div
      className={`rich-content ${className}`.trim()}
      dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(html) }}
    />
  );
};
