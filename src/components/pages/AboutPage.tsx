import { part, plural } from "../../lib/agentBuild";
import Sig from "../ui/Sig";

const base = import.meta.env.BASE_URL;

const facts = [
  { label: "Based in", value: "Seattle", sub: "WA, USA" },
  { label: "Previous", value: "Atlanta", sub: "GA, USA" },
  { label: "Originally from", value: "Singapore", sub: "and India" },
  { label: "Role", value: "Applied Scientist", sub: "Expedia Group" },
  { label: "Reading", value: "Children of Time", sub: "Sci-Fi" },
];

export default function AboutPage() {
  return (
    <section id="about" className="page-section" data-src="src/components/pages/AboutPage.tsx">
      <header className="container page-head">
        <Sig by={[["writer", "heading and bio"], ["builder", "portrait"], ["planner", "facts"]]} />
        <h2 {...part("writer", "write")}>About</h2>
        <p className="lead" {...part("writer", "write", "wrote About")}>The short version, without the resume language.</p>
      </header>

      <div className="container page-body">
        <div className="about-split">
          <figure className="portrait" {...part("builder", "box", "hung the portrait")}>
            <img
              src={`${base}photo.jpg`}
              alt="Aryan Sarswat smiling behind a small action camera at sunset"
              width={880}
              height={1100}
              loading="eager"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
            <figcaption>Fig. 01, the author, undated.</figcaption>
          </figure>

          <div className="bio">
            <p {...part("writer", "write")}>
              I’m an <strong>Applied Scientist III</strong> at Expedia Group. I work on
              evaluation, personalization, and long-term memory for travel agents. In 2026 I spoke
              at EGIC about testing agents with simulated travellers.
            </p>
            <p {...part("writer", "write")}>
              I care about the gap between research and product: taking an idea that works in
              a notebook and making it work for people who will never read the paper.
            </p>
            <p {...part("writer", "write", "wrote the bio, 3 paragraphs")}>
              Outside of work I run marathons and am working towards an Ironman. I also lift, read
              sci-fi, and play too much chess. This site is partly portfolio, partly notebook.
            </p>
          </div>
        </div>

        <dl className="facts" {...part("planner", "box", `listed ${plural(facts.length, "fact")}`)}>
          {facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>
                {f.value}
                <span className="sub">{f.sub}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
