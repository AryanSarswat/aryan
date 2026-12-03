import { describe, expect, it } from "vitest";
import template from "../content/templates/essay.md?raw";
import { publicFiles } from "../testing/publicFiles";
import { musings, toMusing } from "./useMusings";

describe("essay files", () => {
  it("link only figures that exist under public/", () => {
    for (const m of musings)
      for (const [, src] of m.content.matchAll(/!\[[^\]]*\]\(\/([^)\s]+)\)/g)) expect(publicFiles, m.slug).toContain(src);
  });

  it("start from a template that parses as it stands", () => {
    expect(toMusing(template, "templates/essay/index.md").title).toBe("Essay title");
  });

  it("work out the read time from the word count when it is left out", () => {
    const body = Array(660).fill("word").join(" ");
    expect(toMusing(template.replace(/\n---\n[\s\S]*$/, `\n---\n${body}`), "x/index.md").readTime).toBe("3 min");
  });

  it("reject a date the Writing list cannot sort", () => {
    expect(() => toMusing(template.replace("date: 2026-12-02", "date: someday"), "x/index.md")).toThrow("date must look like");
  });
});
