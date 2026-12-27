/**
 * Extract plain-text description from Markdown content for meta description / OGP.
 */
export const extractDescription = (
  markdown?: string | null,
  maxLength = 150,
): string => {
  if (!markdown) return "";
  const plain = markdown
    // Remove fenced code blocks
    .replace(/```[\s\S]*?```/g, " ")
    // Remove inline code
    .replace(/`[^`]*`/g, " ")
    // Remove images ![alt](url)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    // Replace links [text](url) with text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    // Remove HTML tags
    .replace(/<[^>]+>/g, " ")
    // Remove headings, blockquotes, list markers, emphasis, tables
    .replace(/^[#>*\-+\s|]+/gm, "")
    .replace(/[*_~]+/g, "")
    // Collapse whitespace and newlines
    .replace(/\s+/g, " ")
    .trim();

  if (plain.length <= maxLength) return plain;
  return `${plain.slice(0, maxLength - 1).trimEnd()}…`;
};

/**
 * Safely serialize JSON-LD for embedding inside a <script> tag.
 */
export const serializeJsonLd = (data: Record<string, unknown>): string =>
  JSON.stringify(data).replace(/</g, "\\u003c");

/**
 * Escape XML special characters for sitemap / RSS feeds.
 */
export const escapeXml = (str: string): string =>
  str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

export const toIsoString = (date: string | Date): string =>
  (date instanceof Date ? date : new Date(date)).toISOString();
