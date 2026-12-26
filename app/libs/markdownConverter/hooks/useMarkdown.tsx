import { useMemo, type ReactNode } from "react";
import { markdownCompiler } from "../markdownCompiler";
import type { Root } from "mdast";

const isServer = typeof window === "undefined";
const MAX_MARKDOWN_CACHE_SIZE = 50;
const serverMarkdownCache = new Map<string, [ReactNode, Root]>();

const compileMarkdown = (markdown?: string): [ReactNode, Root] => {
  if (!isServer || !markdown) {
    return markdownCompiler.processSync({
      value: markdown,
    }).result;
  }

  const cached = serverMarkdownCache.get(markdown);
  if (cached) {
    // Refresh LRU order
    serverMarkdownCache.delete(markdown);
    serverMarkdownCache.set(markdown, cached);
    return cached;
  }

  const result = markdownCompiler.processSync({
    value: markdown,
  }).result;

  if (serverMarkdownCache.size >= MAX_MARKDOWN_CACHE_SIZE) {
    const oldestKey = serverMarkdownCache.keys().next().value;
    if (oldestKey !== undefined) {
      serverMarkdownCache.delete(oldestKey);
    }
  }
  serverMarkdownCache.set(markdown, result);
  return result;
};

export const useMarkdown = ({ markdown }: { markdown?: string }) => {
  return useMemo(() => compileMarkdown(markdown), [markdown]);
};
