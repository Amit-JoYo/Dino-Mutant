# דִּינוֹ-מוּטַנְט (Dino Mutant)

A free, offline-first Hebrew learning game for early 2nd graders. Instead of timers and grinding, dinosaurs are earned by solving math puzzles and reading school stories aloud, word by word.

**Play:** https://amit-joyo.github.io/Dino-Mutant/ (a menu with all the games; Dino Mutant itself is at `/dino/`)

No ads, no purchases, no accounts. Progress stays on the device (`localStorage`). The only optional exception is class sharing, which a parent has to turn on and which shares just a first name and up to 3 chosen dinos (see below).

## Features

- **Lab (מַעְבָּדָה):** procedural 2nd-grade puzzles with full nikud: bridging 10, tens and units, missing addend, word problems, adding and subtracting to 100 with regrouping, comparing, even and odd, number line, skip counting, two-step problems, Hebrew grammar, look-alike words, words without nikud, sentence order and word practice. Each kind adapts to her (3 levels, stored in `state.skill`). Multiplication, division and numbers to 1,000 are locked until a parent turns them on. A 🎯 daily mission picks 3 puzzles from her weakest kinds. Includes a drag-and-drop egg counting board and text-to-speech (he-IL).
- **Reading (קְרִיאָה):** karaoke-style reading, word by word, with a highlighted active word, per-word and per-paragraph read-aloud, and an optional microphone check. Each paragraph earns DNA and a small dino upgrade; finishing a story unlocks that story's own legendary dino (shown on its card). Reading a finished story again earns a small daily bonus and an egg; eggs hatch after an hour into baby dinos that can be dressed, and a dino whose 3 babies have all hatched evolves into a "מֵגָה" form.
- **Writing (✍️ כְּתִיבָה):** trace the 27 Hebrew letters (including final letters) in print (דַּפּוּס) or handwriting (כְּתַב יָד) style with a finger, stylus or mouse, in three steps: a bold guide, a faint guide, then from memory. Letters are taught in the school stroke order (numbered start points, arrows, a written description and a ▶️ demonstration). The app checks the tracing automatically; each good tracing earns DNA, each letter has 3 stars, and the third star gives a dino upgrade.
- **Brick Lab (מַעְבַּדַּת הַלְּבֵנִים):** a separate app in `brick-lab/` (prototype): orders that teach shapes, clock reading, bar graphs, measuring in cm and float or sink, a free brick sandbox that grows as orders are finished, and brick creatures to collect.
- **Wordlings (English):** a separate app in [`wordlings/`](wordlings/README.md) for a first reader who understands spoken English: creatures ask for things out loud and she taps the right picture to catch them.
- **Trail (מַסָּע):** a side-scrolling expedition with 3 obstacles per trip. Clear each with the dino's special ability or by solving a puzzle.
- **World (הָעוֹלָם):** the whole herd lives on a big scrollable map: the meadow, plus a town where she spends DNA to build a house, park, restaurant, farm, pool, school, library, hospital, mall, cinema, fire station and museum. Each building costs one short builder's maths question. Tap a building to go inside: build rooms (bedroom, kitchen, classroom, chicken coop, and more), upgrade them to ⭐⭐⭐ and add floors. Put dinos into rooms: they walk into the building, do the room's activity, and the room looks after their needs (a bedroom refills energy, a kitchen food) even while the app is closed. Each building also has something to do: school lessons (a Lab puzzle), a shop till where she pays the exact price with coins, a farm that sends eggs and milk to the restaurant, an egg room that hatches eggs sooner, fire rescues, a library where dinos listen while she reads, and a museum of dino facts. ⭐ Town stars open more lots, and 🌷 decorations can be placed anywhere on the grass. There's a mini-map and a 🏡 button to get back to the meadow. Dinos wander, eat, play, sleep, splash, visit each other and stroll into town, with day and night following the device clock. Tap a dino to feed, play, put to sleep, wash, hug, rename, or dress it. Needs decay slowly but never drop below a floor, so dinos get sad but never die.
- **Dress-up:** 63 items in 6 slots (hats, clothes, glasses, neck, back, tail), bought with DNA.
- **My Park (הַגַּן שֶׁלִּי):** 16 dino species, each with a legendary version, plus a shop for new ones. A story marked `"builder": true` instead unlocks the **Dino Workshop (מִפְעַל הַדִּינוֹזָאוּרִים)**, where the kid builds her own dino (body, neck, head, front and back legs, hands, tail, back, horns, pattern, and colours for the whole dino or for each part).
- **Picture cards:** share a dino card or a progress card to WhatsApp as an image.
- **Parent mode (מַצַּב הוֹרִים):** behind a small multiplication gate. Paste, edit and delete stories from school, set custom practice words, see her **statistics** (📊), or reset progress.
- **Statistics (parent mode only):** the game records, on the device only, which questions she got wrong (and what she answered), how long a paragraph took to read, the words she lingered on or asked to hear, which letters she traced wrong and why, and how long she plays. The parent screen shows the last 7 or 30 days, can copy a text summary, and can clear it. She never sees it; it is not part of class sharing.
- **Class sharing (optional, off by default):** with Firebase configured, a parent can enable it, join a class by code with the child's first name, choose up to 3 dinos to show, and delete all online data at any time. Classmates' dinos then visit in a "הַכִּתָּה" view of the World tab, where kids can send emoji reactions and gift a copy of a dino (one a day). Only a first name and the chosen dinos are shared: no chat, pictures or personal details. The owner manages classes and names from `admin.html`. See `plan.md` section 8 for setup.

## Release notes

Latest changes, newest first. The full history, with technical details, is in [CHANGELOG.md](CHANGELOG.md).

- **2026-12-04: Questions that do not run out.** Brick Lab builds many questions from random parts (materials, distances, numbers, pictures) and never shows the same question again soon.
- **2026-12-04: Much more variety in Brick Lab orders.** Light and shadow, floating, solid/liquid/gas, clock, graphs, measuring and shapes now have many question types each; every round plays three different ones and avoids the ones she just saw.
- **2026-12-03: Full-screen worlds and a joystick for Wordlings.** Brick Lab's play mode now fills the whole screen, the first-person hands are small, and Wordlings is walked with a joystick like Brick Lab.
- **2026-12-03: A closet for the minifigure 🎽.** Dress her minifigure with hats, faces, shirts, trousers, capes and wings, bought with 🔩 studs. Studs come from finished orders, apples in the world, and the factory. Try things on first, then buy.
- **2026-12-03: Bigger worlds and hands.** Boards up to 96×96 studs, and in first person you now see your hands, which swing when you open a door or shake a tree.
- **2026-12-03: Walk through your world.** After building, ▶️ lets the minifigure walk around the world she built, in third or first person: jump onto bricks, climb ramps, open doors, shake apples from trees and switch on the night with a lamp. Works with a touch joystick or the keyboard.
- **2026-12-02: A bigger 3D brick box.** A bigger board (up to 32×32), five grounds, and 36 parts: bricks, plates, tiles, slopes, roofs, an arch, round parts, windows with glass, doors, wheels, trees and lamps, all in four turns. Finished orders open new parts.
- **2026-12-02: Brick Lab in 3D, and choose what to build.** The brick box is now real 3D: turn the view with a finger, stack bricks into towers, houses and bridges, with shadows. In the factory she chooses what to build (a car, a rocket, a boat or a robot); every finished order makes a part, she bolts them on, and then the car drives, the rocket launches, the boat sails or the robot dances.
- **2026-12-02: Brick Lab factory 🏭.** The brick creatures now work in a factory: she puts them at a press (makes bricks) or an assembler (builds houses, cars, bridges, rockets and castles), customers pay in studs, and the studs buy more machines and upgrades. Every job is a small maths question (adding rounds of bricks, subtracting what is used).
- **2026-12-02: One parent screen for all three games.** On the menu page, 🔒 (with the multiplication gate) shows what she practised in Dino Mutant, Brick Lab and Wordlings over the last 7 or 30 days: mistakes, slow words, hard letters and English words, and a text summary to copy. Stays on the device.
- **2026-12-02: Nicer graphics.** The games menu, Brick Lab (shiny moulded bricks, brick creatures with faces, a bubbling water tank, confetti) and the lab puzzle buttons (now in groups) have a fresh look.
- **2026-12-02: A bigger lab, matching the 2nd-grade goals.** New puzzles in the DNA lab: adding and subtracting up to 100 (with regrouping), bigger or smaller (< > =), even and odd, the number line, skip counting, two-step word problems, and Hebrew grammar (plural, feminine, past/present/future), look-alike words (פַּח/פַּךְ), words without nikud and putting sentences in order. Difficulty follows her: harder after 5 right answers in a row, easier after 2 misses. Multiplication, division and numbers to 1,000 are there too, but hidden until a parent switches them on in parent mode.
- **2026-12-02: Daily mission 🎯.** Three puzzles a day (picked from what she finds hardest), with a small DNA bonus.
- **2026-12-02: Questions after stories, and spelling.** Some stories now ask 3 questions after the last paragraph. In ✍️ writing there is a new 🔤 game: she hears a word and builds it from letter tiles.
- **2026-12-02: Brick Lab grows.** New orders: light and shadow, and solid, liquid or gas. Brick Lab has its own parent screen (🔒), and the Dino Mutant parent statistics show both games.
- **2026-12-02: One link for all the games.** The site now opens a small menu with Dino Mutant, Wordlings and the new Brick Lab. Dino Mutant moved to `/dino/`; her saved progress is untouched. A 🏠 button in each game goes back to the menu. Installed copies show the menu from the second launch after the update.
- **2026-12-02: Brick Lab (מַעְבַּדַּת הַלְּבֵנִים), new.** A geometry and science game: shapes (count sides and corners, build shapes on a peg board), reading a clock (full and half hours), reading a bar graph, measuring in centimetres, and float or sink. A brick sandbox and brick creatures are earned from finished orders.
- **2026-12-02: Statistics for parents** (parent mode 🔒 → 📊, only on the device, never shown to the child): the questions she gets wrong, how long reading takes and which words are slow, letters that need practice, and playing time.
- **2026-12-02: Stories with reading levels.** A story can come in 3 levels (easy, medium, challenging); the new story "מַעֲשֶׂה בְּסְבִיבוֹן שֶׁאִבֵּד אוֹת" has all three.
- **2026-11-22: Wordlings.** A new English game for a first reader, in its own app: [Wordlings](https://amit-joyo.github.io/Dino-Mutant/wordlings/). Creatures ask for things out loud, she taps the right picture and catches them.
- **2026-11-22: Hebrew writing, with stroke order.** A new ✍️ כְּתִיבָה tab: trace all 27 letters in print or handwriting, with numbered start points, arrows, a written description and a ▶️ demonstration of the right stroke order. The order is taught, not yet enforced.
- **2026-11-22: Colours for each part of a built dino**, and a new story, "טְרֶמְפּ עַל מַטְאֲטֵא".
- **2026-11-19: Dino Workshop.** Some stories give a build instead of a legendary dino: she designs her own dino.
- **2026-10-25: Dino Town.** A big world map where she builds houses and shops, furnishes rooms and sends dinos inside.
- **2026-10-19: Class sharing** (optional, off by default) and dress-up.

## Run locally

It is plain HTML, CSS and JavaScript with no build step. Serve the folder with any static server:

```
npx http-server -p 8080
```

Then open http://localhost:8080 (the games menu), http://localhost:8080/dino/ (Dino Mutant) or http://localhost:8080/wordlings/. The service worker only registers over http(s), not `file://`. Class sharing and `admin.html` also need http(s).

## Class sharing setup (optional)

Class sharing is off until a Firebase config is present in `dino/js/firebase-config.js`. Everything else works without it. To set it up on your own Firebase project (free Spark plan):

1. Create a Firebase project, enable **Anonymous** and **Google** sign-in, and create a Firestore database.
2. Add your site's domain under Authentication → Settings → Authorized domains. If you restrict the API key, allow `https://<your-project>.firebaseapp.com/*` as well as your site.
3. Paste the web app config into `dino/js/firebase-config.js` and bump `CACHE` in `dino/sw.js`.
4. Publish `firestore.rules` (Firestore → Rules).
5. Open `dino/admin.html`, sign in with Google, copy the uid it shows and create a document `admins/<uid>` in Firestore. Then create a class and post its code to parents.

If a phone cannot connect, open `dino/diag.html` and run the step-by-step test. Full design and limits are in `plan.md` section 8.

## Adding stories

Add entries to `dino/stories.json`. Each needs an `id`, a `title`, and either `text` (one paragraph per line) or a `paragraphs` array. Use full nikud. Each paragraph read earns DNA, so keep paragraphs to one or two sentences. Optional `legend` is the species id whose legendary dino the story unlocks: `trex`, `brachio`, `trike`, `ptero`, `stego`, `anky`, `raptor`, `para`, `spino`, `plesio`, `compy`, `igua`, `diplo`, `dilo`, `pachy` or `ovi`. Stories without it unlock the next missing legendary. Optional `"builder": true` makes the story give a build in the Dino Workshop (the kid designs her own dino) instead of a legendary. Stories are fetched network-first, so new ones appear without an app update.

A story can come in several reading levels: use `"levels": [[...], [...], [...]]` (easiest first, one paragraph list per level) instead of `paragraphs`. Opening such a story asks which level to read and suggests the next one up after each level she finishes; the prize is still earned once per story.

A story can also have comprehension questions: `"questions": [{ "q": "…?", "o": ["right answer", "wrong", "wrong"] }, …]`. The first option is the right one (the app shuffles them). They are asked after the last paragraph; first-try answers earn 2 DNA the first time through.

## Adding Brick Lab questions

The question banks are plain lists in `brick-lab/js/orders-more.js` (the float objects are `OBJECTS` in `brick-lab/js/orders.js`). Add an entry, use full nikud, bump `CACHE` in `brick-lab/sw.js` and push. The game never repeats a question soon, so a longer list is simply seen less often.

| Bank | Entry format |
| --- | --- |
| `LIGHT_FACTS`, `BOATS`, `FLOAT_FACTS`, `CHANGES`, `CLOCK_FACTS` | `['question', 'right answer', ['wrong', 'wrong'], 'explanation shown after a right answer']` |
| `OPAQUE`, `CLEAR`, `SOURCES`, `NOT_SOURCES`, `SMALL`, `BIG`, `THEMES` | `['emoji', 'name']` |
| `SILHOUETTES`, `SOLID_THINGS` | a single emoji or word |
| `MATTER` | `{ e: emoji, n: name, s: 'solid' \| 'liquid' \| 'gas' }` |
| `MATERIALS` | `{ n: name, m: 'made-of form', e: emoji, f: true if it floats }` |
| `SUBSTANCES` | `{ e: emoji, names: [solid name, liquid name, gas name] }` (two names if it has no gas) |
| `OBJECTS` (orders.js) | `{ e: emoji, name, floats: true \| false, why: 'explanation' }` |

A new kind of question is a function added to `V.<order>.<name>` (see the existing ones); it is picked automatically. If it uses a new `t` name, add a label for it in `TASK_NAMES` in `brick-lab/js/stats-view.js` so the parent screen shows it.

## Project layout

The root is a small games menu; each game is a separate app in its own folder with its own service worker and manifest:

| Path | Purpose |
|---|---|
| `index.html`, `css/menu.css`, `js/parent.js`, `sw.js`, `manifest.json` | The games menu and the parent screen for all three games |
| `wordlings/` | Wordlings, the English game |
| `brick-lab/` | Brick Lab: `js/orders.js` (the orders) with `js/orders-more.js` (more task types for light, floating, states, clock, measuring), `js/sandbox3d.js` (3D brick box, three.js in `vendor/`) with `js/parts3d.js` (the 36 parts), `js/play3d.js` (walk through the world), `js/figure3d.js` (the minifigure), `js/outfit.js` (the closet catalog) and `js/closet3d.js` (the closet screen), `js/sandbox.js` (flat fallback board), `js/factory.js` (machines, workers, customers), `js/project.js` (choose and build a car, rocket, boat or robot), `js/creatures.js`, `js/app.js` (progress, rewards, stats log), `js/stats-view.js` (parent screen), `js/main.js` (screens) |
| `dino/` | Dino Mutant; every file in the table below is inside this folder |
| `firestore.rules`, `firebase.json` | Class sharing rules for the Firebase console |
| `learning-plan.md` | Plan for the learning goals, statistics and the Brick Lab game |

Inside `dino/`:

| File | Purpose |
|---|---|
| `index.html`, `css/style.css` | UI, RTL layout, animations |
| `js/app.js` | State, tabs, lab, park, parent menu |
| `js/renderer.js` | SVG dino rigs (16 species) and animations |
| `js/wardrobe.js` | Dress-up items and where they attach to each species |
| `js/nursery.js` | Eggs, hatching, baby dinos and the Mega evolution |
| `js/builder.js` | Dino Workshop: the build-your-own-dino screen (story prize) |
| `js/world.js` | The world map, pet care and the class view |
| `js/town.js` | Town map layout (streets, lots, decorations, mini-map), the build flow and town save data |
| `js/town-data.js` | Building and room catalog (names, costs, activities, looks) and the SVG building fronts |
| `js/town-inside.js` | Inside a building: floors, building and upgrading rooms, adding floors, putting dinos in rooms |
| `js/town-fun.js` | What each building does: lessons, shop till, farm goods and meals, egg room, rescues, museum |
| `town-plan.md` | Dino Town design: what is built, what to check, and ideas for later |
| `js/share.js` | WhatsApp picture cards (canvas to PNG) |
| `js/cloud.js` | Class sharing: join, sync, classmates, reactions, gifts |
| `js/social.js` | Reaction and gift screens |
| `js/fsrest.js` | Small Firestore client over HTTPS |
| `js/firebase-config.js` | Firebase web config (not secret; empty = sharing off) |
| `admin.html`, `js/admin.js` | Owner-only class admin page |
| `diag.html`, `js/diag.js` | Connection self-test |
| `firestore.rules` | (root) Security rules to publish in the Firebase console |
| `js/puzzles.js`, `js/manipulatives.js` | Puzzle engine and widget (`Puzzles.register` adds kinds), egg counting board |
| `js/puzzles-math.js` | Maths kinds to 100, compare, even/odd, number line, skip counting, two-step problems, locked ×/÷ and hundreds; `Adapt` (per-kind difficulty) |
| `js/puzzles-he.js` | Hebrew kinds: grammar, look-alike words, words without nikud, sentence order |
| `js/mission.js` | The daily mission |
| `js/spelling.js` | Build a word from letter tiles (✍️ tab) |
| `js/reading.js` | Karaoke reader and rewards |
| `js/writing.js` | ✍️ Hebrew letter tracing (print and handwriting fonts) with an automatic check and stroke-order guidance |
| `js/write-strokes.js` | Stroke order (points, in writing order and direction) of every letter, for both styles |
| `js/expedition.js` | Trail mode |
| `js/stats.js` | Learning statistics (kept on the device, parent mode only): puzzle answers and mistakes, reading time per paragraph and slow words, letter tracing results, playing time |
| `sw.js`, `manifest.json` | Offline cache and install-to-home-screen |

When changing cached files, bump `CACHE` in the game's own `sw.js` (`dino/sw.js`, `wordlings/sw.js`) so installed copies update. Each worker only deletes caches with its own prefix (`dino-app-`, `wordlings-`, `menu-`), so one game never wipes another's cache.

## Install on a phone

Open the link in Chrome on Android, then menu → **Add to Home screen**. After the first load it works offline.
