import { musings } from "../../hooks/useMusings";
import { part } from "../../lib/agentBuild";
import Sig from "../ui/Sig";

function formatDate(iso: string) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function WritingPage() {
  return (
    <section id="writing" className="page-section" data-src="src/components/pages/WritingPage.tsx">
      <header className="container page-head">
        <Sig by={[["writer", "heading and essays"]]} />
        <h2 {...part("writer", "write")}>Writing</h2>
        <p className="lead" {...part("writer", "write", "wrote Writing")}>
          Notes on AI, security, and what building actually takes.
        </p>
      </header>

      <div className="container page-body">
        <div className="sheet-stack">
          {musings.map((m) => (
            <article
              className="sheet"
              key={m.slug}
              {...part("writer", "box", `filed ${m.title}`)}
              data-src={`src/content/musings/${m.slug}/index.md`}
            >
              <h3>
                <a href={`#/writing/${m.slug}`}>{m.title}</a>
              </h3>
              <div className="sheet__meta">
                <span>
                  {formatDate(m.date)}, {m.readTime}
                </span>
                <span>{m.tags.join(", ")}</span>
              </div>
              <p className="sheet__desc">{m.description}</p>
              <p className="sheet__tags">
                <a className="sheet__link" href={`#/writing/${m.slug}`}>
                  Read essay
                </a>
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
