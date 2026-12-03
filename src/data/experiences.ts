/**
 * To add an entry: append it to `experiences` in any order, the page sorts it.
 * A new organisation also needs its logo in public/career/ and a line in `logos`.
 */

/** Logos for the Career flythrough: a path under public/ and the image's width over its height. */
export const logos = {
  "Expedia Group": { src: "career/expedia.svg", aspect: 836 / 664 },
  // gatech.svg has no width/height, so its aspect comes from the viewBox
  "Georgia Institute of Technology": { src: "career/gatech.svg", aspect: 720 / 162 },
  "A*STAR": { src: "career/astar.png", aspect: 530 / 196 },
  "National University of Singapore": { src: "career/nus.svg", aspect: 167 / 213 },
} satisfies Record<string, { src: string; aspect: number }>;

export interface Experience {
  title: string;
  company: keyof typeof logos;
  /** "Education" draws its span in amber; the rest use the accent. */
  category: "Industry" | "Internship" | "Academic" | "Education" | "Research";
  description: string;
  start: number;
  /** Last year, inclusive. Leave it out while the role is ongoing. */
  end?: number;
}

export const experiences: Experience[] = [
  {
    title: "Machine Learning Scientist II",
    company: "Expedia Group",
    category: "Industry",
    description: "I build LLM evaluation frameworks and agentic prompt engineering platforms, and I lead ChatGPT MCP server integrations.",
    start: 2025, // assumed from the MS end date; confirm
  },
  {
    title: "Machine Learning Science Intern",
    company: "Expedia Group",
    category: "Internship",
    description: "I built Image2Text pipelines with VLMs and shipped an image ranking system that produced a significant revenue lift.",
    start: 2024,
    end: 2024,
  },
  {
    title: "Graduate Teaching Assistant",
    company: "Georgia Institute of Technology",
    category: "Academic",
    description: "Teaching assistant for Deep Learning. I wrote transformer assignments, held office hours, and mentored course projects.",
    start: 2024,
    end: 2025,
  },
  {
    title: "Master of Science in CS",
    company: "Georgia Institute of Technology",
    category: "Education",
    description: "GPA 4.0/4.0, specializing in AI, Perception, and Natural Systems.",
    start: 2023,
    end: 2025,
  },
  {
    title: "Research Assistant",
    company: "A*STAR",
    category: "Research",
    description: "I built deepfake detection models and scalable video processing pipelines.",
    start: 2022,
    end: 2023,
  },
  {
    title: "Bachelor of Computing",
    company: "National University of Singapore",
    category: "Education",
    description: "Distinction in AI and the University Scholar Programme (top 1%).",
    start: 2019,
    end: 2023,
  },
];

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
