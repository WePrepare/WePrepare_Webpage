# WePrepare website: design

## Brief

1. **Who:** a student with placements coming; second, the person who runs the placement cell.
2. **Situation:** they have never sat in front of a panel, and the first one counts.
3. **What they should do:** try an interview (the app's sign-in page). Colleges: write to us.
4. **What they should feel:** the quiet of the room just before it starts.
5. **Real material:** one recorded argument about a hash map, the notes it produced, four short clips, the app's own screens.
6. **Never:** prices, placement promises, a college's name, invented users, faked screens.
7. **Referrals** (the team's decision, 22 December 2026): students who prepare hardest and rank at the top get help landing referrals at top MNCs. A referral is offered; an offer letter never is.

## The idea

**You walk into the interview room and sit down.**

Scrolling walks you in from the door, past your chair and into it, then down to the sheet of paper on the table. On that sheet, a real question is asked, a student gets it wrong, and the interviewer doesn't let it go. The rest of the site is what happens next, set quietly.

**Light is the morning. Dark is the same room at night, under the lamp.** Same camera, two renders.

The first version (2026-12-07, morning) had flat green grounds, heavy wide type and cut-out faces. It was loud everywhere, so nothing stood out. It was thrown away the same day.

## The gap and the path

Straight after the walk: the problem (“College knowledge vs. industry expectations”), the promise (“Academically qualified → industry ready”) and five tickets hanging from one line, from where a student is to the first offer letter. The milestones live in `data/journey.mjs`, and the app's first-run Welcome walks a new student through the same five, so change both together.

## Placement

These matter more than any picture.

- **One thought per screen.** The first screen is the headline, the room, and six words saying what this is. The explanation and the buttons wait in a thin band below the walk.
- **Two widths only.** The outer one (1344px) for pictures and bands; the inner one (1120px) for reading.
- **A section is a thin heading column and a ruled content column.** The heading stays while the rows pass.
- **Lists are hairline rows, or one box divided into cells.** Never a grid of separate cards.
- **Very large against very small.** Light 112px against 15px. Nothing in between is loud.
- **Air.** 140px above and below a section.
- **The page takes the colour of what you are looking at.** Each feature has a tone, and the whole page turns to it while that feature is in the middle of the screen. Between chapters it goes back to paper, so the colour stays an event.
- **Three ways to lay out pictures, never two the same in a row:** pictures that slide over one another beside their words (before an interview), a wall of six (the rounds), and pictures that run off the edge of the screen, left then right (afterwards).

## Type

**Albert Sans** for the site: 300 for headings, 400 for text, 500 for buttons. **Newsreader** for anything a person says out loud. If it is in the serif, somebody said it.

| | Size | Weight |
|---|---|---|
| First headline | 48 to 116px | 300 |
| Page heading | 42 to 76px | 300 |
| Section heading | 30 to 44px | 300 |
| Row heading | 21px | 400 |
| Text | 16px, 15px beside a heading | 400 |
| Small | 14px, captions 13px | 400 |

## Colour

| Token | Morning | Night | Job |
|---|---|---|---|
| `--ground` | `#f5f4ef` | `#0c1110` | The page |
| `--ground-2` | `#ebe9e0` | `#111817` | Every second band |
| `--sheet` | `#fbfaf7` | `#161e1c` | Boxes |
| `--night` | `#0f1614` | `#070b0a` | Slabs, the close, the footer |
| `--ink`, `--ink-2` | `#171c1a`, `#5a625d` | `#eceee8`, `#9da8a2` | Text |
| `--accent` | `#1f5c49` | `#a3d3b8` | Small labels and hover, nothing large |
| `--said` | `#cdeed5` | `#1d4a39` | Behind a student's own words, and nowhere else |

The green lives in the room's walls.

**Tones.** Sixteen colours, each with a pale morning and a deep night version, are listed at “the page changes colour” in `site.css`. A feature names one in `data/features.mjs`, and it is a lighter or darker version of the ground in that feature's picture. Every page also opens on one. The text colours on tones are darker than on paper: the lowest contrast in either theme is 5.7 to 1.

## Pictures

Every picture is ultra HD at the source, and each screen downloads only the size it needs.

| Picture | Source | Smallest allowed |
|---|---|---|
| The room from the door, the opening view | Blender render, 7680 × 4320 | 7680 wide |
| Five more viewpoints on the walk, and the panel's side | Blender renders, 5120 × 2880 | 5120 wide |
| Fifteen feature pictures and the waiting chairs, morning and night | Blender renders, 3840 × 2560 | 3840 wide |
| App screens | Real captures at 5–6× screen resolution | 3840 wide |

`tools/stills.py` writes each in widths from 960 up to its own size, never above it, and lists them in `src/assets/pictures.json`. The build refuses a picture under its minimum, a srcset that names a missing file, and light and dark versions of different sizes. In the walk, no desktop screen gets a still under 4K; phones get 2560. WebP quality is 86–92: checked at 100% against the masters, lower settings smoothed away the plaster and wood grain. The night pictures, the sheet of paper and all the feature pictures get a trace of film grain first, because compression turns their soft gradients into steps.

The morning stills are graded once: paper and name cards, which the renderer leaves grey, become a warm near-white. Nothing else in the picture changes.

The four clips are the exception: real screen recordings at 1440 × 900. Making them 4K means recording new sessions; enlarging them would only blur them.

### The feature pictures

One still life for each thing WePrepare does: one idea, one group of objects, one colour, and words you can read in it. “How did you measure this?” beside a resume line says more than an icon of a resume. Only one is abstract, the pegs for the communication coach, and it has labels.

- **What is written in them is true or plainly an example.** The resume line, the map's stops, the notes and the report come from the sample student's account in the app. The code and the job advert were written for the picture. No company or college is named.
- **Morning sun comes through a window and night is a lamp,** as in the room, so they belong to the same place.
- **They are made of real things:** a brass compass, a school chair, an old laptop. All are public domain, from Poly Haven.
- `tools/feature_assets.py` fetches them, `tools/feature_prints.py` makes everything printed or written, `tools/feature_scenes.py` builds and renders. Each renders in about six minutes.

## Motion

Calm and exact; nothing bounces. Only transforms, opacity and canvas drawing move, so the graphics card does the work.

- **Scrolling** is smoothed with Lenis on wheels and trackpads. Touch keeps its own.
- **The walk is a real camera move, not a zoom.** Six stills were taken on the way from the door to the paper. Each is laid over the shape of the room as that viewpoint sees it, and one camera travels along the path, so near things pass faster than far ones. Between two viewpoints both are drawn, and each is used where it knows best. Your chair is a separate picture, taken from four points because you pass so close to it, with the room complete behind it. It is drawn with WebGL 2 in `src/assets/walk.js`, where the method is explained.
- **Why not a video:** the first walk was 61 frames at 1440 × 810, soft on a good screen and stepped when you scrolled slowly. Enough 4K frames would be about 20 MB for each theme. The stills and shapes are 3 to 4 MB for a theme on a laptop and about half that on a phone, stay sharp, and have every position in between. The first screen needs only the first still.
- **The page's colour** changes by laying a full-screen sheet of the new colour over the old one and fading it in. Animating the body's background instead would repaint every word on the screen.
- **The sliding pictures** are only `position: sticky`. Where the browser can tie an animation to the scroll, the picture underneath also steps back a little, and others drift inside their frames. These are transforms, run without the page's script.
- **A picture you click** grows into the top of the page it opens, in browsers that can do that between pages.
- **The path** on the home page is five tickets on one line. The line runs across and each ticket flips down from it, once; the last one catches a shine. The three cards under the old way rise in turn, then their tags are stamped on.
- **Lines** arrive and leave on their own clock (opacity and a short rise), so a fast scroll never leaves one half-drawn.
- **Clips** show our own play button. The browser's control bar covers the picture, and takes over once the clip plays.
- **Switching theme** first fetches and decodes the other theme's pictures on screen, then cross-fades.
- **Questions** open to their height smoothly where the browser supports it.
- **Data saver, no WebGL 2, or no script** shows the still room and every line of the sheet as a plain page. The system's reduced-motion setting no longer turns motion off: the site moves the same for everyone (the owner, 22 December 2026).

**How smooth:** `node tools/smooth.mjs light` (or `dark`) scrolls the home page with a mouse wheel and times every frame. On 8 December 2026, on a laptop's built-in graphics (Intel Iris Xe, 1440 × 900, 18 runs at 2× and 4 at 1×, both themes), 21 of 22 runs of the walk had no frame over 18 ms; the other had two slow ones. 16.7 ms is 60 frames a second. The card itself spends about 9 ms on a frame. While you move, the room is drawn with at most two million pixels; when the camera settles, at the screen's full resolution. A slower computer gets fewer pixels in motion.

**Found to drop frames, so don't bring them back:** `backdrop-filter` on the header, the browser's own video controls while scrolling past, drawing very large images on a 2D canvas, see-through layers over the moving canvas (the shade behind the words is drawn with the room for this reason), and buffers larger than what is drawn into them.

## The room

`tools/room_assets.py` and `tools/room_assets_2k.py` fetch the furniture, floor, wall and sky (Poly Haven, public domain). `tools/room_scene.py` builds the scene in Blender, renders the stills and measures the shapes; the jobs to run are listed at its top. `tools/stills.py` turns all of it into web pictures. The names on the cards are three of the app's interviewers.

The stills and the shapes have to come from the same scene. If a camera, a chair or the table moves, make both again.
