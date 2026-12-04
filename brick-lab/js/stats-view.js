/* Parent view of Brick Lab statistics, behind a small multiplication gate. Reads the on-device log (never uploaded). */
(function (global) {
  'use strict';

  const BL = global.BL || null; // only present inside Brick Lab; the menu's parent screen uses text() and html() on their own
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const NAMES = {
    shapes: 'צורות ופינות', float: 'צף או שוקע', clock: 'שעון', graph: 'גרף', measure: 'מדידה', light: 'אור וצל', states: 'מוצק נוזל גז', factory: 'מפעל',
  };
  const TASK_NAMES = {
    'factory-press': 'מפעל: מכבש (חיבור)', 'factory-build': 'מפעל: הרכבה (חיסור)', 'factory-deliver': 'מפעל: מסירה ללקוח',
    count: 'ספירת צלעות ופינות', build: 'בניית צורה', float: 'ניחוש צף או שוקע', 'clock-read': 'קריאת שעון', 'clock-pick': 'בחירת שעון',
    'graph-most': 'גרף: הכי הרבה', 'graph-count': 'גרף: כמה', 'graph-diff': 'גרף: כמה יותר', measure: 'מדידה', 'measure-diff': 'מדידה: כמה יותר',
    'light-near': 'צל: מקרבים', 'light-far': 'צל: מרחיקים', 'light-opaque': 'צל: חומר אטום', 'states-sort': 'מיון חומרים', 'states-change': 'שינוי חומר',
    'shape-name': 'שם הצורה', 'shape-which': 'איזו צורה יש לה כך וכך פינות', 'float-which': 'איזה חפץ צף או שוקע', 'float-boat': 'סירות וציפה', 'float-fact': 'למה צף או שוקע',
    'clock-later': 'שעון: בעוד שעה', 'clock-half': 'שעון: בעוד חצי שעה', 'clock-hands': 'שעון: מחוגים ודקות', 'graph-least': 'גרף: הכי מעט', 'graph-exact': 'גרף: בדיוק כמה',
    'graph-compare': 'גרף: מה יותר', 'graph-sum': 'גרף: חיבור עמודים', 'measure-longest': 'מדידה: הכי ארוכה', 'measure-sum': 'מדידה: חיבור אורכים', 'measure-units': 'מדידה: ס"מ או מטר',
    'light-compare': 'צל: איזו תמונה גדולה', 'light-suncompare': 'צל: איזה צל ארוך', 'float-combo': 'צף או שוקע: חומר', 'float-size': 'צף או שוקע: גודל', 'states-heat': 'חימום וקירור',
    'picto-count': 'תמונות: כמה', 'picto-total': 'תמונות: חיבור', 'picto-diff': 'תמונות: כמה יותר', 'picto-most': 'תמונות: הכי הרבה', 'picto-least': 'תמונות: הכי מעט',
    'light-source': 'אור: מקור אור', 'light-shadowof': 'צל: איזה צל שייך', 'light-sun': 'צל: השמש והצל', 'light-fact': 'צל: ידע', 'states-odd': 'חומרים: מי לא שייך', 'states-property': 'חומרים: תכונות',
  };

  const VAL = { big: 'גדול יותר', small: 'קטן יותר', same: 'אותו דבר', solid: 'מוצק', liquid: 'נוזל', gas: 'גז', brick: 'לבנה', glass: 'זכוכית' };
  const val = (v) => (VAL[v] !== undefined ? VAL[v] : v);
  const two = (n) => String(n).padStart(2, '0');
  const when = (t) => { const d = new Date(t); return `${two(d.getDate())}/${two(d.getMonth() + 1)} ${two(d.getHours())}:${two(d.getMinutes())}`; };

  function events(days) {
    let d;
    try { d = JSON.parse(global.localStorage.getItem('brickLab.stats.v1')); } catch (e) { d = null; }
    const since = new Date();
    since.setHours(0, 0, 0, 0);
    since.setDate(since.getDate() - (days - 1));
    return d && Array.isArray(d.events) ? d.events.filter((e) => e.ts >= since.getTime()) : [];
  }

  function summary(days) {
    const ev = events(days);
    const kinds = {};
    const types = {};
    const misses = {};
    ev.forEach((e) => {
      if (e.type === 'task') {
        const k = kinds[e.kind] || (kinds[e.kind] = { n: 0, first: 0, ms: 0 });
        k.n++;
        if (!e.wrong && e.ok !== false) k.first++;
        k.ms += e.ms || 0;
        const t = types[e.t] || (types[e.t] = { n: 0, first: 0 });
        t.n++;
        if (!e.wrong && e.ok !== false) t.first++;
      } else if (e.type === 'miss') {
        const key = `${e.t || e.kind}|${e.a === undefined ? '' : e.a}|${e.g === undefined ? '' : e.g}|${e.shape || e.time || ''}`;
        const m = misses[key] || (misses[key] = { t: e.t || e.kind, a: e.a, g: e.g, extra: e.shape || e.time || e.why || '', n: 0 });
        m.n++;
      }
    });
    return { kinds, types, misses: Object.values(misses).sort((a, b) => b.n - a.n).slice(0, 8), total: ev.filter((e) => e.type === 'task').length };
  }

  function text(days) {
    const s = summary(days);
    const out = [`מעבדת הלבנים - ${days} ימים אחרונים`, `${s.total} משימות הושלמו`];
    Object.keys(s.kinds).forEach((k) => out.push(`  ${NAMES[k] || k}: ${s.kinds[k].n} משימות, ${Math.round((s.kinds[k].first / s.kinds[k].n) * 100)}% בניסיון ראשון`));
    s.misses.forEach((m) => out.push(`  טעות: ${TASK_NAMES[m.t] || m.t}${m.g !== undefined ? ` - ענתה ${val(m.g)}, נכון ${val(m.a)}` : ''}${m.extra ? ` (${m.extra})` : ''} x${m.n}`));
    return out.join('\n');
  }

  function html(days) {
    const s = summary(days);
    const e = esc;
    const li = (a) => (a.length ? `<ul class="st-list">${a.map((x) => `<li>${x}</li>`).join('')}</ul>` : '<p class="muted">אין נתונים עדיין</p>');
    return `
      <div class="st-card"><h3>📋 משימות לפי נושא</h3><p>${s.total} משימות</p>${li(Object.keys(s.kinds).map((k) => `<b>${e(NAMES[k] || k)}</b>: ${s.kinds[k].n} משימות · ${Math.round((s.kinds[k].first / s.kinds[k].n) * 100)}% בניסיון ראשון`))}</div>
      <div class="st-card"><h3>🎯 לפי סוג משימה</h3>${li(Object.keys(s.types).map((k) => `${e(TASK_NAMES[k] || k)}: ${s.types[k].n} · ${Math.round((s.types[k].first / s.types[k].n) * 100)}% בניסיון ראשון`))}</div>
      <div class="st-card"><h3>❗ טעויות חוזרות</h3>${li(s.misses.map((m) => `${e(TASK_NAMES[m.t] || m.t)}${m.g !== undefined ? ` · ענתה ${e(val(m.g))}, נכון ${e(val(m.a))}` : ''}${m.extra ? ` · ${e(m.extra)}` : ''} · ${m.n} פעמים`))}</div>`;
  }

  function show(days) {
    days = days === 30 ? 30 : 7;
    BL.openModal(`
      <h2>📊 סטטיסטיקה</h2>
      <div class="row"><button class="btn small ${days === 7 ? '' : 'ghost'}" data-days="7">7 ימים</button><button class="btn small ${days === 30 ? '' : 'ghost'}" data-days="30">30 ימים</button></div>
      ${html(days)}
      <div class="row"><button class="btn small alt" id="bs-copy">📋 העתקה כטקסט</button></div>
      <div class="row"><button class="btn ghost" data-close>סגירה</button></div>`);
    document.querySelectorAll('#modal-card [data-days]').forEach((b) => { b.onclick = () => show(Number(b.dataset.days)); });
    $('bs-copy').onclick = async () => {
      try { await navigator.clipboard.writeText(text(days)); BL.toast('הועתק ✔'); } catch (err) { BL.toast('אי אפשר להעתיק בדפדפן הזה'); }
    };
  }

  function gate() {
    const a = 6 + Math.floor(Math.random() * 4);
    const b = 6 + Math.floor(Math.random() * 4);
    BL.openModal(`
      <h2>🔒 למבוגרים</h2>
      <p>כדי להיכנס, פתרו: <b dir="ltr">${a} × ${b} = ?</b></p>
      <input id="gate-input" class="gate-input" inputmode="numeric" autocomplete="off" dir="ltr">
      <div class="row"><button class="btn" id="gate-ok">כניסה</button><button class="btn ghost" data-close>סגירה</button></div>`);
    const go = () => {
      if (Number($('gate-input').value) === a * b) show(7);
      else { $('gate-input').value = ''; BL.toast('תשובה לא נכונה'); }
    };
    $('gate-ok').onclick = go;
    $('gate-input').onkeydown = (e) => { if (e.key === 'Enter') go(); };
    $('gate-input').focus();
  }

  global.BLStats = { init() { $('btn-parent').addEventListener('click', gate); }, text, html, summary };
})(window);
