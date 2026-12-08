# WePrepare Webpage

The public site, separate from the app. 31 static pages, light and dark, no packages to install. "Try an interview" goes to the app's sign-in page.

```bash
npm run dev      # http://localhost:4180, rebuilds when a file changes (Node 22+)
npm run build    # writes dist/
```

## Putting it online

**On Render, today:** https://weprepare.onrender.com. Render reads `render.yaml`, and every push to main goes online by itself in about a minute. The app isn't online, so "Try an interview" goes to a page that says so. To set it up again elsewhere: render.com, New, Blueprint, connect GitHub, pick this repository.

Search engines and AI assistants may read and list every page (the team's decision, 8 December 2026). `robots.txt` names them. To hide a copy, set `HIDE_FROM_SEARCH=1` under Environment.

**For real:** give both addresses. The build stops if the sign-in address points at your own computer.

```bash
SITE_URL=https://your-domain APP_SIGNIN_URL=https://your-app/signin npm run build
```

On Render, set the same two under Environment instead. On another static host, upload `dist/`, serve `404.html` for missing pages, and set the headers in `dist/_headers` (Netlify and Cloudflare Pages read that file themselves).

## Where things are

| To change | Edit |
|---|---|
| The name, headline, one description, sign-in address, founders | `site.config.mjs` |
| A page's words | its file in `src/pages/` |
| A feature: its name, promise, limit, colour and picture | `data/features.mjs`. The home page, `/features/`, the tables and llms.txt all read it. A feature's own page is in `src/pages/features.mjs` |
| A number | `data/figures.mjs` (needs a source, method, limit and date) |
| The comparison | `data/compare.mjs` (each cell needs evidence, a date and an owner) |
| The recorded exchange, clips and captions | `data/story.mjs` |
| Colours, type, spacing | `src/assets/site.css`; the reasons are in `DESIGN.md` |
| A feature's picture | `tools/feature_prints.py` for what is written in it, `tools/feature_scenes.py` in Blender for the rest, then `tools/stills.py`. Run `tools/feature_assets.py` once first |
| The room, morning and night | `tools/room_scene.py` in Blender, then `tools/stills.py` |
| The walk into it: the path, the timing | `WALK` in `src/components.mjs`; how it is drawn is in `src/assets/walk.js` |
| App screens, light and dark | `tools/app_captures.mjs` with the app running, then `tools/stills.py` |
| The messaging: positioning, the old way, the three pillars | `site.config.mjs` |
| The link-preview picture | `node tools/share_picture.mjs`, with the dev server running |

The build also makes the sitemap (with pictures), robots.txt, llms.txt, llms-full.txt (the words of every page in one file, for AI assistants), link previews, captions and structured data. "Last changed" dates move only when a page's words change (`data/dates.json`).

## What the build refuses

A college's name, a price, the word "free", a guarantee, filler words, the name spelled any way but WePrepare, a figure with no source, a comparison cell with no evidence, a broken link, a picture with no size or description, a room picture under 5K (8K for the opening view), a feature picture or an app screen under 4K, a page more than three clicks from home.

## Checking it

With the dev server running:

| | |
|---|---|
| `node tools/vitals.mjs` | How fast and steady the main pages are on a phone over 4G and on a laptop. Fails if one misses Google's limits. |
| `node tools/smooth.mjs light` | Scrolls the home page with a mouse wheel and times every frame. Also `dark`. |
| `node tools/crawlers.mjs` | Reads the live site as Google, Bing, ChatGPT, Claude, Perplexity and others do, and says who can't. |
| `node tools/tell_search.mjs` | Tells Bing and the engines that share with it which pages are new or changed. Google needs the sitemap submitted once, in Search Console. |
| `node tools/look.mjs http://localhost:4180/students/ shots` | Photographs a page in both themes, on desktop and phone. |

On 8 December 2026: the main content of every page tested appeared within 1.5 seconds on a phone over 4G, nothing on the page moved while loading, and 21 of 22 runs of the walk on a laptop with built-in graphics had no frame over 18 ms (16.7 ms is 60 frames a second). In six runs over the rest of the home page, with its sliding pictures and colours, three had no late frame and three had one, out of about 1,200 each. The home page was also checked in Firefox, in Safari's engine, with reduced motion and without JavaScript, and every page on a phone and a tablet.

## The full-size pictures

The renders and app captures are too big for the repository: Render would download them for every update. They are attached to two releases. [Full-size pictures, 8 December 2026](https://github.com/WePrepare/WePrepare_Webpage/releases/tag/pictures-2026-12-08) has the room and the app screens (four zip files, 280 MB). [Feature pictures, 8 December 2026](https://github.com/WePrepare/WePrepare_Webpage/releases/tag/feature-pictures-2026-12-08) has the still lifes. To work on them, unpack everything into `tools/masters/`, which then has the folders `room`, `app` and `feature`:

```bash
gh release download pictures-2026-12-08 --dir tools/masters
gh release download feature-pictures-2026-12-08 --dir tools/masters
```

`python tools/stills.py tools/masters` then makes every web size again in a few minutes, or add names (`goal resume`) to do only those. Rendering the room from nothing takes about three hours, and the feature pictures about an hour and a half. After a new render, make a new release with the new files.

## Before it goes public

**In the app** (the site sends people there)
- [ ] The sign-in page still says "AI Interviewer", and asks for a "College email" although any address works.
- [ ] Its dark mode is broken: the page stays light behind a dark form.
- [ ] Sign-in exists only in the development server, so it has to run on a real one.
- [ ] "Delete everything" doesn't remove interview answers and notes. `/your-data/` says so; change that page when it's fixed.
- [ ] Students from a college whose courses aren't loaded can't add a course, so they can't do a viva. `/rounds/course-viva/` says so.

**Decisions**
- [ ] The domain, and where the site is hosted.
- [ ] What to say about price. The site says none is published yet.
- [ ] A team email address in place of personal ones.
- [ ] When the site gets its own domain, send the old address there, and submit the new sitemap.
- [ ] Who rechecks the comparison, and whether pages carry a founder's name as author.

**Content still to come from the team**
- [ ] A one-line bio for each co-founder (`site.config.mjs`). Until then pages are signed "the WePrepare team", and the build warns.
- [ ] Which founder signs which page, if pages are to carry a named author.
- [ ] The placement vocabulary (TPO, drives, mass recruiters) checked with placement officers, and situations in their own words from the first pilot interviews.
- [ ] The four clips have to be recorded again before paid use: their 3D heads are licensed for non-commercial use only. Record them once, at 4K, when the app has its final faces (today they are 1440 × 900). The story on the home page then follows the new exchange. The room itself is fine: our own render of public-domain models.

**Checks**
- [ ] A privacy policy. `/your-data/` promises one, and the providers' training terms, before the first college starts.
- [ ] Each founder has read the pages about them.
