import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { yearLabel, type Experience } from "../../data/experiences";
import { useInView } from "../../hooks/useInView";
import RecordSpan from "./RecordSpan";
import { part, plural } from "../../lib/agentBuild";

const FlightScene = lazy(() => import("../three/FlightScene"));

/** Career as a scroll-driven flight past institution plates; the text column carries the record. */
export default function CareerFlight({ items }: { items: Experience[] }) {
  const stepsRef = useRef<HTMLOListElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const tRef = useRef(0);
  const [active, setActive] = useState(0);
  const inView = useInView(stageRef);
  // Fetch the 3D chunk a screen ahead, once, so it never loads on first paint.
  const near = useInView(stageRef, "100% 0px");
  const [load, setLoad] = useState(false);
  if (near && !load) setLoad(true);

  useEffect(() => {
    // t is the fractional step whose centre sits at the viewport's middle.
    const update = () => {
      const mid = innerHeight / 2;
      const centres = [...stepsRef.current!.children].map((el) => {
        const r = el.getBoundingClientRect();
        return r.top + r.height / 2;
      });
      let t = 0;
      for (let i = 0; i < centres.length - 1; i++) {
        if (mid >= centres[i]) t = i + Math.min(1, (mid - centres[i]) / (centres[i + 1] - centres[i]));
      }
      tRef.current = t;
      setActive(Math.round(t));
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, []);

  return (
    <div className="flight">
      <ol className="flight__steps" ref={stepsRef}>
        {items.map((exp, i) => (
          <li
            key={`${exp.company}-${exp.title}`}
            className="flight__step"
            aria-current={i === active ? "step" : undefined}
            {...part("builder", "box", `added ${exp.title}, ${exp.company}`)}
            data-src="src/data/experiences.ts"
          >
            <span className="record__year">{yearLabel(exp)}</span>
            <h3>{exp.title}</h3>
            <p className="record__company">{exp.company}</p>
            <p className="record__desc">{exp.description}</p>
            <p className="record__cat">{exp.category}</p>
            <RecordSpan exp={exp} />
          </li>
        ))}
      </ol>
      <div
        className="flight__stage"
        ref={stageRef}
        aria-hidden="true"
        {...part("builder", "parts", `placed ${plural(items.length, "plate")} in the flythrough`)}
        data-parts={items.length}
        data-src="src/components/three/FlightScene.tsx"
      >
        {load && (
          <Suspense fallback={null}>
            <FlightScene items={items} tRef={tRef} active={inView} />
          </Suspense>
        )}
      </div>
    </div>
  );
}
