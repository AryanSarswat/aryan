export interface Experience {
  year: string;
  title: string;
  company: string;
  category: string;
  description: string;
  isCurrent?: boolean;
  /** Start year for an entry whose year reads "Present". */
  since?: number;
}

export const experiences: Experience[] = [
  {
    year: "Present",
    title: "Machine Learning Scientist II",
    company: "Expedia Group",
    category: "Industry",
    description: "I build LLM evaluation frameworks and agentic prompt engineering platforms, and I lead ChatGPT MCP server integrations.",
    isCurrent: true,
    since: 2025, // assumed from the MS end date; confirm
  },
  {
    year: "2024",
    title: "Machine Learning Science Intern",
    company: "Expedia Group",
    category: "Internship",
    description: "I built Image2Text pipelines with VLMs and shipped an image ranking system that produced a significant revenue lift.",
  },
  {
    year: "2024-2025",
    title: "Graduate Teaching Assistant",
    company: "Georgia Institute of Technology",
    category: "Academic",
    description: "Teaching assistant for Deep Learning. I wrote transformer assignments, held office hours, and mentored course projects.",
  },
  {
    year: "2023-2025",
    title: "Master of Science in CS",
    company: "Georgia Institute of Technology",
    category: "Education",
    description: "GPA 4.0/4.0, specializing in AI, Perception, and Natural Systems.",
  },
  {
    year: "2022-2023",
    title: "Research Assistant",
    company: "A*STAR",
    category: "Research",
    description: "I built deepfake detection models and scalable video processing pipelines.",
  },
  {
    year: "2019-2023",
    title: "Bachelor of Computing",
    company: "National University of Singapore",
    category: "Education",
    description: "Distinction in AI and the University Scholar Programme (top 1%).",
  },
];

/** An entry's extent in years: "2019-2023" fills 2019 through 2023, "2024" fills 2024, "Present" runs to now. */
export function spanOf(e: Experience, now: Date): [number, number] {
  const today = now.getFullYear() + now.getMonth() / 12;
  if (e.isCurrent) return [e.since ?? Math.floor(today), today];
  const [a, b] = e.year.split(/[-–]/).map(Number);
  return [a, (b || a) + 1];
}
