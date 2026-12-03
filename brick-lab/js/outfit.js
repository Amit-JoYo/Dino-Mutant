/* The closet's catalog and what she owns. Items cost studs (🔩), the same studs the factory pays.
   State: BL.state.closet = { owned: { id: 1 }, worn: { slot: id }, gift: bool }. Items that cost 0 are always owned. */
(function (global) {
  'use strict';

  const BL = global.BL;

  const SLOTS = [
    ['skin', '🧑', 'צֶבַע עוֹר'],
    ['head', '🎩', 'כּוֹבָעִים'],
    ['face', '😀', 'פָּנִים'],
    ['torso', '👕', 'חוּלְצָה'],
    ['print', '✨', 'דְּפוּס'],
    ['legs', '👖', 'מִכְנָסַיִם'],
    ['back', '🎒', 'גַּב'],
  ];

  // [slot, key, name, price, colour (hex) or emoji for the card]
  const COL = (slot, key, name, price, hex) => [slot, key, name, price, hex];
  const TORSO = [['red', 'אָדֹם', 0, 0xe4572e], ['blue', 'כָּחֹל', 0, 0x2f7de1], ['green', 'יָרֹק', 0, 0x3fa564], ['yellow', 'צָהֹב', 0, 0xffd23f], ['orange', 'כָּתֹם', 5, 0xff9a3d], ['purple', 'סָגֹל', 5, 0x8f5be8], ['pink', 'וָרֹד', 5, 0xff7ab0], ['white', 'לָבָן', 5, 0xf3f3f3], ['black', 'שָׁחֹר', 5, 0x2b2b33], ['teal', 'טוּרְקִיז', 8, 0x1fb5c9], ['brown', 'חוּם', 8, 0x8a5a2b], ['gold', 'זָהָב', 14, 0xe0b100]];
  const LEGS = [['blue', 'כָּחֹל', 0, 0x2f5fb0], ['black', 'שָׁחֹר', 0, 0x2b2b33], ['green', 'יָרֹק', 0, 0x3a8a52], ['red', 'אָדֹם', 5, 0xd64545], ['brown', 'חוּם', 5, 0x8a5a2b], ['white', 'לָבָן', 5, 0xf3f3f3], ['purple', 'סָגֹל', 5, 0x6a3fb8], ['orange', 'כָּתֹם', 5, 0xff9a3d], ['grey', 'אָפֹר', 5, 0x8a8a96], ['pink', 'וָרֹד', 8, 0xff7ab0]];
  const SKIN = [['yellow', 'צָהֹב', 0, 0xffd23f], ['peach', 'אֹפֶק', 0, 0xf4c9a0], ['tan', 'שָׁזוּף', 0, 0xd9a066], ['brown', 'חוּם', 0, 0x8a5a3a], ['green', 'יָרֹק', 0, 0x7fcf6e], ['blue', 'כָּחֹל', 0, 0x6cb0f2], ['pink', 'וָרֹד', 0, 0xf7a8c4]];

  const ITEMS = []
    .concat(SKIN.map((s) => COL('skin', s[0], s[1], s[2], s[3])))
    .concat([
      ['head', 'none', 'בְּלִי כּוֹבַע', 0, '🙂'], ['head', 'hair', 'שֵׂעָר קָצָר', 10, '💇'], ['head', 'cap', 'כּוֹבַע בֵּיסְבּוֹל', 12, '🧢'], ['head', 'pony', 'קוּקוּ', 12, '👧'],
      ['head', 'bunny', 'אָזְנֵי אַרְנָב', 18, '🐰'], ['head', 'chef', 'כּוֹבַע שֶׁף', 20, '👨‍🍳'], ['head', 'hard', 'קַסְדַּת עֲבוֹדָה', 20, '👷'], ['head', 'cowboy', 'כּוֹבַע בּוֹקֶר', 24, '🤠'],
      ['head', 'tophat', 'צִילִינְדֶּר', 28, '🎩'], ['head', 'wizard', 'כּוֹבַע קוֹסֵם', 32, '🧙'], ['head', 'crown', 'כֶּתֶר', 45, '👑'],
      ['face', 'smile', 'חִיּוּךְ', 0, '🙂'], ['face', 'wink', 'קְרִיצָה', 8, '😉'], ['face', 'grin', 'חִיּוּךְ רָחָב', 10, '😁'], ['face', 'surprised', 'מֻפְתָּע', 10, '😮'],
      ['face', 'cool', 'מִשְׁקְפֵי שֶׁמֶשׁ', 15, '😎'], ['face', 'mustache', 'שָׂפָם', 15, '👨'],
    ])
    .concat(TORSO.map((s) => COL('torso', s[0], s[1], s[2], s[3])))
    .concat([['print', 'none', 'חָלָק', 0, '▫️'], ['print', 'stripe', 'פַּסִּים', 10, '🟰'], ['print', 'buttons', 'כַּפְתּוֹרִים', 10, '🔘'], ['print', 'pocket', 'כִּיס', 10, '👔'], ['print', 'belt', 'חֲגוֹרָה', 15, '🥋'], ['print', 'star', 'כּוֹכָב', 20, '⭐']])
    .concat(LEGS.map((s) => COL('legs', s[0], s[1], s[2], s[3])))
    .concat([['back', 'none', 'בְּלִי', 0, '🚫'], ['back', 'backpack', 'תִּיק גַּב', 25, '🎒'], ['back', 'cape', 'גְּלִימָה', 35, '🦸'], ['back', 'wings', 'כְּנָפַיִם', 45, '🪽'], ['back', 'jetpack', 'תִּיק סִילוֹן', 50, '🚀']])
    .map((a) => ({ id: `${a[0]}:${a[1]}`, slot: a[0], key: a[1], name: a[2], price: a[3], face: a[4] }));

  const BY_ID = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
  const DEFAULTS = { skin: 'skin:yellow', head: 'head:none', face: 'face:smile', torso: 'torso:red', print: 'print:none', legs: 'legs:blue', back: 'back:none' };

  function state() {
    const s = BL.state;
    if (!s.closet) s.closet = { owned: {}, worn: Object.assign({}, DEFAULTS), gift: false };
    const c = s.closet;
    SLOTS.forEach(([slot]) => { if (!BY_ID[c.worn[slot]]) c.worn[slot] = DEFAULTS[slot]; });
    return c;
  }

  const Outfit = {
    SLOTS, ITEMS, DEFAULTS,
    get: (id) => BY_ID[id],
    items: (slot) => ITEMS.filter((i) => i.slot === slot),
    owns: (id) => !!BY_ID[id] && (BY_ID[id].price === 0 || !!state().owned[id]),
    worn: () => Object.assign({}, state().worn),

    /* The ids turned into what the 3D figure needs: colours as numbers, the rest as names. */
    resolve(ids) {
      const w = ids || state().worn;
      const col = (slot) => BY_ID[w[slot]].face;
      return { skin: col('skin'), head: BY_ID[w.head].key, face: BY_ID[w.face].key, torso: col('torso'), print: BY_ID[w.print].key, legs: col('legs'), back: BY_ID[w.back].key };
    },

    wear(slot, id) {
      if (!Outfit.owns(id)) return false;
      state().worn[slot] = id;
      BL.save();
      return true;
    },

    /* What the ids in a draft outfit that she does not own yet would cost. */
    missing(draft) {
      return SLOTS.map(([slot]) => draft[slot]).filter((id) => !Outfit.owns(id));
    },
    cost: (draft) => Outfit.missing(draft).reduce((a, id) => a + BY_ID[id].price, 0),

    buy(draft) {
      const need = Outfit.cost(draft);
      if (need > BL.getStuds()) return false;
      if (need) BL.spendStuds(need);
      Outfit.missing(draft).forEach((id) => { state().owned[id] = 1; });
      SLOTS.forEach(([slot]) => { state().worn[slot] = draft[slot]; });
      BL.save();
      return true;
    },

    /* A welcome gift of studs, once, so the first try-on can end in a purchase. */
    ensure() {
      const c = state();
      if (!c.gift) { c.gift = true; BL.addStuds(25); }
    },
  };

  global.Outfit = Outfit;
})(window);
