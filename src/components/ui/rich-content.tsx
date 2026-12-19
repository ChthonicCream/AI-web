import React from "react";
import he from "he";
import sanitizeHtml from "sanitize-html";

interface RichContentProps {
  html?: string | null;
  className?: string;
}

function sanitizeRichHtml(rawHtml: string): string {
  const decoded = he.decode(rawHtml);
  return sanitizeHtml(decoded, {
    allowedTags: [
      "section",
      "article",
      "figure",
      "figcaption",
      "h1",
      "h2",
      "h3",
      "h4",
      "h5",
      "h6",
      "p",
      "ul",
      "ol",
      "li",
      "blockquote",
      "pre",
      "code",
      "table",
      "thead",
      "tbody",
      "tfoot",
      "tr",
      "th",
      "td",
      "strong",
      "b",
      "em",
      "i",
      "u",
      "s",
      "br",
      "hr",
      "a",
      "img",
      "span",
      "div",
      "sup",
      "sub",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel", "title"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      section: ["class"],
      article: ["class"],
      div: ["class"],
      span: ["class"],
      pre: ["class"],
      code: ["class"],
      table: ["class"],
      th: ["colspan", "rowspan", "align"],
      td: ["colspan", "rowspan", "align"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    allowedSchemesByTag: {
      img: ["http", "https", "/"],
    },
    allowProtocolRelative: false,
    transformTags: {
      a: sanitizeHtml.simpleTransform("a", {
        rel: "noopener noreferrer",
      }),
    },
  });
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
