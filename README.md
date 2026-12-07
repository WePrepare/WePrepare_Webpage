# WePrepare Webpage

The public site, separate from the app. 18 static pages, light and dark, no packages to install. "Try an interview" goes to the app's sign-in page.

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
| The room, morning and night | `tools/room_scene.py` in Blender, then `tools/walk.py` |
| App screens, light and dark | `tools/pictures.py` |
| The link-preview picture | `node tools/share_picture.mjs`, with the dev server running |

The build also makes the sitemap, robots.txt, llms.txt, link previews, captions and structured data. "Last changed" dates move only when a page's words change (`data/dates.json`).

## What the build refuses

A college's name, a price, the word "free", a guarantee, filler words, the name spelled any way but WePrepare, a figure with no source, a comparison cell with no evidence, a broken link, a picture with no size or description, a page more than three clicks from home.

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

**Checks**
- [ ] A privacy policy. `/your-data/` promises one, and the providers' training terms, before the first college starts.
- [ ] The clips show 3D heads made with models licensed for non-commercial use. Replace the clips or the heads before paid use. The room itself is fine: our own render of public-domain models.
- [ ] Each founder has read the pages about them.
