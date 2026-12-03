/**
 * Reads a markdown file with a frontmatter block: one `key: value` per line, lists as `[a, b]`,
 * quotes optional. Missing or malformed fields throw with the file's name, so a bad file fails
 * the tests and the dev server instead of rendering blank.
 */
export function readMarkdown(raw: string, file: string) {
  const fail = (msg: string): never => {
    throw new Error(`${file}: ${msg}`);
  };
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/) ?? fail("needs a frontmatter block between --- lines");
  const fields: Record<string, string | string[]> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (!kv) continue;
    const v = kv[2].trim().replace(/^(["'])(.*)\1$/, "$2");
    fields[kv[1]] = /^\[.*\]$/.test(v) ? v.slice(1, -1).split(",").map((s) => s.trim()).filter(Boolean) : v;
  }

  const str = (key: string) => {
    const v = fields[key];
    return typeof v === "string" && v !== "" ? v : undefined;
  };
  const num = (key: string) => {
    const v = str(key);
    return v === undefined ? undefined : Number.isFinite(Number(v)) ? Number(v) : fail(`${key} must be a number`);
  };
  return {
    body: m[2].trim(),
    str,
    num,
    need: (key: string) => str(key) ?? fail(`missing ${key}`),
    needNum: (key: string) => num(key) ?? fail(`missing ${key}`),
    list: (key: string) => {
      const v = fields[key];
      return Array.isArray(v) ? v : v ? [v] : [];
    },
    fail,
  };
}

/** "../content/projects/cobalt.md" → "cobalt"; "../content/musings/x/index.md" → "x". */
export const slugOf = (path: string) => path.match(/([^/]+?)(?:\/index)?\.md$/)![1];
