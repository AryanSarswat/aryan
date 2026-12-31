import { lazy, Suspense, useRef, useState, type KeyboardEvent } from "react";
import type { Project } from "../../data/projects";
import { useInView } from "../../hooks/useInView";
import { part, plural } from "../../lib/agentBuild";

const CarouselScene = lazy(() => import("../three/CarouselScene"));

const pad = (n: number) => String(n).padStart(2, "0");

/** Projects on a turning cylinder; the caption and buttons below carry the text and keyboard access. */
export default function WorkCarousel({ projects, images }: { projects: Project[]; images: string[] }) {
  const [index, setIndex] = useState(0);
  const gotoRef = useRef<(i: number) => void>();
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef);
  // Fetch the 3D chunk a screen ahead, once, so it never loads on first paint.
  const near = useInView(stageRef, "100% 0px");
  const [load, setLoad] = useState(false);
  if (near && !load) setLoad(true);
  const n = projects.length;
  const p = projects[index];

  const go = (i: number) => {
    const k = ((i % n) + n) % n;
    setIndex(k);
    gotoRef.current?.(k);
  };

  const pick = (i: number) => {
    if (i !== index) return go(i);
    if (p.link) window.open(p.link, "_blank", "noopener,noreferrer");
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    go(index + (e.key === "ArrowRight" ? 1 : -1));
  };

  return (
    <section className="carousel" aria-roledescription="carousel" aria-label="Projects" onKeyDown={onKeyDown}>
      <div
        className="carousel__stage"
        ref={stageRef}
        aria-hidden="true"
        {...part("builder", "parts", `built the ring, ${plural(n, "panel")}`)}
        data-parts={n}
        data-src="src/components/three/CarouselScene.tsx"
      >
        {load && (
          <Suspense fallback={null}>
            <CarouselScene
              images={images}
              initial={index}
              gotoRef={gotoRef}
              onFront={setIndex}
              onPick={pick}
              active={inView}
            />
          </Suspense>
        )}
      </div>

      <div className="carousel__bar">
        <div aria-live="polite" {...part("writer", "box", "captioned the front project")} data-src={`src/content/projects/${p.slug}.md`}>
          <p className="carousel__count num">
            {pad(index + 1)} / {pad(n)}
          </p>
          <h3>
            {p.link ? (
              <a href={p.link} target="_blank" rel="noopener noreferrer">
                {p.title}
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            ) : (
              p.title
            )}
          </h3>
          <p className="work-lead__desc">{p.description}</p>
          <p className="work-stack">
            {p.techStack.join(", ")} ({p.category})
          </p>
        </div>

        <div className="carousel__controls" {...part("builder", "box", `wired Previous and Next`)}>
          <button className="btn" onClick={() => go(index - 1)}>
            Previous
          </button>
          <button className="btn" onClick={() => go(index + 1)}>
            Next
          </button>
        </div>
      </div>

      {/* Every project by name, so none stays hidden behind the turn of the ring. */}
      <ul className="carousel__index" {...part("builder", "box", `named ${plural(n, "project")}`)}>
        {projects.map((q, i) => (
          <li key={q.slug}>
            <button aria-current={i === index} onClick={() => go(i)}>
              <span className="num" aria-hidden="true">
                {pad(i + 1)}
              </span>
              {q.title}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
