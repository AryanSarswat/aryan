import { readMarkdown, slugOf } from "../lib/frontmatter";

/** One essay per folder in src/content/musings/; see src/content/templates/essay.md. */
export interface Musing {
  slug: string;
  title: string;
  date: string;
  readTime: string;
  tags: string[];
  description: string;
  featured?: boolean;
  content: string;
}

const WORDS_PER_MINUTE = 220;

const rawFiles = import.meta.glob("../content/musings/*/index.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

export function toMusing(raw: string, path: string): Musing {
  const md = readMarkdown(raw, path);
  const date = md.need("date");
  if (Number.isNaN(Date.parse(date))) md.fail("date must look like 2025-01-15");
  return {
    slug: slugOf(path),
    title: md.need("title"),
    date,
    readTime: md.str("readTime") ?? `${Math.max(1, Math.round(md.body.split(/\s+/).length / WORDS_PER_MINUTE))} min`,
    tags: md.list("tags"),
    description: md.need("description"),
    featured: md.str("featured") === "true",
    content: md.body,
  };
}

export const musings = Object.entries(rawFiles)
  .map(([path, raw]) => toMusing(raw, path))
  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
