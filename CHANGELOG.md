# Changelog

## 2026-12-04: Question generators and no quick repeats

### Added
- **A question never comes back soon:** every task is built, then compared with the last 150 questions she saw (the question, the picture and the answers; stored in `BL.state.recentQ`). If it was shown recently it is generated again (up to 8 tries), so a repeat only happens when the whole bank is used up. This works for every order, old and new.
- **Generators**, which build questions from parts and numbers instead of a fixed list (`js/orders-more.js`):
  - 🌊 `combo`: thing × material (6 things × 8 materials), `size`: a big and a small piece of the same material (the material decides, not the size).
  - 🔦 `compare`: two lamp scenes with random distances (which shadow is bigger), `sunCompare`: two suns at random heights (which shadow is longer).
  - 🧊 `heat`: heat or cool water, chocolate, butter, wax or ice cream from a random starting state.
  - 📊 `picto`: a picture graph with 3 random pictures out of 12 and random counts, with 5 question types (count, most, least, how many more, together).
- Parent statistics know the new question names. Cache `brick-lab-v16`.

## 2026-12-04: Brick Lab orders: many more different questions

### Changed
- **Every order now has a pool of task types and a round plays three different ones**, so the same order no longer asks the same three questions. The ones she saw least recently come first (remembered in `BL.state.seen`), so the next round differs from the last.
- 🔦 **Light and shadow** was always the same three questions. Now 8 types: closer/further from the lamp (animated), opaque or see-through (16 items), what gives light by itself, which shadow belongs to this thing (12 black silhouettes), the sun high or low (long or short shadow, the shadow appears after she answers), which side the shadow falls, and a bank of 6 facts.
- 🧊 **Solid, liquid, gas:** 4 types (sort 17 materials, 10 "what happens when it gets hot or cold", odd one out, and properties such as "what can be poured").
- 🌊 **Float or sink:** 4 types (predict, which one floats or sinks, boats, why), 25 objects instead of 12. The prompt no longer glues "ל" onto the name ("לְלְבֵנָה").
- 🕒 **Clock:** read, pick the clock, time in 1 to 3 hours, in half an hour, and hands and minutes facts.
- 📊 **Graph:** 7 types (most, least, how many, how many more, two columns together, which is more, which colour sold exactly N).
- 📏 **Measuring:** read, difference, longest or shortest of three, two bricks together, centimetres or metres.
- 📐 **Shapes:** counting, naming, and picking the shape with N corners, then building (a hexagon was added; 7 and 8 corners were added to counting).
- New code is in `js/orders-more.js` (the old tasks stay in `js/orders.js`). The parent statistics know the new task names. Cache `brick-lab-v15`.

## 2026-12-03: Full-screen play mode, smaller hands, joystick in Wordlings

### Changed
- **Brick Lab play mode fills the whole screen** (portrait and landscape): the world is no longer a square box under the title. The renderer follows the real window size and aspect ratio (it also follows when the phone is rotated), the controls and buttons keep clear of notches and home bars, and leaving play mode brings the builder back as before.
- **First-person hands are much smaller:** two small hands peek in from the bottom corners instead of two big blocks covering the middle. They still sway, lift on jump and swing on use.
- **Wordlings now has a joystick instead of the four arrow buttons.** Drag the knob in the direction she wants to walk (the stronger direction wins, a small dead zone in the centre means no move); letting go stops. Arrow keys and WASD still work on a PC.
- Caches `brick-lab-v14`, `wordlings-v13`.

## 2026-12-03: Brick Lab closet: dress the minifigure with studs

### Added
- **🎽 Closet tab** (`js/closet3d.js`, `js/outfit.js`, `js/figure3d.js`): a 3D stage where her minifigure turns slowly (drag to spin it) and waves, with 7 groups: 🧑 skin colour (7, all free), 🎩 hats and hair (11: baseball cap, short hair, ponytail, bunny ears, chef hat, hard hat, cowboy hat, top hat, wizard hat, crown), 😀 faces (6: smile, wink, grin, surprised, sunglasses, moustache), 👕 shirt colour (12), ✨ shirt print (stripes, buttons, pocket, belt, star), 👖 trousers (10 colours) and 🎒 back items (backpack, cape, wings, jetpack). About 70 items, from free to 50 studs.
- **Try before you buy:** tapping something she owns wears it at once; tapping something she does not own only tries it on, and the 🛒 button buys everything she is trying on (it says how many studs are missing when she cannot afford it yet). Leaving the closet drops unbought try-ons.
- **The same studs (🔩) as the factory:** one purse for all of Brick Lab (`BL.factory().studs`, with `BL.getStuds/addStuds/spendStuds`), shown in the header. New ways to earn: **+5 for every finished order**, **+2 for every apple** shaken from a tree in play mode, plus the existing deliveries and finished projects. A one-time gift of 25 studs so the first purchase is quick.
- **The outfit shows everywhere:** play mode now uses the shared figure builder (`makeFigure`), so the minifigure wears what she chose in third person, and in first person the hands match her sleeve and skin colour.
- Cache `brick-lab-v13`.

## 2026-12-03: Bigger boards and first-person hands

### Added
- **Bigger boards:** 📐 now goes 8, 16, 24, 32, **48, 64 and 96** studs wide (96×96 is 9,216 studs). The button skips boards that are too small for what she built. The builder camera opens on the middle of her build instead of the middle of the board, and shadows follow what she is looking at on boards over 32 (and what she walks near in play mode), so big worlds stay sharp.
- **First-person hands, like Minecraft:** in first person (👁️) both arms are in view: they sway as she walks, lift when she jumps, and the right one **swings** whenever she uses something (✋ or E). A short tap or click on the world in first person also uses what is in front of her. First person uses a wider lens (72°), the builder and third person keep 38°. In third person the figure's right arm swings too.
- Play mode starts in front of her build (not at the board's edge), which matters on big boards. Cache `brick-lab-v12`.

## 2026-12-03: Brick Lab play mode: walk through the world she built

### Added
- **▶️ Play mode** (`js/play3d.js`, a button under the 3D board): a minifigure (dressed in the colour she has selected) walks through her own build. **Third-person** camera by default (👁️ switches to **first person**, 🧍 back); dragging the world turns the view; a **touch joystick** and ⬆️ jump / ✋ use buttons on screen, or **WASD / arrow keys, space (jump), E (use), V (view), Esc (exit)** on a keyboard. ⏹️ exits to the builder; leaving the tab also exits.
- **Collisions with her build:** walls and tall stacks block her; she steps up a plate by walking, jumps onto a brick (a 2-brick step needs a stack of steps), climbs slopes, walks through doors and stays on the board. Parts high overhead do not block her. Collisions use the real heights of every part (`topAt` in `play3d.js`).
- **Things to use** (the ✋ button shows the icon of what is near and glows): 🚪 doors swing open and shut on their hinge, 🍎 trees give up to 3 apples each (counter in the corner), 💡 a street lamp switches **night** on (dark sky, dim light, glowing lamps; ☀️/🌙 also toggles it), 🛞 wheels hop, 🚩 flags wave.
- Play mode never changes her build. Cache `brick-lab-v11`.

## 2026-12-02: Brick Lab 3D: bigger boards and a full parts catalog

### Added
- **36 parts in 7 groups** (`js/parts3d.js`): 🧱 bricks (1×1 up to 2×8), 🟦 plates (a third of a brick high, 1×1 up to 6×6), ⬜ tiles (smooth top), 🏠 slopes, roofs and a 4-wide arch, ⚪ round brick, round plate, big 2×2 circle and cone, 🪟 a window (glass) and a door (with a knob), and 🌳 extras: wheel, tree, street lamp (glows) and flag. Plates are 1 unit high and bricks 3, so a brick is exactly three plates and the heights stack like the real thing. Every part has studs where the real one would.
- **Bigger baseplate**: 📐 cycles 8×8, 16×16 (the new default), 24×24 and 32×32 studs; it refuses to shrink while parts are outside the smaller board. 🎨 changes the ground: grass, road, water, sand or white. The camera, light and shadows follow the board size, and the view cannot wander off the board.
- **Rotate** in quarter turns (0°, 90°, 180°, 270°) for every part. A part drops until it rests on the highest thing under any of its studs; removing a part makes what was on top settle. Up to 22 bricks high. The preview ghost shows the part (with its studs) under the mouse.
- **Unlocking**: she starts with 8 parts and each finished order opens 2 more (in the order listed in `ORDER`); the reward screen names them. Colours still unlock one per order.
- Studs are drawn as one instanced mesh per colour, so large builds stay fast. `three-lite` now also includes shapes and extrusion (586 KB).
- Older 3D saves (plain boxes) are converted to the new parts; the old flat board remains as a fallback when WebGL is missing. Cache `brick-lab-v10`.
- Fixed: the hidden flat board still took up space above the 3D board.

## 2026-12-02: Brick Lab: real 3D bricks, and she chooses what the factory builds

### Added
- **3D sandbox** (`js/sandbox3d.js`, `vendor/three-lite.min.js`): bricks are real 3D objects on a studded baseplate with lighting and shadows. Drag turns the view, pinch or scroll zooms, a tap puts the chosen brick down (it drops until it rests on the baseplate or other bricks; you can build towers, walls, bridges, up to 14 layers), the sponge removes a brick and the bricks above it settle. Same palette, colours, sizes and unlocks as before; undo and clear work. Saved as `state.sandbox3d`. If WebGL is not available the old flat board is used (`sandbox.js`).
- `vendor/` has a trimmed build of [three.js](https://threejs.org) r187 (MIT, `LICENSE-three.txt`, 558 KB), made with `esbuild` from `three-lite.src.js` (the command is in that file). Cached by the service worker for offline use.
- **Build projects** (`js/project.js`, replaces `car.js`): she chooses what the factory builds: 🚗 car, 🚀 rocket, ⛵ boat or 🤖 robot (8 parts each, drawn in SVG). Every finished order makes the next part (before she has chosen, the part waits in a bank); in the factory she bolts the parts on, and when all 8 are on the project does its thing: the car drives (horn), the rocket lifts off (engine sound), the boat sails (ship horn), the robot dances (beeps). Then it goes to the garage (+60 studs) and she chooses what to build next. An older save that was building a car is migrated.
- Cache `brick-lab-v9`.

## 2026-12-02: Brick Lab car project
## 2026-12-02: Brick Lab factory

### Added
- **🏭 Factory tab** (`js/factory.js`, `brick-lab-v6`): her brick creatures now have a job. She puts a creature at a machine (tap the empty slot, pick a worker), then taps ▶️ to make it work. A **press** (🧱) makes bricks: the machine "produces" a few rounds and the right sum is how many bricks she gets (+2 if the worker is a press specialist, +2 per upgrade). An **assembler** (🛠️) turns bricks into products: she picks a product and works out how many bricks will be left (subtraction from her real stock). Customers order products and pay in 🔩 studs; the shop sells another press or assembler (up to 4 machines) and upgrades (a press gives more bricks, an assembler saves a brick). New products (bridge, rocket, castle) open as she delivers. Questions grow with how much she has made (2 numbers, 3 numbers, then two-digit sums).
- Each creature has a role (press or assembler specialist); the first creature is there from the start, so the factory has a worker on day one (`BL.unlocks().pets` is now `1 + floor(orders / 3)`).
- No timers: a machine only works when she taps it and answers. Right and wrong answers are logged like the other orders and appear in the parent screens ("מפעל").
- Menu `menu-v5`, Dino Mutant `dino-app-v47` (parent summary shows delivered products).

## 2026-12-02: One parent screen for all three games

### Added
- **🔒 on the games menu** opens a parent screen (multiplication gate) with a summary for 7 or 30 days: an overview of the three games, then sections for Dino Mutant (the same statistics as in its parent mode, without the Brick Lab part), Brick Lab and Wordlings, plus "copy as text" for all three. The section code is not copied: the menu loads `dino/js/stats.js` (with the puzzle files it needs) and `brick-lab/js/stats-view.js` only when the screen opens (network first, an offline copy in the menu cache `menu-v4`).
- **Wordlings** now remembers when a word was last missed (`lastWrong`, cache `wordlings-v12`); the screen lists the hardest words, accuracy, known words and creatures caught from the progress Wordlings already kept.
- `Stats.html(days, true)` and `Stats.text(days, true)` skip the Brick Lab part; `BLStats.html()` works outside Brick Lab.
- Story management and practice words stay in Dino Mutant's own parent mode.

## 2026-12-02: Nicer graphics

### Changed
- **Brick Lab** (`brick-lab-v4`): bricks are moulded (light top, dark bottom, shiny studs) in the sandbox and on the creatures; the sandbox has a sky and a green baseplate; creatures have a ground shadow, bigger eyes and a smile; order cards have coloured brick-shaped icon tiles; a studded background and a studded edge under the header; glossy buttons and cards; the water tank has waves, bubbles and a glass shine; finishing an order throws confetti.
- **Games menu** (`menu-v3`): a row of bricks on top, glossy cards with an icon tile and an arrow, a studded background.
- **Dino Mutant lab** (`dino-app-v45`): the 19 puzzle chips are grouped under 🔢 חשבון, 📏 מספרים, 📖 עברית and 🔓 מחצית שנייה (when unlocked).

## 2026-12-02: Maths, Hebrew, mission, spelling, story questions, more Brick Lab

### Added (Dino Mutant, `dino-app-v44`)
- **New lab kinds** (`js/puzzles-math.js`, `js/puzzles-he.js`, registered with `Puzzles.register`): add and subtract within 100 (level 0 no regrouping, 1 one-digit regrouping, 2 two-digit regrouping), compare (< = >), even/odd, number line, skip counting, two-step word problems; Hebrew grammar (plural, feminine, tense), look-alike words, words without nikud, sentence order. Locked kinds (×/÷, hundreds) appear only when a parent ticks "חומר למחצית השנייה" in parent mode (`state.unlock.h2`).
- **Adaptive difficulty** (`Adapt`, saved in `state.skill`): 5 first-try answers in a row go up a level, 2 misses in a row go down. Each kind has its own level.
- **Daily mission** (`js/mission.js`): 3 puzzles a day, 2 from the kinds with under 80% first-try (from the statistics, last 14 days, at least 3 solved) and the rest random; +15 DNA when done.
- **Story questions:** optional `questions` in `stories.json` (first option is right; shuffled in the app), asked after the last paragraph; added to 6 stories. Logged for the parent view.
- **Spelling** (`js/spelling.js`, 🔤 in the ✍️ tab): hear a word, tap the letters in order from tiles with 2 extra letters; wrong taps are logged by letter.
- **Statistics:** new sections for spelling, story questions and a Brick Lab section (read from `brickLab.stats.v1`).

### Added (Brick Lab, `brick-lab-v3`)
- Orders **🔦 אוֹר וְצֵל** (near and far shadows, opaque or transparent) and **🧊 מוּצָק, נוֹזֵל אוֹ גַּז?** (sort materials, ice, water, steam).
- **Parent screen** (🔒 in the header, multiplication gate): tasks per topic, first-try rate, repeated mistakes, copy as text.
- Fixed: the statistics log used `t` both for the time and the task type; the time is now `ts`.

## 2026-12-02: Brick Lab (first prototype)

### Added
- **Brick Lab (מַעְבַּדַּת הַלְּבֵנִים)**, a third app in `brick-lab/` with its own service worker (`brick-lab-v1`) and manifest, and a card on the games menu (`menu-v2`). Geometry and science for a 2nd grader, with our own generic brick art (no LEGO name or artwork).
  - **📋 Orders**, each a round of 3 tasks: **צוּרוֹת וּפִנּוֹת** (count the sides or corners of a shape, tapping the corners to count; build a triangle, quadrilateral, rectangle or pentagon on a 5×5 peg board, which is checked for the right number of corners, straight lines through a corner, crossing lines and right angles for a rectangle), **צָף אוֹ שׁוֹקֵעַ?** (predict, watch the object fall in the water, hear why), **מָה הַשָּׁעָה?** (read an analog clock at full and half hours; pick the clock that shows a time), **גְּרָף לְבֵנִים** (bar graph: which is most, how many, how many more) and **מוֹדְדִים בְּסֶנְטִימֶטְרִים** (read a brick's length on a ruler; how many cm longer). Wrong answers are logged for the later parent view.
  - **🧱 Sandbox**: an 8×10 stud board; bricks fall until they rest on the floor or another brick; remove, rotate, undo, clear. Finished orders unlock more colours (+1 per order) and brick sizes (+1 per 2 orders).
  - **🐾 Creatures**: 6 brick creatures, one per 3 finished orders.
  - Progress in `localStorage` key `brickLab.v1`; statistics events (task results, wrong answers) go to `brickLab.stats.v1`. A parent view for them is not built yet.
- The games menu and its PNG icons now use the brick icon.

## 2026-12-02: Learning statistics (parent mode)

### Added
- **Statistics, kept on the device and shown only in parent mode** (📊 in the parent menu, behind the multiplication gate; 7 or 30 days). New file `js/stats.js`, its own `localStorage` key `dinoMutant.stats.v1`, capped at 3,000 events plus per-day totals that outlive trimmed events. Never part of class sharing or any upload.
  - **Puzzles** (lab, trail, town school and builder questions all go through `Puzzles.mount`): every wrong answer (question, what she chose, the right answer) and every solved question (wrong tries, hint used, seconds). The parent screen lists the questions she misses most, with her usual wrong answer and when, and accuracy and first-try rate per skill.
  - **Reading** (`js/reading.js`): per paragraph the time spent (each word counted up to 30 s, longer is treated as a break), how many words were read by voice, words that took long (4 s and 2.5 times her median), words she asked to hear (🔊), and whether it was a re-read. Words per minute are shown separately for voice and for tapping, because the tap wait limits tapping speed on purpose.
  - **Writing** (`js/writing.js`): each ✔ check that failed (letter, style, step, reason, and which letter it looked like), and each success with time and number of tries.
  - **Playing time** per day and per tab, counted only while the page is visible and touched within the last minute.
- "Copy as text" makes a plain summary to send to a teacher; "Clear statistics" empties it. "Reset progress" clears the statistics too.
- Service worker cache `dino-app-v43`.

## 2026-12-02: Games menu at the site root

### Changed
- **The site root is now a games menu** (`index.html`) with three cards: Dino Mutant, Wordlings and Brick Lab (marked "soon"). One link to share instead of three.
- **Dino Mutant moved to `dino/`** (all its files, with `admin.html` and `diag.html`). Her saved progress is unchanged: it lives in the same origin's `localStorage`. An installed copy gets the menu on its second launch after the update (the first launch still shows the cached old app), and `/dino/` opens the game with the same save. Tested by loading the old build, then the new one, in a real browser.
- A 🏠 button in Dino Mutant and Wordlings goes back to the menu.
- **Each service worker now only deletes its own old caches** (`dino-app-`, `wordlings-`, `menu-` prefixes). Before, any worker deleted every other cache, which could wipe another game's offline copy. The old `dino-mutant-*` cache is removed by the menu worker. Caches: `dino-app-v42`, `wordlings-v11`, `menu-v1`.
- Old links to `/admin.html` and `/diag.html` are now `/dino/admin.html` and `/dino/diag.html`.

## 2026-12-02: Story reading levels

### Added
- **Stories with levels.** A story in `stories.json` can use `"levels": [[...], [...], [...]]` (easiest first). Opening it asks for a level (🌱 קַל, 🌿 בֵּינוֹנִי, 🌳 מְאַתְגֵּר) and suggests the next one up after each level she finishes (`lvBest` in her progress). The prize is still earned once per story; later levels count as re-reads.
- New story **מַעֲשֶׂה בְּסְבִיבוֹן שֶׁאִבֵּד אוֹת** in three levels (5, 5 and 7 paragraphs), which gives a Dino Workshop build.

## 2026-11-22: Wordlings, an English game for a first reader

### Added
- **Wordlings** (`wordlings/`, <https://amit-joyo.github.io/Dino-Mutant/wordlings/>): a separate installable app for a 7-year-old who understands spoken English but cannot read it yet. A wild creature asks out loud for something, she taps the right picture, and three right answers make the creature her friend. 4 places, 52 words, 12 original creatures that level up and evolve. It has its own service worker and manifest. See `wordlings/README.md`.

## 2026-11-22: Hebrew writing (✍️ כְּתִיבָה tab)

### Added
- **Letter tracing.** A new tab with all 27 letters (22 plus the 5 final letters) in two styles: **דַּפּוּס** (Rubik Bold) and **כְּתַב יָד** (Gveret Levin, a cursive handwriting font). She taps a letter, hears its name and traces it with a finger, a stylus or a mouse.
- **Three steps per letter**, two good tracings each: a bold dotted guide with a green start dot, a faint guide, then from memory (she can write smaller or off-centre; the letter is matched by shape, and a letter that looks more like another one is not accepted, e.g. ד for ר). 👀 הַצָּצָה shows the guide for 2 seconds in the last two steps.
- **How the check works** (`js/writing.js`): the letter is drawn from the font, thinned to a centre line, and her ink must cover the whole centre line, stay on the letter and not scribble. A right tracing is accepted after a short pause; ✔ בְּדִיקָה explains what's wrong and shows red dots where something is missing. It works for any font, so another style can be added by adding a font and a line in `STYLES`.
- Rewards: +2 DNA per good tracing, +5 DNA for each star (3 per letter), and a dino upgrade for the third star. Progress is saved in `App.state.writing`.
- **Stroke order.** Every letter has its strokes in the written order and direction (`js/write-strokes.js`), following the school rules: start at the top, a lying line goes from left to right, a standing line goes from top to bottom, and a pencil that leaves the page starts a new stroke. The printed letters follow the stroke-by-stroke instructions from the school's video lessons (for example ב is three strokes: top line, right line, base line; ט is four). The guide shows a numbered start point and an arrow for every stroke (the next stroke is highlighted), a line above the letter says it in words ("① right ② down ③ right"), and ▶️ הַדְגָּמָה draws the letter stroke by stroke (it also plays by itself the first time a letter is opened). Each stroke follows the letter's own centre line, so the demonstration runs exactly along the letter. The rules are shown on the letter list. The order is taught, not yet enforced by the check. ו, ן and י are one plain stroke because this font has no head on them.
- Fonts are bundled in `fonts/` (Rubik Bold and Gveret Levin, both SIL Open Font License) so writing works offline. Service worker cache bumped to `v36`.


## 2026-11-22: Colours for each part of a built dino

### Added
- **Per-part colours in the Dino Workshop.** Under "צֶבַע" she first picks what to colour (הַכֹּל, רֹאשׁ, גּוּף, בֶּטֶן, רַגְלַיִם וְיָדַיִם, זָנָב, עַל הַגַּב, דֻּגְמָה) and then one of the 10 colours. Each part button shows its current colour. Picking a colour for "הַכֹּל" sets the main colour and clears the part colours; "↩️ כְּמוֹ הַצֶּבַע הָרָאשִׁי" sends one part back to the main colour. 🎲 also colours some parts at random.
- Part colours are saved on the dino as `colors` (part → colour number) and also show on its babies. Mutation (and the colour upgrade from reading) moves the main colour and all part colours to the next colour. Old saves have no `colors` and look the same as before.
- Service worker cache bumped to `v33`.

## 2026-11-22: New story "טְרֶמְפּ עַל מַטְאֲטֵא"

### Added
- **New story:** "טְרֶמְפּ עַל מַטְאֲטֵא" (Julia Donaldson / Axel Scheffler, a rhyming poem, 44 short paragraphs, full nikud). All 16 legendaries are already taken, so it is marked `"builder": true` and gives a build in the Dino Workshop. Stories load network-first, so no app update or cache bump is needed.

## 2026-11-19: Dino Workshop (build your own dino as a story prize)

### Added
- **Dino Workshop (מִפְעַל הַדִּינוֹזָאוּרִים).** A story can now give the kid a build of her own dino instead of a legendary. She picks body (round/long/chubby), neck (none/short/long/very long), head (round/snout/beak), back legs (short/long/thick), front legs (none/short/long), hands (none/small/big), tail (none/short/long/club), back (smooth/plates/spikes/sail/wings), horns (none/one/three), pattern (smooth/spots/stripes), colour and name, with a live animated preview and a 🎲 random button. Different front and back leg lengths tilt the body, and very tall builds are scaled to fit.
- Each build gives abilities for the Trail (wings = fly, long neck = neck, horns = horn, plates/spikes/club = armor, long back legs = speed, snout = bite, sail = swim, chubby body or beak = roar).
- A custom dino works like any other dino: dress-up, eggs and babies, Mega, World and Town, mutation (colour), share card. It can be rebuilt for free from 🦖 My Park. It is not shown to classmates or gifted (class sharing only knows the 16 species).
- Mark a story with `"builder": true` in `stories.json` (or tick the new box when adding a story in parent mode) to make it give a build. Such a story shows 🛠️ on its card.
- Service worker cache bumped to `v32`; new file `js/builder.js`.

## 2026-11-09: Missing story dino fix

### Fixed
- **Kiddo finished "הַצְּרָצַר וְהַנְּמָלָה" but got no dino.** A phone still running the old cached app didn't know the new species, so it marked the story done and gave only the 50 DNA "all legendaries owned" bonus. The new app (1) gives the missing אוֹבִּירַפְּטוֹר legendary once on load to anyone who already finished that story without it, and (2) won't finish a story whose dino the running app doesn't know: it asks to close and reopen the app.
- Service worker cache bumped to `v31`.

## 2026-11-09: A long new story and a 16th dino

### Added
- **New story:** "הַצְּרָצַר וְהַנְּמָלָה" (Aesop's fable, 20 paragraphs, full nikud). It is the longest story so far.
- **New dino: אוֹבִּירַפְּטוֹר (Oviraptor).** Beak, crest, wattle and little feathered arms. It has a legendary version (אוֹבִּירַפְּטוֹר הָעֲנָנִים, lilac), baby, Mega and dress-up support, a museum fact and a favourite food. The new story unlocks it, because every other dino was already taken by an earlier story.

### Changed
- **Reading can't be skipped by tapping:** a tap on the text or the continue button is only accepted after a short wait per word (0.6 s + 0.15 s per letter, up to 2.5 s). Early taps show "לְאַט לְאַט" and the button looks dimmed until the word can be passed. Voice reading is not limited.
- Service worker cache bumped to `v30`.
- **Voice reading understands same-sounding letters:** ת/ט, ק/כ/ח and ע/א are treated as equal, so a name like אתי still counts when the recognizer writes אטי.

## 2026-10-27: Smoother World on phones

The World got slow after Dino Town, because every small dino animation made the browser recalculate the whole big map. On a simulated slow phone (CPU slowed 4×) with 15 dinos, 12 babies, 12 buildings and 30 decorations, it went from 9 to about 80 frames per second in the meadow, and from about 9 to about 140 in town.

### Changed
- **Dinos on the map move with GPU transforms** instead of changing their position and size, so walking no longer makes the browser redo the page layout. Their depth size is a scale.
- **Map dinos animate as a whole:** they breathe, waddle when walking, glide when flying, chomp when eating, hop when playing, scrub, squish and snooze. Their inner parts (tail, head, legs, sparkles) stay still on the map. The care panel, Lab, Park and the inside of buildings still show the full animated dinos.
- **The world pauses** (animations and walks) while a building's inside view covers it, and while the app is in the background.
- **Dinos scrolled out of view** stop their idle animation; empty need badges no longer pulse.
- **Clouds** move on the GPU (their animation used a CSS variable, which kept it on the main thread).
- **The mini-map dots** use the dinos' known positions instead of measuring every dino each second.
- Service worker cache bumped to `v27`.

## 2026-10-25: Dino Town, part 5: stars, decorations and what each building does

### Added
- **⭐ Town stars open new lots.** Stars (3 per building, 1 per room, upgrade or floor) are shown next to the World title with the next goal ("⭐ 12 · 🔓 16"). Lot 7 opens at 10 stars, then every 6 stars more (up to 100 for the last lot). Locked lots show how many stars they need. Older saves get the lots their stars already earned.
- **Decorations:** the 🌷 button on the map opens 12 decorations (flowers, sunflower, trees, balloons, chair, mailbox, lantern, tent, statue, fountain, rainbow; 3-20 DNA). Tap the grass to place one, as many as she likes; tap a placed one to take it back (full refund). Lanterns glow at night.
- **Send a dino to a room from the map:** the new "🏠 לְחֶדֶר" button in a dino's care panel lists every room with space; rooms that fix its lowest need are marked ✨.
- **What each building does:**
  - **School** (classroom, art room): "📝 שִׁעוּר" gives a Lab puzzle. A right answer earns the same DNA as the lab, and every student dino gets a heart.
  - **Library** (reading corner, story time): reading any story paragraph gives every dino sitting there a heart. A button jumps straight to the Reading tab.
  - **Shops** (mall checkout, clothes and toy shops, ice-cream stand, popcorn stand): "🪙 לְשַׂחֵק בַּקֻּפָּה" is a till game. The item costs 3-20 ₪ and she pays exactly that with 1, 2, 5 and 10 coins (too much → try again; she sees how much is still missing). +3 DNA per customer. Needs a seller dino in the shop.
  - **Hospital egg room:** a dino that goes in has its eggs hatch 1.5-2.5× sooner (once per egg), and the card shows the countdowns.
  - **Farm → restaurant:** dinos in the chicken coop, cowshed and vegetable patch make 🥚 🥛 🥕 over time; she collects them into the store room. In the restaurant's dining room, "🍳 אֲרוּחַת חַוָּה" gives every diner a farm meal (+30 food, +1 heart).
  - **Fire station rescue room:** "🚨 יוֹצְאִים לְהַצָּלָה" is a small scene (a cat, kitten or chick is stuck): tap the ladder, then the animal. Hearts for the firefighters; once an hour.
  - **Museum:** the fossil hall shows a short fact (full nikud, 🔊) about every species she owns; the legends hall shows her legendary dinos.
- `js/town-fun.js`: the building features.

### Changed
- Service worker cache bumped to `v26`.

## 2026-10-25: Dino Town, part 4: dinos in rooms

### Added
- **Put dinos in rooms.** Tap a room, then "➕ לְהַכְנִיס דִּינוֹזָאוּר" and pick one of her dinos. The list shows where each dino is now (outside, or which room) and blinks the need it is lowest on. A room fits as many dinos as its stars (1-3). A dino can move from room to room, and "🌳 הַחוּצָה" sends it back outside.
- **They go inside for real:** on the map the dino (and its babies) walks to the building's door and goes in. Buildings show "🦖 2" for how many dinos are inside, and the counter above the map says how many are in buildings. Sending a dino out makes it come out of the door.
- **Inside, dinos do the room's activity:** sleeping in the bedroom, eating in the dining room, splashing in the pool, cooking, playing, cuddling animals. Their hatched babies are with them.
- **Rooms look after needs, even while the app is closed:** bedrooms refill energy, dining rooms food, bathrooms/pools cleanliness, play rooms fun, and the doctor's room a bit of everything. Working rooms (cooking, shops, the farm, the fire station and more) and learning rooms add fun and ❤️ hearts. Higher-star rooms work faster, and a dining room works 1.5× faster when a chef is in that building's kitchen. Other needs still go down, so it is worth moving dinos around.
- The room card says what the room does and lists who is inside.

### Changed
- Service worker cache bumped to `v25`.

## 2026-10-25: Dino Town, part 3: inside the buildings

### Added
- **Tap a building to go inside.** A full-screen side view shows its floors, with 2 rooms per floor, the building's own colours and roof, and the door at the bottom.
- **Build rooms:** tap ➕ on an empty spot and choose from that building's rooms (4 per building, 2-3 for the cinema, library, fire station and museum, 43 in all). Each room has its name with full nikud (🔊 reads it), what dinos do there (sleep, eat, cook, play, wash, care, learn, look after animals, work) and a price of 20-35 DNA. The same room can be built more than once (for example, a house with 3 bedrooms).
- **Upgrade rooms** up to ⭐⭐⭐. Each level adds furniture and space for one more dino (used in the next update), and a 3-star room gets a gold frame.
- **More floors:** when every room is full, a 2nd floor (25 DNA) and a 3rd floor (40 DNA) can be added. Parks and pools get more "areas" instead of floors.
- Each new room, upgrade and floor is +1 ⭐ town star.
- `js/town-inside.js`: the inside view. Saved buildings are checked on load (valid room types, slots and levels).

### Changed
- Service worker cache bumped to `v24`.

## 2026-10-25: Dino Town, part 2: building

### Added
- **Build on the town lots with DNA.** Tap an open lot (🏗️) to see all 12 buildings: house 30, park 50, restaurant 60, farm 60, pool 70, school 80, library 80, hospital and vet 90, mall 100, cinema 110, fire station 120 and museum 150 DNA. Each one has its own front, a description with full nikud, and 🔊 read-aloud.
- **The builder's question:** before the building goes up, the builder asks a short building-themed maths question (windows, bricks, paint buckets, floors). A wrong answer just tries again, with a hint after two tries. DNA is only paid once the question is answered, and she can go back without paying.
- **Construction:** the building rises out of the ground with a crane and dust, nearby dinos cheer 🎉, and a celebration screen follows. Windows light up at night. Tapping a building shows its card. Going inside to build rooms comes next.
- Each building is +3 ⭐ town stars (saved now; they will open more lots later). The mini-map shows buildings in their colours.
- `js/town-data.js`: the building catalog and SVG fronts.

### Changed
- Service worker cache bumped to `v23`.

## 2026-10-25: Dino Town, part 1: the big map

### Added
- **A much bigger World:** the meadow is now the top-left corner of a map about 4 screens wide and 3 screens tall. Swipe to scroll on a phone, or drag with the mouse on a computer. The map has streets, trees and flowers, and 22 building lots: 6 are open (🏗️) and the rest are locked (🔒) until later. Building on them comes in the next update; for now, tapping a lot just shows a "coming soon" message.
- A **mini-map** in the corner shows where the dinos are and which part of the map is on screen. Tap it to jump there. The 🏡 button goes back to the meadow.
- Dinos sometimes stroll into town to look around, then wander back home to the meadow.
- `js/town.js`: map layout and the new `town` save data (stars, open lots, buildings). Old saves get it automatically.

### Changed
- Positions in the World use map units instead of screen percentages, and the World is a bit taller on phones.
- Service worker cache bumped to `v22`.

## 2026-10-21: 11 new stories and 5 new dinos

### Added
- **Eggs and baby dinos:** every dino can have up to 3 eggs. Re-reading a finished story gives +1 DNA per paragraph and, at the end, +10 DNA and an egg (once per story per day) for the story's dino, or another dino with room if that one is full. The small eggs that reading already gave next to a dino are now real eggs too. An egg hatches after 1 hour (real time) into a baby of the same species, with big eyes, in its own eggshell. The baby looks like its parent's previous colour: every time the parent mutates, the babies take its old form. Babies show in the lab (a nursery strip with countdowns), wander next to their parent in the World, and can each be dressed separately. Old saves keep their eggs, which now hatch an hour after the update.
- **Dino evolution:** when all 3 babies of a dino have hatched, it evolves into a "מֵגָה" form with a glowing aura and orbiting sparkles, plus +30 DNA. Evolved dinos are shown to classmates and on share cards, and can't be gifted.
- **11 new stories** (family photo, desert floods, snow in the Galilee, alone in the rain, growing vegetables, class garden a/b, class guest a/b, nature photographer, the concert).
- **5 new dinos:** Compsognathus, Iguanodon, Diplodocus, Dilophosaurus and Pachycephalosaurus, each with a legendary version, wardrobe positions and a favorite food. 15 species in total.
- **Each story now has its own legendary dino** (`legend` in `stories.json`), shown on the story card as a silhouette until it is earned. If she already has it, finishing the story gives the next legendary she is missing.
- The progress card now fits all 15 species.

### Changed
- `firestore.rules`: the gift whitelist includes the 5 new species. **Publish the rules again**, otherwise gifting a new species is denied.
- Service worker cache bumped to `v21`.

## 2026-10-19 (evening): class sharing

### Fixed
- Class sharing and the admin page no longer use the Firebase library's own database connection, which hangs on some phones and networks. Data now goes over plain HTTPS (`js/fsrest.js`); the library is used only for signing in. Connection problems now show a message naming the step that failed instead of waiting forever.
- Admin page: every action (remove, rename, unlock, switch a class on or off, create) now shows a red error line if it fails, instead of doing nothing. Members are removed with the same request type as joining.
- Added `diag.html`, a step-by-step connection test page for troubleshooting.
- Parent mode now shows the app version at the bottom ("גִּרְסָה") so a stale cached copy is easy to spot.

### Added
- **Picture cards for WhatsApp:** share a dino card (care panel) or a progress card ("הַגַּן שֶׁלִּי") as an image, through the phone's share sheet or as a download. Works without any server.
- **Emoji reactions:** send 👋 ❤️ 🎉 ⭐ to a classmate's visiting dino. The classmate sees who sent it above their dinos.
- **Gifts:** give a classmate a copy of one of your dinos (you keep yours). One gift per day; legendaries, the starter T-Rex and received gifts can't be gifted. Received dinos show "🎁 מַתָּנָה" in the park.
- `firestore.rules` extended for reactions and gifts (publish it again).
- **Class world:** once a child has joined a class, the World tab gets a "הַכִּתָּה" toggle showing classmates' showcased dinos (with their first names) wandering together. Visiting dinos can be fed, played with and hugged but never changed, and refresh every 45 seconds. Data from the server is re-validated before drawing.
- **Class sharing (off until configured):** parent-mode consent switch, join a class by code with a first name, choose up to 3 dinos to show, rename, leave, and delete all online data. Backed by Firebase (anonymous sign-in; data over HTTPS).
- `admin.html` for the owner (Google sign-in, works on phones): create and switch off classes, rename, lock or remove members.
- `firestore.rules` with per-class access, no listing of classes, and locked names. Publish it in the Firebase console after every change.

### Changed
- Service worker cache bumped to `v18`.

## 2026-10-19 (earlier): world, care and dress-up

### Added
- **World tab:** the whole herd wanders, eats, plays, sleeps, splashes and visits each other, with a day/night scene.
- **Pet care:** tap a dino to feed (6 foods, each dino has a favorite), play, put to sleep, wash, hug, or rename it. Stats decay slowly but never drop below a floor.
- **Dress-up:** 63 wearable items across 6 slots. Outfits show everywhere a dino appears.
- **6 new dinos:** Stegosaurus, Ankylosaurus, Velociraptor, Parasaurolophus, Spinosaurus, Plesiosaur. Each has a legendary version.
- **4 new dino colors.**
- **3 new trail obstacles** (thorns, canyon, bats) and 4 new abilities (armor, speed, swim, roar). Rivers can now be crossed by flying or swimming.

### Changed
- Service worker cache bumped to `v7`.

## 2026-10-18

### Added
- Two new stories.
- Parent menu: edit saved stories.

### Initial release
- Math puzzles, karaoke reading, egg counting board, trail mode, park, parent mode, and offline PWA support.
