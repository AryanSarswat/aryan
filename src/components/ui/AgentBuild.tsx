import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AGENTS, runBuild, type Agent, type Line } from "../../lib/agentBuild";

const KEY = "agent-build:"; // sessionStorage, per page: set once that page has built this session

function seen(page: string) {
  try {
    return sessionStorage.getItem(KEY + page) !== null;
  } catch {
    return false; // storage blocked: treat as a first visit
  }
}
function markSeen(page: string) {
  try {
    sessionStorage.setItem(KEY + page, "");
  } catch {
    // storage blocked: the build plays again next visit
  }
}
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The dock's half that shows the agents at work: the latest log line, the full log on demand,
 * the agents' cursors, and blame labels on built parts. A page builds animated once per session.
 */
export default function AgentBuild({ page }: { page: string }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [count, setCount] = useState({ done: 0, total: 0 });
  const [working, setWorking] = useState(false);
  const [open, setOpen] = useState(false);
  const [blame, setBlame] = useState<{ text: string; x: number; y: number } | null>(null);
  const cursors = useRef<Partial<Record<Agent, HTMLDivElement | null>>>({});
  const run = useRef<ReturnType<typeof runBuild>>();
  const listRef = useRef<HTMLOListElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const last = lines[lines.length - 1];

  const start = useCallback(
    (animate: boolean) => {
      run.current?.stop();
      setLines([]);
      setCount({ done: 0, total: 0 });
      setBlame(null); // its position belongs to the page being left
      if (animate) markSeen(page);
      run.current = runBuild(document.getElementById("main")!, animate, {
        cursor: (who) => cursors.current[who],
        line: (l) => setLines((ls) => [...ls, l]),
        progress: (done, total) => setCount({ done, total }),
        working: setWorking,
      });
    },
    [page]
  );

  // Decided during render, before start() marks the page seen, so StrictMode's second effect pass agrees.
  const animate = useMemo(() => !reducedMotion() && !seen(page) && !seen("off"), [page]);
  // Layout effect so unbuilt parts are hidden before the first paint.
  useLayoutEffect(() => {
    start(animate);
    return () => run.current?.stop();
  }, [animate, start]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [lines, open]);

  // Blame: hovering or focusing a built part names the agent and the file its content lives in.
  useEffect(() => {
    let current: HTMLElement | null = null;
    const onOver = (e: Event) => {
      if (e instanceof PointerEvent && e.pointerType !== "mouse") return; // a tap is not a hover
      let el = (e.target as Element).closest?.<HTMLElement>("[data-build]") ?? null;
      if (el && !el.dataset.state && document.documentElement.dataset.building !== undefined) el = null;
      if (el === current) return;
      if (current) delete current.dataset.blame;
      current = el;
      if (!el) return setBlame(null);
      el.dataset.blame = "";
      const r = el.getBoundingClientRect();
      const src = el.closest<HTMLElement>("[data-src]")?.dataset.src ?? "";
      setBlame({ text: `${el.dataset.agent}: ${src}`, x: r.left + scrollX, y: r.top + scrollY });
    };
    document.addEventListener("pointerover", onOver);
    document.addEventListener("focusin", onOver);
    return () => {
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("focusin", onOver);
      if (current) delete current.dataset.blame;
    };
  }, []);

  // The count shows only while agents are at work, so an idle dock never reads as loading.
  const status = working && count.done < count.total ? `${count.done} of ${count.total}` : "4 agents";

  return (
    <div className="dock__log">
      <button
        ref={toggleRef}
        type="button"
        className="dock__status"
        aria-expanded={open}
        aria-controls="build-log"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="visually-hidden">Build log: </span>
        <span className="dock__dots" aria-hidden="true">
          {AGENTS.map((a) => (
            <i key={a} data-agent={a} />
          ))}
        </span>
        <span className="dock__line">
          {last && (
            <>
              <b data-agent={last.who}>{last.who}</b> {last.text}
            </>
          )}
        </span>
        <span className="dock__count num">{status}</span>
      </button>
      {/* Kept in place while idle so the dock never jumps; visibility also takes it out of the tab order. */}
      <button
        type="button"
        className="dock__btn"
        style={{ visibility: working ? undefined : "hidden" }}
        onClick={() => {
          markSeen("off");
          run.current?.finish();
          toggleRef.current?.focus();
        }}
      >
        Skip
      </button>

      <section id="build-log" className="build-log" aria-label="Build log" hidden={!open}>
        <div className="build-log__head">
          <span>Build log</span>
          <span>
            <button type="button" onClick={() => start(!reducedMotion())}>
              Replay
            </button>
            <button type="button" onClick={() => setOpen(false)}>
              Close
            </button>
          </span>
        </div>
        <ol ref={listRef}>
          {lines.map((l, i) => (
            <li key={i}>
              <b data-agent={l.who}>{l.who}</b> {l.text}
            </li>
          ))}
        </ol>
      </section>

      {createPortal(
        <>
          {AGENTS.map((who) => (
            <div
              key={who}
              ref={(el) => {
                cursors.current[who] = el;
              }}
              className="agent-cursor"
              data-agent={who}
              aria-hidden="true"
            >
              <svg width="14" height="18" viewBox="0 0 14 18">
                <path d="M1 1l11 9-5 .8 3 6-2 1-3-6-4 3z" />
              </svg>
              <span>{who}</span>
            </div>
          ))}
          {blame && (
            <div
              className="blame"
              aria-hidden="true"
              style={{ transform: `translate(${blame.x}px, ${blame.y}px) translateY(calc(-100% - 8px))` }}
            >
              {blame.text}
            </div>
          )}
        </>,
        document.body
      )}
    </div>
  );
}
