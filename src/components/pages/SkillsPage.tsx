import { useMemo } from "react";
import { techStack, categoryLabels } from "../../data/techStack";
import { part, plural } from "../../lib/agentBuild";
import Sig from "../ui/Sig";

export default function SkillsPage() {
  const grouped = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const item of techStack) {
      const label = categoryLabels[item.category];
      if (!map[label]) map[label] = [];
      map[label].push(item.name);
    }
    return Object.entries(map);
  }, []);

  return (
    <section id="skills" className="page-section" data-src="src/components/pages/SkillsPage.tsx">
      <header className="container page-head">
        <Sig by={[["writer", "heading"], ["builder", "toolkit"]]} />
        <h2 {...part("writer", "write")}>Skills</h2>
        <p className="lead" {...part("writer", "write", "wrote Skills")}>Tools I’ve used enough to have opinions about.</p>
      </header>

      <div className="container page-body">
        <div className="section-head">
          <h3 {...part("writer", "write")}>Toolkit</h3>
        </div>
        {grouped.map(([cat, items], i) => (
          <section
            className="skill-group"
            key={cat}
            {...part("builder", "box", `grouped ${plural(items.length, "tool")} under ${cat}`)}
            data-src="src/data/techStack.ts"
          >
            <span className="num">{String(i + 1).padStart(2, "0")}</span>
            <h3>{cat}</h3>
            <ul className="skill-list">
              {items.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}
