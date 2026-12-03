import { describe, expect, it } from "vitest";
import { byEndYear, experiences, logos, spanOf, yearLabel, type Experience } from "./experiences";

// Paths under public/; the glob is lazy, so no file is loaded.
const publicFiles = Object.keys(import.meta.glob("/public/**/*")).map((p) => p.slice("/public/".length));

const entry = (start: number, end?: number): Experience => ({
  title: `${start} to ${end ?? "now"}`,
  company: "A*STAR",
  category: "Research",
  description: "",
  start,
  end,
});

describe("experiences data", () => {
  it("has a logo file for every organisation, or its flythrough plate fails to load", () => {
    for (const logo of Object.values(logos)) expect(publicFiles).toContain(logo.src);
  });

  it("never ends an entry before it starts", () => {
    for (const e of experiences) expect(e.end ?? e.start, e.title).toBeGreaterThanOrEqual(e.start);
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
