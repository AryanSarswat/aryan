import { contrast, cssVar } from "./color";

export type Agent = "planner" | "builder" | "writer" | "tester";
export const AGENTS: Agent[] = ["planner", "builder", "writer", "tester"];
export interface Line {
  who: Agent;
  text: string;
}

/**
 * Marks an element as a part the agents build. "write" types text in, "box" slides a block in,
 * "parts" hands a 3D stage a growing data-built count its scene reads each frame.
 */
export const part = (agent: Agent, mode: "write" | "box" | "parts", log?: string) => ({
  "data-build": mode,
  "data-agent": agent,
  "data-log": log,
});

interface Hooks {
  cursor: (who: Agent) => HTMLElement | null | undefined;
  line: (l: Line) => void;
  progress: (done: number, total: number) => void;
  working: (on: boolean) => void;
}

const CANCELLED = new Error("build cancelled");
const SHOWN = "inset(-8px -8px -8px -8px)";
const PATIENCE = 1800; // ms a part may sit in view unbuilt before it builds itself
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const onScreen = (el: Element) => {
  const r = el.getBoundingClientRect();
  return r.bottom > 0 && r.top < innerHeight;
};
// Cursors live in document coordinates; keep cursor and label inside the viewport so the page never widens.
const place = (c: HTMLElement, x: number, y: number) => {
  c.style.transform = `translate(${Math.min(x, document.documentElement.clientWidth - 96)}px, ${y}px)`;
};
const nameOf = (scope: Element) => (scope.id === "top" ? "hero" : scope.id || "essay");

/**
 * Builds every [data-build] part under root, on demand: a part joins its agent's queue when it
 * scrolls into view, and each agent works through its own queue in parallel with the others.
 * Content is in the DOM throughout; only [data-building] on <html> hides parts not yet built.
 */
export function runBuild(root: HTMLElement, animate: boolean, hooks: Hooks) {
  const html = document.documentElement;
  let fast = !animate;
  let stopped = false;
  let total = 0;
  let done = 0;
  let finished = false;
  const queues = new Map<Agent, Array<() => Promise<void>>>(AGENTS.map((a) => [a, []]));
  const busy = new Set<Agent>();
  const scopes = new Map<Element, { left: number; planned: boolean }>();
  const parts = new Map<HTMLElement, Element>(); // tracked part -> its section, kept so a detached part can still find it
  const waiting = new Set<HTMLElement>();
  const claimed = new WeakSet<HTMLElement>(); // an agent is on its way, so patience no longer applies
  const anims = new Set<Animation>();

  // Hide first: getAnimations() flushes styles, and parts styled visible would fade out instead of starting hidden.
  if (animate) html.dataset.building = "";
  root.querySelectorAll<HTMLElement>("[data-build], .sig").forEach((el) => {
    el.getAnimations().forEach((a) => a.cancel());
    delete el.dataset.state;
    delete el.dataset.built;
  });

  const check = () => {
    if (stopped) throw CANCELLED;
  };
  const wait = async (ms: number) => {
    if (!fast) await new Promise((r) => setTimeout(r, ms));
    check();
  };
  const log = async (who: Agent, text: string) => {
    check();
    hooks.line({ who, text });
    await wait(180);
  };

  const push = (who: Agent, task: () => Promise<void>) => {
    queues.get(who)!.push(task);
    if (!busy.has(who)) void drain(who);
  };
  const drain = async (who: Agent) => {
    busy.add(who);
    if (busy.size === 1) hooks.working(true);
    try {
      for (let task = queues.get(who)!.shift(); task; task = queues.get(who)!.shift()) await task();
    } catch (e) {
      if (e !== CANCELLED) throw e;
    } finally {
      busy.delete(who);
      if (!busy.size) hooks.working(false);
      const c = hooks.cursor(who);
      if (c) delete c.dataset.busy;
    }
  };

  // at: where on the element's visible box the cursor lands, as fractions; default is near the start of the text.
  const go = async (who: Agent, el: HTMLElement, at?: [number, number], ms = 450) => {
    const c = hooks.cursor(who);
    if (fast || !c || !onScreen(el)) return;
    if (c.dataset.busy === undefined) {
      // An idle agent rises from the dock, so it never flies in from wherever it last worked.
      c.style.transition = "none";
      place(c, 24 + AGENTS.indexOf(who) * 22, scrollY + innerHeight - 64);
      void c.offsetWidth;
      c.style.transition = "";
      c.dataset.busy = "";
    }
    const r = el.getBoundingClientRect();
    const top = Math.max(r.top, 0);
    const bottom = Math.min(r.bottom, innerHeight);
    const x = at ? r.width * at[0] : Math.min(r.width * 0.2, 40);
    const y = at ? top + (bottom - top) * at[1] : r.top + Math.min(r.height / 2, 32);
    place(c, r.left + scrollX + x, y + scrollY);
    await wait(ms);
  };

  const animateIn = async (el: HTMLElement, frames: Keyframe[], opts: KeyframeAnimationOptions) => {
    const a = el.animate(frames, opts);
    anims.add(a);
    try {
      await a.finished;
    } catch {
      // cancelled by stop(); check() below ends the task
    } finally {
      anims.delete(a);
    }
    check();
  };

  const reveal = async (who: Agent, el: HTMLElement) => {
    if (fast || !onScreen(el)) return;
    el.dataset.state = "active";
    const c = hooks.cursor(who);
    const r = el.getBoundingClientRect();

    if (el.dataset.build === "parts") {
      const n = Number(el.dataset.parts) || 0;
      el.dataset.built = "0";
      for (let k = 1; k <= n; k++) {
        await go(who, el, [(k - 0.5) / n, 0.5], 180);
        el.dataset.built = String(k);
      }
      return;
    }
    if (el.dataset.build === "box") {
      await animateIn(el, [{ clipPath: "inset(-8px 100% -8px -8px)" }, { clipPath: SHOWN }], {
        duration: 550,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
      });
      return;
    }

    // "write": one line wipes to where the text ends; several lines appear a line at a time.
    const rows = Math.max(1, Math.round(r.height / (parseFloat(getComputedStyle(el).lineHeight) || r.height)));
    const range = document.createRange();
    range.selectNodeContents(el);
    const textRight = Math.min(r.right, range.getBoundingClientRect().right);
    const ms = Math.min(1000, 280 + (el.textContent ?? "").length * (rows > 1 ? 3 : 10));
    if (c) {
      c.style.transition = `transform ${ms}ms linear`;
      if (rows > 1) place(c, r.left + scrollX, r.bottom + scrollY - 16);
      else place(c, textRight + scrollX, r.top + scrollY + Math.min(r.height / 2, 32));
    }
    const from = rows > 1 ? "inset(-8px -8px 100% -8px)" : "inset(-8px 100% -8px -8px)";
    const to = rows > 1 ? SHOWN : `inset(-8px ${r.right - textRight - 8}px -8px -8px)`;
    await animateIn(el, [{ clipPath: from }, { clipPath: to }], { duration: ms, easing: `steps(${rows > 1 ? rows : 16}, end)` });
    if (c) c.style.transition = "";
  };

  // The tester's numbers are measured on the live page, not scripted.
  const test = (scope: Element) => async () => {
    const h = scope.querySelector<HTMLElement>("h1, h2");
    if (h) await go("tester", h);
    const bits: string[] = [];
    if (h) bits.push(`heading contrast ${contrast(getComputedStyle(h).color, cssVar("--color-paper")).toFixed(1)}:1`);
    const controls = [...scope.querySelectorAll("a, button")];
    const named = controls.filter((a) => a.textContent?.trim() || a.getAttribute("aria-label")).length;
    if (controls.length) bits.push(`${named} of ${plural(controls.length, "control")} named`);
    scope.querySelectorAll<HTMLElement>(".sig").forEach((s) => (s.dataset.state = "done"));
    await log("tester", `checked ${nameOf(scope)}${bits.length ? `, ${bits.join(", ")}` : ""}`);
    maybeFinish();
  };
  const maybeFinish = () => {
    if (done < total || waiting.size || finished) return;
    finished = true;
    delete html.dataset.building;
    hooks.line({ who: "tester", text: `done, ${plural(total, "part")} by 4 agents` });
  };
  const sectionDone = (scope: Element) => {
    if (--scopes.get(scope)!.left === 0) push("tester", test(scope));
  };

  const build = (el: HTMLElement, scope: Element) => async () => {
    const who = el.dataset.agent as Agent;
    // A part already shown (focused, or kept waiting past PATIENCE) is only logged, not animated again.
    if (!el.dataset.state) {
      claimed.add(el);
      await go(who, el);
      // Focus may have shown it while the cursor travelled; replaying it would make it flash.
      if (!el.dataset.state) await reveal(who, el);
    }
    el.dataset.state = "done";
    if (el.dataset.log) await log(who, el.dataset.log);
    hooks.progress(++done, total);
    sectionDone(scope);
  };
  const show = (el: HTMLElement) => {
    if (!stopped && !el.dataset.state) el.dataset.state = "done";
  };
  // Out of patience: a skimming reader still sees the part being built, quickly and without a cursor.
  const hurry = async (el: HTMLElement) => {
    if (stopped || el.dataset.state) return;
    if (fast || !onScreen(el) || el.dataset.build === "parts") return show(el);
    el.dataset.state = "active";
    try {
      await animateIn(el, [{ clipPath: "inset(-8px 100% -8px -8px)" }, { clipPath: SHOWN }], {
        duration: 400,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
      });
      el.dataset.state = "done";
    } catch (e) {
      if (e !== CANCELLED) throw e;
    }
  };
  // Keyboard focus never lands on a hidden part: focusing one shows it at once.
  const onFocus = (e: FocusEvent) => {
    const el = (e.target as Element).closest?.<HTMLElement>("[data-build]");
    if (el && parts.has(el)) show(el);
  };
  root.addEventListener("focusin", onFocus);

  const enqueue = (el: HTMLElement) => {
    const scope = parts.get(el)!;
    // Behind a queue, a part would scroll past unseen; it waits less and builds itself.
    const patience = queues.get(el.dataset.agent as Agent)!.length ? PATIENCE / 3 : PATIENCE;
    if (!fast) setTimeout(() => claimed.has(el) || void hurry(el), patience);
    const s = scopes.get(scope)!;
    if (!s.planned) {
      s.planned = true;
      hooks.line({ who: "planner", text: `planned ${nameOf(scope)}, ${plural(s.left, "part")}` });
    }
    push(el.dataset.agent as Agent, build(el, scope));
  };

  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting || !waiting.delete(e.target as HTMLElement)) return;
        io.unobserve(e.target);
        enqueue(e.target as HTMLElement);
      }),
    { rootMargin: "0px 0px -60px 0px" }
  );

  const track = (el: HTMLElement) => {
    if (parts.has(el)) return;
    const scope = el.closest("main > *") ?? root;
    parts.set(el, scope);
    const s = scopes.get(scope) ?? { left: 0, planned: false };
    s.left++;
    scopes.set(scope, s);
    hooks.progress(done, ++total);
    if (fast) return enqueue(el);
    waiting.add(el);
    io.observe(el);
  };
  // A part React unmounts before it is built (a layout switch, say) no longer counts toward the total.
  const forget = (el: HTMLElement) => {
    if (!waiting.delete(el)) return;
    io.unobserve(el);
    const scope = parts.get(el)!;
    parts.delete(el);
    hooks.progress(done, --total);
    sectionDone(scope);
    maybeFinish();
  };

  const files = new Set([...root.querySelectorAll<HTMLElement>("[data-src]")].map((e) => e.dataset.src!.split("/").pop()));
  hooks.line({ who: "planner", text: `read ${[...files].join(", ")}` });
  root.querySelectorAll<HTMLElement>("[data-build]").forEach(track);

  // Parts mounted later, such as the lazy 3D stages, join the build when they appear.
  const mo = new MutationObserver((records) =>
    records.forEach((r) => {
      r.addedNodes.forEach((n) => {
        if (!(n instanceof HTMLElement)) return;
        if (n.matches("[data-build]")) track(n);
        n.querySelectorAll<HTMLElement>("[data-build]").forEach(track);
      });
      r.removedNodes.forEach((n) => {
        if (!(n instanceof HTMLElement)) return;
        if (n.matches("[data-build]")) forget(n);
        n.querySelectorAll<HTMLElement>("[data-build]").forEach(forget);
      });
    })
  );
  mo.observe(root, { childList: true, subtree: true });

  return {
    /** Skip: everything left builds at once, still logged. */
    finish() {
      if (fast) return;
      fast = true;
      delete html.dataset.building;
      io.disconnect();
      anims.forEach((a) => a.finish());
      waiting.forEach((el) => enqueue(el));
      waiting.clear();
    },
    /** Tear down for a new run or an unmount. */
    stop() {
      stopped = true;
      io.disconnect();
      mo.disconnect();
      root.removeEventListener("focusin", onFocus);
      anims.forEach((a) => a.cancel());
      delete html.dataset.building;
      AGENTS.forEach((a) => {
        const c = hooks.cursor(a);
        if (!c) return;
        delete c.dataset.busy;
        c.style.transition = "";
        c.style.transform = ""; // a cursor left far down a long page would stretch a shorter one
      });
    },
  };
}
