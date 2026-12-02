/* Learning statistics. Kept on this device only (its own localStorage key), never sent anywhere, and shown only in parent mode.
   Events are timestamped and capped; per-day totals are kept as well so old days survive when old events are trimmed. */
(function (global) {
  'use strict';

  const KEY = 'dinoMutant.stats.v1';
  const MAX_EVENTS = 3000;
  const TICK_MS = 10000;
  const IDLE_MS = 60000; // no touch for this long = not playing

  const TAB_NAMES = { lab: 'מעבדה', read: 'קריאה', write: 'כתיבה', trail: 'מסע', world: 'עולם', zoo: 'הגן שלי' };
  const SOURCE_NAMES = { lab: 'מעבדה', trail: 'מסע', school: 'בית ספר בעיר', build: 'בנייה בעיר', mission: 'משימת היום' };
  const REASONS = { missing: 'חסר חלק מהאות', off: 'יצא מהאות', scribble: 'שרבוט', similar: 'דומה לאות אחרת', empty: 'ריק' };

  let data = load();
  let saveTimer = 0;
  let tab = 'lab';
  let lastTouch = Date.now();
  let started = false;

  function load() {
    try {
      const d = JSON.parse(global.localStorage.getItem(KEY));
      if (d && d.v === 1 && Array.isArray(d.events) && d.daily && typeof d.daily === 'object') return d;
    } catch (e) { /* start empty */ }
    return { v: 1, events: [], daily: {} };
  }

  function flush() {
    clearTimeout(saveTimer);
    saveTimer = 0;
    try {
      global.localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {
      // Storage is full: drop the older half of the events and try once more.
      data.events.splice(0, Math.ceil(data.events.length / 2));
      try { global.localStorage.setItem(KEY, JSON.stringify(data)); } catch (e2) { /* give up quietly */ }
    }
  }

  function save() {
    if (!saveTimer) saveTimer = setTimeout(flush, 500);
  }

  const two = (n) => String(n).padStart(2, '0');
  function dayKey(t) {
    const d = new Date(t);
    return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
  }

  function dayOf(t) {
    const k = dayKey(t);
    if (!data.daily[k]) data.daily[k] = { ms: 0, tabs: {}, puz: {}, words: 0, readMs: 0, pars: 0, stories: 0, let: [0, 0] };
    return data.daily[k];
  }

  /* type: 'puzzle' | 'read' | 'letter'. Fields are small and plain on purpose (no names, no free text she typed). */
  function log(type, fields) {
    try {
      const t = Date.now();
      const e = Object.assign({ t, type }, fields);
      data.events.push(e);
      const d = dayOf(t);
      if (type === 'puzzle') {
        const c = d.puz[e.kind] || (d.puz[e.kind] = [0, 0, 0]); // solved, wrong tries, solved on the first try
        if (e.ok) {
          c[0]++;
          if (!e.wrong) c[2]++;
        } else c[1]++;
      } else if (type === 'read') {
        d.words += e.words || 0;
        d.readMs += e.ms || 0;
        d.pars++;
        if (e.last && !e.reread) d.stories++;
      } else if (type === 'letter') {
        d.let[e.ok ? 0 : 1]++;
      } else if (type === 'spell') {
        if (!d.sp) d.sp = [0, 0];
        d.sp[e.ok ? 0 : 1]++;
      }
      if (data.events.length > MAX_EVENTS) data.events.splice(0, data.events.length - MAX_EVENTS);
      save();
    } catch (err) { /* statistics must never break the game */ }
  }

  /* Playing time: counts a tick only while the page is visible and she touched it in the last minute. */
  function start() {
    if (started) return;
    started = true;
    const touch = () => { lastTouch = Date.now(); };
    ['pointerdown', 'keydown'].forEach((n) => global.addEventListener(n, touch, true));
    setInterval(() => {
      if (global.document.visibilityState !== 'visible' || Date.now() - lastTouch > IDLE_MS) return;
      const d = dayOf(Date.now());
      d.ms += TICK_MS;
      d.tabs[tab] = (d.tabs[tab] || 0) + TICK_MS;
      save();
    }, TICK_MS);
    global.document.addEventListener('visibilitychange', () => {
      if (global.document.visibilityState === 'hidden') flush();
    });
    global.addEventListener('pagehide', flush);
  }

  function setTab(name) {
    tab = name;
  }

  function clear() {
    data = { v: 1, events: [], daily: {} };
    clearTimeout(saveTimer);
    saveTimer = 0;
    try { global.localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
  }

  /* ---------- summary for the parent view ---------- */
  function sinceOf(days) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (days - 1));
    return d.getTime();
  }

  function summary(days) {
    const since = sinceOf(days);
    const s = {
      days, since, ms: 0, activeDays: 0, tabs: {}, puz: {}, words: 0, readMs: 0, pars: 0, stories: 0, letters: [0, 0],
      mistakes: [], slow: [], helped: [], stories_: [], letterProblems: [], spell: [0, 0], spellLetters: [], quiz: [0, 0], brick: null,
    };
    Object.keys(data.daily).forEach((k) => {
      const [y, m, dd] = k.split('-').map(Number);
      if (new Date(y, m - 1, dd).getTime() < since) return;
      const d = data.daily[k];
      s.ms += d.ms;
      if (d.ms > 0) s.activeDays++;
      Object.keys(d.tabs).forEach((t) => { s.tabs[t] = (s.tabs[t] || 0) + d.tabs[t]; });
      Object.keys(d.puz).forEach((kind) => {
        const c = s.puz[kind] || (s.puz[kind] = [0, 0, 0]);
        d.puz[kind].forEach((v, i) => { c[i] += v; });
      });
      s.words += d.words;
      s.readMs += d.readMs;
      s.pars += d.pars;
      s.stories += d.stories;
      s.letters[0] += d.let[0];
      s.letters[1] += d.let[1];
      if (d.sp) { s.spell[0] += d.sp[0]; s.spell[1] += d.sp[1]; }
    });

    const spellMiss = {};
    const mistakes = {};
    const slow = {};
    const helped = {};
    const stories = {};
    const letters = {};
    data.events.forEach((e) => {
      if (e.t < since) return;
      if (e.type === 'puzzle' && !e.ok) {
        const m = mistakes[e.q] || (mistakes[e.q] = { q: e.q, kind: e.kind, n: 0, last: 0, guesses: {}, a: e.a });
        m.n++;
        m.last = e.t;
        if (e.g !== undefined) m.guesses[e.g] = (m.guesses[e.g] || 0) + 1;
      } else if (e.type === 'read') {
        (e.slow || []).forEach(([w, ms]) => {
          const x = slow[w] || (slow[w] = { w, n: 0, ms: 0, last: 0 });
          x.n++;
          x.ms += ms;
          x.last = e.t;
        });
        (e.help || []).forEach((w) => {
          const x = helped[w] || (helped[w] = { w, n: 0, last: 0 });
          x.n++;
          x.last = e.t;
        });
        const key = `${e.sid}|${e.lv}`;
        const st = stories[key] || (stories[key] = { title: e.story, lv: e.lv, words: 0, ms: 0, vWords: 0, vMs: 0, pars: 0, last: 0 });
        st.words += e.words;
        st.ms += e.ms;
        st.pars++;
        if (e.v > e.words / 2) {
          st.vWords += e.words;
          st.vMs += e.ms;
        }
        st.last = e.t;
      } else if (e.type === 'spell' && !e.ok) {
        const x = spellMiss[e.exp] || (spellMiss[e.exp] = { ch: e.exp, n: 0 });
        x.n++;
      } else if (e.type === 'quiz') {
        s.quiz[e.ok ? 0 : 1]++;
      } else if (e.type === 'letter') {
        const key = `${e.style}|${e.ch}`;
        const l = letters[key] || (letters[key] = { ch: e.ch, style: e.style, ok: 0, fail: 0, reasons: {}, ms: 0, tries: 0, last: 0 });
        if (e.ok) {
          l.ok++;
          l.ms += e.ms || 0;
          l.tries += e.tries || 0;
        } else {
          l.fail++;
          const r = e.reason === 'similar' && e.other ? `דומה ל-${e.other}` : (REASONS[e.reason] || e.reason);
          l.reasons[r] = (l.reasons[r] || 0) + 1;
        }
        l.last = e.t;
      }
    });
    s.mistakes = Object.values(mistakes).sort((a, b) => b.n - a.n || b.last - a.last).slice(0, 10);
    s.slow = Object.values(slow).sort((a, b) => b.ms / b.n - a.ms / a.n).slice(0, 10);
    s.helped = Object.values(helped).sort((a, b) => b.n - a.n || b.last - a.last).slice(0, 10);
    s.stories_ = Object.values(stories).sort((a, b) => b.last - a.last).slice(0, 8);
    s.letterProblems = Object.values(letters).filter((l) => l.fail > 0 || l.tries / Math.max(1, l.ok) >= 2)
      .sort((a, b) => b.fail - a.fail || b.tries - a.tries).slice(0, 8);
    s.spellLetters = Object.values(spellMiss).sort((a, b) => b.n - a.n).slice(0, 6);
    s.brick = brickSummary(since);
    return s;
  }

  /* Brick Lab keeps its own log under another key (same origin); the parent screen here shows both games. */
  function brickSummary(since) {
    let d;
    try { d = JSON.parse(global.localStorage.getItem('brickLab.stats.v1')); } catch (e) { d = null; }
    if (!d || !Array.isArray(d.events)) return null;
    const tasks = {};
    const misses = [];
    d.events.forEach((e) => {
      if (e.ts < since) return;
      if (e.type === 'task') {
        const k = e.kind;
        const c = tasks[k] || (tasks[k] = [0, 0]);
        c[0]++;
        if (!e.wrong && e.ok !== false) c[1]++;
      } else if (e.type === 'miss') {
        misses.push(e);
      }
    });
    return { tasks, misses: misses.length };
  }

  const BRICK_NAMES = { shapes: 'צורות ופינות', float: 'צף או שוקע', clock: 'שעון', graph: 'גרף', measure: 'מדידה', light: 'אור וצל', states: 'מוצק נוזל גז', factory: 'מפעל' };

  /* Kinds she needs most practice on: solved 3+ times in the period and under 80% right at the first try. */
  function weakKinds(days) {
    const s = summary(days);
    return Object.keys(s.puz)
      .filter((k) => s.puz[k][0] >= 3 && s.puz[k][2] / s.puz[k][0] < 0.8)
      .sort((a, b) => s.puz[a][2] / s.puz[a][0] - s.puz[b][2] / s.puz[b][0]);
  }

  /* ---------- text and HTML ---------- */
  const mins = (ms) => Math.max(ms > 0 ? 1 : 0, Math.round(ms / 60000));
  const wpm = (w, ms) => (ms >= 5000 ? Math.round(w / (ms / 60000)) : 0);
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const when = (t) => {
    const d = new Date(t);
    return `${two(d.getDate())}/${two(d.getMonth() + 1)} ${two(d.getHours())}:${two(d.getMinutes())}`;
  };
  const LEVELS = ['קל', 'בינוני', 'מאתגר'];
  const kindName = (k) => {
    const hit = global.Puzzles && global.Puzzles.KINDS.find((x) => x.id === k);
    return hit ? global.Puzzles.stripNikud(hit.label) : (k === 'build' ? 'שאלות בנאי' : k);
  };
  const topGuess = (m) => {
    const g = Object.keys(m.guesses).sort((a, b) => m.guesses[b] - m.guesses[a])[0];
    return g === undefined ? '' : g;
  };

  // Plain lines, used by the text export and as the base of the screen.
  function lines(days, skipBrick) {
    const s = summary(days);
    const out = [];
    out.push(`סיכום ${days} ימים אחרונים`);
    out.push(`זמן משחק: ${mins(s.ms)} דקות ב-${s.activeDays} ימים`);
    const tabs = Object.keys(s.tabs).sort((a, b) => s.tabs[b] - s.tabs[a]).map((t) => `${TAB_NAMES[t] || t} ${mins(s.tabs[t])} ד'`);
    if (tabs.length) out.push(`לפי מסך: ${tabs.join(', ')}`);
    out.push('');
    out.push('חשבון וחידות:');
    const kinds = Object.keys(s.puz);
    if (!kinds.length) out.push('  אין נתונים');
    kinds.forEach((k) => {
      const [ok, bad, first] = s.puz[k];
      out.push(`  ${kindName(k)}: ${ok} נפתרו, ${pct(first, ok)}% בניסיון ראשון, ${bad} טעויות`);
    });
    if (s.mistakes.length) {
      out.push('טעויות חוזרות:');
      s.mistakes.forEach((m) => out.push(`  ${m.q}: ${m.n} טעויות${topGuess(m) !== '' ? ` (ענתה ${topGuess(m)}, נכון ${m.a})` : ''}, אחרונה ${when(m.last)}`));
    }
    out.push('');
    out.push('קריאה:');
    out.push(`  ${s.words} מילים ב-${s.pars} פסקאות${s.readMs ? `, ${mins(s.readMs)} דקות` : ''}`);
    s.stories_.forEach((st) => {
      const v = wpm(st.vWords, st.vMs);
      const t = wpm(st.words - st.vWords, st.ms - st.vMs);
      out.push(`  ${st.title} (${LEVELS[st.lv] || st.lv + 1}): ${st.pars} פסקאות${v ? `, בקול ${v} מילים בדקה` : ''}${t ? `, בלחיצה ${t} מילים בדקה` : ''}`);
    });
    if (s.slow.length) out.push(`מילים שלקחו זמן: ${s.slow.map((x) => `${x.w} (${(x.ms / x.n / 1000).toFixed(1)} שנ')`).join(', ')}`);
    if (s.helped.length) out.push(`מילים שביקשה להשמיע: ${s.helped.map((x) => `${x.w} (${x.n})`).join(', ')}`);
    out.push('');
    out.push(`כתיבה: ${s.letters[0]} אותיות הצליחו, ${s.letters[1]} ניסיונות שלא הצליחו`);
    s.letterProblems.forEach((l) => {
      const why = Object.keys(l.reasons).map((r) => `${r} ${l.reasons[r]}`).join(', ');
      out.push(`  ${l.ch} (${l.style === 'hand' ? 'כתב יד' : 'דפוס'}): ${l.fail} כשלונות${why ? ` - ${why}` : ''}`);
    });
    out.push(`בניית מילים: ${s.spell[0]} מילים נבנו, ${s.spell[1]} טעויות${s.spellLetters.length ? `; אותיות שטעתה בהן: ${s.spellLetters.map((x) => `${x.ch} (${x.n})`).join(', ')}` : ''}`);
    out.push(`שאלות הבנת הנקרא: ${s.quiz[0]} נכונות בניסיון ראשון, ${s.quiz[1]} טעויות`);
    if (s.brick && !skipBrick) {
      out.push('');
      out.push('מעבדת הלבנים:');
      Object.keys(s.brick.tasks).forEach((k) => out.push(`  ${BRICK_NAMES[k] || k}: ${s.brick.tasks[k][0]} משימות, ${pct(s.brick.tasks[k][1], s.brick.tasks[k][0])}% בניסיון ראשון`));
      out.push(`  ${s.brick.misses} תשובות שגויות`);
    }
    return out;
  }

  function text(days, skipBrick) {
    return lines(days, skipBrick).join('\n');
  }

  function html(days, skipBrick) {
    const esc = (v) => global.Puzzles.escapeHtml(v);
    const s = summary(days);
    const h = [];
    const card = (title, body) => h.push(`<div class="st-card"><h3>${title}</h3>${body}</div>`);
    const li = (items) => (items.length ? `<ul class="st-list">${items.map((i) => `<li>${i}</li>`).join('')}</ul>` : '<p class="muted">אין נתונים עדיין</p>');

    const tabs = Object.keys(s.tabs).sort((a, b) => s.tabs[b] - s.tabs[a]);
    const top = tabs.length ? s.tabs[tabs[0]] : 1;
    card('⏱️ זמן משחק', `<p><b>${mins(s.ms)}</b> דקות ב-${s.activeDays} ימים${s.activeDays ? ` (בממוצע ${Math.round(mins(s.ms) / s.activeDays)} דקות ליום פעיל)` : ''}</p>
      ${tabs.map((t) => `<div class="st-bar"><span>${esc(TAB_NAMES[t] || t)}</span><i style="width:${Math.max(4, Math.round((s.tabs[t] / top) * 100))}%"></i><small>${mins(s.tabs[t])} ד'</small></div>`).join('')}`);

    card('🧪 חשבון וחידות', li(Object.keys(s.puz).map((k) => {
      const [ok, bad, first] = s.puz[k];
      return `<b>${esc(kindName(k))}</b>: ${ok} נפתרו · ${pct(first, ok)}% בניסיון ראשון · ${bad} טעויות`;
    })));

    card('❗ שאלות שטעתה בהן', li(s.mistakes.map((m) => {
      const g = topGuess(m);
      return `<div class="st-q" dir="ltr">${esc(m.q)}</div>${m.n} טעויות${g !== '' ? ` · ענתה ${esc(g)}, נכון ${esc(m.a)}` : ''} <small class="muted">אחרונה ${when(m.last)}</small>`;
    })));

    card('📖 קריאה', `<p>${s.words} מילים ב-${s.pars} פסקאות${s.readMs ? ` · ${mins(s.readMs)} דקות` : ''} · ${s.stories} סיפורים הושלמו</p>${li(s.stories_.map((st) => {
      const v = wpm(st.vWords, st.vMs);
      const t = wpm(st.words - st.vWords, st.ms - st.vMs);
      return `<b>${esc(st.title)}</b> (${esc(LEVELS[st.lv] || st.lv + 1)}): ${st.pars} פסקאות${v ? ` · בקול ${v} מילים בדקה` : ''}${t ? ` · בלחיצה ${t} מילים בדקה` : ''}`;
    }))}
      <p class="muted">קצב בלחיצה מוגבל בכוונה על ידי ההמתנה בין מילים, ולכן בקול הוא המדד האמיתי לשטף.</p>`);

    card('🐢 מילים שלקחו זמן', li(s.slow.map((x) => `<b>${esc(x.w)}</b> · ממוצע ${(x.ms / x.n / 1000).toFixed(1)} שניות (${x.n} פעמים)`)));
    card('🔊 מילים שביקשה להשמיע', li(s.helped.map((x) => `<b>${esc(x.w)}</b> · ${x.n} פעמים`)));

    card('✍️ כתיבה', `<p>${s.letters[0]} אותיות הצליחו · ${s.letters[1]} ניסיונות שלא הצליחו</p>${li(s.letterProblems.map((l) => {
      const why = Object.keys(l.reasons).map((r) => `${esc(r)} (${l.reasons[r]})`).join(', ');
      return `<b class="st-letter">${esc(l.ch)}</b> ${l.style === 'hand' ? 'כתב יד' : 'דפוס'} · ${l.fail} כשלונות${why ? ` · ${why}` : ''}${l.ok ? ` · ממוצע ${(l.tries / l.ok).toFixed(1)} ניסיונות עד הצלחה` : ''}`;
    }))}`);
    card('🔤 בניית מילים וקריאה מובנת', `<p>${s.spell[0]} מילים נבנו · ${s.spell[1]} טעויות${s.spellLetters.length ? ` · אותיות שטעתה בהן: ${s.spellLetters.map((x) => `<b class="st-letter">${esc(x.ch)}</b> (${x.n})`).join(' ')}` : ''}</p><p>שאלות הבנת הנקרא: ${s.quiz[0]} נכונות בניסיון ראשון · ${s.quiz[1]} טעויות</p>`);
    if (s.brick && !skipBrick) {
      card('🧱 מעבדת הלבנים', li(Object.keys(s.brick.tasks).map((k) => `<b>${esc(BRICK_NAMES[k] || k)}</b>: ${s.brick.tasks[k][0]} משימות · ${pct(s.brick.tasks[k][1], s.brick.tasks[k][0])}% בניסיון ראשון`)) + `<p class="muted">${s.brick.misses} תשובות שגויות בסך הכל</p>`);
    }
    return h.join('');
  }

  global.Stats = { log, start, setTab, clear, summary, text, html, flush, weakKinds, SOURCE_NAMES };
})(window);
