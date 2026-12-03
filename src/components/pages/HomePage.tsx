import { useState, useEffect } from "react";
import { experiences, isCurrent } from "../../data/experiences";
import { part } from "../../lib/agentBuild";
import Sig from "../ui/Sig";

const HOME = "src/components/pages/HomePage.tsx";
// the ongoing role that started last, so adding a new job updates the hero even before the old one gets an end year
const role = experiences.filter(isCurrent).sort((a, b) => b.start - a.start)[0];

export default function HomePage() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const update = () =>
      setTime(
        new Date().toLocaleTimeString("en-US", {
          timeZone: "America/Los_Angeles",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        })
      );
    update();
    const id = setInterval(update, 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <section id="top" className="hero" data-src={HOME}>
      <div className="container hero__inner">
        <Sig by={[["writer", "headline and lead"], ["builder", "buttons"], ["planner", "role"]]} />
        <h1 {...part("writer", "write", "wrote the headline")}>
          Aryan Sarswat
        </h1>
        <p className="lead" {...part("writer", "write", "wrote the lead in the PRODUCT.md voice")}>
          I build agentic systems for travel and write about the work.
        </p>
        <div className="hero__actions" {...part("builder", "box", "built 2 buttons")}>
          <a className="btn btn--primary" href="#/contact">
            Contact me
          </a>
          <a className="btn" href="#/work">
            See the work
          </a>
        </div>
        <div className="hero__meta">
          {role && (
            <span {...part("planner", "box", `set the role from ${role.slug}.md`)} data-src={`src/content/experiences/${role.slug}.md`}>
              {role.title}, {role.company}
            </span>
          )}
          <span className="num">Seattle, {time}</span>
        </div>
      </div>
    </section>
  );
}
