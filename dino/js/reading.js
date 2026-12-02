/* Karaoke word-by-word school reading mode. */
(function (global) {
  'use strict';

  const esc = (s) => global.Puzzles.escapeHtml(s);

  const DEFAULT_STORIES = [
    {
      id: 'sample-dino',
      title: 'הַדִּינוֹזָאוּר הַקָּטָן',
      text: [
        'בְּיַעַר גָּדוֹל חַי דִּינוֹזָאוּר קָטָן. שְׁמוֹ הָיָה דִּינוֹ.',
        'יוֹם אֶחָד דִּינוֹ מָצָא בֵּיצָה גְּדוֹלָה עַל הָאֲדָמָה. הוּא שָׁמַר עָלֶיהָ כָּל הַיּוֹם.',
        'בַּלַּיְלָה הַבֵּיצָה נִסְדְּקָה, וְדִינוֹזָאוּר קָטָן יָצָא מִמֶּנָּה. דִּינוֹ חִיֵּךְ וְאָמַר: שָׁלוֹם, חָבֵר חָדָשׁ!',
      ].join('\n'),
    },
    {
      id: 'sample-space',
      title: 'מַסָּע לֶחָלָל',
      text: [
        'הַלַּיְלָה הַיַּלְדָּה הִבִּיטָה בַּכּוֹכָבִים. הִיא רָאֲתָה רַקֶּטָה קְטַנָּה בַּשָּׁמַיִם.',
        'הָרַקֶּטָה נָחֲתָה עַל הַיָּרֵחַ. אַסְטְרוֹנָאוּט קָטָן יָצָא מִמֶּנָּה וְנִפְנֵף לָהּ.',
        'הַיַּלְדָּה חָלְמָה עַל חָלָל גָּדוֹל וְעַל חֲבֵרִים חֲדָשִׁים.',
      ].join('\n'),
    },
  ];

  let story = null;
  let level = 0;
  let paragraphs = [];
  let parIdx = 0;
  let wordIdx = 0;
  let words = [];
  let track = null; // reading measurements for the current paragraph (shown to parents only)
  const $ = (id) => document.getElementById(id);

  function parse(text) {
    return String(text)
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
  }

  /* ---------- voice mode: listen to the child and advance when the word is read ---------- */
  const SR = global.SpeechRecognition || global.webkitSpeechRecognition;
  const FINALS = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  let rec = null;
  let listening = false;
  let consumed = {};

  const norm = (s) => (global.Puzzles.stripNikud(s).match(/[א-ת]/g) || []).map((c) => FINALS[c] || c).join('');
  // Letters that sound the same in modern Hebrew, so the recognizer's spelling (אתי / אטי) still counts.
  const SOUND = { 'ת': 'ט', 'ק': 'כ', 'ח': 'כ', 'ע': 'א' };
  const skeleton = (s) => s.replace(/[וי]/g, '').replace(/[תקחע]/g, (c) => SOUND[c]);

  function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++)
      for (let j = 1; j <= b.length; j++)
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }

  // Recognizers return unpointed text with free spelling, so compare letters only, ignoring ו/י, treating same-sounding letters as equal and allowing one typo in longer words.
  function matches(expected, spoken) {
    const a = norm(expected);
    const b = norm(spoken);
    if (!a) return true;
    if (!b) return false;
    if (a === b) return true;
    const sa = skeleton(a);
    const sb = skeleton(b);
    if (!sa || !sb) return false;
    return sa === sb || (sa.length >= 4 && lev(sa, sb) <= 1);
  }

  function setMicUi() {
    const b = $('btn-mic');
    b.classList.toggle('listening', listening);
    b.textContent = listening ? '⏹ מַקְשִׁיב... (לַחֲצִי לַעֲצֹר)' : '🎤 קְרִיאָה בְּקוֹל — הַמִּלָּה תִּתְקַדֵּם לְבַד';
    $('reader-heard').hidden = !listening;
    if (!listening) $('reader-heard').textContent = '';
  }

  function stopListening() {
    listening = false;
    if (rec) {
      rec.onend = null;
      try { rec.abort(); } catch (e) { /* already stopped */ }
      rec = null;
    }
    setMicUi();
  }

  function startListening() {
    if (!SR) return global.App.toast('הַדַּפְדְּפָן הַזֶּה לֹא תּוֹמֵךְ בְּזִהוּי דִּבּוּר. אֶפְשָׁר לְהִשְׁתַּמֵּשׁ בְּכַּפְתּוֹר ➔');
    if (global.speechSynthesis) global.speechSynthesis.cancel();
    consumed = {};
    rec = new SR();
    rec.lang = 'he-IL';
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.onresult = onHeard;
    rec.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        stopListening();
        global.App.toast('צָרִיךְ לְאַשֵּׁר גִּישָׁה לַמִּיקְרוֹפוֹן');
      } else if (e.error === 'network') {
        stopListening();
        global.App.toast('זִהוּי דִּבּוּר צָרִיךְ חִבּוּר לָאִינְטֶרְנֶט. אֶפְשָׁר לְהַמְשִׁיךְ עִם הַכַּפְתּוֹר ➔');
      } else if (e.error === 'language-not-supported') {
        stopListening();
        global.App.toast('זִהוּי דִּבּוּר בְּעִבְרִית לֹא זָמִין בַּמַּכְשִׁיר');
      }
    };
    // The browser ends sessions on its own after silence; keep listening until the child stops it.
    rec.onend = () => {
      if (!listening) return;
      consumed = {};
      setTimeout(() => {
        if (listening && rec) try { rec.start(); } catch (e) { /* already running */ }
      }, 250);
    };
    listening = true;
    setMicUi();
    try { rec.start(); } catch (e) { stopListening(); }
  }

  function onHeard(e) {
    if (!story || !$('modal').hidden || (global.speechSynthesis && global.speechSynthesis.speaking)) return;
    const i = e.results.length - 1;
    const text = e.results[i][0].transcript;
    $('reader-heard').textContent = '🎤 ' + text;
    const spoken = text.trim().split(/\s+/).filter(Boolean);
    let moved = false;
    for (let k = consumed[i] || 0; k < spoken.length; k++) {
      while (wordIdx < words.length - 1 && !norm(words[wordIdx])) wordIdx++;
      if (!matches(words[wordIdx], spoken[k])) continue;
      consumed[i] = k + 1;
      if (track) track.voice++;
      if (wordIdx === words.length - 1) {
        updateWords();
        return finishParagraph();
      }
      wordIdx++;
      moved = true;
    }
    if (moved) updateWords();
  }

  function progressOf(id) {
    const st = global.App.state;
    if (!st.progress[id]) st.progress[id] = { par: 0, rewarded: 0, done: false };
    return st.progress[id];
  }

  const levelsOf = (s) => (Array.isArray(s.levels) && s.levels.length ? s.levels : [s.text]);

  // Easy / medium / hard icons and names; a two-level story uses easy and hard.
  const LEVEL_LOOK = [['🌱', 'קַל'], ['🌿', 'בֵּינוֹנִי'], ['🌳', 'מְאַתְגֵּר']];
  const levelLook = (i, n) => LEVEL_LOOK[n === 2 ? i * 2 : Math.min(i, 2)];

  // She starts on the easiest level and the suggestion moves up each time she finishes one.
  function suggestedLevel(pr, n) {
    return Math.min(n - 1, (pr.lvBest === undefined ? -1 : pr.lvBest) + 1);
  }

  // Local calendar day, so "once a day" follows the family's clock rather than UTC.
  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  let rereadDna = 0;

  /* Re-reading a finished story: +1 DNA per paragraph and, at the end, +10 DNA and an egg for one of her dinos
     (the story's own dino first). Once per story per day. */
  function rereadBonus(pr, lastPar) {
    const App = global.App;
    const day = todayKey();
    const out = { open: pr.bonusDay !== day, dna: 0, finished: false, egg: null };
    if (!out.open) return out;
    if (pr.rrDay !== day) {
      pr.rrDay = day;
      pr.rrN = 0;
    }
    if (pr.rrN < paragraphs.length) {
      pr.rrN++;
      out.dna += 1;
    }
    if (lastPar) {
      pr.bonusDay = day;
      pr.reads = (pr.reads || 0) + 1;
      out.finished = true;
      out.dna += 10;
      const target = global.Nursery.pickTarget(story.legend);
      if (target && global.Nursery.addEgg(target)) out.egg = target;
    }
    if (out.dna) {
      App.addDna(out.dna);
      rereadDna += out.dna;
    }
    return out;
  }

  function renderLibrary() {
    const stories = global.App.allStories();
    $('read-reader').hidden = true;
    $('read-library').hidden = false;
    const list = $('story-list');
    stopListening();
    if (!stories.length) {
      list.innerHTML = '<p class="muted">אֵין סִפּוּרִים עֲדַיִן. הוֹרִים יְכוֹלִים לְהוֹסִיף טֶקְסְט בְּ"מַצַּב הוֹרִים" 🔒</p>';
      return;
    }
    list.innerHTML = stories
      .map((s) => {
        const pr = progressOf(s.id);
        const lvls = levelsOf(s);
        const cur = Math.min(pr.lv || 0, lvls.length - 1);
        const total = parse(lvls[cur]).length;
        const status = pr.done
          ? `⭐ הוּשְׁלַם${pr.bonusDay !== todayKey() ? ' · 🥚 בּוֹנוּס' : ''}${lvls.length > 1 && pr.lvBest !== undefined ? ` · ${levelLook(pr.lvBest, lvls.length)[0]}` : ''}`
          : pr.par > 0 ? `פִּסְקָה ${pr.par + 1} מִתּוֹךְ ${total}` : lvls.length > 1 ? `${lvls.length} רָמוֹת ${lvls.map((_, i) => levelLook(i, lvls.length)[0]).join('')}` : `${total} פִּסְקָאוֹת`;
        const R = global.Renderer;
        let prize = '';
        if (s.builder) {
          prize = `<span class="story-prize builder${pr.done ? ' got' : ''}" title="בּוֹנִים דִּינוֹ">🛠️</span>`;
        } else if (s.legend && R.SPECIES[s.legend]) {
          const got = global.App.state.dinos.some((d) => d.legendary && d.species === s.legend);
          prize = `<span class="story-prize${got ? ' got' : ''}" title="${esc(R.SPECIES[s.legend].legendName)}">${got ? R.dino(s.legend, { legendary: true }) : R.silhouette(s.legend)}</span>`;
        }
        return `<button class="story-card${pr.done ? ' done' : ''}" data-id="${esc(s.id)}">
          <span class="story-ico">${pr.done ? '🏆' : '📖'}</span>
          <span class="story-meta"><b>${esc(s.title)}</b><small>${status}</small></span>
          ${prize}
        </button>`;
      })
      .join('');
  }

  /* A story with several levels first asks which one to read, suggesting the next one up. */
  function pick(id) {
    const s = global.App.allStories().find((x) => x.id === id);
    if (!s) return;
    const lvls = levelsOf(s);
    if (lvls.length < 2) return open(id, 0);
    const pr = progressOf(id);
    const rec = !pr.done && pr.par > 0 && pr.lv !== undefined ? Math.min(pr.lv, lvls.length - 1) : suggestedLevel(pr, lvls.length);
    global.App.openModal(`
      <h2>${esc(s.title)}</h2>
      <p>בַּחֲרִי רָמָה לַקְּרִיאָה:</p>
      ${lvls.map((t, i) => {
        const [ico, name] = levelLook(i, lvls.length);
        const mark = i === rec ? ' ⭐' : '';
        return `<button class="btn${i === rec ? ' big' : ' alt'}" data-lv="${i}">${ico} ${name}${mark} <small>(${parse(t).length} פִּסְקָאוֹת)</small></button>`;
      }).join('')}
      <button class="btn ghost" data-close>סְגִירָה</button>`);
    $('modal-card').querySelectorAll('[data-lv]').forEach((b) => {
      b.onclick = () => {
        global.App.closeModal();
        open(id, Number(b.dataset.lv));
      };
    });
  }

  function open(id, lv) {
    const s = global.App.allStories().find((x) => x.id === id);
    if (!s) return;
    const lvls = levelsOf(s);
    lv = Math.max(0, Math.min(lvls.length - 1, lv || 0));
    const pars = parse(lvls[lv]);
    if (!pars.length) return global.App.toast('הַסִּפּוּר רֵיק');
    story = s;
    level = lv;
    quizDone = false;
    rereadDna = 0;
    paragraphs = pars;
    const pr = progressOf(id);
    // Switching level mid-story restarts from the top; paragraphs already rewarded stay rewarded.
    if (!pr.done && (pr.lv || 0) !== lv) pr.par = 0;
    pr.lv = lv;
    parIdx = pr.done || pr.par >= paragraphs.length ? 0 : pr.par;
    $('read-library').hidden = true;
    $('read-reader').hidden = false;
    $('reader-title').textContent = s.title;
    showParagraph();
    if (pr.done && pr.bonusDay !== todayKey()) {
      global.App.toast('קְרִיאָה חוֹזֶרֶת: +1 דנ״א לְכָל פִּסְקָה, וּבַסּוֹף +10 וּבֵיצָה לְדִינוֹ 🥚');
    }
  }

  function showParagraph() {
    words = paragraphs[parIdx].split(/\s+/);
    wordIdx = 0;
    track = { dwell: [], cur: -1, start: 0, voice: 0, help: [], heard: 0 };
    $('reader-count').textContent = `פִּסְקָה ${parIdx + 1} מִתּוֹךְ ${paragraphs.length}`;
    $('reader-bar').style.width = `${(parIdx / paragraphs.length) * 100}%`;
    $('reader-text').innerHTML = words
      .map((w, i) => `<span class="w" data-i="${i}">${esc(w)}</span>`)
      .join(' ');
    updateWords();
  }

  function updateWords() {
    const spans = $('reader-text').children;
    for (let i = 0; i < spans.length; i++) {
      spans[i].classList.toggle('karaoke-active', i === wordIdx);
      spans[i].classList.toggle('karaoke-read', i < wordIdx);
    }
    const last = wordIdx === words.length - 1;
    $('btn-advance').textContent = last
      ? 'סִיַּמְתִּי אֶת הַפִּסְקָה ✔'
      : 'קָרָאתִי (הַמְשֵׁךְ לַמִּלָּה הַבָּאָה) ➔';
    $('btn-advance').classList.toggle('finish', last);
    if (spans[wordIdx]) spans[wordIdx].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    trackWord();
    startWordTimer();
  }

  /* Time on each word, up to 30 s (longer is treated as a break). Words skipped by voice get no time of their own. */
  const WORD_CAP_MS = 30000;
  const plainOf = (s) => global.Puzzles.stripNikud(s).replace(/[^א-ת]/g, ''); // for the parent's list: no nikud, no punctuation
  function trackWord() {
    if (!track || track.cur === wordIdx) return;
    const now = Date.now();
    if (track.cur >= 0) track.dwell[track.cur] = Math.min(WORD_CAP_MS, now - track.start);
    track.cur = wordIdx;
    track.start = now;
  }

  function logRead(lastPar, reread) {
    if (!track || !global.Stats || track.cur < 0) return;
    track.dwell[track.cur] = Math.min(WORD_CAP_MS, Date.now() - track.start);
    track.cur = -1;
    const measured = [];
    track.dwell.forEach((ms, i) => { if (ms !== undefined) measured.push([i, ms]); });
    const ms = measured.reduce((a, m) => a + m[1], 0);
    const sorted = measured.map((m) => m[1]).sort((a, b) => a - b);
    const median = sorted.length ? sorted[Math.floor(sorted.length / 2)] : 0;
    const slow = measured
      .filter((m) => m[1] >= Math.max(4000, median * 2.5))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map((m) => [plainOf(words[m[0]]), m[1]])
      .filter((m) => m[0]);
    global.Stats.log('read', {
      story: story.title, sid: story.id, lv: level, par: parIdx + 1, words: words.length, ms,
      v: track.voice, slow, help: track.help, heard: track.heard, reread, last: lastPar,
    });
  }

  /* Tapping through is only accepted after a short time that grows with the word's length,
     so the story can't be skipped by tapping fast. Voice reading is not limited. */
  let tapOkAt = 0;
  let waitTimer = 0;

  function startWordTimer() {
    const letters = Math.max(1, norm(words[wordIdx] || '').length);
    const ms = Math.min(2500, 600 + letters * 150);
    tapOkAt = Date.now() + ms;
    $('btn-advance').classList.add('wait');
    $('reader-text').classList.add('wait');
    clearTimeout(waitTimer);
    waitTimer = setTimeout(() => {
      $('btn-advance').classList.remove('wait');
      $('reader-text').classList.remove('wait');
    }, ms);
  }

  function advance() {
    if (!story) return;
    if (Date.now() < tapOkAt) {
      global.App.toast('לְאַט לְאַט, קִרְאִי אֶת הַמִּלָּה 🐢');
      return;
    }
    if (wordIdx < words.length - 1) {
      wordIdx++;
      updateWords();
    } else {
      finishParagraph();
    }
  }

  /* After the last paragraph of a story that has questions (the first option in stories.json is the right one):
     one question at a time, wrong answers can be retried. First-try answers earn a little DNA the first time through. */
  let quizDone = false;

  function showQuiz(then) {
    const App = global.App;
    const qs = story.questions;
    const pr = progressOf(story.id);
    let i = 0;
    let gained = 0;
    const ask = () => {
      const q = qs[i];
      const opts = global.Puzzles.util.shuffle(q.o.map((t, k) => ({ t, ok: k === 0 })));
      let missed = false;
      App.openModal(`
        <h2>🧠 שְׁאֵלָה ${i + 1} מִתּוֹךְ ${qs.length}</h2>
        <p class="quiz-q">${esc(q.q)}</p>
        ${opts.map((o, k) => `<button class="btn alt quiz-opt" data-k="${k}">${esc(o.t)}</button>`).join('')}
        <div class="pz-feedback" id="quiz-fb" aria-live="polite"></div>`);
      $('modal-card').querySelectorAll('.quiz-opt').forEach((b) => {
        b.onclick = () => {
          const o = opts[Number(b.dataset.k)];
          if (o.ok) {
            if (global.Stats) global.Stats.log('quiz', { ok: !missed, sid: story.id, q: i });
            if (!missed && !pr.done) { gained += 2; App.addDna(2); }
            i++;
            if (i < qs.length) return ask();
            App.save();
            App.closeModal();
            if (gained) App.toast(`🧠 +${gained} דנ״א עַל תְּשׁוּבוֹת נְכוֹנוֹת`);
            then();
          } else {
            missed = true;
            b.disabled = true;
            b.classList.add('wrong');
            if (global.Stats) global.Stats.log('quiz', { ok: false, sid: story.id, q: i });
            $('quiz-fb').textContent = 'כִּמְעַט! קִרְאִי שׁוּב אֶת הַשְּׁאֵלָה וְנַסִּי עוֹד פַּעַם 💪';
            $('quiz-fb').className = 'pz-feedback bad';
          }
        };
      });
    };
    ask();
  }

  function finishParagraph() {
    const App = global.App;
    if (parIdx === paragraphs.length - 1 && !quizDone && story.questions && story.questions.length) {
      return showQuiz(() => { quizDone = true; finishParagraph(); });
    }
    const listened = global.Town ? global.Town.onRead() : 0;
    if (listened) App.toast(`📚 ${listened === 1 ? 'דִּינוֹזָאוּר אֶחָד הִקְשִׁיב' : `${listened} דִּינוֹזָאוּרִים הִקְשִׁיבוּ`} בַּסִּפְרִיָּה ❤️`);
    const pr = progressOf(story.id);
    const rereading = pr.done;
    const lastPar = parIdx === paragraphs.length - 1;
    const first = !pr.done && parIdx >= pr.rewarded;
    // An old cached app doesn't know this story's dino yet: don't finish the story (and lose the prize), ask to reload.
    if (lastPar && !pr.done && story.legend && !global.Renderer.SPECIES[story.legend]) {
      App.toast('הַסִּפּוּר הַזֶּה צָרִיךְ גִּרְסָה חֲדָשָׁה. סִגְרִי וּפִתְחִי אֶת הָאֶפְלִיקַצְיָה וְנַסִּי שׁוּב 🔄');
      return;
    }
    logRead(lastPar, rereading);
    const dnaGain = first ? 10 : 0;
    let update = null;
    let reread = null;

    if (first) {
      pr.rewarded = parIdx + 1;
      update = App.applyReadingUpdate();
      App.addDna(dnaGain);
    }
    if (rereading) reread = rereadBonus(pr, lastPar);
    pr.par = lastPar ? 0 : parIdx + 1;
    if (lastPar) pr.lvBest = Math.max(pr.lvBest === undefined ? -1 : pr.lvBest, level);

    let legendary = null;
    let bonus = 0;
    let built = false;
    if (lastPar && !pr.done) {
      pr.done = true;
      if (story.builder) {
        App.grantBuild();
        built = true;
      } else {
        const res = App.unlockLegendary(story.legend);
        legendary = res.dino;
        bonus = res.bonusDna;
      }
    }
    App.save();
    App.refreshHud();

    if (lastPar && reread) {
      const prize = reread.egg || App.state.dinos.find((d) => d.legendary && d.species === story.legend) || App.activeDino();
      const onClose = () => {
        story = null;
        renderLibrary();
      };
      if (reread.finished) {
        App.celebrate({
          title: 'קָרָאתְּ שׁוּב! 🥚',
          lines: [
            `+${rereadDna} נְקֻדּוֹת דנ״א`,
            reread.egg
              ? `בֵּיצָה חֲדָשָׁה אֵצֶל ${esc(App.dinoName(reread.egg))}! הִיא תִּבְקַע בְּעוֹד שָׁעָה 🐣`
              : 'לְכׇל הַדִּינוֹזָאוּרִים כְּבָר יֵשׁ שָׁלוֹשׁ בֵּיצִים אוֹ תִּינוֹקוֹת! 🐣',
          ],
          dinoHtml: App.dinoHtml(prize),
          onClose,
        });
      } else {
        App.celebrate({
          title: 'סִיַּמְתְּ שׁוּב! 🏆',
          lines: ['כְּבָר קִבַּלְתְּ אֶת בּוֹנוּס הַקְּרִיאָה שֶׁל הַיּוֹם. מָחָר אֶפְשָׁר לְקַבֵּל בֵּיצָה נוֹסֶפֶת! 🌅'],
          dinoHtml: App.dinoHtml(prize),
          onClose,
        });
      }
    } else if (lastPar) {
      const lines = [];
      if (dnaGain) lines.push(`+${dnaGain} נְקֻדּוֹת דנ״א`);
      if (update) lines.push(update.text);
      if (legendary) lines.push(`בַּגַּן שֶׁלָּךְ מְחַכֶּה: ${global.Renderer.SPECIES[legendary.species].legendName}`);
      else if (built) lines.push('הַפְּרָס שֶׁלָּךְ: לִבְנוֹת דִּינוֹזָאוּר בְּעַצְמֵךְ! 🛠️ בַּחֲרִי גּוּף, צַוָּאר, רַגְלַיִם, יָדַיִם וְעוֹד');
      else if (bonus) lines.push(`כָּל הָאַגָּדִיִּים כְּבָר אֶצְלֵךְ! בּוֹנוּס: +${bonus} דנ״א`);
      else lines.push('סִיַּמְתְּ אֶת הַסִּפּוּר!');
      App.celebrate({
        title: built ? 'מִפְעַל הַדִּינוֹזָאוּרִים נִפְתַּח! 🛠️' : legendary ? 'דִּינוֹזָאוּר אַגָּדִי נִפְתַּח! 🌟' : 'סִיַּמְתְּ אֶת כׇּל הַסִּפּוּר! 🏆',
        lines,
        dinoHtml: legendary
          ? global.Renderer.dino(legendary.species, { legendary: true })
          : built
            ? global.Renderer.dino('custom', { tint: Math.floor(Math.random() * global.Renderer.TINTS.length), parts: global.Renderer.defaultParts() })
            : App.dinoHtml(update ? update.dino : App.activeDino()),
        onClose: () => {
          story = null;
          renderLibrary();
          if (built) global.Builder.open(null);
        },
      });
    } else if (first) {
      App.celebrate({
        title: 'כׇּל הַכָּבוֹד! סִיַּמְתְּ פִּסְקָה 🎉',
        lines: [`+${dnaGain} נְקֻדּוֹת דנ״א`, update.text],
        dinoHtml: App.dinoHtml(update.dino),
        onClose: () => {
          parIdx++;
          showParagraph();
        },
      });
    } else {
      parIdx++;
      showParagraph();
    }
  }

  function init() {
    $('story-list').addEventListener('click', (e) => {
      const card = e.target.closest('.story-card');
      if (card) pick(card.dataset.id);
    });
    $('reader-text').addEventListener('click', advance);
    $('btn-advance').addEventListener('click', advance);
    $('btn-speak-word').addEventListener('click', () => {
      if (track && words[wordIdx]) {
        const w = plainOf(words[wordIdx]);
        if (w && !track.help.includes(w)) track.help.push(w);
      }
      global.App.speak(words[wordIdx]);
    });
    $('btn-speak-par').addEventListener('click', () => {
      if (track) track.heard++;
      global.App.speak(paragraphs[parIdx]);
    });
    $('btn-reader-back').addEventListener('click', () => {
      if (global.speechSynthesis) global.speechSynthesis.cancel();
      stopListening();
      story = null;
      renderLibrary();
    });
    $('btn-mic').hidden = !SR;
    $('btn-mic').addEventListener('click', () => (listening ? stopListening() : startListening()));
    renderLibrary();
  }

  global.Reading = { DEFAULT_STORIES, init, renderLibrary, parse, stopListening, matches };
})(window);
