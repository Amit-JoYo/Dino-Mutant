/* Spelling by ear: she hears a word and taps letter tiles in order (with two extra letters in the mix). */
(function (global) {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const P = () => global.Puzzles;

  const BASIC = ['בַּיִת', 'כֶּלֶב', 'חָתוּל', 'סֵפֶר', 'שֶׁמֶשׁ', 'עֵץ', 'פֶּרַח', 'יָם', 'יוֹם', 'אַבָּא', 'אִמָּא', 'דָּג', 'גַּן', 'יֶלֶד', 'דֶּלֶת', 'כִּסֵּא', 'לֶחֶם', 'מַיִם', 'כּוֹכָב', 'חָלָב'];
  const ALPHABET = 'אבגדהוזחטיכלמנסעפצקרשת'.split('');
  const FIN = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  const FINAL_OF = { 'כ': 'ך', 'מ': 'ם', 'נ': 'ן', 'פ': 'ף', 'צ': 'ץ' };

  let cur = null;

  const lettersOf = (w) => (P().stripNikud(w).match(/[א-ת]/g) || []).map((c) => FIN[c] || c);

  function pool() {
    const mine = (global.App.getWords() || []).filter((w) => {
      const n = lettersOf(w).length;
      return n >= 2 && n <= 6;
    });
    return BASIC.concat(mine);
  }

  function next() {
    const word = P().util.pick(pool());
    const letters = lettersOf(word);
    const extra = P().util.shuffle(ALPHABET.filter((c) => !letters.includes(c))).slice(0, 2);
    const tiles = P().util.shuffle(letters.concat(extra).map((c, i) => ({ c, id: i, used: false })));
    cur = { word, letters, tiles, pos: 0, wrong: 0, t0: Date.now(), done: false };
    $('btn-spell-next').hidden = true;
    $('spell-feedback').textContent = '';
    render();
    global.App.speak(word);
  }

  function render() {
    const slots = cur.letters.map((c, i) => {
      const filled = i < cur.pos;
      const shown = filled ? (i === cur.letters.length - 1 ? FINAL_OF[c] || c : c) : '';
      return `<span class="slot${filled ? ' on' : ''}">${shown}</span>`;
    }).join('');
    $('spell-slots').innerHTML = slots;
    $('spell-tiles').innerHTML = cur.tiles.map((t) => `<button class="tile" data-id="${t.id}" ${t.used ? 'disabled' : ''}>${t.c}</button>`).join('');
  }

  function tap(e) {
    const b = e.target.closest('.tile');
    if (!b || !cur || cur.done || b.disabled) return;
    const t = cur.tiles.find((x) => x.id === Number(b.dataset.id));
    const exp = cur.letters[cur.pos];
    if (t.c === exp) {
      t.used = true;
      cur.pos++;
      render();
      if (cur.pos === cur.letters.length) finish();
    } else {
      cur.wrong++;
      b.classList.add('shake');
      setTimeout(() => b.classList.remove('shake'), 400);
      $('spell-feedback').textContent = 'לֹא הָאוֹת הַזֹּאת. הַקְשִׁיבִי שׁוּב 🔊';
      $('spell-feedback').className = 'write-feedback bad';
      if (global.Stats) global.Stats.log('spell', { ok: false, w: P().stripNikud(cur.word), pos: cur.pos, exp, got: t.c });
    }
  }

  function finish() {
    cur.done = true;
    const App = global.App;
    App.addDna(cur.wrong === 0 ? 4 : 2);
    App.save();
    if (global.Stats) global.Stats.log('spell', { ok: true, w: P().stripNikud(cur.word), wrong: cur.wrong, ms: Math.min(300000, Date.now() - cur.t0) });
    $('spell-feedback').textContent = `כָּל הַכָּבוֹד! ${cur.word} ✨ ${cur.wrong === 0 ? '+4' : '+2'} דנ״א`;
    $('spell-feedback').className = 'write-feedback good';
    $('btn-spell-next').hidden = false;
  }

  function open() {
    $('write-pick').hidden = true;
    $('write-pad').hidden = true;
    $('write-spell').hidden = false;
    next();
  }

  function init() {
    if (!$('btn-spell')) return;
    $('btn-spell').addEventListener('click', open);
    $('spell-tiles').addEventListener('click', tap);
    $('btn-spell-next').addEventListener('click', next);
    $('btn-spell-say').addEventListener('click', () => cur && global.App.speak(cur.word));
    $('btn-spell-back').addEventListener('click', () => global.App.showTab('write'));
  }

  global.Spelling = { init };
})(window);
