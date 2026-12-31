import { useState, useEffect } from "react";
import { experiences, isCurrent } from "../../data/experiences";
import { part, plural } from "../../lib/agentBuild";
import Sig from "../ui/Sig";

const base = import.meta.env.BASE_URL;
const proof = [
  { figure: "15K users", text: "reached by the Expedia travel tools I work on for ChatGPT, Claude, and Meta Muse" },
  { figure: "13+ servers", text: "checked by the MCP evaluation framework I built, across the company" },
  { figure: "85% to 99%", text: "rise in how often our agents repeat the same tool path" },
];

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
        <Sig by={[["writer", "headline and lead"], ["builder", "buttons and results"], ["planner", "role"]]} />
        <div className="hero__frame">
          <div className="hero__meta">
            {role && (
              <span {...part("planner", "box", `set the role from ${role.slug}.md`)} data-src={`src/content/experiences/${role.slug}.md`}>
                {role.title}, {role.company}
              </span>
            )}
            <span className="num">Seattle, {time}</span>
          </div>
          <div className="hero__main">
            <h1 {...part("writer", "write", "wrote the headline")}>
              Aryan Sarswat
            </h1>
            <p className="lead" {...part("writer", "write", "wrote the lead in the PRODUCT.md voice")}>
              I’m an applied scientist at Expedia Group. I build, evaluate, and personalize LLM agents for travel.
            </p>
            <div className="hero__actions" {...part("builder", "box", "built 3 buttons")}>
              <a className="btn btn--primary" href="#/contact">
                Contact me
              </a>
              <a className="btn" href="#/work">
                See the work
              </a>
              <a className="btn" href={`${base}resume.pdf`} target="_blank" rel="noopener noreferrer">
                Résumé
                <span className="visually-hidden"> (PDF, opens in a new tab)</span>
              </a>
            </div>
          </div>
          <ul className="hero__proof" {...part("builder", "box", `listed ${plural(proof.length, "result")}`)}>
            {proof.map((p) => (
              <li key={p.figure}>
                <strong>{p.figure}</strong>
                <span>{p.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
