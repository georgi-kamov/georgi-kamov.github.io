# Georgi Kamov · 2026

A year-in-review site, live at **https://georgi-kamov.github.io**.

## Filling it in

All text and photo paths live in **`public/content.js`**. Edit it right here on GitHub
(open the file, click the pencil, write between the quotes, commit). The site rebuilds
and goes live about a minute later. Empty fields (`""`) show as soft placeholder hints.

- **Photos:** upload them to `public/images/` and write their names in content.js,
  e.g. `portrait: "images/georgi.jpg"`. The hero photo is `portrait`, the foreword photo is
  `foreword.image`, and each project has `images: [...]` for its folder and an optional `cover`
  photo for its card in the works deck (without it, the first image is used).
  Photos around 1800px on the long side look sharp without being heavy.
- **Link preview:** `public/images/share.jpg` (1200 × 630) is the picture shown when the site's link is shared.
- **Projects:** copy or delete a `{ ... }` block. The background behind a project picks
  a colour by itself. To choose your own, add e.g. `color: "#e84125"`.
- **Brand logos:** `logo: "images/brand-logo.svg"` on a project shows the logo in the top
  corner of its card and next to the title in its folder. An SVG or a transparent PNG works best;
  leave it `""` for none. In edit mode, each project has a "Brand logo" slot.
- **Months:** write a project's `month` as a month name ("March", "Mar 2026"),
  and it lights up in the row of months above the deck (on wide screens).

**Edit mode:** open the site and press **Alt+E** to edit everything on the page
(add `?edit` to the address to see the hint). Changes stay in that browser until you
press **Export content.js** and upload that file to `public/content.js`.

## The look

Taken from [georgikamov.com](https://www.georgikamov.com): the indigo side panel (`#3c42b9`), coral (`#ff4d4d`)
and orange (`#e84125`) on white, square photos, flat colour bands, Jost for headings and PT Serif for text.
The overlapping circles come from his design thinking slides. The colours are variables at the top of `src/styles/site.css`.

## The scenes

1. **Opening:** an indigo sheet folds back into the side panel and the photo and circles pop in.
   On scroll, circles burst out of the photo, the year bounces in and the twelve months pop up.
2. **Foreword:** the letter lights up as you read, beside a square photo that swings into place.
3. **Works:** photo cards scattered on a white wall gather into a deck. Each scroll step flicks the top card away
   and a circle of the next project's colour fills the screen. "Open" shows the project's folder with its photos and story.
4. **Numbers:** overlapping circles roll in and count up.
5. **Contact:** a paper plane loops past the contact buttons.

The small paper plane in the side panel (the top bar on phones) shows how far down the page you are.

## Code

Vite + TypeScript, GSAP ScrollTrigger and Lenis smooth scrolling. Fonts are self-hosted and include Cyrillic.
With reduced motion turned on, nothing is pinned and the projects are shown as a plain grid.

```
npm install
npm run dev       # local preview at http://localhost:5173
npm run build     # production build in dist/
```

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it to GitHub Pages.
In the repository settings, Pages → Source is set to **GitHub Actions** (keep it that way).
