import { useMemo } from "react";
import { experiences } from "../../data/experiences";
import CareerFlight from "../ui/CareerFlight";
import RecordSpan, { spanRange } from "../ui/RecordSpan";
import { useRich3D } from "../../hooks/useRich3D";
import { part } from "../../lib/agentBuild";
import Sig from "../ui/Sig";

export default function CareerPage() {
  const rich = useRich3D();
  const sorted = useMemo(() => {
    return [...experiences].sort((a, b) => {
      const ya = a.year.toLowerCase().includes("present")
        ? 9999
        : parseInt(a.year.split(/[-–]/).pop() || "0") || 0;
      const yb = b.year.toLowerCase().includes("present")
        ? 9999
        : parseInt(b.year.split(/[-–]/).pop() || "0") || 0;
      return yb - ya;
    });
  }, []);
  const oldestFirst = useMemo(() => [...sorted].reverse(), [sorted]);

  return (
    <section id="career" className="page-section" data-src="src/components/pages/CareerPage.tsx">
      <header className="container page-head">
        <Sig by={[["writer", "heading"], ["planner", "axis"], ["builder", "record and flythrough"]]} />
        <h2 {...part("writer", "write")}>Career</h2>
        <p className="lead" {...part("writer", "write", "wrote Career")}>Roles, schools, and research since 2019.</p>
      </header>

      <div className="container page-body">
        <div className="record__top" {...part("planner", "box", `set the axis, ${spanRange}`)} data-src="src/data/experiences.ts">
          <h3 className="record__head">Record</h3>
          <span className="num">{spanRange}</span>
        </div>
        {rich ? (
          <CareerFlight items={oldestFirst} />
        ) : (
          <div className="record">
            {sorted.map((exp) => (
              <article
                key={`${exp.company}-${exp.title}`}
                className={`record__row${exp.isCurrent ? " record__row--current" : ""}`}
                {...part("builder", "box", `added ${exp.title}, ${exp.company}`)}
                data-src="src/data/experiences.ts"
              >
                <span className="record__year">{exp.year}</span>
                <div>
                  <h3>{exp.title}</h3>
                  <p className="record__company">{exp.company}</p>
                  <p className="record__desc">{exp.description}</p>
                  <RecordSpan exp={exp} />
                </div>
                <span className="record__cat">{exp.category}</span>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
