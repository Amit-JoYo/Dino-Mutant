# Learning plan: 2nd grade (Hanukkah milestone and beyond)

Status (2026-12-02): **everything in sections 2 to 5 is built** except the items under "Still open" below. Built: games menu, statistics (with Brick Lab included), math phase B (add/sub to 100, compare, even/odd, number line, skip counting, two-step problems, locked ×/÷ and hundreds, adaptive levels), Hebrew phase C (grammar, look-alike words, words without nikud, sentence order, story questions), phase D (spelling by ear), phase E (daily mission), and Brick Lab with 7 orders, sandbox, creatures and a parent screen. Source of the targets: the Ministry of Education 2nd-grade outline (via Gemini). Update this file as decisions change.

## Still open

- **Play-test with her** (cannot be done by the code). Watch for: do the new puzzles feel right at level 0 (does `add100` without regrouping feel too easy?), is the lab chip list too long, does she like the daily mission, can she use the peg board and the sandbox without help, are the Brick Lab read-aloud voices clear. Then use the parent statistics to see what she misses and adjust levels (`Adapt` thresholds in `js/puzzles-math.js`).
- **Name check:** a web search found a registered US trademark **BRICKLAB** (Brick24 GmbH, toy building blocks, class 28). Our app is free and non-commercial and its visible name is Hebrew (מַעְבַּדַּת הַלְּבֵנִים), but avoid promoting the English name "Brick Lab". If the app is ever published beyond the family, pick a different English name (the folder `brick-lab/` could be renamed) and do a proper trademark search.
- Hebrew words: the nikud in the new puzzle data should be read once by a Hebrew speaker (`js/puzzles-he.js`, `js/puzzles-math.js`, the `questions` in `stories.json`).
- Ideas not built: reading and writing tasks in the daily mission, Brick Lab creatures shown inside Dino Mutant. (Done: the combined parent screen on the menu, for all three games.)
- **Factory ideas for later:** more things to choose from (a train, a plane, a castle), the 3D board as a place to put finished projects, a painter machine (colours and the colour words), a packing line (multiplication: boxes of 5), a shop window that sells to the creatures, a workers' break room (the creatures' moods), light and shadow or states of matter as machines (a furnace that melts, a lamp room).
- **Closet ideas for later:** shoes and hand items (a flag, a torch, a shovel, a balloon), hair colours, outfits that change how the creatures react, a wardrobe mirror with a photo to share, matching outfits for the brick creatures, seasonal items (a hat for Hanukkah), buying with a price she has to work out (change from a purchase as a maths question), and the minifigure shown on the Brick Lab menu card.
- **Play mode ideas for later:** brick creatures that walk around the world and live in her houses (and work in the factory), collecting studs or apples for the factory, a day and night cycle, doors that really close (a locked door with a key), a car she drives (the finished projects placed in the world and drivable), sounds (footsteps, doors), the world shown to a friend as a picture, and a "find the lost bricks" game that asks little maths questions at each house.
- **3D parts still missing** (real LEGO has hundreds): hinges and turntables, curved slopes, wedge plates, bars and clips (to hold a wheel on an axle), steps and stairs, fences, minifigure-sized people, a baseplate with a river or a road drawn on it, sticker-like printed tiles, transparent colours, and parts that can overhang (like a bridge deck on two columns, which today needs a support). Good next ones: stairs, fence, wedge plates, transparent colours, a car chassis with wheels that spin.

## Decisions so far

1. Plan first, then build in small phases.
2. **Science and geometry become a new, separate game** (own folder and PWA like `wordlings/`), possibly Lego-themed. Dino Mutant keeps Hebrew and arithmetic.
3. **Statistics are collected from now on and shown only in parent mode** (behind the multiplication gate). The child never sees them.

## 1. Where the game is vs. the 2nd-grade targets

| Area | Today | Gap |
|---|---|---|
| Add/sub within 20 | Lab `bridge` | none |
| Place value to 100 | Lab `tens` | number line, even/odd, compare, skip counting |
| Add/sub within 100 with regrouping | not covered (only to ~20) | **biggest math gap**, a core goal around Hanukkah |
| Word problems | `story`, builder questions (one step) | two-step problems |
| Multiplication/division, numbers to 1,000 | tiny × in builder questions | keep as locked "second half of the year" level |
| Fluent reading with nikud | karaoke reader, 3-level stories | measure fluency; re-read goals |
| Unvocalized high-frequency words | none | match nikud and plain words |
| Comprehension | none | questions after a story (who/what/why, order of events) |
| Writing | letter tracing, print and ktav | write words, dictation, build a sentence |
| Grammar and spelling | none | singular/plural, masculine/feminine, tenses, homophones (פך/פח) |
| Geometry, time, bar graphs, science | none | **new game (section 3)** |

## 2. Dino Mutant: next phases

**Phase A, statistics (do first, so every later feature is measured).** See section 4.

**Phase B, math core.** New `puzzles.js` kinds: `add100`, `sub100` (with regrouping, tens/ones board in `manipulatives.js`), `compare`, `evenodd`, `numberline`, `story2`. Adaptive difficulty: up after 5 right in a row, down after 2 misses, driven by the stats from Phase A.

**Phase C, Hebrew language lab.** Kinds: `grammar` (plural, gender, tense), `homophone`, `unvocal`, `order` (sequence sentences). Comprehension questions per story (optional `questions` array in `stories.json`, shown after the last paragraph).

**Phase D, writing words.** From letters to whole words: hear a word, build it from letter tiles, then trace or write it; short dictation.

**Phase E, daily mission.** 3 mixed tasks a day picked from her weak spots (from the stats), small DNA bonus. No timers, no streak pressure.

## 3. New game: science and geometry (**Brick Lab**, bricks theme)

Theme: a generic "bricks" look with our own art. No LEGO name, logo or official art.

Name: **Brick Lab** (chosen by the owner, 2026-12-02), a sibling of the DNA lab. PolyBricks was dropped because a Steam game "Poly Bricks" (Dry Cactus, 2026) already exists. Still do a quick trademark search for "Brick Lab" before publishing (it is a common phrase). Hebrew display name could be "מַעְבַּדַּת הַלְּבֵנִים", with `brick-lab/` as the folder and app id.
- Other ideas kept in reserve: Bricklings (matches Wordlings), Brickville.

Idea: she builds with bricks, and each build step is a small lesson.

- **Geometry:** build shapes from bricks (count sides and vertices of polygons), sort 3D solids (cube, ball, cylinder, cone), measure a brick tower in cm and m, read a clock (hour, half hour) to open a "shop", bar graphs of bricks sold.
- **Science:** states of matter (sort solid/liquid/gas), floating and sinking (drop bricks and objects in water, predict first), light and shadow (move a lamp, see the shadow grow), habitats.
- Same principles as Dino Mutant: offline, no ads, no accounts, no timers, full nikud, text-to-speech, rewards that are earned.
- Same stats events (section 4), written to its own store and shown in its own parent area. A single combined view can come later.

### Brick Lab design (agreed direction, details open)

**Loop:** order board, build, test, reward, next order. Every order is *predict, build or test, see why*. No timers.

**Building style (decided):** a mix. Early orders are **guided**: she picks pieces and places them where the order needs them, and the app checks. Between orders she has a **sandbox** (free brick box on the stud grid) to build anything. Sandbox time is a reward and a break, not graded. Guided orders unlock more sandbox bricks and colours, so the two feed each other.

**Link to Dino Mutant (decided):** none for now. Brick Lab has its **own creature collection** (brick creatures earned from orders) and its own progress. A link can be added later.

**Activities:** shapes (sides and corners, then 3D solids), measuring in cm and m, clock tower (hour and half hour), sales bar chart, float or sink, light and shadow, states of matter; locked later level: area as counting studs.

**Art and tech:** generic bricks with our own SVG art, a stud grid with snap, plain HTML/JS/SVG, full nikud, he-IL read-aloud on every task, offline PWA in `brick-lab/` with its own service worker and manifest (same pattern as `wordlings/`), own progress, same statistics events.

**First prototype (decided: a bit of both):** the workshop screen, the guided snap-to-grid board and the sandbox, plus **one geometry order** (shape: count sides and corners, or build a shape with a given number of sides) **and one science order** (float or sink with predict, test, explain). Then play-test with her before building more.

### Main menu (decided: the root `index.html` becomes the menu)

Reason (owner): one link to share instead of three. The root page picks the game: Dino Mutant, Wordlings, Brick Lab.

**Layout after the change**

```
/index.html, /sw.js, /manifest.json   tiny menu app (3 big cards, offline)
/dino/      Dino Mutant (moved: index.html, css/, js/, fonts/, stories.json, admin.html, diag.html, its own sw.js and manifest.json)
/wordlings/ unchanged
/brick-lab/ new
```

**Why it is safe**
- **Her progress carries over.** It lives in `localStorage` (key `dinoMutant.v1`, `js/app.js`), and the origin does not change, so the moved app finds it.
- **Her installed copy.** The old worker is `./sw.js` at the root. We replace that file with the menu's worker; the browser sees the changed file, installs it, and its `activate` step deletes the old `dino-mutant-v*` cache. Next launch the home-screen icon opens the menu, and one tap goes to `/dino/`, which registers its own worker with scope `/dino/` (`wordlings/` already works this way). Her old icon keeps working, it just starts at the menu. Installing Dino Mutant from `/dino/` gives a direct icon again.
- **Sub-app workers are not affected** by the root worker: a more specific scope wins, and the root worker should only cache the menu files.

**What to do, in order (one small change each, check after each)**
1. `git mv` the Dino Mutant files into `dino/`; fix the few absolute paths (service worker asset list uses `./`, so it moves as is); bump its cache name. Check it runs at `/dino/` with her existing save.
2. New root `index.html`, `css/menu.css`, `sw.js`, `manifest.json` (menu), reusing the existing icons. Cards link to `dino/`, `wordlings/` and later `brick-lab/`; a Brick Lab card shows "בקרוב" until it exists. Keep the root worker small so a bad update cannot break a game.
3. Add a "🏠 back to menu" link inside each game (small, in a corner; hidden when running as an installed single-game app is not needed, it is a plain link).
4. Update README (play link, project layout, run locally), `firebase.json` / `admin.html` paths if needed, and the class-sharing setup notes (authorized domain does not change; `admin.html` moves to `/dino/admin.html`).
5. Test: fresh visit, an old-cache visit (open the current app first, then the new build), offline after one visit, install from `/dino/`.

**Things to watch**
- Old links to `/admin.html` and `/diag.html` break (owner-only); update the notes.
- The class sharing and Firebase config are unaffected (same origin), but `js/firebase-config.js` moves with the app.
- Menu is plain: no stats, no personal data. A combined parent statistics view can come later, since all games share one origin.
- **Statistics across games:** each game keeps its own store; the same origin means a future menu parent view can read all of them.

## 4. Statistics (parent mode only)

Goal: see where she struggles and how she improves. Nothing leaves the device.

**Storage.** A separate `localStorage` key (for example `dinoMutantStats`), capped (about the last 2,000 events, plus daily roll-ups so old data is not lost). Kept apart from `App.state` so a normal save is not slowed down; "reset progress" clears it too. Not included in class sharing or cloud sync.

**Events (all timestamped):**

| Event | Fields |
|---|---|
| `puzzle` | time, kind (`bridge`, `tens`, ...), the question (for example `7+6`), her answer, right/wrong, number of wrong tries, hint used, seconds to answer |
| `word` (reading) | time, story id, level, word (plain, no nikud), skipped/heard/needed help, seconds on the word |
| `story` | time, story id, level, total seconds, number of words, words per minute, paragraphs re-read |
| `letter` (writing) | time, letter, style (print/hand), step (1-3), accepted or not, reason (missing/scribble/looks like another letter, and which one) |
| `session` | start, end, tab used (to see how long she plays and what she picks) |

Hook points already in the code: `Puzzles.mount` calls `onSolved(p, wrong)` and `onWrong` (`js/puzzles.js:371,379`), `reading.js` knows each word advance and the voice check, `writing.js` knows each accepted or rejected tracing. A single `Stats.log(type, data)` helper is called from those places.

**Parent view** (new section in the parent menu, `js/app.js` `renderParent`):

- Last 7 / 30 days: minutes played, puzzles solved, accuracy per skill, with a simple trend.
- Mistakes list: the exact question, how often, last time (for example "7+6: 4 mistakes, last Tuesday 18:20").
- Words that are slow or often skipped; letters that need most tries or are confused with another.
- Reading: average words per minute per story and level, with a line over time.
- Suggestion line ("practise: subtraction across 10, letters ר/ד"), and an export button (copy as text or CSV) so a parent can send it to the teacher. A "clear statistics" button.

**Privacy.** Never shown to the child, never uploaded, no names or free text beyond the content she answered.

## 5. Suggested order

1. Statistics (Phase A) and the parent view.
2. Math core (B), because it is the Hanukkah gap, now measurable.
3. Start the new science/geometry game with a small prototype (one geometry level and one science experiment) to try the Lego idea.
4. Hebrew lab (C), writing words (D), daily mission (E).

## 6. Open questions

- Final name of the new game: **Brick Lab** (decided; trademark check still pending).
- Textbook series: it matters for **math** (it sets the order of topics: Shvilim Plus, Hashbacha, Singapore). For **reading** it matters little, because the texts come from stories pasted in parent mode; the reading levels and the stats already follow whatever the class reads.
- Hard areas: she is not struggling, so nothing is urgent. The game should still work for other children, so difficulty is adaptive both ways: easier steps when a child misses, and harder or unlockable levels (multiplication, numbers to 1,000) when she is bored.

## 7. Decisions

- "Reset progress" also clears the statistics (one confirmation, wording says so).
- Statistics are a parent tool for any child, not only for a child who struggles.
