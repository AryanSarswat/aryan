import { useState, useEffect, useRef } from "react";
import { musings } from "../../hooks/useMusings";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { part } from "../../lib/agentBuild";

const base = import.meta.env.BASE_URL;

function formatDate(iso: string) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

interface ArticleProps {
  slug: string;
}

export default function Article({ slug }: ArticleProps) {
  const post = musings.find((m) => m.slug === slug);
  const idx = musings.findIndex((m) => m.slug === slug);
  const next = musings[idx + 1] || musings[0];

  const [progress, setProgress] = useState(0);
  const articleRef = useRef<HTMLElement>(null);

  // A new route keeps neither the tab title nor focus on its own, so set both for the essay.
  useEffect(() => {
    if (!post) return;
    const prev = document.title;
    document.title = `${post.title} | Aryan Sarswat`;
    articleRef.current?.focus({ preventScroll: true });
    return () => {
      document.title = prev;
    };
  }, [post]);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setProgress(max > 0 ? window.scrollY / max : 0);
    };
    window.addEventListener("scroll", onScroll);
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [slug]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!post) {
    return (
      <div className="container not-found">
        <h1>Post not found</h1>
        <p className="lead">That essay doesn’t exist, or it moved.</p>
        <a className="back-link" href="#/writing">
          Back to writing
        </a>
      </div>
    );
  }

  return (
    <>
      <div
        className="reading-progress"
        aria-hidden="true"
        style={{ transform: `scaleX(${progress})` }}
      />

      <article className="article" ref={articleRef} tabIndex={-1} data-src={`src/content/musings/${slug}/index.md`}>
        <div className="container">
          <div className="article__inner">
            <a className="back-link" href="#/writing">
              Back to writing
            </a>

            <header>
              <h1 {...part("writer", "write", "wrote the title")}>{post.title}</h1>
              <div className="article__meta">
                <span>{formatDate(post.date)}</span>
                <span>{post.readTime}</span>
              </div>
              <p className="article__desc" {...part("writer", "write")}>{post.description}</p>
              <p className="article__tags">{post.tags.join(", ")}</p>
            </header>

            <div className="prose" {...part("builder", "box", `typeset the essay, a ${post.readTime} read`)}>
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  img: ({ src, alt }) => (
                    <img
                      src={src?.startsWith("/") ? `${base}${src.slice(1)}` : src}
                      alt={alt ?? ""}
                    />
                  ),
                }}
              >
                {post.content.replace(/^# .+\n+/, "")}
              </ReactMarkdown>
            </div>

            <div className="article__close" {...part("builder", "box")}>
              <p className="article__thanks">
                thanks for reading. find me on{" "}
                <a href="https://linkedin.com/in/aryan-sarswat">LinkedIn</a> or{" "}
                <a href="mailto:aryansarswat2000@gmail.com">send me an email</a>.
              </p>

              {next && next.slug !== slug && (
                <div className="next-essay">
                  <h2>Next essay</h2>
                  <a href={`#/writing/${next.slug}`}>{next.title}</a>
                </div>
              )}
            </div>
          </div>
        </div>
      </article>
    </>
  );
}
