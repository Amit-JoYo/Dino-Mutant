/* More task variants for the orders (light and shadow, float or sink, solid/liquid/gas, clock, measuring).
   Each round plays three different variants, so the questions keep changing. Registered into Orders.kit.V. */
(function (global) {
  'use strict';

  const BL = global.BL;
  const K = global.Orders.kit;
  const { V, choiceTask, clockSvg, rulerSvg, ltr, digital, OBJECTS } = K;
  const { pick, shuffle, rnd } = BL;

  const some = (arr, n) => shuffle(arr).slice(0, n);
  const itemChoice = (e, n) => ({ v: n, html: `<span class="big-e">${e}</span><br>${n}` });
  const numChoices = (ans) => {
    const nums = new Set([ans]);
    [ans + 1, ans - 1, ans + 2, ans - 2, ans + 3].filter((x) => x > 0).forEach((x) => { if (nums.size < 4) nums.add(x); });
    return shuffle([...nums]).map((n) => ({ v: n, text: `${n}` }));
  };

  // one question with a right answer and two wrong ones, taken from a bank of [question, right, [wrong, wrong], explanation]
  function factTask(t, bank, hint) {
    const [q, ans, bad, why] = pick(bank);
    const html = (w) => (/^[\d:]+$/.test(w) ? ltr(w) : BL.esc(w));
    choiceTask({
      t, prompt: q, visual: '', choices: shuffle([ans].concat(bad)).map((w) => ({ v: w, html: html(w) })), answer: ans, hint, win: `נָכוֹן! ${why} ✨`, meta: {}, cls: 'wide',
    });
  }

  /* ---------- light and shadow ---------- */
  const OPAQUE = [['🧱', 'לְבֵנָה'], ['📘', 'סֵפֶר'], ['👟', 'נַעַל'], ['🪑', 'כִּסֵּא'], ['⚽', 'כַּדּוּר'], ['📦', 'קֻפְסָה'], ['🪨', 'אֶבֶן'], ['🧸', 'דֻּבִּי']];
  const CLEAR = [['🪟', 'חַלּוֹן שָׁקוּף'], ['🔍', 'זְכוּכִית מַגְדֶּלֶת']];
  const SOURCES = [['☀️', 'הַשֶּׁמֶשׁ'], ['🔦', 'פָּנָס'], ['💡', 'נוּרָה'], ['🕯️', 'נֵר דּוֹלֵק'], ['🔥', 'מְדוּרָה']];
  const NOT_SOURCES = [['📘', 'סֵפֶר'], ['🪨', 'אֶבֶן'], ['🪑', 'כִּסֵּא'], ['🧸', 'דֻּבִּי'], ['⚽', 'כַּדּוּר'], ['🌳', 'עֵץ']];
  const SILHOUETTES = ['🌳', '🏠', '🐘', '🦒', '⭐', '✈️', '🚗', '🦋', '🎈', '🐢', '🦆', '🚲'];

  V.light.opaque = () => {
    const dark = rnd(0, 1) === 0;
    const op = some(OPAQUE, dark ? 1 : 2);
    const cl = some(CLEAR, dark ? 2 : 1);
    const right = dark ? op[0] : cl[0];
    choiceTask({
      t: 'light-opaque', prompt: dark ? 'אֵיזֶה חֵפֶץ עוֹשֶׂה צֵל כֵּהֶה?' : 'דֶּרֶךְ אֵיזֶה חֵפֶץ הָאוֹר עוֹבֵר?', visual: '',
      choices: shuffle(op.concat(cl)).map(([e, n]) => itemChoice(e, n)), answer: right[1],
      hint: 'אוֹר לֹא עוֹבֵר דֶּרֶךְ חֵפֶץ אָטוּם. דֶּרֶךְ חֵפֶץ שָׁקוּף הוּא עוֹבֵר',
      win: dark ? `נָכוֹן! ${right[1]} אָטוּם, הָאוֹר לֹא עוֹבֵר, אָז הַצֵּל כֵּהֶה ✨` : `נָכוֹן! ${right[1]}: הָאוֹר עוֹבֵר דֶּרֶךְ חֵפֶץ שָׁקוּף ✨`,
      meta: {}, cls: 'three',
    });
  };

  V.light.source = () => {
    const give = rnd(0, 1) === 0;
    const src = some(SOURCES, give ? 1 : 2);
    const not = some(NOT_SOURCES, give ? 2 : 1);
    const right = give ? src[0] : not[0];
    choiceTask({
      t: 'light-source', prompt: give ? 'מָה נוֹתֵן אוֹר בְּעַצְמוֹ?' : 'מָה לֹא נוֹתֵן אוֹר בְּעַצְמוֹ?', visual: '',
      choices: shuffle(src.concat(not)).map(([e, n]) => itemChoice(e, n)), answer: right[1],
      hint: 'מְקוֹר אוֹר הוּא דָּבָר שֶׁמֵּאִיר בְּעַצְמוֹ, כְּמוֹ הַשֶּׁמֶשׁ, אֵשׁ אוֹ נוּרָה',
      win: give ? `נָכוֹן! ${right[1]} מֵאִיר בְּעַצְמוֹ ✨` : `נָכוֹן! ${right[1]} לֹא מֵאִיר בְּעַצְמוֹ, רַק רוֹאִים אוֹתוֹ כְּשֶׁיֵּשׁ אוֹר ✨`,
      meta: {}, cls: 'three',
    });
  };

  V.light.shadowOf = () => {
    const [e, ...others] = some(SILHOUETTES, 3);
    choiceTask({
      t: 'light-shadowof', prompt: 'אֵיזֶה צֵל שַׁיָּךְ לַחֵפֶץ הַזֶּה?', visual: `<div class="matter">${e}</div>`,
      choices: shuffle([e].concat(others)).map((x) => ({ v: x, html: `<span class="sil">${x}</span>` })), answer: e,
      hint: 'הַצֵּל הוּא הַצּוּרָה הַשְּׁחוֹרָה שֶׁל אוֹתוֹ חֵפֶץ', win: 'נָכוֹן! הַצֵּל הוּא הַצּוּרָה הַשְּׁחוֹרָה שֶׁל הַחֵפֶץ ✨', meta: {}, cls: 'three',
    });
  };

  // a tree, the sun in the sky and, once she has answered, the shadow on the ground
  function sunScene(el, side, shadow) {
    const G = 170;
    const H = 50;
    const X = 160;
    const rad = (el * Math.PI) / 180;
    const sx = X + side * 108 * Math.cos(rad);
    const sy = Math.max(26, G - 130 * Math.sin(rad));
    const len = Math.min(140, H / Math.tan(rad));
    const x2 = X + side * -len;
    return `<svg viewBox="0 0 320 200" class="light-svg">
      <rect width="320" height="200" fill="#bfe3ff"/><rect y="${G}" width="320" height="30" fill="#7bbf6a"/>
      ${shadow ? `<rect x="${Math.min(X, x2)}" y="${G}" width="${Math.abs(x2 - X)}" height="12" rx="6" fill="#26233a" opacity=".45"/>` : ''}
      <rect x="${X - 6}" y="${G - H}" width="12" height="${H}" fill="#7a3b1e"/><circle cx="${X}" cy="${G - H - 8}" r="22" fill="#3fa564"/>
      <text x="${sx - 20}" y="${sy + 12}" font-size="38">☀️</text></svg>`;
  }

  function sunTask(t, el, side, prompt, choices, answer, hint, win) {
    choiceTask({
      t, prompt, visual: `<div id="sun-box">${sunScene(el, side, false)}</div>`, choices, answer, hint, win, meta: {}, cls: 'two',
      onSolve: () => { const b = document.getElementById('sun-box'); if (b) b.innerHTML = sunScene(el, side, true); },
    });
  }

  V.light.sunLen = () => {
    const high = rnd(0, 1) === 0;
    sunTask(
      'light-sun', high ? 78 : 22, pick([-1, 1]),
      high ? 'הַשֶּׁמֶשׁ גְּבוֹהָה בַּשָּׁמַיִם, כְּמוֹ בַּצָּהֳרַיִם. הַצֵּל שֶׁל הָעֵץ יִהְיֶה:' : 'הַשֶּׁמֶשׁ נְמוּכָה בַּשָּׁמַיִם, כְּמוֹ בַּבֹּקֶר אוֹ בָּעֶרֶב. הַצֵּל שֶׁל הָעֵץ יִהְיֶה:',
      [{ v: 'short', text: 'קָצָר' }, { v: 'long', text: 'אָרֹךְ' }], high ? 'short' : 'long',
      'כְּשֶׁהַשֶּׁמֶשׁ גְּבוֹהָה הַצֵּל קָצָר, וּכְשֶׁהִיא נְמוּכָה הַצֵּל אָרֹךְ',
      high ? 'נָכוֹן! כְּשֶׁהַשֶּׁמֶשׁ גְּבוֹהָה הַצֵּל קָצָר ✨' : 'נָכוֹן! כְּשֶׁהַשֶּׁמֶשׁ נְמוּכָה הַצֵּל אָרֹךְ ✨',
    );
  };

  V.light.sunSide = () => {
    const side = pick([-1, 1]); // -1: the sun is on the left
    sunTask(
      'light-sun', 38, side, `הַשֶּׁמֶשׁ ${side < 0 ? 'מִשְּׂמֹאל' : 'מִיָּמִין'} לָעֵץ. לְאֵיזֶה צַד יִפֹּל הַצֵּל?`,
      [{ v: 'l', text: 'שְׂמֹאלָה' }, { v: 'r', text: 'יָמִינָה' }], side < 0 ? 'r' : 'l',
      'הַצֵּל תָּמִיד נוֹפֵל לַצַּד הַנֶּגְדִּי לַשֶּׁמֶשׁ', 'נָכוֹן! הַצֵּל נוֹפֵל לַצַּד הַנֶּגְדִּי לַשֶּׁמֶשׁ ✨',
    );
  };

  const LIGHT_FACTS = [
    ['מָה צָרִיךְ כְּדֵי שֶׁיִּהְיֶה צֵל?', 'אוֹר וְחֵפֶץ', ['רַק חֹשֶׁךְ', 'מַיִם וְרוּחַ'], 'צֵל נוֹצָר כְּשֶׁחֵפֶץ חוֹסֵם אֶת הָאוֹר'],
    ['מָה קוֹרֶה לַצֵּל כְּשֶׁמְּכַבִּים אֶת הַמְּנוֹרָה?', 'הוּא נֶעֱלָם', ['הוּא גָּדֵל', 'הוּא זָז לַצַּד'], 'בְּלִי אוֹר אֵין צֵל'],
    ['מָתַי הַצֵּל שֶׁלָּנוּ הַכִּי קָצָר?', 'בַּצָּהֳרַיִם', ['בַּבֹּקֶר', 'בָּעֶרֶב'], 'בַּצָּהֳרַיִם הַשֶּׁמֶשׁ גְּבוֹהָה'],
    ['אֵיפֹה אֶפְשָׁר לִרְאוֹת צֵל בַּלַּיְלָה?', 'לְיַד פָּנָס רְחוֹב', ['בַּחֹשֶׁךְ מוּחְלָט', 'בְּתוֹךְ הַמַּיִם'], 'צֵל צָרִיךְ אוֹר, וְהַפָּנָס נוֹתֵן אוֹר'],
    ['מָה הַצֵּל?', 'מָקוֹם שֶׁחֵפֶץ חוֹסֵם בּוֹ אֶת הָאוֹר', ['לְבֵנָה שְׁחוֹרָה', 'אֲוִיר קַר'], 'הַצֵּל הוּא הַמָּקוֹם שֶׁהָאוֹר לֹא מַגִּיעַ אֵלָיו'],
    ['מְקָרְבִים חֵפֶץ לַמְּנוֹרָה. מָה קוֹרֶה לַצֵּל שֶׁלּוֹ?', 'הוּא גָּדֵל', ['הוּא קָטָן', 'הוּא נֶעֱלָם'], 'קָרוֹב לַמְּנוֹרָה הַצֵּל גָּדוֹל יוֹתֵר'],
  ];
  V.light.fact = () => factTask('light-fact', LIGHT_FACTS, 'חוֹשְׁבִים: מָה צָרִיךְ כְּדֵי שֶׁהָאוֹר יִהְיֶה חָסוּם?');

  /* ---------- float or sink ---------- */
  V.float.which = () => {
    const wantFloat = rnd(0, 1) === 1;
    const good = pick(OBJECTS.filter((o) => o.floats === wantFloat));
    const bad = some(OBJECTS.filter((o) => o.floats !== wantFloat), 2);
    choiceTask({
      t: 'float-which', prompt: wantFloat ? 'אֵיזֶה חֵפֶץ צָף עַל הַמַּיִם?' : 'אֵיזֶה חֵפֶץ שׁוֹקֵעַ בַּמַּיִם?', visual: '',
      choices: shuffle([good].concat(bad)).map((o) => itemChoice(o.e, o.name)), answer: good.name,
      hint: wantFloat ? 'חֲפָצִים קַלִּים וַחֲפָצִים עִם אֲוִיר בִּפְנִים צָפִים' : 'חֲפָצִים כְּבֵדִים, בִּמְיֻחָד מַתֶּכֶת וְאֶבֶן, שׁוֹקְעִים',
      win: `נָכוֹן! ${good.why} ✨`, meta: {}, cls: 'three',
    });
  };

  const BOATS = [
    ['כַּדּוּר פְּלַסְטֶלִינָה שׁוֹקֵעַ. מָה אֶפְשָׁר לַעֲשׂוֹת כְּדֵי שֶׁיָּצוּף?', 'לְעַצֵּב אוֹתוֹ כְּמוֹ סִירָה', ['לְהַכְבִּיד אוֹתוֹ', 'לִצְבֹּעַ אוֹתוֹ'], 'בְּסִירָה יֵשׁ מָקוֹם מָלֵא אֲוִיר, וְזֶה עוֹזֵר לָהּ לָצוּף'],
    ['סִירַת נְיָר צָפָה. מָה יִקְרֶה אִם יִכָּנְסוּ אֵלֶיהָ הַרְבֵּה מַיִם?', 'הִיא תִּשְׁקַע', ['הִיא תַּעֲוֹף', 'הִיא תִּצְמַח'], 'הַמַּיִם עוֹשִׂים אוֹתָהּ כְּבֵדָה, אָז הִיא שׁוֹקַעַת'],
    ['שָׂמִים אֲבָנִים בְּסִירָה קְטַנָּה. מָה קוֹרֶה?', 'הִיא שׁוֹקַעַת עוֹד', ['הִיא נִהְיֵית קַלָּה', 'אֵין שִׁנּוּי'], 'כְּשֶׁהַסִּירָה כְּבֵדָה יוֹתֵר הִיא שׁוֹקַעַת עוֹד'],
    ['אֵיזוֹ סִירָה תָּצוּף טוֹב יוֹתֵר?', 'סִירָה עִם הַרְבֵּה אֲוִיר', ['סִירָה מְלֵאָה מַתֶּכֶת קְטַנָּה', 'סִירָה מְלֵאָה אֲבָנִים'], 'אֲוִיר קַל, וְהוּא עוֹזֵר לַסִּירָה לָצוּף'],
  ];
  V.float.boat = () => factTask('float-boat', BOATS, 'חוֹשְׁבִים: מָה עוֹשֶׂה חֵפֶץ כָּבֵד יוֹתֵר וּמָה עוֹשֶׂה אוֹתוֹ קַל יוֹתֵר?');

  const FLOAT_FACTS = [
    ['מָה עוֹזֵר לְיֶלֶד לָצוּף בַּבְּרֵכָה?', 'מַצֵּף מָלֵא אֲוִיר', ['תִּיק כָּבֵד', 'אֶבֶן'], 'מַצֵּף מָלֵא אֲוִיר, וְאֲוִיר קַל'],
    ['לָמָּה כַּדּוּר חוֹף צָף?', 'הוּא מָלֵא אֲוִיר', ['הוּא צִבְעוֹנִי', 'הוּא כָּבֵד'], 'אֲוִיר קַל, אָז הַכַּדּוּר צָף'],
    ['לָמָּה מַפְתֵּחַ שׁוֹקֵעַ?', 'הוּא עָשׂוּי מַתֶּכֶת כְּבֵדָה', ['הוּא קַל מְאֹד', 'הוּא מָלֵא אֲוִיר'], 'מַתֶּכֶת כְּבֵדָה מִן הַמַּיִם'],
    ['מִי צָף עַל הַמַּיִם?', 'חֵפֶץ קַל', ['חֵפֶץ מַתֶּכֶת כָּבֵד', 'אֶבֶן גְּדוֹלָה'], 'חֲפָצִים קַלִּים צָפִים'],
  ];
  V.float.why = () => factTask('float-fact', FLOAT_FACTS, 'חוֹשְׁבִים: כָּבֵד אוֹ קַל? יֵשׁ בּוֹ אֲוִיר?');

  /* ---------- solid, liquid, gas ---------- */
  const MATTER = [
    { e: '🧱', n: 'לְבֵנָה', s: 'solid' }, { e: '🪨', n: 'אֶבֶן', s: 'solid' }, { e: '🧊', n: 'קֶרַח', s: 'solid' }, { e: '🪵', n: 'עֵץ', s: 'solid' },
    { e: '🔑', n: 'מַפְתֵּחַ', s: 'solid' }, { e: '⚽', n: 'כַּדּוּר', s: 'solid' }, { e: '🥄', n: 'כַּף', s: 'solid' },
    { e: '💧', n: 'מַיִם', s: 'liquid' }, { e: '🥛', n: 'חָלָב', s: 'liquid' }, { e: '🍯', n: 'דְּבַשׁ', s: 'liquid' }, { e: '🧃', n: 'מִיץ', s: 'liquid' },
    { e: '🧴', n: 'סַבּוֹן נוֹזְלִי', s: 'liquid' }, { e: '🍵', n: 'תֵּה', s: 'liquid' },
    { e: '💨', n: 'אֲוִיר', s: 'gas' }, { e: '♨️', n: 'אֵדִים', s: 'gas' }, { e: '🌬️', n: 'רוּחַ', s: 'gas' }, { e: '🎈', n: 'אֲוִיר בַּבָּלוֹן', s: 'gas' },
  ];
  const STATE_NAME = { solid: 'מוּצָק', liquid: 'נוֹזֵל', gas: 'גַּז' };
  const CHANGES = [
    ['קֶרַח מַחֲזִיקִים בַּשֶּׁמֶשׁ הַרְבֵּה זְמַן. מָה יִהְיֶה?', 'מַיִם', ['אֵדִים', 'אֶבֶן'], 'קֶרַח שֶׁמִּתְחַמֵּם נִמְס וְנַעֲשֶׂה מַיִם'],
    ['מַיִם נִכְנָסִים לַמַּקְפִּיא. מָה יִהְיֶה?', 'קֶרַח', ['אֵדִים', 'מִיץ'], 'מַיִם שֶׁמִּתְקָרְרִים מְאֹד קוֹפְאִים וְנַעֲשִׂים קֶרַח'],
    ['מַיִם בְּסִיר חַם מְאֹד. מָה עוֹלֶה מֵהַסִּיר?', 'אֵדִים', ['קֶרַח', 'אֶבֶן'], 'מַיִם שֶׁמִּתְחַמְּמִים מְאֹד הוֹפְכִים לְאֵדִים, וְזֶה גַּז'],
    ['שׁוֹקוֹלָד בַּשֶּׁמֶשׁ הַחַמָּה. מָה קוֹרֶה לוֹ?', 'הוּא נִמְס', ['הוּא קוֹפֵא', 'הוּא נַעֲשֶׂה אֲוִיר'], 'חֹם הוֹפֵךְ מוּצָק לְנוֹזֵל'],
    ['שְׁלוּלִית מַיִם עוֹמֶדֶת בַּשֶּׁמֶשׁ הַרְבֵּה זְמַן. מָה קוֹרֶה לָהּ?', 'הִיא מִתְיַבֶּשֶׁת וְהַמַּיִם עוֹלִים לָאֲוִיר', ['הִיא נַעֲשֵׂית אֶבֶן', 'הִיא נַעֲשֵׂית חָלָב'], 'הַשֶּׁמֶשׁ מְחַמֶּמֶת אֶת הַמַּיִם וְהֵם הוֹפְכִים לְאֵדִים'],
    ['שָׂמִים מִיץ בַּמַּקְפִּיא. מָה קוֹרֶה לוֹ?', 'הוּא קוֹפֵא', ['הוּא מִתְאַדֶּה', 'הוּא נַעֲשֶׂה עֵץ'], 'קֹר הוֹפֵךְ נוֹזֵל לְמוּצָק'],
    ['גְּלִידָה בַּחוֹף בַּקַּיִץ. מָה קוֹרֶה לָהּ?', 'הִיא נִמְסָה', ['הִיא קוֹפֶאֶת עוֹד', 'הִיא נַעֲשֵׂית אֲוִיר'], 'חֹם הוֹפֵךְ מוּצָק לְנוֹזֵל, וְהַגְּלִידָה נִמְסָה'],
    ['אֵדִים נוֹגְעִים בְּחַלּוֹן קַר. מָה רוֹאִים עַל הַחַלּוֹן?', 'טִפּוֹת מַיִם', ['אֲבָנִים', 'לְבֵנִים'], 'אֵדִים שֶׁמִּתְקָרְרִים הוֹפְכִים לְטִפּוֹת מַיִם'],
    ['נֵר דּוֹלֵק. מָה קוֹרֶה לַשַּׁעֲוָה סְבִיב הַלֶּהָבָה?', 'הִיא נִמְסָה וְנַעֲשֵׂית נוֹזֵל', ['הִיא נַעֲשֵׂית אֵדִים', 'הִיא נַעֲשֵׂית קֶרַח'], 'חֹם הוֹפֵךְ שַׁעֲוָה מוּצֶקֶת לְנוֹזֵל'],
    ['בַּחֹרֶף קַר מְאֹד וְיֵשׁ מַיִם בַּחוּץ. מָה יִקְרֶה לָהֶם?', 'הֵם יִקְפְּאוּ וְיֵהָפְכוּ לְקֶרַח', ['הֵם יֵהָפְכוּ לַאֲוִיר', 'הֵם יֵהָפְכוּ לְאֶבֶן'], 'קֹר גָּדוֹל הוֹפֵךְ מַיִם לְקֶרַח'],
  ];

  V.states.sort = () => {
    const run = K.run();
    const pool = MATTER.filter((m) => !run.used || !run.used.includes(m.e));
    const want = pick(['solid', 'liquid', 'gas'].filter((s) => s !== run.lastState));
    const m = pick(pool.filter((x) => x.s === want).length ? pool.filter((x) => x.s === want) : pool);
    run.used = (run.used || []).concat(m.e);
    run.lastState = m.s;
    const hints = { solid: 'מוּצָק שׁוֹמֵר עַל הַצּוּרָה שֶׁלּוֹ', liquid: 'נוֹזֵל זוֹרֵם וְלוֹקֵחַ אֶת הַצּוּרָה שֶׁל הַכְּלִי', gas: 'גַּז מְמַלֵּא אֶת כָּל הַמָּקוֹם וְקָשֶׁה לִרְאוֹת אוֹתוֹ' };
    choiceTask({
      t: 'states-sort', prompt: `מָה זֶה: ${m.n}?`, visual: `<div class="matter">${m.e}</div>`,
      choices: ['solid', 'liquid', 'gas'].map((s) => ({ v: s, text: STATE_NAME[s] })), answer: m.s, hint: hints[m.s],
      win: `נָכוֹן! ${m.n} הוּא ${STATE_NAME[m.s]} ✨`, meta: { item: m.e }, cls: 'three',
    });
  };

  V.states.change = () => factTask('states-change', CHANGES, 'חוֹשְׁבִים: חֹם אוֹ קֹר, מָה הוּא עוֹשֶׂה לַחֹמֶר?');

  V.states.odd = () => {
    const s1 = pick(['solid', 'liquid', 'gas']);
    const s2 = pick(['solid', 'liquid', 'gas'].filter((s) => s !== s1));
    const two = some(MATTER.filter((m) => m.s === s1), 2);
    const one = pick(MATTER.filter((m) => m.s === s2));
    choiceTask({
      t: 'states-odd', prompt: 'מִי לֹא שַׁיָּךְ לַשְּׁנַיִם הָאֲחֵרִים?', visual: '',
      choices: shuffle(two.concat(one)).map((m) => itemChoice(m.e, m.n)), answer: one.n,
      hint: `שְׁנַיִם מֵהֶם הֵם מִסּוּג אֶחָד: ${STATE_NAME[s1]}`, win: `נָכוֹן! ${one.n}: ${STATE_NAME[s2]}. הַשְּׁנַיִם הָאֲחֵרִים: ${STATE_NAME[s1]} ✨`, meta: {}, cls: 'three',
    });
  };

  V.states.property = () => {
    const of = (s, n) => some(MATTER.filter((m) => m.s === s), n);
    const Q = [
      ['מָה לוֹקֵחַ אֶת הַצּוּרָה שֶׁל הַכְּלִי שֶׁהוּא בְּתוֹכוֹ?', 'liquid', 'solid', 'נוֹזֵל זוֹרֵם וְלוֹקֵחַ אֶת הַצּוּרָה שֶׁל הַכְּלִי'],
      ['מָה שׁוֹמֵר עַל הַצּוּרָה שֶׁלּוֹ?', 'solid', 'liquid', 'מוּצָק שׁוֹמֵר עַל הַצּוּרָה שֶׁלּוֹ'],
      ['מָה אֶפְשָׁר לִמְזֹג לְכוֹס?', 'liquid', 'solid', 'נוֹזֵל אֶפְשָׁר לִמְזֹג, כִּי הוּא זוֹרֵם'],
      ['מָה מְמַלֵּא אֶת כָּל הַחֶדֶר וְקָשֶׁה לִרְאוֹת אוֹתוֹ?', 'gas', 'solid', 'גַּז מְמַלֵּא אֶת כָּל הַמָּקוֹם'],
    ];
    const [q, rightState, badState, hint] = pick(Q);
    const right = of(rightState, 1)[0];
    const bad = of(badState, 2);
    choiceTask({
      t: 'states-property', prompt: q, visual: '', choices: shuffle([right].concat(bad)).map((m) => itemChoice(m.e, m.n)), answer: right.n,
      hint, win: `נָכוֹן! ${right.n} הוּא ${STATE_NAME[rightState]}. ${hint} ✨`, meta: {}, cls: 'three',
    });
  };

  /* ---------- clock ---------- */
  function timeOptions(ans, extra) {
    const set = new Map([[ans, 1]]);
    extra.forEach(([h, m]) => { if (set.size < 4) set.set(digital(h, m), 1); });
    while (set.size < 4) set.set(digital(rnd(1, 12), pick([0, 30])), 1);
    return shuffle([...set.keys()]).map((k) => ({ v: k, html: ltr(k) }));
  }
  const prev = (h) => (h === 1 ? 12 : h - 1);
  const next = (h) => (h % 12) + 1;
  const clockHint = 'מוֹנִים קָדִימָה עַל הַשָּׁעוֹן: כָּל שָׁעָה הַמַּחוֹג הַקָּצָר זָז מִסְפָּר אֶחָד, וְחֲצִי שָׁעָה הוּא חֲצִי הַדֶּרֶךְ';

  V.clock.later = () => {
    const h = rnd(1, 12);
    const m = pick([0, 30]);
    const k = rnd(1, 3);
    const h2 = ((h - 1 + k) % 12) + 1;
    const ans = digital(h2, m);
    choiceTask({
      t: 'clock-later', prompt: `הַשָּׁעוֹן מַרְאֶה אֶת הַשָּׁעָה עַכְשָׁיו. מָה תִּהְיֶה הַשָּׁעָה בְּעוֹד ${['שָׁעָה', 'שְׁעָתַיִם', 'שָׁלוֹשׁ שָׁעוֹת'][k - 1]}?`, visual: clockSvg(h, m, 200),
      choices: timeOptions(ans, [[next(h2), m], [prev(h2), m], [h2, m === 0 ? 30 : 0], [h, m]]), answer: ans, hint: clockHint, win: `נָכוֹן! ${ans} ✨`, meta: { time: ans },
    });
  };

  V.clock.half = () => {
    const h = rnd(1, 12);
    const m = pick([0, 30]);
    const [h2, m2] = m === 0 ? [h, 30] : [next(h), 0];
    const ans = digital(h2, m2);
    choiceTask({
      t: 'clock-half', prompt: 'הַשָּׁעוֹן מַרְאֶה אֶת הַשָּׁעָה עַכְשָׁיו. מָה תִּהְיֶה הַשָּׁעָה בְּעוֹד חֲצִי שָׁעָה?', visual: clockSvg(h, m, 200),
      choices: timeOptions(ans, [[next(h2), m2], [prev(h2), m2], [h, m], [h2, m2 === 0 ? 30 : 0]]), answer: ans, hint: clockHint, win: `נָכוֹן! ${ans} ✨`, meta: { time: ans },
    });
  };

  const CLOCK_FACTS = [
    ['הַמַּחוֹג הַקָּצָר (הָאָדֹם) מַרְאֶה:', 'שָׁעוֹת', ['דַּקּוֹת', 'יָמִים'], 'הַמַּחוֹג הַקָּצָר מַרְאֶה שָׁעוֹת, וְהָאָרֹךְ מַרְאֶה דַּקּוֹת'],
    ['הַמַּחוֹג הָאָרֹךְ (הַכָּחֹל) מַרְאֶה:', 'דַּקּוֹת', ['שָׁעוֹת', 'יָמִים'], 'הַמַּחוֹג הָאָרֹךְ מַרְאֶה דַּקּוֹת'],
    ['כַּמָּה דַּקּוֹת יֵשׁ בְּחֲצִי שָׁעָה?', '30', ['15', '60'], 'שָׁעָה הִיא 60 דַּקּוֹת, אָז חֲצִי שָׁעָה הִיא 30'],
    ['כַּמָּה דַּקּוֹת יֵשׁ בְּשָׁעָה שְׁלֵמָה?', '60', ['30', '100'], 'שָׁעָה שְׁלֵמָה הִיא 60 דַּקּוֹת'],
    ['הַמַּחוֹג הָאָרֹךְ עַל 12 וְהַקָּצָר עַל 5. מָה הַשָּׁעָה?', '5:00', ['5:30', '12:05'], 'כְּשֶׁהָאָרֹךְ עַל 12 זוֹ שָׁעָה שְׁלֵמָה'],
    ['הַמַּחוֹג הָאָרֹךְ עַל 6 וְהַקָּצָר בֵּין 3 לְ-4. מָה הַשָּׁעָה?', '3:30', ['4:00', '6:03'], 'כְּשֶׁהָאָרֹךְ עַל 6 זֶה חֲצִי שָׁעָה'],
  ];
  V.clock.hands = () => factTask('clock-hands', CLOCK_FACTS, 'הַמַּחוֹג הַקָּצָר מַרְאֶה שָׁעָה, הָאָרֹךְ מַרְאֶה דַּקּוֹת. כְּשֶׁהוּא עַל 6 זֶה חֲצִי שָׁעָה');

  /* ---------- measuring ---------- */
  const dotOf = (c) => `<span class="dot" style="background:${BL.COLORS[c][0]}"></span>${BL.COLORS[c][1]}`;

  V.measure.longest = () => {
    const longest = rnd(0, 1) === 0;
    const cms = some([2, 3, 4, 5, 6, 7, 8, 9, 10], 3);
    const cols = shuffle([0, 1, 2, 3]).slice(0, 3);
    const bars = cms.map((cm, i) => ({ cm, c: cols[i] }));
    const right = bars.reduce((a, b) => ((longest ? b.cm > a.cm : b.cm < a.cm) ? b : a));
    choiceTask({
      t: 'measure-longest', prompt: longest ? 'אֵיזוֹ לְבֵנָה הִיא הָאֲרֻכָּה בְּיוֹתֵר? אֶפְשָׁר לִבְחֹר לְפִי הַצֶּבַע.' : 'אֵיזוֹ לְבֵנָה הִיא הַקְּצָרָה בְּיוֹתֵר? אֶפְשָׁר לִבְחֹר לְפִי הַצֶּבַע.',
      visual: rulerSvg(bars), choices: shuffle(bars).map((b) => ({ v: b.c, html: dotOf(b.c) })), answer: right.c,
      hint: 'מַשְׁווֹת אֶת הַמָּקוֹם שֶׁבּוֹ כָּל לְבֵנָה נִגְמֶרֶת עַל הַסַּרְגֵּל', win: `נָכוֹן! ${right.cm} סֶנְטִימֶטְרִים ✨`, meta: {}, cls: 'three',
    });
  };

  V.measure.sum = () => {
    const a = rnd(2, 6);
    const b = rnd(2, 10 - a);
    const ans = a + b;
    choiceTask({
      t: 'measure-sum', prompt: 'מַצְמִידִים אֶת שְׁתֵּי הַלְּבֵנִים אַחַת אַחֲרֵי הַשְּׁנִיָּה. מָה הָאֹרֶךְ שֶׁלָּהֶן בְּיַחַד?', visual: rulerSvg([{ cm: a, c: 0 }, { cm: b, c: 2 }]),
      choices: numChoices(ans), answer: ans, hint: `מוֹדְדִים כָּל אַחַת וּמְחַבְּרִים: ${a} + ${b}`, win: `נָכוֹן! ${a} + ${b} = ${ans} סֶנְטִימֶטְרִים ✨`, meta: {},
    });
  };

  const SMALL = [['✏️', 'עִפָּרוֹן'], ['🧱', 'לְבֵנָה'], ['🪥', 'מִבְרֶשֶׁת שִׁנַּיִם'], ['🍪', 'עוּגִיָּה'], ['🐜', 'נְמָלָה'], ['🔑', 'מַפְתֵּחַ']];
  const BIG = [['🚪', 'דֶּלֶת'], ['🚌', 'אוֹטוֹבּוּס'], ['🌳', 'עֵץ'], ['🏫', 'בֵּית סֵפֶר'], ['🛻', 'מַשָּׂאִית'], ['🦒', 'גִּ׳ירָפָה']];
  V.measure.units = () => {
    const small = rnd(0, 1) === 0;
    const [e, n] = pick(small ? SMALL : BIG);
    choiceTask({
      t: 'measure-units', prompt: `בְּמָה כְּדַאי לִמְדֹּד אֶת הָאֹרֶךְ: ${n}?`, visual: `<div class="matter">${e}</div>`,
      choices: [{ v: 'cm', text: 'סֶנְטִימֶטְרִים' }, { v: 'm', text: 'מֶטְרִים' }], answer: small ? 'cm' : 'm',
      hint: 'דְּבָרִים קְטַנִּים מוֹדְדִים בְּסֶנְטִימֶטְרִים, וּדְבָרִים גְּדוֹלִים בְּמֶטְרִים. מֶטֶר אֶחָד הוּא 100 סֶנְטִימֶטְרִים',
      win: small ? `נָכוֹן! ${n} קָטָן, אָז מוֹדְדִים בְּסֶנְטִימֶטְרִים ✨` : `נָכוֹן! ${n} גָּדוֹל, אָז מוֹדְדִים בְּמֶטְרִים ✨`, meta: {}, cls: 'two',
    });
  };
  /* ---------- generators: the questions are built from parts (materials, numbers, positions), so there are very many ---------- */
  const MATERIALS = [
    { n: 'עֵץ', m: 'מֵעֵץ', e: '🪵', f: true }, { n: 'קֶצֶף', m: 'מִקֶּצֶף', e: '🧽', f: true }, { n: 'פְּקָק', m: 'מִפְּקָק', e: '🍾', f: true },
    { n: 'מַתֶּכֶת', m: 'מִמַּתֶּכֶת', e: '⚙️', f: false }, { n: 'אֶבֶן', m: 'מֵאֶבֶן', e: '🪨', f: false }, { n: 'זְכוּכִית', m: 'מִזְּכוּכִית', e: '🪟', f: false },
    { n: 'חֶרֶס', m: 'מֵחֶרֶס', e: '🏺', f: false }, { n: 'בֵּטוֹן', m: 'מִבֵּטוֹן', e: '🧱', f: false },
  ];
  const SOLID_THINGS = ['כַּדּוּר', 'קֻבִּיָּה', 'פֶּסֶל', 'כּוֹכָב', 'לֵב', 'מַטְבֵּעַ'];
  const matWhy = (x) => `הַחֹמֶר ${x.n} ${x.f ? 'קַל' : 'כָּבֵד'} מִן הַמַּיִם, אָז הַחֵפֶץ ${x.f ? 'צָף' : 'שׁוֹקֵעַ'}`;

  V.float.combo = () => {
    const x = pick(MATERIALS);
    const thing = pick(SOLID_THINGS);
    choiceTask({
      t: 'float-combo', prompt: `${thing} ${x.m}: צָף אוֹ שׁוֹקֵעַ בַּמַּיִם?`, visual: `<div class="matter">${x.e}</div>`,
      choices: [{ v: true, html: '🛟 צָף' }, { v: false, html: '⚓ שׁוֹקֵעַ' }], answer: x.f, hint: 'חוֹשְׁבִים עַל הַחֹמֶר: עֵץ וּפְקָק קַלִּים, מַתֶּכֶת וְאֶבֶן כְּבֵדוֹת',
      win: `נָכוֹן! ${matWhy(x)} ✨`, meta: { mat: x.n }, cls: 'two',
    });
  };

  V.float.size = () => {
    const x = pick(MATERIALS);
    const both = x.f ? 'sf' : 'ss';
    choiceTask({
      t: 'float-size', prompt: `חֲתִיכַת ${x.n} גְּדוֹלָה וַחֲתִיכַת ${x.n} קְטַנָּה נִכְנָסוֹת לַמַּיִם. מָה קוֹרֶה?`, visual: `<div class="matter">${x.e}</div>`,
      choices: [{ v: 'sf', text: 'שְׁתֵּיהֶן צָפוֹת' }, { v: 'ss', text: 'שְׁתֵּיהֶן שׁוֹקְעוֹת' }, { v: 'mix', text: 'הַגְּדוֹלָה שׁוֹקַעַת וְהַקְּטַנָּה צָפָה' }], answer: both,
      hint: 'הַחֹמֶר קוֹבֵעַ אִם צָף אוֹ שׁוֹקֵעַ, לֹא הַגֹּדֶל', win: `נָכוֹן! ${matWhy(x)}, בֵּין אִם הוּא גָּדוֹל וּבֵין אִם קָטָן ✨`, meta: { mat: x.n }, cls: 'wide',
    });
  };

  const labelled = (a, b) => `<div class="pair"><div><p class="muted">תְּמוּנָה א</p>${a}</div><div><p class="muted">תְּמוּנָה ב</p>${b}</div></div>`;
  const twoDistinct = (lo, hi, gap) => {
    let a;
    let b;
    do { a = rnd(lo, hi); b = rnd(lo, hi); } while (Math.abs(a - b) < gap);
    return [a, b];
  };

  V.light.compare = () => {
    const [x1, x2] = twoDistinct(95, 230, 40); // the further from the lamp (bigger x), the smaller the shadow
    const bigger = x1 < x2 ? 'a' : 'b';
    choiceTask({
      t: 'light-compare', prompt: 'בְּאֵיזוֹ תְּמוּנָה הַצֵּל עַל הַקִּיר גָּדוֹל יוֹתֵר?', visual: labelled(K.lightScene(x1), K.lightScene(x2)),
      choices: [{ v: 'a', text: 'תְּמוּנָה א' }, { v: 'b', text: 'תְּמוּנָה ב' }], answer: bigger,
      hint: 'הַצֵּל גָּדוֹל יוֹתֵר כְּשֶׁהַלְּבֵנָה קְרוֹבָה יוֹתֵר לַמְּנוֹרָה', win: 'נָכוֹן! הַלְּבֵנָה הַקְּרוֹבָה לַמְּנוֹרָה עוֹשָׂה צֵל גָּדוֹל יוֹתֵר ✨', meta: {}, cls: 'two',
    });
  };

  V.light.sunCompare = () => {
    const [e1, e2] = twoDistinct(22, 80, 14);
    const side = pick([-1, 1]);
    const longer = e1 < e2 ? 'a' : 'b';
    choiceTask({
      t: 'light-suncompare', prompt: 'בְּאֵיזוֹ תְּמוּנָה הַצֵּל אָרֹךְ יוֹתֵר?', visual: labelled(sunScene(e1, side, true), sunScene(e2, side, true)),
      choices: [{ v: 'a', text: 'תְּמוּנָה א' }, { v: 'b', text: 'תְּמוּנָה ב' }], answer: longer,
      hint: 'כְּשֶׁהַשֶּׁמֶשׁ נְמוּכָה יוֹתֵר בַּשָּׁמַיִם הַצֵּל אָרֹךְ יוֹתֵר', win: 'נָכוֹן! שֶׁמֶשׁ נְמוּכָה עוֹשָׂה צֵל אָרֹךְ יוֹתֵר ✨', meta: {}, cls: 'two',
    });
  };

  const SUBSTANCES = [
    { e: '💧', names: ['קֶרַח', 'מַיִם', 'אֵדִים'] }, { e: '🍫', names: ['שׁוֹקוֹלָד קָשֶׁה', 'שׁוֹקוֹלָד נָמֵס'] }, { e: '🧈', names: ['חֶמְאָה קָשָׁה', 'חֶמְאָה נְמֵסָה'] },
    { e: '🕯️', names: ['שַׁעֲוָה קָשָׁה', 'שַׁעֲוָה נְמֵסָה'] }, { e: '🍦', names: ['גְּלִידָה קְפוּאָה', 'גְּלִידָה נְמֵסָה'] },
  ];
  const ORDER = ['solid', 'liquid', 'gas'];
  V.states.heat = () => {
    const s = pick(SUBSTANCES);
    const heat = rnd(0, 1) === 0;
    const from = pick(s.names.map((_, i) => i).filter((i) => (heat ? i < s.names.length - 1 : i > 0)));
    const to = from + (heat ? 1 : -1);
    choiceTask({
      t: 'states-heat', prompt: `${heat ? 'מְחַמְּמִים' : 'מְקָרְרִים'} ${s.names[from]} הַרְבֵּה. בַּסּוֹף הַחֹמֶר יִהְיֶה:`, visual: `<div class="matter">${s.e}</div>`,
      choices: ORDER.map((k) => ({ v: k, text: STATE_NAME[k] })), answer: ORDER[to],
      hint: heat ? 'חֹם: מוּצָק נִמְס וְנַעֲשֶׂה נוֹזֵל, וְנוֹזֵל מִתְאַדֶּה וְנַעֲשֶׂה גַּז' : 'קֹר: גַּז מִתְעַבֶּה וְנַעֲשֶׂה נוֹזֵל, וְנוֹזֵל קוֹפֵא וְנַעֲשֶׂה מוּצָק',
      win: `נָכוֹן! ${s.names[from]} ${heat ? 'מִתְחַמֵּם' : 'מִתְקָרֵר'} וְנַעֲשֶׂה ${s.names[to]}, וְזֶה ${STATE_NAME[ORDER[to]]} ✨`, meta: {}, cls: 'three',
    });
  };

  /* ---------- picture graph (rows of little pictures) ---------- */
  const THEMES = [['🍎', 'תַּפּוּחִים'], ['🍌', 'בָּנָנוֹת'], ['🍇', 'עֲנָבִים'], ['🍓', 'תּוּתִים'], ['🐶', 'כְּלָבִים'], ['🐱', 'חֲתוּלִים'], ['🐟', 'דָּגִים'], ['🦋', 'פַּרְפָּרִים'], ['⭐', 'כּוֹכָבִים'], ['🌸', 'פְּרָחִים'], ['🚗', 'מְכוֹנִיּוֹת'], ['🧱', 'לְבֵנִים']];
  V.graph.picto = () => {
    const items = some(THEMES, 3);
    const counts = some([1, 2, 3, 4, 5, 6, 7, 8], 3);
    const rows = items.map(([e, n], i) => `<div class="pr"><span class="pl">${n}</span><span class="pe">${e.repeat(counts[i])}</span></div>`).join('');
    const visual = `<div class="picto">${rows}</div>`;
    const mode = pick(['count', 'most', 'least', 'diff', 'total']);
    const idx = [0, 1, 2];
    const [a, b] = some(idx, 2);
    const E = (i) => items[i][0];
    const numQ = (t, prompt, ans, hint, win) => choiceTask({ t, prompt, visual, choices: numChoices(ans), answer: ans, hint, win, meta: {} });
    if (mode === 'count') numQ('picto-count', `כַּמָּה ${E(a)} יֵשׁ?`, counts[a], 'סוֹפְרִים אֶת הַתְּמוּנוֹת בַּשּׁוּרָה', `נָכוֹן! ${counts[a]} ✨`);
    else if (mode === 'total') numQ('picto-total', `כַּמָּה ${E(a)} וְעוֹד ${E(b)} יֵשׁ בְּיַחַד?`, counts[a] + counts[b], `מְחַבְּרִים: ${counts[a]} + ${counts[b]}`, `נָכוֹן! ${counts[a]} + ${counts[b]} = ${counts[a] + counts[b]} ✨`);
    else if (mode === 'diff') {
      const [hi, lo] = counts[a] > counts[b] ? [a, b] : [b, a];
      numQ('picto-diff', `בְּכַמָּה יֵשׁ יוֹתֵר ${E(hi)} מִ-${E(lo)}?`, counts[hi] - counts[lo], `מְחַסְּרִים: ${counts[hi]} - ${counts[lo]}`, `נָכוֹן! ${counts[hi]} - ${counts[lo]} = ${counts[hi] - counts[lo]} ✨`);
    } else {
      const most = mode === 'most';
      const right = idx.reduce((p, c) => ((most ? counts[c] > counts[p] : counts[c] < counts[p]) ? c : p));
      choiceTask({
        t: `picto-${mode}`, prompt: most ? 'אֵיזֶה דָּבָר יֵשׁ הֲכִי הַרְבֵּה?' : 'אֵיזֶה דָּבָר יֵשׁ הֲכִי מְעַט?', visual,
        choices: items.map(([e, n], i) => ({ v: i, html: `<span class="big-e">${e}</span><br>${n}` })), answer: right,
        hint: most ? 'הַשּׁוּרָה הָאֲרֻכָּה בְּיוֹתֵר' : 'הַשּׁוּרָה הַקְּצָרָה בְּיוֹתֵר', win: `נָכוֹן! ${items[right][1]} ✨`, meta: {}, cls: 'three',
      });
    }
  };
})(window);
