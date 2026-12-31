import { byEndYear, experiences, isCurrent, yearLabel } from "../../data/experiences";
import CareerFlight from "../ui/CareerFlight";
import RecordSpan, { spanRange } from "../ui/RecordSpan";
import { useRich3D } from "../../hooks/useRich3D";
import { part } from "../../lib/agentBuild";
import Sig from "../ui/Sig";

// newest first, the order a recruiter reads a resume in
const newestFirst = [...experiences].sort((a, b) => byEndYear(b, a));

export default function CareerPage() {
  const rich = useRich3D();

  return (
    <section id="career" className="page-section" data-src="src/components/pages/CareerPage.tsx">
      <header className="container page-head">
        <Sig by={[["writer", "heading"], ["planner", "axis"], ["builder", "record and flythrough"]]} />
        <h2 {...part("writer", "write")}>Career</h2>
        <p className="lead" {...part("writer", "write", "wrote Career")}>Roles, schools, and research since 2019, newest first.</p>
      </header>

      <div className="container page-body">
        <div className="record__top" {...part("planner", "box", `set the axis, ${spanRange}`)} data-src="src/data/experiences.ts">
          <span className="num">Bars share one axis, {spanRange}.</span>
        </div>
        {rich ? (
          <CareerFlight items={newestFirst} />
        ) : (
          <div className="record">
            {newestFirst.map((exp) => (
              <article
                key={exp.slug}
                className={`record__row${isCurrent(exp) ? " record__row--current" : ""}`}
                {...part("builder", "box", `added ${exp.title}, ${exp.company}`)}
                data-src={`src/content/experiences/${exp.slug}.md`}
              >
                <span className="record__year">{yearLabel(exp)}</span>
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
