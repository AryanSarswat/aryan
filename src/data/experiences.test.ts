import { describe, expect, it } from "vitest";
import template from "../content/templates/experience.md?raw";
import { publicFiles } from "../testing/publicFiles";
import { byEndYear, experiences, spanOf, toExperience, yearLabel, type Experience } from "./experiences";

const svgs = import.meta.glob("/public/**/*.svg", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

const entry = (start: number, end?: number): Experience => ({
  slug: `${start}-${end ?? "now"}`,
  title: `${start} to ${end ?? "now"}`,
  company: "A*STAR",
  logo: "career/astar.png",
  category: "Research",
  description: "",
  start,
  end,
});

describe("experience files", () => {
  it("point every logo at a file under public/, or its flythrough plate fails to load", () => {
    for (const e of experiences) expect(publicFiles, e.slug).toContain(e.logo);
  });

  it("give every SVG logo a width and height, which the flythrough reads to size the plate", () => {
    for (const e of experiences.filter((e) => e.logo.endsWith(".svg"))) {
      const root = svgs[`/public/${e.logo}`].match(/<svg[^>]*>/)![0];
      expect(root, e.logo).toMatch(/\swidth="[\d.]+"/);
      expect(root, e.logo).toMatch(/\sheight="[\d.]+"/);
    }
  });

  it("start from a template that parses as it stands", () => {
    expect(toExperience(template, "templates/experience.md").title).toBe("Role or degree");
  });

  it("reject an unknown category, which would draw the wrong bar colour", () => {
    expect(() => toExperience(template.replace("category: Industry", "category: industry"), "x.md")).toThrow("category must be one of");
  });

  it("reject an end year before the start", () => {
    expect(() => toExperience(template.replace("end: 2026", "end: 2020"), "x.md")).toThrow("end is before start");
  });
});

describe("yearLabel", () => {
  it("reads as a range, a single year, or Present while ongoing", () => {
    expect(yearLabel(entry(2019, 2023))).toBe("2019-2023");
    expect(yearLabel(entry(2024, 2024))).toBe("2024");
    expect(yearLabel(entry(2025))).toBe("Present");
  });
});

describe("spanOf", () => {
  it("fills the whole last year, so a one-year entry still draws a bar", () => {
    expect(spanOf(entry(2024, 2024), new Date(2026, 0, 1))).toEqual([2024, 2025]);
  });

  it("runs an ongoing role up to today", () => {
    expect(spanOf(entry(2025), new Date(2026, 6, 1))).toEqual([2025, 2026.5]);
  });
});

describe("byEndYear", () => {
  it("orders oldest first, puts ongoing roles last, and breaks ties by start", () => {
    const shuffled = [entry(2025), entry(2023, 2025), entry(2019, 2023), entry(2024), entry(2022, 2023), entry(2024, 2024)];
    expect(shuffled.sort(byEndYear).map((e) => e.title)).toEqual([
      "2019 to 2023",
      "2022 to 2023",
      "2024 to 2024",
      "2023 to 2025",
      "2024 to now",
      "2025 to now",
    ]);
  });
});
