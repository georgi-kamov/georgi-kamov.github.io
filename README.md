# Georgi Kamov · 2026

A year-in-review site, live at **https://georgi-kamov.github.io**.

## Five designs

The site can wear one of five designs, with the same text and photos in all of them:

- **first** (the one visitors see now): warm paper, his name in large outlined letters with an ink spot that follows
  the pointer, the works on a turning wheel and frosted folders.
- **main:** his round photo with circles behind it, which burst open into the year.
- **mix:** the year built from shapes with his photo filling the zero, a tile for every month, and poster cards.
- **journey:** the year as a transit map. His portrait is the main station, and a small train rides past the months
  and every project as you scroll.
- **line:** one long line that writes 2026, goes around his portrait, sketches every project and flies off as a paper plane.
  A `year` other than 2026 is set in type, with the line running under it.

Switch between them in edit mode, in the **Design** tab. That changes only your own browser.
To change it for everyone, set `"design"` in `public/content.js` to `"first"`, `"main"`, `"mix"`, `"journey"` or `"line"`
(Export content.js includes your choice). Adding `?design=main`, or one of the others, to the
site's address shows a design without changing anything.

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

**Edit mode:** open the site and press **Alt+E** to edit everything on the page.
On a phone, add `?edit` to the address instead. Changes stay in that browser until you
press **Export content.js** and upload that file to `public/content.js`.

## The look of main and mix

Taken from [georgikamov.com](https://www.georgikamov.com): the indigo side panel (`#3c42b9`), coral (`#ff4d4d`)
and orange (`#e84125`) on white, square photos, flat colour bands, Jost for headings and PT Serif for text.
The overlapping circles come from his design thinking slides. The colours are variables at the top of `src/styles/site.css`.

## The scenes of main and mix

1. **Opening:** an indigo sheet folds back into the side panel and the photo and circles pop in.
   On scroll, circles burst out of the photo, the year bounces in and the twelve months pop up.
2. **Foreword:** the letter lights up as you read, beside a square photo that swings into place.
3. **Works:** photo cards scattered on a white wall gather into a deck. One turn of the wheel, one swipe (up or sideways)
   or an arrow key flicks the top card away
   and a circle of the next project's colour fills the screen. "Open" shows the project's folder with its photos and story.
4. **Numbers:** overlapping circles roll in and count up.
5. **Contact:** a paper plane loops past the contact buttons.

In the mix design the shapes of the year fly together when the page opens and tumble away as you scroll,
and the month tiles turn into place. Its drawings are in `src/mix.ts` and its styles in `src/styles/mix.css`.

The small paper plane in the side panel (the top bar on phones) shows how far down the page you are.

## Code

`src/first/` holds the first design. `src/modern.ts` opens main and mix, which share `src/modern.html`, `src/site.ts`
and `src/styles/site.css`. `src/journey/` and `src/line/` hold the two newest ones. They share `src/shell.ts` (content, menu, contact)
and `src/styles/base.css`. The project folder in every design except first is `src/folder.ts`, and the sample drawings are in `src/art.ts`.
Edit mode (`src/editor.ts`) picks the design and loads only the files it needs.

Vite + TypeScript, GSAP ScrollTrigger and Lenis smooth scrolling. Fonts are self-hosted and include Cyrillic.
`src/steps.ts` makes a pinned scene rest on whole steps, one project at a time.

**Loading screen:** a paper plane flies along a line in the colours of the design that is about to open. Its look is in
`index.html` and its timing in `src/loading.ts`. It waits for the fonts and photos, never longer than a few seconds.

**Keeping it light:** a page that stands still should draw nothing. Avoid endless animations on anything large,
live `filter`/`backdrop-filter`, and blending over the whole screen; one slowly pulsing glow cost more than the rest of the page together.
With reduced motion turned on, nothing is pinned and the projects are shown as a plain grid.

```
npm install
npm run dev       # local preview at http://localhost:5173
npm run build     # production build in dist/
```

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it to GitHub Pages.
In the repository settings, Pages → Source is set to **GitHub Actions** (keep it that way).
