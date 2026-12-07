# WePrepare website: design

## Brief

1. **Who:** a student with placements coming; second, the person who runs the placement cell.
2. **Situation:** they have never sat in front of a panel, and the first one counts.
3. **What they should do:** try an interview (the app's sign-in page). Colleges: write to us.
4. **What they should feel:** the quiet of the room just before it starts.
5. **Real material:** one recorded argument about a hash map, the notes it produced, four short clips, the app's own screens.
6. **Never:** prices, placement promises, a college's name, invented users, faked screens.

## The idea

**You walk into the interview room and sit down.**

Scrolling moves you from the door to your chair, then down to the sheet of paper on the table. On that sheet, a real question is asked, a student gets it wrong, and the interviewer doesn't let it go. The rest of the site is what happens next, set quietly.

**Light is the morning. Dark is the same room at night, under the lamp.** Same camera, two renders.

The first version (2026-12-07, morning) had flat green grounds, heavy wide type and cut-out faces. It was loud everywhere, so nothing stood out. It was thrown away the same day.

## Placement

These matter more than any picture.

- **One thought per screen.** The first screen is the headline, the room, and six words saying what this is. The explanation and the buttons wait in a thin band below the walk.
- **Two widths only.** The outer one (1344px) for pictures and bands; the inner one (1120px) for reading.
- **A section is a thin heading column and a ruled content column.** The heading stays while the rows pass.
- **Lists are hairline rows, or one box divided into cells.** Never a grid of separate cards.
- **Very large against very small.** Light 112px against 15px. Nothing in between is loud.
- **Air.** 140px above and below a section.
- **Grounds change softly:** paper, a slightly darker paper, an inset dark slab for anything that plays, a full picture once.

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

The green lives in the room's walls. The page doesn't need to repeat it.

## Motion

The walk is the one authored moment. 61 frames a theme, drawn on a canvas and eased towards the scroll position. Below it, things arrive once with a short rise, and nothing that is already on screen is ever hidden.

With reduced motion, or no script, the walk is the still room with the headline, then the sheet as a plain page with every line on it.

## The room

`tools/room_assets.py` fetches the furniture, floor and wall (Poly Haven, public domain). `tools/room_scene.py` builds and renders it in Blender. `tools/walk.py` turns the frames into web pictures. The names on the cards are three of the app's interviewers.
