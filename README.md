# WePrepare Webpage

The public site, separate from the app. 22 static pages, light and dark, no packages to install. "Try an interview" goes to the app's sign-in page.

```bash
npm run dev      # http://localhost:4180, rebuilds when a file changes (Node 22+)
npm run build    # writes dist/
```

For a real build, give both addresses. The build stops if the sign-in address still points at your computer.

```bash
SITE_URL=https://your-domain APP_SIGNIN_URL=https://your-app/signin npm run build
```

Then put `dist/` on any static host. Tell the host to serve `404.html` for missing pages.

## Where things are

| To change | Edit |
|---|---|
| The name, headline, one description, sign-in address, founders | `site.config.mjs` |
| A page's words | its file in `src/pages/` |
| A number | `data/figures.mjs` (needs a source, method, limit and date) |
| The comparison | `data/compare.mjs` (each cell needs evidence, a date and an owner) |
| The recorded exchange, clips and captions | `data/story.mjs` |
| Colours, type, spacing | `src/assets/site.css`; the reasons are in `DESIGN.md` |
| The room, morning and night | `tools/room_scene.py` in Blender, then `tools/stills.py` |
| The walk into it: the path, the timing | `WALK` in `src/components.mjs`; how it is drawn is in `src/assets/walk.js` |
| App screens, light and dark | `tools/app_captures.mjs` with the app running, then `tools/stills.py` |
| The messaging: positioning, the old way, the three pillars | `site.config.mjs` |
| The link-preview picture | `node tools/share_picture.mjs`, with the dev server running |

The build also makes the sitemap, robots.txt, llms.txt, link previews, captions and structured data. "Last changed" dates move only when a page's words change (`data/dates.json`).

## What the build refuses

A college's name, a price, the word "free", a guarantee, filler words, the name spelled any way but WePrepare, a figure with no source, a comparison cell with no evidence, a broken link, a picture with no size or description, a room picture under 5K (8K for the opening view), an app screen under 4K, a page more than three clicks from home.

To check how smoothly it scrolls: `node tools/smooth.mjs light`, with the dev server running. To photograph a page in both themes, on desktop and phone: `node tools/look.mjs http://localhost:4180/students/ shots`.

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
- [ ] Whether to refuse crawlers that only collect AI training data. All are allowed today.
- [ ] Who rechecks the comparison, and whether pages carry a founder's name as author.

**Content still to come from the team**
- [ ] A one-line bio for each co-founder (`site.config.mjs`). Until then pages are signed "the WePrepare team", and the build warns.
- [ ] Which founder signs which page, if pages are to carry a named author.
- [ ] The placement vocabulary (TPO, drives, mass recruiters) checked with placement officers, and situations in their own words from the first pilot interviews.
- [ ] The four clips are 1440 × 900 recordings. For 4K, record new sessions; the story on the home page would then follow the new exchange.

**Checks**
- [ ] A privacy policy. `/your-data/` promises one, and the providers' training terms, before the first college starts.
- [ ] The clips show 3D heads made with models licensed for non-commercial use. Replace the clips or the heads before paid use. The room itself is fine: our own render of public-domain models.
- [ ] Each founder has read the pages about them.
