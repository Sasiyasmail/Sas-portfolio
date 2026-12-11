# Sasiya SMAIL — Portfolio

Static website (HTML, CSS, JavaScript). No build step, no framework.

## Pages
- `index.html` — home
- `works.html` — all case studies
- `works/investissement.html` — Redesign of an investor dashboard
- `works/intention.html` — Building an intention management tool
- `works/data.html` — Optimizing project presentations to boost investments
- `playground.html` — Playground collage (linked from the mobile menu, like on the Framer site)
- `404.html` — page not found (the "Resume" link points here, like on the Framer site)

## Images
All case-study and home images are in `assets/media/`, optimized as WebP in several widths
(640 / 1280 / 1920 / 2576 px). Each page uses `srcset`, so phones download small files and
retina screens get sharp ones.

The Playground images/videos and the small hero picture are still loaded from Framer.
To store those locally too, run once:

```sh
sh download-images.sh
```

## Preview locally
Open `index.html` in a browser, or run a small server:

```sh
python3 -m http.server 8000
```
then open http://localhost:8000

## Put it online
Drag the whole folder onto https://app.netlify.com/drop, or push it to GitHub Pages or Vercel.

## Editing
- Colours, fonts and spacing: `assets/css/style.css` (variables at the top)
- Interactions: `assets/js/main.js`
