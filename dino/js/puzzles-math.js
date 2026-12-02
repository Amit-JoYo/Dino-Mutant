/* Second-grade maths beyond the first lab kinds: add and subtract within 100 with regrouping, comparing, even and odd,
   the number line, skip counting, two-step word problems, and (locked until a parent opens them) multiplication,
   division and numbers up to 1,000. Each generator gets ctx.lv (0 easy .. 2 hard) from Adapt. */
(function (global) {
  'use strict';

  const P = global.Puzzles;
  const { rnd, pick, shuffle, eq, blank } = P.util;
  const nc = (n) => P.numberChoices(n);

  /* ---------- adaptive difficulty: 5 first-try answers in a row go up a level, 2 misses in a row go down ---------- */
  const Adapt = {
    level(k) {
      const s = global.App && global.App.state && global.App.state.skill;
      return s && s[k] && s[k].lv !== undefined ? s[k].lv : 0;
    },
    record(k, firstTry) {
      const A = global.App;
      if (!A || !A.state) return;
      if (!A.state.skill) A.state.skill = {};
      const e = A.state.skill[k] || (A.state.skill[k] = { lv: 0, up: 0, dn: 0 });
      if (firstTry) {
        e.up++;
        e.dn = 0;
        if (e.up >= 5 && e.lv < 2) { e.lv++; e.up = 0; }
      } else {
        e.dn++;
        e.up = 0;
        if (e.dn >= 2 && e.lv > 0) { e.lv--; e.dn = 0; }
      }
    },
  };
  global.Adapt = Adapt;

  /* ---------- add / subtract within 100 ---------- */
  function split(n) { return [Math.floor(n / 10), n % 10]; }

  function add100(ctx) {
    let a;
    let b;
    if (ctx.lv === 0) {
      a = rnd(11, 74);
      if (a % 10 === 9) a--;
      b = Math.random() < 0.5 ? rnd(1, 2 + Math.floor((99 - a) / 10)) * 10 : rnd(1, 9 - (a % 10));
      if (a + b > 99) b = 10;
    } else if (ctx.lv === 1) {
      a = rnd(12, 91);
      b = rnd(10 - (a % 10), 9);
      if (a % 10 === 0) b = rnd(1, 9);
      if (a + b > 100) a = 100 - b - rnd(0, 5);
    } else {
      do {
        a = rnd(11, 78);
        b = rnd(11, 89);
      } while (a + b > 100 || (a % 10) + (b % 10) < 10);
    }
    const [ta, ua] = split(a);
    const [tb, ub] = split(b);
    const r = a + b;
    return {
      kind: 'add100', label: 'חִבּוּר עַד 100', prompt: 'כַּמָּה זֶה?',
      equation: eq(`${a} + ${b} = ${blank}`),
      speak: `${a} ועוד ${b} שָׁוֶה כַּמָּה?`,
      answer: r, choices: nc(r),
      hint: `מְפָרְקִים: עֲשָׂרוֹת ${ta * 10} + ${tb * 10} = ${(ta + tb) * 10}, יְחִידוֹת ${ua} + ${ub} = ${ua + ub}. אַחַר כָּךְ ${(ta + tb) * 10} + ${ua + ub} = ${r}.`,
    };
  }

  function sub100(ctx) {
    let a;
    let b;
    if (ctx.lv === 0) {
      a = rnd(25, 99);
      b = Math.random() < 0.5 ? rnd(1, Math.floor(a / 10) - 1) * 10 : rnd(1, a % 10 || 1);
      if (a % 10 === 0 && b < 10) b = 10;
    } else if (ctx.lv === 1) {
      a = rnd(21, 98);
      if (a % 10 === 0 || a % 10 === 9) a++;
      if (a % 10 === 0) a += 1;
      b = rnd((a % 10) + 1, 9);
    } else {
      do {
        a = rnd(32, 99);
        b = rnd(12, a - 3);
      } while ((a % 10) >= (b % 10));
    }
    const [tb, ub] = split(b);
    const r = a - b;
    return {
      kind: 'sub100', label: 'חִסּוּר עַד 100', prompt: 'כַּמָּה זֶה?',
      equation: eq(`${a} - ${b} = ${blank}`),
      speak: `${a} פָּחוֹת ${b} שָׁוֶה כַּמָּה?`,
      answer: r, choices: nc(r),
      hint: tb ? `קֹדֶם מוֹרִידִים עֲשָׂרוֹת: ${a} - ${tb * 10} = ${a - tb * 10}. אַחַר כָּךְ מוֹרִידִים יְחִידוֹת: ${a - tb * 10} - ${ub} = ${r}.` : `קֹדֶם יוֹרְדִים לָעֲשָׂרָה הַקּוֹדֶמֶת: ${a} - ${a % 10} = ${a - (a % 10)}. נִשְׁאֲרוּ עוֹד ${b - (a % 10)} לְהוֹרִיד: ${a - (a % 10)} - ${b - (a % 10)} = ${r}.`,
    };
  }

  /* ---------- compare, even and odd ---------- */
  function compare(ctx) {
    let a;
    let b;
    if (ctx.lv === 0) {
      a = rnd(1, 20);
      b = rnd(1, 20);
    } else if (ctx.lv === 1) {
      a = rnd(10, 99);
      b = rnd(10, 99);
    } else {
      const t = rnd(2, 9);
      const u = rnd(1, 9);
      const v = rnd(0, 9);
      a = t * 10 + u;
      b = Math.random() < 0.5 ? u * 10 + t : t * 10 + v;
    }
    const sign = a > b ? '>' : a < b ? '<' : '=';
    const [ta, ua] = split(a);
    const [tb, ub] = split(b);
    return {
      kind: 'compare', label: 'גָּדוֹל אוֹ קָטָן', prompt: 'אֵיזֶה סִימָן מַתְאִים?',
      equation: eq(`${a} ${blank} ${b}`),
      speak: `${a} הוּא גָּדוֹל, קָטָן אוֹ שָׁוֶה לְ ${b}?`,
      answer: sign,
      choices: [{ v: '<', text: '<' }, { v: '=', text: '=' }, { v: '>', text: '>' }],
      hint: ta !== tb ? `מַשְׁווֹת קֹדֶם עֲשָׂרוֹת: ${ta} וְ-${tb}. הַפֶּה שֶׁל הַסִּימָן פָּתוּחַ לַמִּסְפָּר הַגָּדוֹל יוֹתֵר.` : `בַּעֲשָׂרוֹת אֵין הֶבְדֵּל, אָז מַשְׁווֹת יְחִידוֹת: ${ua} וְ-${ub}.`,
    };
  }

  function evenodd(ctx) {
    const max = ctx.lv === 0 ? 20 : 99;
    const n = rnd(2, max);
    const even = n % 2 === 0;
    const hint = 'מִסְפָּר זוּגִי נִגְמָר בְּ-0, 2, 4, 6 אוֹ 8. אִי-זוּגִי נִגְמָר בְּ-1, 3, 5, 7 אוֹ 9.';
    if (ctx.lv === 2) {
      const want = Math.random() < 0.5;
      const right = rnd(10, 99);
      const rightFixed = (right % 2 === 0) === want ? right : right + 1;
      const set = new Set([rightFixed]);
      while (set.size < 4) {
        const x = rnd(10, 99);
        if ((x % 2 === 0) !== want) set.add(x);
      }
      const arr = [...set];
      return {
        kind: 'evenodd', label: 'זוּגִי וְאִי-זוּגִי',
        prompt: want ? 'אֵיזֶה מִסְפָּר הוּא זוּגִי?' : 'אֵיזֶה מִסְפָּר הוּא אִי-זוּגִי?',
        equation: '', speak: want ? 'אֵיזֶה מִסְפָּר הוּא זוּגִי?' : 'אֵיזֶה מִסְפָּר הוּא אִי זוּגִי?',
        answer: rightFixed, choices: shuffle(arr).map((v) => ({ v, text: String(v) })), hint,
      };
    }
    return {
      kind: 'evenodd', label: 'זוּגִי וְאִי-זוּגִי', prompt: `הַמִּסְפָּר ${n} הוּא:`,
      equation: '', speak: `הַמִּסְפָּר ${n} הוּא זוּגִי אוֹ אִי זוּגִי?`,
      answer: even ? 'even' : 'odd',
      choices: [{ v: 'even', text: 'זוּגִי' }, { v: 'odd', text: 'אִי-זוּגִי' }], hint,
    };
  }

  /* ---------- number line and skip counting ---------- */
  function numberline(ctx) {
    const s = ctx.lv === 0 ? 0 : ctx.lv === 1 ? pick([0, 10]) : rnd(1, 9) * 10;
    const k = rnd(1, 9);
    const n = s + k;
    let svg = '<svg viewBox="0 0 320 90" class="nl-svg"><line x1="20" y1="55" x2="300" y2="55" stroke="#2e7d4f" stroke-width="4" stroke-linecap="round"/>';
    for (let i = 0; i <= 10; i++) {
      const x = 20 + i * 28;
      svg += `<line x1="${x}" y1="${i % 5 === 0 ? 45 : 49}" x2="${x}" y2="${i % 5 === 0 ? 65 : 61}" stroke="#2e7d4f" stroke-width="3"/>`;
    }
    svg += `<text x="20" y="85" text-anchor="middle" font-size="18" font-weight="700" fill="#1f5c38">${s}</text><text x="300" y="85" text-anchor="middle" font-size="18" font-weight="700" fill="#1f5c38">${s + 10}</text>`;
    const ax = 20 + k * 28;
    svg += `<path d="M${ax} 50 l-9 -22 h18 z" fill="#e4572e"/></svg>`;
    return {
      kind: 'numberline', label: 'קַו הַמִּסְפָּרִים', prompt: 'לְאֵיזֶה מִסְפָּר מַצְבִּיעַ הַחֵץ?',
      equation: svg, sq: `קו מספרים ${s}-${s + 10}`,
      speak: `לְאֵיזֶה מִסְפָּר מַצְבִּיעַ הַחֵץ עַל קַו הַמִּסְפָּרִים?`,
      answer: n, choices: nc(n),
      hint: `בֵּין הַקְּצָווֹת יֵשׁ 10 צְעָדִים. מַתְחִילִים מִ-${s} וְסוֹפְרִים ${k} צְעָדִים.`,
    };
  }

  function skip(ctx) {
    const step = ctx.lv === 0 ? pick([2, 10]) : ctx.lv === 1 ? pick([2, 5, 10]) : pick([3, 4, 5, 10]);
    const start = step === 10 || step === 5 ? step * rnd(0, 3) : rnd(0, 3) * step;
    const seq = [0, 1, 2, 3].map((i) => start + i * step);
    const ans = start + 4 * step;
    return {
      kind: 'skip', label: 'סְפִירָה בִּקְפִיצוֹת', prompt: `מַמְשִׁיכִים לִסְפֹּר בְּקְפִיצוֹת שֶׁל ${step}. מָה בָּא אַחֲרֵי?`,
      equation: eq(`${seq.join(', ')}, ${blank}`),
      speak: `ספרו בקפיצות של ${step}: ${seq.join(', ')}. מה בא אחרי?`,
      answer: ans, choices: nc(ans),
      hint: `בְּכָל צַעַד מוֹסִיפִים ${step}: ${seq[3]} + ${step} = ${ans}.`,
    };
  }

  /* ---------- two-step word problems ---------- */
  const WHO = [
    { n: 'דִּינָה', f: true }, { n: 'נוֹעָה', f: true }, { n: 'מָיָה', f: true },
    { n: 'אוֹרִי', f: false }, { n: 'רוֹרִי', f: false }, { n: 'עוֹמֶר', f: false },
  ];
  const THING = ['מַדְבֵּקוֹת', 'לְבֵנוֹת', 'כַּדּוּרִים', 'צִיּוּרִים', 'מַטְבְּעוֹת', 'קְלָפִים'];

  function story2(ctx) {
    const w = pick(WHO);
    const it = pick(THING);
    const max = ctx.lv === 0 ? 20 : ctx.lv === 1 ? 50 : 99;
    let a;
    let b;
    let c;
    let r;
    const addFirst = Math.random() < 0.6;
    if (addFirst) {
      a = rnd(Math.ceil(max / 5), Math.floor(max / 2));
      b = rnd(Math.ceil(max / 6), Math.floor(max / 2.2));
      c = rnd(2, a + b - 1 > 15 ? 15 : a + b - 1);
      r = a + b - c;
      const text = w.f
        ? `לְ${w.n} הָיוּ ${a} ${it}. הִיא קִבְּלָה עוֹד ${b}, וְאַחַר כָּךְ נָתְנָה ${c} לַחֲבֵרָה. כַּמָּה ${it} יֵשׁ לָהּ עַכְשָׁיו?`
        : `לְ${w.n} הָיוּ ${a} ${it}. הוּא קִבֵּל עוֹד ${b}, וְאַחַר כָּךְ נָתַן ${c} לְחָבֵר. כַּמָּה ${it} יֵשׁ לוֹ עַכְשָׁיו?`;
      return {
        kind: 'story2', label: 'סִפּוּר בִּשְׁנֵי שְׁלָבִים', prompt: text, equation: '', speak: text, answer: r, choices: nc(r),
        hint: `שָׁלָב 1: ${a} + ${b} = ${a + b}. שָׁלָב 2: ${a + b} - ${c} = ${r}.`,
      };
    }
    a = rnd(Math.ceil(max / 2), max);
    b = rnd(2, Math.min(15, a - 1));
    c = rnd(2, Math.min(20, Math.floor(max / 3)));
    r = a - b + c;
    const text = w.f
      ? `לְ${w.n} הָיוּ ${a} ${it}. הִיא נָתְנָה ${b}, וְאַחַר כָּךְ מָצְאָה עוֹד ${c}. כַּמָּה ${it} יֵשׁ לָהּ עַכְשָׁיו?`
      : `לְ${w.n} הָיוּ ${a} ${it}. הוּא נָתַן ${b}, וְאַחַר כָּךְ מָצָא עוֹד ${c}. כַּמָּה ${it} יֵשׁ לוֹ עַכְשָׁיו?`;
    return {
      kind: 'story2', label: 'סִפּוּר בִּשְׁנֵי שְׁלָבִים', prompt: text, equation: '', speak: text, answer: r, choices: nc(r),
      hint: `שָׁלָב 1: ${a} - ${b} = ${a - b}. שָׁלָב 2: ${a - b} + ${c} = ${r}.`,
    };
  }

  /* ---------- locked: multiplication, division, hundreds ---------- */
  function mul(ctx) {
    const facs = ctx.lv === 0 ? [2, 5, 10] : ctx.lv === 1 ? [2, 3, 4, 5, 10] : [2, 3, 4, 5, 6, 7, 8, 9, 10];
    const a = pick(facs);
    const b = rnd(2, ctx.lv === 0 ? 6 : 10);
    const kind = rnd(1, 3);
    if (kind === 1) {
      const text = `בְּכָל קֻפְסָה יֵשׁ ${b} לְבֵנוֹת. יֵשׁ ${a} קֻפְסָאוֹת. כַּמָּה לְבֵנוֹת יֵשׁ בְּסַךְ הַכֹּל?`;
      return { kind: 'mul', label: 'כֶּפֶל וְחִלּוּק', prompt: text, equation: '', speak: text, answer: a * b, choices: nc(a * b), hint: `חִבּוּר חוֹזֵר: ${Array(a).fill(b).join(' + ')}.` };
    }
    if (kind === 2) {
      return { kind: 'mul', label: 'כֶּפֶל וְחִלּוּק', prompt: 'כַּמָּה זֶה?', equation: eq(`${a} × ${b} = ${blank}`), speak: `${a} כֶּפֶל ${b} שָׁוֶה כַּמָּה?`, answer: a * b, choices: nc(a * b), hint: `${a} קְבוּצוֹת שֶׁל ${b}: ${Array(Math.min(a, 6)).fill(b).join(' + ')}${a > 6 ? ' ...' : ''}.` };
    }
    return { kind: 'mul', label: 'כֶּפֶל וְחִלּוּק', prompt: 'כַּמָּה זֶה?', equation: eq(`${a * b} ÷ ${a} = ${blank}`), speak: `${a * b} חִלּוּק ${a} שָׁוֶה כַּמָּה?`, answer: b, choices: nc(b), hint: `חוֹשְׁבִים: ${a} × ? = ${a * b}.` };
  }

  function hund(ctx) {
    const h = rnd(1, 9);
    const t = rnd(0, 9);
    const u = rnd(0, 9);
    const n = h * 100 + t * 10 + u;
    if (ctx.lv === 0) {
      const text = `${h} מֵאוֹת, ${t} עֲשָׂרוֹת וְ-${u} יְחִידוֹת. אֵיזֶה מִסְפָּר זֶה?`;
      return { kind: 'hund', label: 'מֵאוֹת', prompt: text, equation: '', speak: text, answer: n, choices: nc(n), hint: `${h * 100} + ${t * 10} + ${u} = ${n}.` };
    }
    if (ctx.lv === 1) {
      const which = pick([['מֵאוֹת', h], ['עֲשָׂרוֹת', t], ['יְחִידוֹת', u]]);
      const text = `כַּמָּה ${which[0]} יֵשׁ בַּמִּסְפָּר ${n}?`;
      return { kind: 'hund', label: 'מֵאוֹת', prompt: text, equation: '', speak: text, answer: which[1], choices: nc(which[1]), hint: 'הַסִּפְרָה הָרִאשׁוֹנָה הִיא מֵאוֹת, הַשְּׁנִיָּה עֲשָׂרוֹת, הָאַחֲרוֹנָה יְחִידוֹת.' };
    }
    const m = n + pick([10, 100]);
    return { kind: 'hund', label: 'מֵאוֹת', prompt: 'כַּמָּה זֶה?', equation: eq(`${n} + ${m - n} = ${blank}`), speak: `${n} ועוד ${m - n} שָׁוֶה כַּמָּה?`, answer: m, choices: nc(m), hint: m - n === 10 ? 'מוֹסִיפִים עֲשָׂרָה: סִפְרַת הָעֲשָׂרוֹת גְּדֵלָה ב-1.' : 'מוֹסִיפִים מֵאָה: סִפְרַת הַמֵּאוֹת גְּדֵלָה ב-1.' };
  }

  P.register('add100', 'חִבּוּר עַד 100', add100, { weight: 3 });
  P.register('sub100', 'חִסּוּר עַד 100', sub100, { weight: 3 });
  P.register('compare', 'גָּדוֹל אוֹ קָטָן', compare, { weight: 1 });
  P.register('evenodd', 'זוּגִי וְאִי-זוּגִי', evenodd, { weight: 1 });
  P.register('numberline', 'קַו הַמִּסְפָּרִים', numberline, { weight: 1 });
  P.register('skip', 'סְפִירָה בִּקְפִיצוֹת', skip, { weight: 1 });
  P.register('story2', 'סִפּוּר בִּשְׁנֵי שְׁלָבִים', story2, { weight: 2 });
  P.register('mul', 'כֶּפֶל וְחִלּוּק', mul, { locked: true, weight: 2 });
  P.register('hund', 'מֵאוֹת', hund, { locked: true, weight: 2 });
})(window);
