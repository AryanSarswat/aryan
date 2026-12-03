import { describe, expect, it } from "vitest";
import template from "../content/templates/project.md?raw";
import { publicFiles } from "../testing/publicFiles";
import { projects, toProject } from "./projects";

describe("project files", () => {
  it("point every image at a file under public/, or the 3D ring fails to load", () => {
    for (const p of projects) expect(publicFiles, p.slug).toContain(p.image);
  });

  it("use still images, since the ring only shows a GIF's first frame", () => {
    for (const p of projects) expect(p.image, p.slug).not.toMatch(/\.gif$/i);
  });

  it("link out with absolute https URLs, so a missing scheme cannot become a relative link", () => {
    for (const p of projects) if (p.link) expect(new URL(p.link).protocol, p.slug).toBe("https:");
  });

  it("start from a template that parses as it stands", () => {
    expect(toProject(template, "templates/project.md").title).toBe("Project name");
  });

  it("go last when they leave out order, so a new file never jumps the lead project", () => {
    expect(toProject(template.replace("order: 7\n", ""), "x.md").order).toBe(Infinity);
  });
});
