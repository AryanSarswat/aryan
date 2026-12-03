---
name: add-experience
description: Add a job, internship, research role or degree to the portfolio's Career section (the record and the 3D flythrough) from content the user provides. Use when the user says "add a role", "new job", "add my degree", "update my experience", or shares details of a position for the site.
---

# Add an experience entry

The Career section reads one Markdown file per role or degree from `src/content/experiences/`. The page sorts by year, so file order does not matter.

1. **Read the template.** `src/content/templates/experience.md` lists every field and its rules. `src/content/README.md` has the overview.
2. **Collect the fields:** title, company, category, start year, end year (left out while ongoing), and a one or two sentence description in first person. Category is one of Industry, Internship, Academic, Education, Research; Education draws its bar in amber. Ask once, in one message, only for what is missing.
3. **A new job ends the old one.** If the new entry is ongoing and another file has no `end`, ask the user for that role's end year and add it. The hero shows the ongoing role that started last, so leaving the old one open still shows the new job, but the record would draw both bars as running to now.
4. **Logo.** Reuse the logo of an organisation that already has a file (`grep -l "company: <name>" src/content/experiences`). A new organisation needs a logo file from the user; do not download one without asking. Put it in `public/career/`. An SVG must have `width` and `height` on its `<svg>` tag; if it only has a viewBox, copy the viewBox's width and height into those attributes.
5. **Write the file.** The slug is the organisation and role in lowercase words joined by hyphens, such as `expedia-ml-scientist-ii`. Copy the template to `src/content/experiences/<slug>.md`, fill it in, and delete the template's `#` comment lines. Keep the user's wording; if you have to write or tighten it, follow `PRODUCT.md` and the `my-style` skill.
6. **Check.** Run `npm test`, `npm run lint` and `npm run build`; fix anything they report. Open the Career section in the browser at desktop width (the flythrough plate and its logo) and at 375px (the record list), and check the hero's role line if the entry is ongoing.
7. **Ship through a PR.** Main only accepts pull requests that pass CI. Branch `content/add-<slug>`, commit `feat: add <title> at <company> to career`, push, open the PR with `gh pr create`, and report its URL. Do not merge it or deploy unless the user asks; after a merge, `npm run deploy` updates the live site.
