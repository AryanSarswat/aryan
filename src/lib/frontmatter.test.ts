import { describe, expect, it } from "vitest";
import { readMarkdown, slugOf } from "./frontmatter";

const file = (fm: string, body = "Body text.") => `---\n${fm}\n---\n\n${body}\n`;

describe("readMarkdown", () => {
  it("keeps everything after the first colon, since titles like 'Cobalt: Scalable Teleoperation' have one", () => {
    expect(readMarkdown(file("title: Cobalt: Scalable Teleoperation"), "a.md").need("title")).toBe("Cobalt: Scalable Teleoperation");
  });

  it("reads lists, drops optional quotes and skips # comment lines", () => {
    const md = readMarkdown(file('# a note\ntags: [AI, Security]\ntitle: "Quoted"'), "a.md");
    expect(md.list("tags")).toEqual(["AI", "Security"]);
    expect(md.need("title")).toBe("Quoted");
    expect(md.body).toBe("Body text.");
  });

  it("names the file and the problem, so a bad entry is easy to find", () => {
    expect(() => readMarkdown("no frontmatter", "x.md")).toThrow("x.md: needs a frontmatter block");
    expect(() => readMarkdown(file("title: A"), "x.md").need("date")).toThrow("x.md: missing date");
    expect(() => readMarkdown(file("start: twenty"), "x.md").num("start")).toThrow("x.md: start must be a number");
  });
});

describe("slugOf", () => {
  it("takes the file name, or the folder name for an index.md", () => {
    expect(slugOf("../content/projects/deep-rl-3d-connect-4.md")).toBe("deep-rl-3d-connect-4");
    expect(slugOf("../content/musings/jailbreaking-llms/index.md")).toBe("jailbreaking-llms");
  });
});
