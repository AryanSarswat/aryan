import { part, plural } from "../../lib/agentBuild";
import Sig from "../ui/Sig";

const base = import.meta.env.BASE_URL;

const links = [
  {
    label: "Email",
    value: "aryansarswat2000@gmail.com",
    href: "mailto:aryansarswat2000@gmail.com",
    external: false,
  },
  {
    label: "GitHub",
    value: "github.com/AryanSarswat",
    href: "https://github.com/AryanSarswat",
    external: true,
  },
  {
    label: "LinkedIn",
    value: "linkedin.com/in/aryan-sarswat",
    href: "https://linkedin.com/in/aryan-sarswat",
    external: true,
  },
  {
    label: "Résumé",
    value: "resume.pdf",
    href: `${base}resume.pdf`,
    external: true,
  },
];

export default function ContactPage() {
  return (
    <section id="contact" className="page-section" data-src="src/components/pages/ContactPage.tsx">
      <header className="container page-head">
        <Sig by={[["writer", "heading and closing"], ["builder", "links"]]} />
        <h2 {...part("writer", "write")}>Contact</h2>
        <p className="lead" {...part("writer", "write", "wrote Contact")}>
          Email me about ML research, agentic systems, or what to read next.
        </p>
      </header>

      <div className="container page-body">
        <div className="contact-list" {...part("builder", "box", `linked ${plural(links.length, "channel")}`)}>
          {links.map((l) => (
            <a
              key={l.label}
              className="contact-row"
              href={l.href}
              target={l.external ? "_blank" : undefined}
              rel={l.external ? "noopener noreferrer" : undefined}
            >
              <span className="contact-row__label">{l.label}</span>
              <span className="contact-row__value">{l.value}</span>
            </a>
          ))}
        </div>

        <p className="closing" {...part("writer", "write")}>
          Outside work I climb, lift, read sci-fi, and play too much chess.
        </p>
      </div>
    </section>
  );
}
