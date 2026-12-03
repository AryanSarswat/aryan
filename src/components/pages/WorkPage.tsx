import { projects } from "../../data/projects";
import WorkCarousel from "../ui/WorkCarousel";
import { useRich3D } from "../../hooks/useRich3D";
import { part } from "../../lib/agentBuild";
import Sig from "../ui/Sig";

const base = import.meta.env.BASE_URL;

const stills: Record<number, string> = {
  1: `${base}cobalt/cobalt-still.jpg`,
  3: `${base}zero_shot_policy/mt10-still.jpg`,
};

function imageFor(project: (typeof projects)[number]) {
  return stills[project.id] ?? project.image;
}

export default function WorkPage() {
  const [lead, ...rest] = projects;
  const images = projects.map(imageFor);
  const spin = useRich3D() && images.every((src): src is string => !!src);

  return (
    <section id="work" className="page-section" data-src="src/components/pages/WorkPage.tsx">
      <header className="container page-head">
        <Sig by={[["writer", "heading and captions"], ["builder", "ring and controls"]]} />
        <h2 {...part("writer", "write")}>Work</h2>
        <p className="lead" {...part("writer", "write", "wrote Work")}>
          Selected work from a master’s thesis, research, and side projects.
        </p>
      </header>

      <div className="container page-body">
        {spin ? (
          <WorkCarousel projects={projects} images={images} />
        ) : (
          <>
            <a
              className="work-lead"
              {...part("builder", "box", `featured ${lead.title}`)}
              data-src="src/data/projects.ts"
              href={lead.link}
              target="_blank"
              rel="noopener noreferrer"
            >
              <div className="work-lead__media">
                <img src={imageFor(lead)} alt={`${lead.title} preview`} loading="eager" />
              </div>
              <div>
                <h3>{lead.title}</h3>
                <p className="work-lead__desc">{lead.description}</p>
                <p className="work-stack">
                  {lead.techStack.join(", ")} ({lead.category})
                </p>
              </div>
            </a>

            <div>
              {rest.map((p, i) => (
                <a
                  key={p.id}
                  className="work-row"
                  {...part("builder", "box", `added ${p.title}`)}
                  data-src="src/data/projects.ts"
                  href={p.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="num">{String(i + 2).padStart(2, "0")}</span>
                  <div className="work-row__thumb">
                    <img src={imageFor(p)} alt="" loading="lazy" />
                  </div>
                  <div>
                    <h3>{p.title}</h3>
                    <p className="work-row__desc">{p.description}</p>
                    <p className="work-row__stack">{p.techStack.join(", ")}</p>
                  </div>
                  <span className="work-row__cat">{p.category}</span>
                </a>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
