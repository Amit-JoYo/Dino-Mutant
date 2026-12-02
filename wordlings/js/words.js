/* The word bank. Every word has: w (English), he (Hebrew, with nikud), say (how it is said in a sentence),
   and a picture: pic (emoji), colour (a swatch) or num (a number with dots).
   Every place has several question templates (prompts); a fight uses a different one for each of its three questions. */
(function (global) {
  'use strict';

  const n = (w, he, pic, say) => ({ w, he, pic, say: say || `${/^[aeiou]/i.test(w) ? 'an' : 'a'} ${w}`, kind: 'noun' });
  const the = (w, he, pic) => n(w, he, pic, `the ${w}`);
  const some = (w, he, pic) => n(w, he, pic, `some ${w}`);
  const col = (w, he, colour) => ({ w, he, colour, say: w, kind: 'colour' });
  const num = (w, he, count) => ({ w, he, num: count, say: w, kind: 'number' });
  const label = (w) => (w.kind === 'number' ? `the number ${w.w}` : w.kind === 'colour' ? `the colour ${w.w}` : w.say);
  // upstairs: a word can carry questions (clue) instead of being asked for by name, or tags that pick look-alike wrong answers
  const ask = (w, ...clue) => Object.assign(w, { clue });
  const shape = (w, he, pic, colour, form) => ({ w, he, pic, say: `the ${w}`, kind: 'noun', tags: [colour, form] });
  // an action or a feeling is always asked as a little question ("Who is running?"), never by name
  const act = (w, he, pic, ...clue) => ({ w, he, pic, say: w, kind: 'action', clue, always: true });
  const feel = (w, he, pic, ...clue) => ({ w, he, pic, say: w, kind: 'feeling', clue, always: true });
  // words that belong together get the same cat, and the wrong answers are taken from it
  const g = (cat, ...list) => list.map((w) => Object.assign(w, { cat }));

  const ZONES = [
    {
      id: 'forest',
      name: 'Outside',
      he: 'בַּחוּץ',
      emoji: '🌳',
      sky: ['#bfe9ff', '#d8f5c9'],
      ground: '#7ec66f',
      species: ['sproutle', 'mossu', 'bloomie', 'acorno', 'buzzle'],
      unlock: 0,
      prompts: [
        (w) => `Look! I can see ${w.say}.`,
        (w) => `Can you find ${w.say}?`,
        (w) => `Where is ${w.say}? Show me!`,
        (w) => `I love ${w.say}! Tap it, please.`,
      ],
      words: [
        n('tree', 'עֵץ', '🌳'), n('flower', 'פֶּרַח', '🌸'), n('bird', 'צִפּוֹר', '🐦'), n('fish', 'דָּג', '🐟'),
        n('frog', 'צְפַרְדֵּעַ', '🐸'), n('butterfly', 'פַּרְפַּר', '🦋'), n('bee', 'דְּבוֹרָה', '🐝'), n('rabbit', 'אַרְנָב', '🐰'),
        the('sun', 'שֶׁמֶשׁ', '☀️'), the('moon', 'יָרֵחַ', '🌙'), n('star', 'כּוֹכָב', '⭐'), n('mushroom', 'פִּטְרִיָּה', '🍄'),
        n('cat', 'חָתוּל', '🐱'), n('dog', 'כֶּלֶב', '🐶'), n('cow', 'פָּרָה', '🐮'), n('duck', 'בְּרֵכִיָּה', '🦆'),
        n('horse', 'סוּס', '🐴'), n('cloud', 'עָנָן', '☁️'), the('rain', 'גֶּשֶׁם', '🌧️'), n('snake', 'נָחָשׁ', '🐍'),
      ],
    },
    {
      id: 'hospital',
      name: 'The Hospital',
      he: 'בֵּית הַחוֹלִים',
      emoji: '🏥',
      sky: ['#e8f4ff', '#cfe8ff'],
      ground: '#9fd0ee',
      species: ['bloomie', 'puffy', 'minty'],
      unlock: 0,
      prompts: [
        (w) => `Quick! Where is ${w.say}?`,
        (w) => `Can you find ${w.say}?`,
        (w) => `I need ${w.say}, please.`,
        (w) => `Show me ${w.say}!`,
      ],
      words: [
        n('doctor', 'רוֹפֵא', '🧑‍⚕️'), n('nurse', 'אָחוֹת', '👩‍⚕️'), n('bandage', 'תַּחְבּוֹשֶׁת', '🩹'), some('medicine', 'תְּרוּפָה', '💊'),
        n('thermometer', 'מַדְחוֹם', '🌡️'), n('stethoscope', 'סְטֶתוֹסְקוֹפּ', '🩺'), n('ambulance', 'אַמְבּוּלַנְס', '🚑', 'an ambulance'), the('heart', 'לֵב', '❤️'),
        the('tooth', 'שֵׁן', '🦷'), the('bone', 'עֶצֶם', '🦴'), the('eye', 'עַיִן', '👁️'), the('nose', 'אַף', '👃'),
        the('mouth', 'פֶּה', '👄'), the('hand', 'יָד', '✋'), the('foot', 'כַּף רֶגֶל', '🦶'), the('brain', 'מוֹחַ', '🧠'),
      ],
    },
    {
      id: 'kitchen',
      name: 'The Bakery',
      he: 'הַמַּאֲפִיָּה',
      emoji: '🥖',
      sky: ['#ffe9c7', '#ffd1a1'],
      ground: '#e8b274',
      species: ['embero', 'berrimp', 'puffy', 'crumbo', 'minty'],
      unlock: 3,
      prompts: [
        (w) => `I'm hungry! I want ${w.say}, please.`,
        (w) => `Can I have ${w.say}, please?`,
        (w) => `Mmm! Where is ${w.say}?`,
        (w) => `Give me ${w.say}, please!`,
      ],
      words: [
        n('apple', 'תַּפּוּחַ', '🍎', 'an apple'), n('banana', 'בָּנָנָה', '🍌'), some('bread', 'לֶחֶם', '🍞'), some('cheese', 'גְּבִינָה', '🧀'),
        n('egg', 'בֵּיצָה', '🥚', 'an egg'), some('milk', 'חָלָב', '🥛'), n('pizza', 'פִּיצָה', '🍕'), n('cake', 'עוּגָה', '🍰'),
        n('ice cream', 'גְּלִידָה', '🍦', 'an ice cream'), n('carrot', 'גֶּזֶר', '🥕'), some('grapes', 'עֲנָבִים', '🍇'), some('water', 'מַיִם', '💧'),
        some('juice', 'מִיץ', '🧃'), n('cookie', 'עוּגִיָּה', '🍪'), some('soup', 'מָרָק', '🍲'), some('rice', 'אֹרֶז', '🍚'),
        some('honey', 'דְּבַשׁ', '🍯'), some('butter', 'חֶמְאָה', '🧈'), n('sandwich', 'כָּרִיךְ', '🥪'), n('tomato', 'עַגְבָנִיָּה', '🍅'),
      ],
    },
    {
      id: 'kitchen2',
      name: 'Bakery: Sweet Shop',
      he: 'מַאֲפִיָּה · קוֹמָה 2',
      emoji: '🧁',
      sky: ['#ffe0ee', '#ffc4de'],
      ground: '#f5a6c8',
      species: ['donno', 'crumbo', 'minty'],
      prompts: [
        (w) => `Ooh, look! I would like ${w.say}, please.`,
        (w) => `Can you find ${w.say} for me?`,
        (w) => `Where is ${w.say}? I am so hungry!`,
        (w) => `Please give me ${w.say}. Thank you!`,
      ],
      words: [
        n('donut', 'דּוֹנַט', '🍩'), n('cupcake', 'קַפְּקֵייק', '🧁'), n('pie', 'פַּאי', '🥧'), n('croissant', 'קְרוּאָסוֹן', '🥐'),
        n('waffle', 'וָוֶפֶל', '🧇'), some('chocolate', 'שׁוֹקוֹלָד', '🍫'), n('candy', 'סֻכָּרִיָּה', '🍬'), n('lollipop', 'סֻכָּרִיָּה עַל מַקֵּל', '🍭'),
        some('popcorn', 'פּוֹפְּקוֹרְן', '🍿'), n('strawberry', 'תּוּת שָׂדֶה', '🍓'), n('lemon', 'לִימוֹן', '🍋'), n('pear', 'אֲגַס', '🍐'),
        n('peach', 'אֲפַרְסֵק', '🍑'), n('watermelon', 'אֲבַטִּיחַ', '🍉'), n('potato', 'תַּפּוּחַ אֲדָמָה', '🥔'), some('corn', 'תִּירָס', '🌽'),
      ],
    },
    {
      id: 'kitchen3',
      name: 'Bakery: Chef Kitchen',
      he: 'מַאֲפִיָּה · קוֹמָה 3',
      emoji: '👨‍🍳',
      sky: ['#dfe8f7', '#bccbe6'],
      ground: '#9fb4d6',
      species: ['chefo', 'embero', 'berrimp'],
      prompts: [
        (w) => `Can you find ${w.say}?`,
        (w) => `Where is ${w.say}? Show me!`,
      ],
      words: [
        ask(n('spoon', 'כַּף', '🥄'), 'What do we use to eat soup?'),
        ask(n('knife', 'סַכִּין', '🔪'), 'What do we use to cut bread?'),
        ask(n('plate', 'צַלַּחַת', '🍽️'), 'What do we put our pizza on?'),
        ask(n('bowl', 'קְעָרָה', '🥣'), 'What do we eat cereal from?'),
        ask(n('cup', 'כּוֹס', '☕'), 'What do we drink hot chocolate from?'),
        ask(n('teapot', 'קוּמְקוּם', '🫖'), 'What do we use to make tea?'),
        ask(n('pan', 'מַחְבַּת', '🍳'), 'What do we use to fry an egg?'),
        ask(n('chef', 'טַבָּח', '🧑‍🍳'), 'Who cooks the food in a restaurant?'),
        ask(some('salt', 'מֶלַח', '🧂'), 'What do we shake on our French fries?'),
        ask(some('ice', 'קֶרַח', '🧊'), 'What is very, very cold?'),
        ask(the('fire', 'אֵשׁ', '🔥'), 'What is very, very hot?'),
        ask(n('candle', 'נֵר', '🕯️'), 'What do we put on a birthday cake?'),
      ],
    },
    {
      id: 'home',
      name: 'My House',
      he: 'הַבַּיִת שֶׁלִּי',
      emoji: '🏠',
      sky: ['#e4dcff', '#cfc4f5'],
      ground: '#b9a8e8',
      species: ['pebbo', 'shadlet', 'zappo', 'tickle', 'pillo'],
      unlock: 7,
      prompts: [
        (w) => `Where is ${w.say}? Show me!`,
        (w) => `Can you find ${w.say}?`,
        (w) => `I lost ${w.say}! Do you see it?`,
        (w) => `Look at ${w.say}! Tap it, please.`,
      ],
      words: [
        the('chair', 'כִּסֵּא', '🪑'), the('bed', 'מִטָּה', '🛏️'), the('book', 'סֵפֶר', '📖'), the('ball', 'כַּדּוּר', '⚽'),
        the('TV', 'טֵלֵוִיזְיָה', '📺'), the('door', 'דֶּלֶת', '🚪'), the('clock', 'שָׁעוֹן', '⏰'), the('key', 'מַפְתֵּחַ', '🔑'),
        the('shoe', 'נַעַל', '👟'), the('hat', 'כּוֹבַע', '🎩'), the('phone', 'טֶלֶפוֹן', '📱'), the('light', 'אוֹר', '💡'),
        the('window', 'חַלּוֹן', '🪟'), the('sofa', 'סְפָּה', '🛋️'), the('bag', 'תִּיק', '🎒'), the('mirror', 'מַרְאָה', '🪞'),
        the('pencil', 'עִפָּרוֹן', '✏️'), the('scissors', 'מִסְפָּרַיִם', '✂️'), the('glasses', 'מִשְׁקָפַיִם', '👓'), the('umbrella', 'מִטְרִיָּה', '☂️'),
      ],
    },
    {
      id: 'home2',
      name: 'House: Playroom',
      he: 'הַבַּיִת · קוֹמָה 2',
      emoji: '🧸',
      sky: ['#d8ecff', '#bfe0ff'],
      ground: '#8fcf9f',
      species: ['kitey', 'zappo', 'pillo'],
      prompts: [
        (w) => `I want to play with ${w.say}! Where is it?`,
        (w) => `Can you find ${w.say} in the playroom?`,
        (w) => `Look! I see ${w.say}. Tap it, please.`,
        (w) => `Please bring me ${w.say}.`,
      ],
      words: [
        the('teddy bear', 'דֻּבּוֹן', '🧸'), the('balloon', 'בָּלוֹן', '🎈'), the('kite', 'עֲפִיפוֹן', '🪁'), the('puzzle', 'פָּאזֶל', '🧩'),
        the('drum', 'תּוֹף', '🥁'), the('guitar', 'גִּיטָרָה', '🎸'), the('piano', 'פְּסַנְתֵּר', '🎹'), the('present', 'מַתָּנָה', '🎁'),
        the('crayon', 'צִבְעוֹן', '🖍️'), the('camera', 'מַצְלֵמָה', '📷'), the('computer', 'מַחְשֵׁב', '🖥️'), the('headphones', 'אָזְנִיּוֹת', '🎧'),
        the('robot', 'רוֹבּוֹט', '🤖'), the('trumpet', 'חֲצוֹצְרָה', '🎺'), the('bike', 'אוֹפַנַּיִם', '🚲'), the('rocket', 'טִיל', '🚀'),
      ],
    },
    {
      id: 'home3',
      name: 'House: Attic',
      he: 'הַבַּיִת · קוֹמָה 3',
      emoji: '🧺',
      sky: ['#e6dcf7', '#cdbbee'],
      ground: '#b894e0',
      species: ['bubbo', 'shadlet', 'tickle'],
      prompts: [
        (w) => `Can you find ${w.say}?`,
        (w) => `Where is ${w.say}? Show me!`,
      ],
      words: [
        ask(some('soap', 'סַבּוֹן', '🧼'), 'What do we wash our hands with?'),
        ask(the('bath', 'אַמְבַּטְיָה', '🛁'), 'Where do we take a bubble bath?'),
        ask(the('broom', 'מַטְאֲטֵא', '🧹'), 'What do we use to sweep the floor?'),
        ask(the('basket', 'סַל כְּבִיסָה', '🧺'), 'Where do we put our dirty clothes?'),
        ask(the('watch', 'שְׁעוֹן יָד', '⌚'), 'What do we wear on our wrist to know the time?'),
        ask(some('sunglasses', 'מִשְׁקְפֵי שֶׁמֶשׁ', '🕶️'), 'What do we wear when the sun is very bright?'),
        ask(some('gloves', 'כְּפָפוֹת', '🧤'), 'What do we wear on our hands when it is snowing?'),
        ask(some('socks', 'גַּרְבַּיִם', '🧦'), 'What do we wear on our feet, inside our shoes?'),
        ask(the('dress', 'שִׂמְלָה', '👗'), 'What does a princess wear to a party?'),
        ask(the('crown', 'כֶּתֶר', '👑'), 'What does a king wear on his head?'),
        ask(the('bell', 'פַּעֲמוֹן', '🔔'), 'What do we ring at the door?'),
        ask(the('letter', 'מִכְתָּב', '✉️'), 'What do we write and send to a friend?'),
      ],
    },
    {
      id: 'colours',
      name: 'The Rainbow Shop',
      he: 'חֲנוּת הַקֶּשֶׁת',
      emoji: '🎨',
      sky: ['#ffd9ec', '#ffe9a8'],
      ground: '#ff9ec4',
      species: ['dribbo', 'frostle', 'glimmy', 'rainbo', 'prisma'],
      unlock: 11,
      prompts: [
        (w) => `Show me ${label(w)}!`,
        (w) => `Can you find ${label(w)}?`,
        (w) => `Which one is ${label(w)}?`,
        (w) => `Tap ${label(w)}, please.`,
      ],
      words: [
        col('red', 'אָדֹם', '#e53935'), col('blue', 'כָּחֹל', '#1e88e5'), col('green', 'יָרֹק', '#43a047'), col('yellow', 'צָהֹב', '#fdd835'),
        col('orange', 'כָּתֹם', '#fb8c00'), col('pink', 'וָרֹד', '#ec6aa6'), col('purple', 'סָגֹל', '#8e44ad'), col('black', 'שָׁחֹר', '#212121'),
        col('white', 'לָבָן', '#ffffff'), col('brown', 'חוּם', '#8d6e63'), col('gray', 'אָפֹר', '#9e9e9e'),
        num('one', 'אֶחָד', 1), num('two', 'שְׁנַיִם', 2), num('three', 'שְׁלוֹשָׁה', 3), num('four', 'אַרְבָּעָה', 4), num('five', 'חֲמִשָּׁה', 5),
        num('six', 'שִׁשָּׁה', 6), num('seven', 'שִׁבְעָה', 7), num('eight', 'שְׁמוֹנָה', 8), num('nine', 'תִּשְׁעָה', 9),
      ],
    },
    {
      id: 'colours2',
      name: 'Rainbow Shop: Shapes',
      he: 'חֲנוּת הַקֶּשֶׁת · קוֹמָה 2',
      emoji: '🔷',
      sky: ['#d6f1ff', '#ffeaa6'],
      ground: '#7cc6ee',
      species: ['shapo', 'glimmy', 'prisma'],
      prompts: [
        (w) => `Show me ${w.say}!`,
        (w) => `Can you find ${w.say}?`,
        (w) => `Which one is ${w.say}?`,
        (w) => `Tap ${w.say}, please.`,
      ],
      words: [
        shape('red circle', 'עִגּוּל אָדֹם', '🔴', 'red', 'circle'), shape('orange circle', 'עִגּוּל כָּתֹם', '🟠', 'orange', 'circle'),
        shape('yellow circle', 'עִגּוּל צָהֹב', '🟡', 'yellow', 'circle'), shape('green circle', 'עִגּוּל יָרֹק', '🟢', 'green', 'circle'),
        shape('blue circle', 'עִגּוּל כָּחֹל', '🔵', 'blue', 'circle'), shape('purple circle', 'עִגּוּל סָגֹל', '🟣', 'purple', 'circle'),
        shape('red square', 'רִבּוּעַ אָדֹם', '🟥', 'red', 'square'), shape('orange square', 'רִבּוּעַ כָּתֹם', '🟧', 'orange', 'square'),
        shape('yellow square', 'רִבּוּעַ צָהֹב', '🟨', 'yellow', 'square'), shape('green square', 'רִבּוּעַ יָרֹק', '🟩', 'green', 'square'),
        shape('blue square', 'רִבּוּעַ כָּחֹל', '🟦', 'blue', 'square'), shape('purple square', 'רִבּוּעַ סָגֹל', '🟪', 'purple', 'square'),
        shape('purple heart', 'לֵב סָגֹל', '💜', 'purple', 'heart'), shape('green heart', 'לֵב יָרֹק', '💚', 'green', 'heart'),
        shape('yellow star', 'כּוֹכָב צָהֹב', '⭐', 'yellow', 'star'), shape('blue diamond', 'מְעֻיָּן כָּחֹל', '🔷', 'blue', 'diamond'),
      ],
    },
    {
      id: 'colours3',
      name: 'Rainbow Shop: Gallery',
      he: 'חֲנוּת הַקֶּשֶׁת · קוֹמָה 3',
      emoji: '🖼️',
      sky: ['#2b2250', '#463a85'],
      ground: '#e2579a',
      species: ['palleto', 'rainbo', 'dribbo'],
      prompts: [
        (w) => `Show me ${label(w)}!`,
        (w) => `Can you find ${label(w)}?`,
      ],
      words: [
        ask(col('red', 'אָדֹם', '#e53935'), 'What colour is a tomato?', 'What colour is a fire truck?'),
        ask(col('blue', 'כָּחֹל', '#1e88e5'), 'What colour is the sea?', 'What colour is the sky on a sunny day?'),
        ask(col('green', 'יָרֹק', '#43a047'), 'What colour do we get if we mix blue and yellow?', 'What colour is grass?'),
        ask(col('yellow', 'צָהֹב', '#fdd835'), 'What colour is the sun?', 'What colour is a banana?'),
        ask(col('orange', 'כָּתֹם', '#fb8c00'), 'What colour do we get if we mix red and yellow?', 'What colour is a carrot?'),
        ask(col('purple', 'סָגֹל', '#8e44ad'), 'What colour do we get if we mix red and blue?'),
        ask(col('pink', 'וָרֹד', '#ec6aa6'), 'What colour do we get if we mix red and white?'),
        ask(col('brown', 'חוּם', '#8d6e63'), 'What colour is chocolate?'),
        ask(col('black', 'שָׁחֹר', '#212121'), 'What colour is the night sky?'),
        ask(col('white', 'לָבָן', '#ffffff'), 'What colour is snow?', 'What colour is milk?'),
        ask(col('gray', 'אָפֹר', '#9e9e9e'), 'What colour is an elephant?'),
        ask(num('two', 'שְׁנַיִם', 2), 'What is one plus one?', 'How many eyes do we have?'),
        ask(num('three', 'שְׁלוֹשָׁה', 3), 'What is one plus two?', 'How many wheels does a tricycle have?'),
        ask(num('four', 'אַרְבָּעָה', 4), 'What is two plus two?', 'How many legs does a dog have?'),
        ask(num('five', 'חֲמִשָּׁה', 5), 'What is three plus two?', 'How many fingers are on one hand?'),
        ask(num('six', 'שִׁשָּׁה', 6), 'What is three plus three?', 'How many legs does an insect have?'),
        ask(num('seven', 'שִׁבְעָה', 7), 'How many days are in a week?', 'What is four plus three?'),
        ask(num('eight', 'שְׁמוֹנָה', 8), 'What is four plus four?', 'How many legs does a spider have?'),
        ask(num('nine', 'תִּשְׁעָה', 9), 'What is five plus four?'),
        ask(num('ten', 'עֲשָׂרָה', 10), 'What is five plus five?', 'How many fingers do we have on two hands?'),
        ask(num('eleven', 'אַחַד עָשָׂר', 11), 'What is ten plus one?'),
        ask(num('twelve', 'שְׁנֵים עָשָׂר', 12), 'How many months are in a year?', 'What is ten plus two?'),
      ],
    },
  ];

  ZONES.forEach((z) => z.words.forEach((w) => { w.id = `${z.id}:${w.w}`; w.zone = z.id; }));

  const byId = Object.fromEntries(ZONES.flatMap((z) => z.words.map((w) => [w.id, w])));
  const zoneOf = (zid) => {
    const z = ZONES.find((x) => x.id === zid);
    if (!z) throw new Error(`no zone ${zid}`);
    return z;
  };
  const wordOf = (zid, name) => {
    const w = zoneOf(zid).words.find((x) => x.w === name);
    if (!w) throw new Error(`no word ${name} in ${zid}`);
    return w;
  };

  /* words-more.js uses these to grow the places */
  const tools = {
    n, the, some, col, num, ask, shape, act, feel, g,
    /** adds new words to a place */
    extend(zid, list) {
      const z = zoneOf(zid);
      list.forEach((w) => {
        w.id = `${z.id}:${w.w}`;
        w.zone = z.id;
        if (byId[w.id]) throw new Error(`duplicate word ${w.id}`);
        z.words.push(w);
        byId[w.id] = w;
      });
    },
    /** puts words that belong together in a group, so a wrong answer is a look-alike of the right one */
    group(zid, cat, names) {
      names.forEach((nm) => { wordOf(zid, nm).cat = cat; });
    },
    /** more questions for a word that is already there */
    clue(zid, name, ...clues) {
      const w = wordOf(zid, name);
      w.clue = (w.clue || []).concat(clues);
    },
    /** more ways to ask for a word in a place */
    prompts(zid, ...fns) {
      zoneOf(zid).prompts.push(...fns);
    },
  };

  global.Words = { ZONES, byId, tools };
})(window);
