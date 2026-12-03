import type { CSSProperties } from "react";
import { experiences, isCurrent, spanOf, type Experience } from "../../data/experiences";

const now = new Date();
const FROM = Math.min(...experiences.map((e) => spanOf(e, now)[0]));
const TO = Math.ceil(Math.max(...experiences.map((e) => spanOf(e, now)[1])));
const pct = (y: number) => ((y - FROM) / (TO - FROM)) * 100;

/** The axis label for the spans, from the first year in the record to now. */
export const spanRange = `${FROM} to now`;

/** One entry drawn as a span on the shared axis: degrees in amber, roles in the accent. */
export default function RecordSpan({ exp }: { exp: Experience }) {
  const [a, b] = spanOf(exp, now);
  const kind = isCurrent(exp) ? " span__bar--now" : exp.category === "Education" ? " span__bar--school" : "";
  return (
    <div className="span" style={{ "--years": TO - FROM } as CSSProperties} aria-hidden="true">
      <i className={`span__bar${kind}`} style={{ left: `${pct(a)}%`, width: `${pct(b) - pct(a)}%` }} />
    </div>
  );
}
