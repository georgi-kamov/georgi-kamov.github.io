# Georgi Kamov · 2026

A year-in-review site, live at **https://georgi-kamov.github.io**.

## Filling it in

All text and photo paths live in **`public/content.js`**. Edit it right here on GitHub
(open the file, click the pencil, write between the quotes, commit). The site rebuilds
and goes live about a minute later. Empty fields (`""`) show as soft grey placeholder hints.

- **Photos:** upload them to `public/images/` and write their names in content.js,
  e.g. `portrait: "images/georgi.jpg"`. The hero photo is `portrait`, the foreword arch is
  `foreword.image`, and each project has `images: [...]` (the first is its cover).
  Photos around 1800px on the long side look sharp without being heavy.
- **Projects:** copy or delete a `{ ... }` block. `color` sets the cover art and the
  colour of the smoke behind the wheel, e.g. `color: "#e3261c"`.
- **Months:** write a project's `month` as a month name ("March", "Mar 2026"),
  and it lights up on the timeline above the wheel.

**Edit mode:** open the site and press **Alt+E** to edit everything on the page
(add `?edit` to the address to see the hint). Changes stay in that browser until you
press **Export content.js** and upload that file to `public/content.js`.

## The scenes

1. **Preloader:** an ink-black counter that hands over to the hero.
2. **Hero:** the outlined name over the photo, with an ink blob that follows the cursor.
   On scroll the name slides apart, the photo closes, the scene blurs out and 2026 comes into focus over a month ruler.
3. **Foreword:** an arched photo, a turning badge and a letter whose words light up as you read.
4. **Works:** a ring of covers that opens into a 3D wheel over live WebGL ink smoke tinted by the front project's colour.
   Each project opens as a frosted glass folder.
5. **Numbers:** counters that run up when they come into view.
6. **Contact:** the closing line fills with colour on scroll over a WebGL red marble, then the footer with Sofia's local time.

## Code

Vite + TypeScript, Three.js (one full-screen shader in `src/gl/`), GSAP ScrollTrigger and Lenis smooth scrolling.
Fonts (Instrument Serif, Inter Tight) are self-hosted. It respects reduced-motion settings, and without WebGL
it falls back to flat colours.

```
npm install
npm run dev       # local preview at http://localhost:5173
npm run build     # production build in dist/
```

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it to GitHub Pages.
In the repository settings, Pages → Source must be set to **GitHub Actions**.
