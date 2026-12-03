# Georgi Kamov · 2026

A one-page year recap with four scenes:
1. **Hero**: his outlined name over a photo, with an ink blob that follows the cursor. As you scroll, the name slides apart, the photo closes away, the scene blurs out and "2026" comes into focus on a blank page.
2. **Foreword**: an editorial author section with an arched portrait and a short letter whose words light up as you read.
3. **Works '26**: a ring of project cards that opens into a 3D wheel as you scroll. Click the front card to open it.
4. **Project folders**: each project opens as a frosted glass folder. The clip comes off, the cover swings open and three photos fan out beside the story.
It ends with "the year in numbers" (the numbers count up) and a red contact section.

## Edit mode (easiest)
Press **Alt+E** anywhere on the page to open the editor. You can change the text, add, remove and reorder projects, pick each project's colour, and upload the hero photo, the foreword photo and project photos.
- On the claude.ai preview, **Save & view** stores the changes with the page, so everyone who opens the link sees them. Only people with edit access can save.
- On a normally hosted copy, Save keeps the changes in that browser. Use **Export content.js** and replace the file next to `index.html` to publish them.

## How to fill it in by hand
1. Open `content.js` in any text editor. That's the only file to edit.
2. Write text between the quotes. Empty fields show as soft grey italic hints.
3. Put photos in an `images/` folder next to `index.html` and list them, e.g. `images: ["images/workshop.jpg"]`. The first image is the project's cover. Without photos, each project gets its own colour art.
4. The hero photo is `portrait`; the foreword photo is `foreword.image`. They can be different pictures.
5. Add or remove projects by copying or deleting a `{ ... }` block.
6. Open `index.html` in a browser to preview it. It needs internet for the fonts and the animation libraries.

Built with GSAP + ScrollTrigger, Lenis smooth scroll and CSS 3D. No build step. It respects reduced-motion settings.
