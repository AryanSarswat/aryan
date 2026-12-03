import { describe, expect, it } from "vitest";
import { projects } from "./projects";

// Paths under public/; the glob is lazy, so no file is loaded.
const publicFiles = Object.keys(import.meta.glob("/public/**/*")).map((p) => p.slice("/public/".length));

describe("projects data", () => {
  it("gives each project a unique title, since titles are the React keys", () => {
    const titles = projects.map((p) => p.title);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("points every image at a file under public/, or the 3D ring fails to load", () => {
    for (const p of projects) expect(publicFiles, p.title).toContain(p.image);
  });

  it("uses still images, since the ring only shows a GIF's first frame", () => {
    for (const p of projects) expect(p.image, p.title).not.toMatch(/\.gif$/i);
  });

  it("links out with absolute https URLs, so a missing scheme cannot become a relative link", () => {
    for (const p of projects) if (p.link) expect(new URL(p.link).protocol, p.title).toBe("https:");
  });
});
