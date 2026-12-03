---
name: add-project
description: Add a project to the portfolio's Work section (the 3D ring and the list) from content the user provides. Use when the user says "add a project", "add this repo", "feature this on the site", or shares a repo, write-up or image for the Work section.
---

# Add a project

The Work section reads one Markdown file per project from `src/content/projects/`. Adding one is a new file plus its image; no code changes.

1. **Read the template.** `src/content/templates/project.md` lists every field and its rules. `src/content/README.md` has the overview.
2. **Collect the fields** from what the user gave: title, category, techStack, link, image, a one or two sentence description, and where it ranks. Ask once, in one message, only for what is missing and required: the image and the description. A repo URL is enough to read the README for the description and stack (with `gh`), but confirm the wording with the user before using it.
3. **Image.** It must be a still JPG or PNG under `public/`; the ring only shows a GIF's first frame. Put it at `public/<slug>/cover.jpg` (or keep the user's file name). If the user only has a GIF or video, take a still frame (`ffmpeg -i in.gif -frames:v 1 cover.jpg`) and say which frame you used. Keep it under about 1600px wide (`sips -Z 1600`).
4. **Write the file.** The slug is the title in lowercase words joined by hyphens. Copy the template to `src/content/projects/<slug>.md`, fill it in, and delete the template's `#` comment lines. The description is plain text: keep the user's wording; if you have to write or tighten it, follow `PRODUCT.md` and the `my-style` skill.
5. **Order.** Leave `order` out unless the user says where it goes; it then lands last. If it should lead, give it 1 and renumber the others, and say which files that touched.
6. **Check.** Run `npm test`, `npm run lint` and `npm run build`; fix anything they report. Open the Work section in the browser at desktop width and at 375px and confirm the new card, image and caption.
7. **Ship through a PR.** Main only accepts pull requests that pass CI. Branch `content/add-<slug>`, commit `feat: add <title> to work`, push, open the PR with `gh pr create`, and report its URL. Do not merge it or deploy unless the user asks; after a merge, `npm run deploy` updates the live site.
