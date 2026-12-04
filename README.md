# Georgi Kamov · 2026

A year-in-review site, live at **https://georgi-kamov.github.io**.

## Filling it in

All text and photo paths live in **`public/content.js`**. Edit it right here on GitHub
(open the file, click the pencil, write between the quotes, commit). The site rebuilds
and goes live about a minute later. Empty fields (`""`) show as soft grey placeholder hints.

- **Photos:** upload them to `public/images/` and write their names in content.js,
  e.g. `portrait: "images/georgi.jpg"`. The hero photo is `portrait`, the foreword arch is
  `foreword.image`, and each project has `images: [...]` for its folder and an optional `cover`
  photo for its card on the works wheel (without it, the first image is used).
  Photos around 1800px on the long side look sharp without being heavy.
- **Projects:** copy or delete a `{ ... }` block. `color` sets the hue of its cover art
  (shown in a muted, soft version), e.g. `color: "#a8775f"`.
- **Brand logos:** `logo: "images/brand-logo.svg"` on a project shows the logo in the top
  corner of its card on the works wheel and next to the title in its folder. An SVG or a transparent PNG works best;
  leave it `""` for none. In edit mode, each project has a "Brand logo" slot.
- **Months:** write a project's `month` as a month name ("March", "Mar 2026"),
  and it lights up on the timeline above the wheel.

**Edit mode:** open the site and press **Alt+E** to edit everything on the page
(add `?edit` to the address to see the hint). Changes stay in that browser until you
press **Export content.js** and upload that file to `public/content.js`.

## The scenes

1. **Hero:** the outlined name over the photo, with an ink blob that follows the cursor.
   On scroll the name slides apart, the photo closes, the scene blurs out and 2026 comes into focus over a month ruler.
2. **Foreword:** an arched photo, a turning badge and a letter whose words light up as you read.
3. **Works:** a ring of covers that opens into a 3D wheel.
   Each project opens as a frosted glass folder.
4. **Numbers:** counters that run up when they come into view.
5. **Contact:** the closing line fills in as you scroll, then the footer with Sofia's local time.

## Code

Vite + TypeScript, GSAP ScrollTrigger and Lenis smooth scrolling.
Fonts (Instrument Serif, Inter Tight) are self-hosted. It respects reduced-motion settings.

```
npm install
npm run dev       # local preview at http://localhost:5173
npm run build     # production build in dist/
```

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it to GitHub Pages.
In the repository settings, Pages → Source is set to **GitHub Actions** (keep it that way).
