import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { Route } from "../../hooks/useHashRoute";

interface NavProps {
  route: Route;
}

const links = [
  { id: "career", label: "Career", path: "/career" },
  { id: "work", label: "Work", path: "/work" },
  { id: "about", label: "About", path: "/about" },
  { id: "skills", label: "Skills", path: "/skills" },
  { id: "writing", label: "Writing", path: "/writing" },
  { id: "contact", label: "Contact", path: "/contact" },
];

export default function Nav({ route }: NavProps) {
  const menuRef = useRef<HTMLDetailsElement>(null);
  const [inView, setInView] = useState<string | null>(null);
  const onEssay = route.type === "article";

  // Scroll-spy: the section crossing the middle of the viewport is the current one.
  useEffect(() => {
    if (onEssay) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setInView(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    ["top", ...links.map((l) => l.id)].forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [onEssay]);

  const isActive = (id: string) => (onEssay ? id === "writing" : inView === id);

  // A link to the hash already in the address bar fires no hashchange, so scroll to it here.
  const go = (e: MouseEvent, l: (typeof links)[number]) => {
    menuRef.current?.removeAttribute("open");
    if (window.location.hash !== `#${l.path}`) return;
    e.preventDefault();
    document.getElementById(l.id)?.scrollIntoView();
  };

  useEffect(() => {
    menuRef.current?.removeAttribute("open");
  }, [route.type, route.slug]);

  const items = links.map((l) => (
    <a key={l.id} href={`#${l.path}`} aria-current={isActive(l.id) ? "location" : undefined} onClick={(e) => go(e, l)}>
      {l.label}
    </a>
  ));
  const current = links.find((l) => isActive(l.id));

  return (
    <nav className="dock__nav" aria-label="Sections">
      <div className="dock__links">{items}</div>
      <details className="nav-menu" ref={menuRef}>
        <summary>
          <span className="visually-hidden">Sections: </span>
          {current?.label ?? "Sections"}
        </summary>
        <div className="nav-menu__panel">{items}</div>
      </details>
    </nav>
  );
}
