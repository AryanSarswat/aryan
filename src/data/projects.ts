import { readMarkdown, slugOf } from "../lib/frontmatter";

/** One project per file in src/content/projects/; see src/content/templates/project.md. */
export interface Project {
  slug: string;
  title: string;
  category: string;
  description: string;
  techStack: string[];
  /** A path under public/; a still frame rather than a GIF, the 3D ring only shows the first frame. */
  image: string;
  link?: string;
  /** Lower comes first, and the first project leads the list; files without one go last. */
  order: number;
}

const files = import.meta.glob("../content/projects/*.md", { query: "?raw", import: "default", eager: true });

export function toProject(raw: string, path: string): Project {
  const md = readMarkdown(raw, path);
  return {
    slug: slugOf(path),
    title: md.need("title"),
    category: md.need("category"),
    description: md.body.replace(/\s+/g, " ") || md.fail("needs a description below the frontmatter"),
    techStack: md.list("techStack"),
    image: md.need("image"),
    link: md.str("link"),
    order: md.num("order") ?? Infinity,
  };
}

export const projects = Object.entries(files)
  .map(([path, raw]) => toProject(raw as string, path))
  .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
