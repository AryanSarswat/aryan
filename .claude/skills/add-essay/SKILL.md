---
name: add-essay
description: Publish an essay or article in the portfolio's Writing section from text the user provides. Use when the user says "add an essay", "publish this post", "add an article", or shares a draft, Markdown file or doc to put on the site.
---

# Add an essay

The Writing section reads one folder per essay from `src/content/musings/<slug>/index.md`; the folder name is the URL, `#/writing/<slug>`.

1. **Read the template.** `src/content/templates/essay.md` lists every field and its rules. `src/content/README.md` has the overview.
2. **Collect the fields:** title, date (default today, as YYYY-MM-DD), tags, a one sentence description for the Writing list, and the body. `readTime` is worked out from the word count, so leave it out. Ask once, in one message, only for what is missing.
3. **The body is the user's writing.** Convert it to Markdown and keep their words as given. Do not rewrite, tighten or add to it unless they ask; if they do, follow the blog section of the `my-style` skill. Start with the first paragraph: the title is already the page heading.
4. **Figures.** Put images in `public/musings/<slug>/images/` and link them as `![what the figure shows](/musings/<slug>/images/name.png)`. Every figure needs real alt text; ask the user what a figure shows if it is not clear.
5. **Write the file.** The slug is the title in lowercase words joined by hyphens. Copy the template to `src/content/musings/<slug>/index.md`, fill it in, and delete the template's `#` comment lines.
6. **Check.** Run `npm test`, `npm run lint` and `npm run build`; fix anything they report, such as a figure link with no file behind it. Open `#/writing/<slug>` in the browser and read through it at desktop width and at 375px: headings, code blocks, figures, and the tab title.
7. **Ship through a PR.** Main only accepts pull requests that pass CI. Branch `content/essay-<slug>`, commit `feat: publish <title>`, push, open the PR with `gh pr create`, and report its URL. Do not merge it or deploy unless the user asks; after a merge, `npm run deploy` updates the live site.
