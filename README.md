# WePrepare Webpage

The public site, separate from the app. 31 static pages, light and dark, no packages to install. Once the app is online, "Try an interview" goes to its sign-in page.

## Run

Needs Node 22+.

```bat
npm run dev
npm run build
```

`dev` serves http://localhost:4180 and rebuilds on change. `build` writes `dist/`.

## Hosting

Live at https://weprepare.tech, on Render behind Cloudflare. Render reads `render.yaml`, and every push to main goes online in about a minute. weprepare.tech reaches Render through Cloudflare, which forwards to Render's own weprepare.onrender.com address, so that address stays on; a visitor who lands on it is sent to the same page on weprepare.tech (`site.js`), and every canonical link names weprepare.tech. The app is online at app.weprepare.tech, so the main button says "Try an interview" and goes to its sign-in page; old links to `/try/` forward there.

The security headers are in `render.yaml` too. The Content-Security-Policy is only reported for now. The build refuses an inline script that the policy doesn't list, so the two can't drift apart.

Search engines and AI assistants may read and list every page (team decision, 8 December 2026). `robots.txt` names them. To hide a copy, set `HIDE_FROM_SEARCH=1`.

For a real launch, set `SITE_URL` and `APP_SIGNIN_URL` (on Render, under Environment). The build stops if the sign-in address points at your own computer. On another static host, upload `dist/`, serve `404.html` for missing pages and set the headers in `dist/_headers`.

## Where to change things

| To change | Edit |
|---|---|
| Name, headline, description, sign-in address, team email, founders, messaging | `site.config.mjs` |
| A page's words | Its file in `src/pages/` |
| A feature (name, promise, limit, colour, picture) | `data/features.mjs`. Its own page is in `src/pages/features.mjs` |
| A number | `data/figures.mjs` (needs a source, method, limit and date) |
| The comparison | `data/compare.mjs` (each cell needs evidence, a date and an owner) |
| The recorded exchange, clips, captions | `data/story.mjs` |
| Colours, type, spacing | `src/assets/site.css` (reasons in `DESIGN.md`) |
| Feature pictures | `tools/feature_prints.py`, `tools/feature_scenes.py` (Blender), then `tools/stills.py` |
| The room, morning and night | `tools/room_scene.py` (Blender), then `tools/stills.py` |
| The walk into the room | `WALK` in `src/components.mjs`; drawing in `src/assets/walk.js` |
| App screens | `tools/app_captures.mjs` with the app running, then `tools/stills.py` |
| The link-preview picture | `tools/share_picture.mjs` with the dev server running |

The build also makes the sitemap, robots.txt, llms.txt, llms-full.txt, link previews, captions and structured data. "Last changed" dates move only when a page's words change (`data/dates.json`).

## What the build refuses

A college's name, a price, the word "free", a guarantee, filler words, the name spelled any way but WePrepare, a figure with no source, a comparison cell with no evidence, a broken link, a picture with no size or description, a room picture under 5K (8K for the opening view), a feature picture or app screen under 4K, and a page more than three clicks from home.

## Checks

With the dev server running:

| Command | What it does |
|---|---|
| `node tools/vitals.mjs` | Speed and stability of the main pages on a phone over 4G and on a laptop. Fails if Google's limits are missed |
| `node tools/smooth.mjs light` | Scrolls the home page and times every frame (also `dark`) |
| `node tools/crawlers.mjs` | Reads the live site as Google, Bing, ChatGPT, Claude, Perplexity and others do |
| `node tools/tell_search.mjs` | Tells Bing and its partners which pages changed. Google needs the sitemap submitted once in Search Console |
| `node tools/look.mjs <url> shots` | Photographs a page in both themes, on desktop and phone |

On 8 December 2026, main content appeared within 1.5 s on a phone over 4G on every page tested, nothing moved while loading, and 21 of 22 runs of the walk on integrated graphics had no frame over 18 ms.

## Full-size pictures

The renders and app captures are too big for the repository, so they are attached to two releases: [Full-size pictures, 8 December 2026](https://github.com/WePrepare/WePrepare_Webpage/releases/tag/pictures-2026-12-08) (room and app screens, 280 MB) and [Feature pictures, 8 December 2026](https://github.com/WePrepare/WePrepare_Webpage/releases/tag/feature-pictures-2026-12-08). Unpack them into `tools/masters/` (folders `room`, `app`, `feature`), then run `python tools/stills.py tools/masters` to make every web size again. Rendering the room from nothing takes about three hours and the feature pictures about an hour and a half. After a new render, make a new release.

## Before it goes public

**In the app**
- [ ] The sign-in page still says "AI Interviewer" and asks for a "College email" although any address works.
- [ ] Its dark mode is broken: the page stays light behind a dark form.
- [ ] Sign-in exists only in the development server.
- [ ] "Delete everything" doesn't remove interview answers and notes. `/your-data/` says so.
- [ ] Students from a college whose courses aren't loaded can't add a course, so can't do a viva. `/rounds/course-viva/` says so.

**Decisions**
- [ ] The domain, and where the site is hosted.
- [ ] What to say about price. The site says none is published yet.
- [ ] A team email address in place of personal ones.
- [ ] When the site gets its own domain, redirect the old address and submit the new sitemap.
- [ ] Who rechecks the comparison, and whether pages carry a founder's name as author.

**Content from the team**
- [ ] A one-line bio for each co-founder in `site.config.mjs`. Until then pages are signed "the WePrepare team" and the build warns.
- [ ] Which founder signs which page.
- [ ] The placement vocabulary checked with placement officers, and situations in their own words from the first pilot interviews.
- [ ] Re-record the four clips before paid use: their 3D heads are licensed for non-commercial use only. Record once at 4K when the app has its final faces. The room itself is fine.

**Checks**
- [ ] A privacy policy (`/your-data/` promises one), and the providers' training terms, before the first college starts.
- [ ] Each founder has read the pages about them.
