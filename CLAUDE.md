# jdfigueroa.com — notes for Claude

Portfolio of Juan David Figueroa (art direction, motion, spatial & interactive; New York / Bogotá).
Plain static site: HTML + CSS + vanilla JS. **No framework, no build step.** Edit files directly.
Hosted on GitHub Pages from the `main` branch root.
Every push to `main` goes live in ~1 minute, so keep `main` working.

**Domain status:** jdfigueroa.com still serves Juan's OLD site. The new site is on the
github.io preview address until he decides to switch. Do NOT add a `CNAME` file or change
DNS until he explicitly says to. At switch-over: add `CNAME` containing `jdfigueroa.com`,
set the custom domain in repo Settings → Pages, change only the A/AAAA/CNAME web records at
the registrar (never MX/email records), then enable "Enforce HTTPS".
All links are relative, so the site works both under /repo-name/ and at the domain root.

Originally built on Cargo 3 and converted in Nov 2026, so some class names and ids
come from Cargo (see "Cargo leftovers" below).

## Design (Nov 2026 redesign, from the Claude Design canvas "Selected Work layouts")
- Fonts: Favorit (sans) + Favorit Mono (captions/tags), ABC Dinamo TRIAL files in assets/fonts/ (Juan chose to
  use the trials on the preview; a web license is needed before the jdfigueroa.com switch-over).
- Greens: --g1 #23ff57 (text, links, hover outline, footer bar), --g2 #2f9848 (captions, pills, dividers).
- Titles (h2, cards): Regular 400, letter-spacing -0.03em, written case (not uppercase). Nav Regular, no tracking.
- Home Selected Work = `.work-grid` of `a.card` (16:10 image in `.frame`, year `.caption`, `.card-title`, `.tag-row`),
  2 columns with 1px --g2 dividers, 1 column on mobile. Hover: green outline + glow, dark overlay, starburst
  icon (`.burst`, mask of assets/media/burst-icon.png tinted --g1). Touch: middle card gets `.is-scroll-active`.
- Hero line `.hero-line` over the home hero image.

## Home page (Dec 2026, from Juan's "webfix" PDF)
index.html has its own markup and loads only fonts.css + **assets/css/home.css** (not style.css).
Sizes are the 1920px design values × `--u` (scales with the window); mobile block at the end.
Green #4fff79 on #0e0f0e. Top nav (styles in **assets/css/nav.css**, shared by home + all project pages; archive/info still have the old Cargo header) "Work: Selected / Archive · Juan David Figueroa© · Information" (fixed; gets a dark blurred backing via `.is-scrolled` once scrolled). Card hover = Cargo zoom + blur (img scale 1.06, blur 1px, long soft ease) + dark overlay (starburst removed Dec 2026); touch highlight = blur only.
hero, "Selected Work" header with All (▲, default) / Commercial (●) / Artwork (■) filters (web_fix_3).
One `.work-grid` holds every card with `data-cat="commercial|artwork"`: 8 featured commercial, 6 artwork, then
7 `.extra` commercial (EP19, EP17, Music Graphics, EP16, Rubio: Calla, Cultura Profética, Ela Minus & DJ Python)
shown by "See More" (`.more-link`, toggles to "See Less"; hidden on Artwork). site.js `layout()` sets `hidden`
and marks `.is-left` (draws row rule + middle divider) / `.is-solo` (lone last card). `#commercial` / `#artwork`
in the URL open that filter. Cards = title + year + pills. Then "Projects Archive" link, then footer (web_fix_2: 347 tall, 24px mono) that ends on its bottom rule.
Motion (assets/js/home-anim.js): parallax = each card image sits in a taller `.pan` (±9%) that JS moves
with a smoothed follow (RANGE 0.08, EASE 0.085, no scaling); hover zoom+blur is only on the <img>
(1.2s cubic-bezier(.22,1,.36,1)), so they never fight. Cards rise in (`html.motion` + `.in-view`).
Footer landing (same file): when scrolling down stops with the footer partly shown (<85% hidden), glide to the
bottom (easeInOutCubic, 450–900ms; cancelled by wheel/touch/keys). Hero is `.hero.clip` (fixed img clipped by
`clip-path: inset(0)`, revealed/covered while scrolling). Off with prefers-reduced-motion. Card markup: `.frame > .pan > img` + `.burst`. A card can hold a muted loop instead (`.frame > .pan > video`, Uniqlo = uq-swirl-hand-card.mp4); home-anim.js plays card videos only while on screen.
Clock format supports {h12} and {ampm}. Waiting on Favorit Pro Medium/Light and Favorit Mono Bold
files — only the Book trials exist, so weights 300/500/700 render as Book for now.

## Project page v2 (Dec 2026, from Juan's final.pdf) — ALL 21 work/*.html pages (converted Dec 11 from the Cargo markup)
Loads fonts.css + **assets/css/project.css** + nav.css + foot.css (not style.css). Grid at 1920: 12 cols × 128,
24 gutters (also the gallery gap; was 48 until Juan asked for tighter), 60 margins. Same nav as home (Work left · name centre · Information right).
Clip effect (assets/js/project.js): `.p-info` is sticky at `--stick` (under the nav, or lower if the block is taller
than the screen) and `.p-cover` (gallery + pager, solid bg, z-index 2) slides up over it; the info fades (to 0.12, smoothstep) from when the images enter at 90% of the screen height until they reach the middle of the pinned text, drifting up 40px. No snapping (removed at Juan's request). Eased smooth scrolling (assets/js/smooth.js) was tried and REMOVED: it made images look blurry
while scrolling (fractional scroll positions). The file is still in the repo but not loaded.
Gallery reveal (project.js): every gallery img is wrapped in `figure.pf`; with `html.reveal` each one starts at opacity 0 /
96px down (48 on mobile) and slides + fades in once (1.2–1.4s ease-out) when 10% of any image in its row is on screen — the whole row triggers together and only after every image in it is decoded (img.decode), first row loads eagerly; 2nd/3rd in a row +.12s/+.24s, except the first row after the description, which has NO reveal (Juan: it just slides up over the text with the clip).
The transition sits on `.pf.in` only, so hiding at load is instant. (These rules live with the gallery rows in project.css —
an earlier rewrite of that block dropped them by accident; keep them when editing.) Replaced the parallax
(Juan: lighter, no continuous motion while scrolling).
Performance: no backdrop-filter on the nav (solid rgba .94) and no blanket will-change — both caused jank.
Markup: `.p-hero` (clipped fixed img, 1034 tall) → `.p-info` (`.p-left` cols 1–6: `.p-label` location, `h1.p-title`
48px, `.p-tags` pills (home sizes × 1.2 to keep the pill-to-title ratio: 41 tall, 18px mono, 19 gap), `.p-cred` client/agency pinned to the bottom so it shares a line with the last
description line; `.p-right` cols 7–12: `.p-label` year, `.p-desc` 26px/1.33) → `.p-gallery` of aligned rows, every gap = gutter:
`.row.r2` (two equal halves split on the column-7 line, both cropped to the pair's average shape `--ar`), `.row.rj` (3+ images,
inline flex-grow = w/h so they share one height, no crop), `.row.r1` (full width); `.p-credits` (mono, full width cols 1–12) → `.p-pager` → footer.
`.row.mas` = 2-column masonry (`.col` > `.pf`, own shapes; Points in the Clouds, like the old Cargo page). `.row.r3` in `.p-gallery.grid3` = 3-col grid with captions (Music Graphics).
How Did I Get Here has no gallery: `section.hdi-play` (assets/css/hdi.css + assets/js/hdi.js, loaded only there) = stack of 7 images (300×--u squares, no play icon) trailing the cursor (each eases toward the one in front, EASE_TRAIL 0.1; back image jumps to the front every 0.5 image-widths; drifts on its own without a mouse) in a one-screen-tall area (100vh, 80vh mobile) over the uncropped (contain) "HOW DID I GET HERE?" bg (hdi-bg.webp); click opens a pop-up with the Vimeo film (data-vimeo, autoplay).
Short silent loops = self-hosted `figure.pf.pvid > video[autoplay muted loop playsinline]` + poster webp (H.264 CRF 24, no audio, +faststart); project.js plays them only while on screen. Use Vimeo (`.pv`) only for long videos with sound.
Each `figure.pf` carries `--own: w/h` (used on mobile, where rows stack). Pair images of similar shape when building rows.
Colours: --green #4fff79, --dim #2f9848 (labels, pills, credits). Shared footer now lives in **assets/css/foot.css**.
All pages were generated from the old Cargo markup by a one-off script (parse → rows): videos (Vimeo/YouTube) are `figure.pf.pv`
with an iframe; panoramas (w/h ≥ 2.2) and videos get their own `.r1` row; a lone tall image/video is `.r1.half` (left half);
music-graphics has no hero (`.p-info.no-hero`). New project: copy a similar page and hand-edit rows. The info-block fade never
starts before the page is scrolled (so no-hero pages don't load dimmed).
Old structure notes below ("Page anatomy", "Building blocks", "Adding a project") describe the pre-Dec Cargo markup — now only
archive.html and info.html still use style.css / that markup.

## Layout
```
index.html            Home: hero, "Selected Work" grid (#work), Archive / Explore
archive.html          Text list of projects
info.html             Info page: bio, 10 selected clients, exhibitions (was an overlay until Nov 2026)
work/<slug>.html      One page per project (21). Order = home grid order.
assets/css/style.css  All styles. Sections: base layout → site text styles → per-page styles → overrides
assets/css/fonts.css  Font setup (Diatype not licensed off Cargo; Inter + JetBrains Mono fallback)
assets/js/site.js     #info → info.html redirect, mobile menu, footer clock, scroll fade-in, touch thumbnail highlight, archive row click
assets/media/         All images (named <hash-prefix>-<original-name>)
tools/                fetch_media.py + media-manifest.json (one-time Cargo image import)
```

## Shared pieces repeated in every page
The desktop nav, mobile nav and footer are copied into **every** HTML file
(no includes, since there's no build step). When changing any of them, update all 24 files —
use a script/regex over `*.html work/*.html`, then verify with grep.
- Footer email: `mailto:EMAIL@EXAMPLE.COM` (placeholder — ask Juan)
- Footer Instagram: `https://www.instagram.com/YOUR_HANDLE/` (placeholder — ask Juan)

## Page anatomy
Each Cargo "page" became `<section class="page" id="CARGO_ID">` › `.page-layout` › `.page-content` › `.bodycopy`.
Per-page CSS targets `[id="CARGO_ID"]`, so keep ids when editing.

A project page is:
1. `section.page.hero` — full-screen backdrop image (`.backdrop.clip` = fixed image revealed while scrolling)
2. `section.project-main` — location/year captions, title `h2` ending in `<span class="tag-row">` of `.button-4` pills (no `<br>` inside pills), description `.body-text-1`, credits `.caption`
3. `section.project-images` — galleries and credits
4. `nav.project-pager` — Back / Next (wraps around the home-grid order)

## Building blocks
- Columns: `<div class="cs stack" style="grid-template-columns:repeat(12,minmax(0,1fr));--gap:2rem;--mgap:1rem">`
  with children `<div class="cu" style="grid-column:span N">`. `stack` = becomes one column on mobile.
  Without spans: `grid-template-columns:repeat(K,minmax(0,1fr))`.
- Masonry gallery: `<div class="g-cols" style="--cols:2;--mcols:1;--gap:1.4rem;--mgap:1rem">` of `<figure class="media">`.
- Grid gallery: `<div class="g-grid" style="--cols:3;--mcols:1;--gap:1rem;--mgap:1rem">`.
- Image: `<figure class="media" data-hash="…"><img src="../assets/media/x.webp" width="1200" height="900" alt="" loading="lazy" decoding="async"></figure>`
  (inline `style="border-radius:0"` removes the default 0.9rem rounding).
- Video embed: `<figure class="media"><div class="embed" style="aspect-ratio:16/9"><iframe src="https://player.vimeo.com/video/ID" …></iframe></div></figure>`
- Text styles (classes): `h1` big statement, `h2` titles, `.caption` small mono dark-green, `.body-text-1` body,
  `.button-4` outlined pill, `.button-8` nav.

## Adding a project
1. Copy an existing `work/*.html` (similar layout), rename to the new slug.
2. Replace `<title>`, meta description, canonical, og:image, hero image, text, galleries.
   New section ids can be any unique string; copy the per-page CSS block in style.css for the old ids if needed.
3. Add a thumbnail `<a class="media thumbnail" href="work/<slug>.html">…</a>` to `.thumbnail-index` in `index.html`
   (4:3 crop, title in `.page-title`, tags as `.tag-link`).
4. Update Back/Next links in the neighbouring project pages and the "16 / 26" counter on home if relevant.
5. Optionally add a row to `archive.html`.

## Images
Put new images in `assets/media/`. Prefer `.webp`/`.jpg` ≤ 2000px wide and ≤ ~500 KB; GIFs can be large — keep them under ~10 MB.
Always set `width`/`height` attributes (prevents layout jump).

## Checking work
After changing style.css, fonts.css or site.js, bump the `?v=` version on their links in every page
(regex over `*.html work/*.html`); otherwise browsers keep the old file for a while.
Preview locally: `python3 -m http.server 8000` in the repo root. Check desktop (~1500px) and mobile (390px).
Mobile layout is driven by `html.mobile` (≤680px), set in the `<head>` script and site.js.

## Cargo leftovers (safe to clean up gradually)
- Ids like `L2400837117` (home), `R1943008901` (desktop nav), `R4100027574` (mobile nav), `N3368705310` (footer),
  `W0120917068` (Info page section), `O3471381827` (archive).
- `style.css` "SITE STYLES" contains unused Cargo text styles (`.mini`, `.footer`, `.nav-bar-2`, …).
- Some `style="color: rgb(...)"` inline spans from Cargo's editor.

## Open items
- Puma World Cup: year set to 2026 per the archive (Cargo page header was copied from Still, Life) — confirm with Juan.
- Unconfirmed facts: Julius Manolo vs Manalo (Brandcast 26 vs FIFA credits); Max Lehder vs Ledher (EP19 vs EP16);
  "Points in the Cloud" (Info/archive) vs "Points in the Clouds" (project page); Ela Minus & DJ Python 2022 (page) vs 2023 (archive);
  Estéreo Picnic 17 location says New York; FIFA credits end with an incomplete name ("Kristina").
- Email + Instagram placeholders in the footer.
- "Explore" on home has no destination.
- Archive rows for projects that don't exist yet are plain text.
- Diatype fonts would need a web license from Dinamo (see fonts.css).
- Font test: Favorit Pro Book (assets/fonts/FavoritPro-Book.woff, from Juan Dec 12) is on brandcast-26 only, with a
  bottom-left switcher (inline script) vs the Favorit Book trial; `html.font-pro` in fonts.css. Remove once he decides.
