import { useState, useEffect, type ReactNode } from "react";
import { useHashRoute, parseRoute } from "./hooks/useHashRoute";
import Nav from "./components/layout/Nav";
import PageFooterNav from "./components/layout/PageFooterNav";
import HomePage from "./components/pages/HomePage";
import AboutPage from "./components/pages/AboutPage";
import WritingPage from "./components/pages/WritingPage";
import Article from "./components/pages/Article";
import WorkPage from "./components/pages/WorkPage";
import CareerPage from "./components/pages/CareerPage";
import SkillsPage from "./components/pages/SkillsPage";
import ContactPage from "./components/pages/ContactPage";
import AgentBuild from "./components/ui/AgentBuild";

interface Tweaks {
  theme: "light" | "dark";
  density: "compact" | "spacious";
}

const TWEAK_DEFAULTS: Tweaks = {
  theme: "dark",
  density: "spacious",
};

export default function App() {
  const [tweaks, setTweaks] = useState<Tweaks>(TWEAK_DEFAULTS);
  const hash = useHashRoute();
  const route = parseRoute(hash);

  useEffect(() => {
    const classes: string[] = [];
    if (tweaks.theme === "light") classes.push("theme-light");
    if (tweaks.density === "compact") classes.push("density-compact");
    document.body.className = classes.join(" ");
  }, [tweaks]);

  // One scrolling page: a section route like #/work scrolls to its section; essays open at the top.
  useEffect(() => {
    const section = route.type === "article" || route.type === "home" ? null : document.getElementById(route.type);
    if (section) section.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [route.type, route.slug]);

  const [panelOpen, setPanelOpen] = useState(false);

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (!e.data || typeof e.data !== "object") return;
      if (e.data.type === "__activate_edit_mode") setPanelOpen(true);
      if (e.data.type === "__deactivate_edit_mode") setPanelOpen(false);
    };
    window.addEventListener("message", onMsg);
    window.parent.postMessage({ type: "__edit_mode_available" }, "*");
    return () => window.removeEventListener("message", onMsg);
  }, []);

  const updateTweak = <K extends keyof Tweaks>(key: K, value: Tweaks[K]) => {
    setTweaks((prev) => ({ ...prev, [key]: value }));
  };

  const page: ReactNode =
    route.type === "article" ? (
      <Article key={`a-${route.slug}`} slug={route.slug!} />
    ) : (
      <>
        <HomePage />
        <CareerPage />
        <WorkPage />
        <AboutPage />
        <SkillsPage />
        <WritingPage />
        <ContactPage />
        <PageFooterNav />
      </>
    );

  return (
    <>
      <a
        className="skip-link"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main")?.focus();
        }}
      >
        Skip to content
      </a>
      {/* Fixed to the bottom, but first in the DOM so keyboard users reach the nav before the page, like a header. */}
      <div className="dock">
        <div className="container dock__inner">
          <Nav route={route} />
          <AgentBuild page={route.type === "article" ? `essay/${route.slug}` : "home"} />
        </div>
      </div>
      <main id="main" tabIndex={-1}>
        {page}
      </main>

      {panelOpen && (
        <TweaksPanel
          tweaks={tweaks}
          updateTweak={updateTweak}
          onClose={() => {
            setPanelOpen(false);
            window.parent.postMessage({ type: "__edit_mode_dismissed" }, "*");
          }}
        />
      )}
    </>
  );
}

function TweaksPanel({
  tweaks,
  updateTweak,
  onClose,
}: {
  tweaks: Tweaks;
  updateTweak: <K extends keyof Tweaks>(key: K, value: Tweaks[K]) => void;
  onClose: () => void;
}) {
  return (
    <aside className="tweaks" aria-label="Display settings">
      <div className="tweaks__head">
        <span>Display</span>
        <button className="tweaks__close" onClick={onClose} aria-label="Close display settings">
          ×
        </button>
      </div>

      <div className="tweaks__field">
        <span className="tweaks__label">Theme</span>
        <div className="tweaks__row">
          {(["light", "dark"] as const).map((t) => (
            <button
              key={t}
              onClick={() => updateTweak("theme", t)}
              aria-pressed={tweaks.theme === t}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="tweaks__field">
        <span className="tweaks__label">Density</span>
        <div className="tweaks__row">
          {(["compact", "spacious"] as const).map((t) => (
            <button
              key={t}
              onClick={() => updateTweak("density", t)}
              aria-pressed={tweaks.density === t}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
