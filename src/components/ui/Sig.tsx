import { Fragment } from "react";
import type { Agent } from "../../lib/agentBuild";

/** The margin signature a section keeps: which agent built which part. Shown once the tester checks it. */
export default function Sig({ by }: { by: [Agent, string][] }) {
  return (
    <p className="sig">
      {by.map(([who, what], i) => (
        <Fragment key={who}>
          {i > 0 && ", "}
          <b data-agent={who}>{who}</b> {what}
        </Fragment>
      ))}
    </p>
  );
}
