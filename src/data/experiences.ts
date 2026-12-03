import { readMarkdown, slugOf } from "../lib/frontmatter";

const CATEGORIES = ["Industry", "Internship", "Academic", "Education", "Research"] as const;

/** One role or degree per file in src/content/experiences/; see src/content/templates/experience.md. */
export interface Experience {
  slug: string;
  title: string;
  company: string;
  /** A path under public/; an SVG needs width and height on its root so the flythrough can size it. */
  logo: string;
  /** "Education" draws its span in amber; the rest use the accent. */
  category: (typeof CATEGORIES)[number];
  description: string;
  start: number;
  /** Last year, inclusive. Left out while the role is ongoing. */
  end?: number;
}

const files = import.meta.glob("../content/experiences/*.md", { query: "?raw", import: "default", eager: true });

export function toExperience(raw: string, path: string): Experience {
  const md = readMarkdown(raw, path);
  const category = md.need("category");
  const start = md.needNum("start");
  const end = md.num("end");
  if (!CATEGORIES.some((c) => c === category)) md.fail(`category must be one of ${CATEGORIES.join(", ")}`);
  if (end !== undefined && end < start) md.fail("end is before start");
  return {
    slug: slugOf(path),
    title: md.need("title"),
    company: md.need("company"),
    logo: md.need("logo"),
    category: category as Experience["category"],
    description: md.body.replace(/\s+/g, " ") || md.fail("needs a description below the frontmatter"),
    start,
    end,
  };
}

export const experiences = Object.entries(files).map(([path, raw]) => toExperience(raw as string, path));

export const isCurrent = (e: Experience) => e.end === undefined;

/** "2019-2023", "2024" for a single year, "Present" while ongoing. */
export function yearLabel(e: Experience) {
  if (e.end === undefined) return "Present";
  return e.start === e.end ? `${e.start}` : `${e.start}-${e.end}`;
}

/** An entry's extent in years: 2019 to 2023 fills 2019 through 2023, an ongoing role runs to now. */
export function spanOf(e: Experience, now: Date): [number, number] {
  return [e.start, e.end === undefined ? now.getFullYear() + now.getMonth() / 12 : e.end + 1];
}

/** Oldest first by the year an entry ended, ongoing roles last; a tie goes to the earlier start. */
export const byEndYear = (a: Experience, b: Experience) =>
  (a.end ?? Infinity) - (b.end ?? Infinity) || a.start - b.start;
