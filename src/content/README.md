# Content

Projects, experience entries and essays are Markdown files. Adding one is a new file; no code changes.

| Add | Copy | To | Images go in |
|-----|------|----|--------------|
| Project | `templates/project.md` | `projects/<slug>.md` | `public/<folder>/` |
| Experience | `templates/experience.md` | `experiences/<slug>.md` | `public/career/` |
| Essay | `templates/essay.md` | `musings/<slug>/index.md` | `public/musings/<slug>/images/` |

The `<slug>` is lowercase words joined by hyphens, such as `deep-rl-3d-connect-4`.

## Frontmatter

The block between the `---` lines takes one `key: value` per line. Lists are written `[a, b]`, quotes are optional, and lines starting with `#` are comments. Each template lists its fields and what they do.

## Checks

`npm test` loads every file and fails on a missing field, an unknown category, an end year before the start, or an image, logo or essay figure with no file behind it. The same tests run on every pull request, and main only accepts pull requests that pass them.

With Claude Code, the `add-project`, `add-experience` and `add-essay` skills do all of this from the content you provide. They live in `.claude/skills/`, which git ignores, so they exist only on the machine that has them.
