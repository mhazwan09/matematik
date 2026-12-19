/* Printable worksheets: options screen, sheet preview and answer key. Works for every unit in KA.units.
   A sheet number holds the unit, the choices and a seed, so typing it again rebuilds the same sheet.
   app.js calls KA.printScreens(A) with its own drawing helpers. */
(function () {
'use strict';
var ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';      /* no I, L, O, U: easy to copy by hand */
var COUNTS = [10, 15, 20], SEEDS = 1 << 20;
var bi = KA.bi;

/* ---------- sheet number: T5U1-XXXX-XX ---------- */
function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); return (h ^ h >>> 13) >>> 0; }
/* o: { year, unit, topics: [positions in unit.subs], [] = whole unit; n, book, ex, seed } */
function encode(o) {
  var mask = 0n, s = '', head = 'T' + o.year + 'U' + o.unit, h;
  o.topics.forEach(function (i) { mask |= 1n << BigInt(i); });
  var v = (mask * 12n + BigInt(COUNTS.indexOf(o.n) * 4 + (o.book ? 2 : 0) + (o.ex ? 1 : 0))) * BigInt(SEEDS) + BigInt(o.seed);
  do { s = ABC[Number(v % 32n)] + s; v /= 32n; } while (v);
  h = hash(head + s); s += ABC[h % 32] + ABC[(h >>> 5) % 32];
  return head + '-' + s.match(/.{1,4}/g).join('-');
}
function decode(text) {
  var m = /^T(\d)U([0-9A-Z]+)$/.exec(String(text).toUpperCase().replace(/[^0-9A-Z]/g, '')); if (!m) return null;
  for (var k = 1; k <= 3; k++) {                   /* the unit may have 1 to 3 digits; the check letters tell which */
    var u = m[2].slice(0, k), s = m[2].slice(k).replace(/O/g, '0').replace(/[IL]/g, '1'), v = 0n;
    if (!/^\d+$/.test(u) || s.length < 3 || /U/.test(s)) continue;
    for (var i = 0; i < s.length - 2; i++) v = v * 32n + BigInt(ABC.indexOf(s[i]));
    var seed = Number(v % BigInt(SEEDS)); v /= BigInt(SEEDS);
    var c = Number(v % 12n), mask = v / 12n, t = [];
    for (i = 0; mask; i++, mask >>= 1n) if (mask & 1n) t.push(i);
    var o = { year: +m[1], unit: +u, topics: t, n: COUNTS[c >> 2], book: !!(c & 2), ex: !!(c & 1), seed: seed };
    if (encode(o).replace(/-/g, '') === 'T' + m[1] + 'U' + u + s) return o;
  }
  return null;
}

/* ---------- building a sheet ---------- */
function seeded(a, f) {                            /* run f with a repeatable Math.random, then put the real one back */
  var real = Math.random;
  Math.random = function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try { return f(); } finally { Math.random = real; }
}
function by(o) { return String(o.v === undefined ? o : o.v); }
/* the same question with its choices in another order is still the same question */
function sig(q) { return JSON.stringify([q.prompt, q.show, (q.answer.options || []).map(by).sort()]); }
/* book questions and examples had their choices shuffled when the page loaded: shuffle again from the seed */
function steady(q) {
  if (!q.answer.shuffled) return q;
  var o = q.answer.options.slice().sort(function (a, b) { return by(a) < by(b) ? -1 : 1; });
  return Object.assign({}, q, { answer: Object.assign({}, q.answer, { options: KA.shuffle(o) }) });
}
/* what the child has to do, without the numbers: two questions with the same task look alike */
function blank(s) { return s.replace(/\d+(?: \d{3})*(?:\.\d+)?/g, '#').replace(/# #\/#/g, '#/#'); }
function task(q) { var s = q.show; return [q.k, q.tpl || blank(q.prompt.en), s && s.t === 'math' ? blank(s.v) : s && s.kind || ''].join('|'); }
function variant(q) { var s = q.show || {}; return '|' + [s.at, s.quarters]; }
/* the numbers a child works through: numbers to circle or arrange, or a number pattern */
function list(q) { var a = q.answer; return a.type === 'select' || a.type === 'order' ? a.options.map(String) : q.show && q.show.t === 'seq' && q.show.style !== 'digit' ? q.show.v.map(function (s) { return s.replace(/ /g, ''); }).filter(function (s) { return /\d/.test(s); }) : []; }
/* u: the unit. Returns { no, o, u, subs, ex: [{sub,q}], items: [{sub,q,book}] } */
function build(u, o) {
  var no = encode(o), whole = !o.topics.length, all = whole ? u.subs.map(function (_, i) { return i; }) : o.topics.slice().sort(function (a, b) { return a - b; });
  return seeded(hash(no), function () {
    var seen = {}, items = [];
    var pool = KA.shuffle(all).map(function (i) { var s = u.subs[i]; return { at: i, sub: s, book: o.book ? KA.shuffle(s.book) : [] }; });
    /* lower is better, compared from the left: numbers shared with a question of the same kind, same task already used,
       same variation used, same generator used, numbers shared with any other list question */
    function score(t, q, g) {
      var mine = list(q), k = task(q), v = k + variant(q), r = [0, 0, 0, 0, 0];
      items.forEach(function (it) {
        if (it.at !== t.at) return;
        var same = list(it.q).filter(function (n) { return mine.indexOf(n) >= 0; }).length, k2 = task(it.q);
        if (it.q.k === q.k) r[0] += same;
        if (k2 === k) r[1]++; if (k2 + variant(it.q) === v) r[2]++; if (it.g === g) r[3]++; r[4] += same;
      });
      return r;
    }
    function less(a, b) { for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i]; return false; }
    function next(t) {
      var best = null;
      function offer(q, g, from) { var s = sig(q); if (seen[s]) return; var c = score(t, q, g); if (!best || less(c, best.c)) best = { c: c, q: q, g: g, s: s, from: from }; }
      if (t.book.length && Math.random() < 0.5) t.book.forEach(function (q) { offer(q, 'book', q); });
      for (var round = 0; round < 40 && (!best || !round && best.c[0]); round++)
        KA.shuffle(t.sub.gen.map(function (_, i) { return i; })).forEach(function (g) { for (var k = 0; k < 24; k++) offer(t.sub.gen[g](), g); });
      if (!best) return null;                      /* this subtopic has no more different questions */
      if (best.from) t.book.splice(t.book.indexOf(best.from), 1);
      seen[best.s] = 1; return { at: t.at, sub: t.sub, q: best.from ? steady(best.q) : best.q, book: !!best.from, g: best.g };
    }
    while (items.length < o.n && pool.length) pool = pool.filter(function (t) {
      if (items.length >= o.n) return true;
      var it = next(t); if (it) items.push(it); return !!it;
    });
    items = whole ? KA.shuffle(items) : items.sort(function (a, b) { return a.at - b.at; });
    return { no: no, o: o, u: u, subs: all.map(function (i) { return u.subs[i]; }), items: items,
      ex: o.ex ? all.map(function (i) { return { sub: u.subs[i], q: steady(u.subs[i].lesson.ex[0]) }; }) : [] };
  });
}
KA.sheet = { encode: encode, decode: decode, build: build, sig: sig, task: task, list: list };

/* ---------- screens ---------- */
KA.printScreens = function (A) {
var esc = A.esc, rich = A.rich, math = A.math, two = A.two, label = A.label, pick = { whole: true, topics: [], n: 10, book: false, ex: false, unit: 0 };
function nb(s) { return s.replace(/ /g, '\u00a0'); }

/* the screen says "tap" and "yellow box"; paper says "circle" and "box marked ?" */
function paper(q) {
  return Object.assign({}, q, { prompt: bi(q.prompt.bm.replace(/^Ketik\b/, 'Bulatkan').replace('kotak kuning', 'kotak bertanda ?'), q.prompt.en.replace(/^Tap\b/, 'Circle').replace('yellow box', 'box marked ?')) });
}
/* "(= 4.5 juta)" is only useful when the question is about juta */
function keyText(q) { var t = KA.answerText(q); return JSON.stringify([q.prompt, q.show]).indexOf('juta') >= 0 ? t : t.replace(/ +\(= [^)]* juta\)/, ''); }
function lines(n) { return new Array(n + 1).join('<div class="ws-rule"></div>'); }
function answerSpace(q, solved) {
  var a = q.answer, name = '<span class="ws-jwp">Jawapan <i>Answer</i>:</span>';
  if (a.type === 'number') return '<div class="ws-line">' + name + (a.pre ? '<span>' + esc(a.pre) + '</span>' : '') + '<span class="ws-fill"></span>' + (a.printed ? '<span>juta</span>' : '') + (a.post ? '<span>' + esc(a.post.bm) + (a.post.en && a.post.en !== a.post.bm ? ' <i>' + esc(a.post.en) + '</i>' : '') + '</span>' : '') + '</div>';
  if (a.type === 'words') return '<div class="ws-words">' + lines(2) + (/Inggeris|in English/i.test(q.prompt.bm + q.prompt.en) ? '<p class="ws-lang">English:</p>' + lines(2) : '') + '</div>';
  if (a.type === 'choice') return '<ul class="ws-choices">' + a.options.map(function (o) { return '<li><span class="ws-box">' + (solved && o.v === a.value ? '✓' : '') + '</span><span>' + rich(o.bm) + (o.en && o.en !== o.bm ? ' <i>' + rich(o.en) + '</i>' : '') + '</span></li>'; }).join('') + '</ul>';
  if (a.type === 'select') return '<div class="ws-nums">' + a.options.map(function (n) { return '<span>' + nb(KA.sp(n)) + '</span>'; }).join('') + '</div>';
  return '<div class="ws-nums">' + a.options.map(function (n) { return '<span>' + nb(KA.sp(n)) + '</span>'; }).join('') + '</div><div class="ws-order">' + a.options.map(function () { return '<span></span>'; }).join('') + '</div>';
}
function sums(q) { return q.why.filter(function (w) { return w.m; }); }
function half(q) {                                 /* short enough to share a row with the next question */
  var s = q.show, a = q.answer;
  if (q.long || s && s.t !== 'math' && s.t !== 'under' || s && s.v.length > 38) return false;
  return a.type === 'number' || a.type === 'choice' && a.options.length === 2;
}
function room(q) {                                 /* blank space for working, in mm */
  var t = q.show && q.show.t === 'math' ? q.show.v : '', n = sums(q).length;
  if (!q.long && !/[+−×÷]/.test(t)) return q.answer.type === 'number' ? 6 : 2;
  var big = sums(q).some(function (w) { var m = /[×÷] ([\d ]+)/.exec(w.m); return m && !/^\d0*$/.test(m[1].replace(/ /g, '')); });
  return Math.max(big ? 40 : 0, Math.min(44, 16 + 12 * n));
}
function question(it, i) {
  return '<div class="ws-q" data-i="' + i + '"><span class="ws-no">' + (i + 1) + '.</span><div class="ws-body">' + A.asked(paper(it.q)) + '<div class="ws-room" style="height:calc(' + room(it.q) + 'mm * var(--tight, 1))"></div>' + answerSpace(it.q) + '</div></div>';
}
function questions(items) {
  var s = '', i = 0;
  while (i < items.length) {
    var pair = i + 1 < items.length && half(items[i].q) && half(items[i + 1].q);
    s += '<div class="ws-row' + (pair ? ' pair' : '') + '">' + question(items[i], i) + (pair ? question(items[i + 1], i + 1) : '') + '</div>'; i += pair ? 2 : 1;
  }
  return s;
}
/* short working: the calculation lines, or a hint that names this question's own numbers */
function working(q) {
  var list = q.why.filter(function (w) { return w.list; }), kind = q.answer.type, m = sums(q).filter(function (w) { return w.m !== KA.answerText(q); });
  if (kind === 'select' || kind === 'order') return '';
  if (list.length || q.k === 'pc') return list.map(function (w) { return '<p>' + w.list.map(function (s) { return nb(esc(s)); }).join(', ') + '</p>'; }).join('');
  var t = q.why.filter(function (w) { return w.bm && /[1-9]/.test(w.bm); })[0];
  /* 5.8 = 5 8/10 = 5 4/5: the key shows only the simplest form */
  function simple(s) { var p = s.split(' = '); return p.length === 3 && /\/\d+$/.test(p[1]) && /\/\d+$/.test(p[2]) ? p[0] + ' = ' + p[2] : s; }
  return m.length ? m.map(function (w) { return '<p>' + math(simple(w.m)) + '</p>'; }).join('') : t ? '<p>' + rich(t.bm) + (t.en ? ' <i>' + rich(t.en) + '</i>' : '') + '</p>' : '';
}
function names(S) {
  return S.o.topics.length ? S.subs.map(function (s) { return '<span><b>' + s.id + '</b> ' + esc(s.title.bm) + ' <i>' + esc(s.title.en) + '</i></span>'; }).join('; ') : '<b>Seluruh unit</b> <i>Whole unit</i>';
}
function today() { var d = new Date(), p = function (n) { return ('0' + n).slice(-2); }; return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear(); }
function sheetHTML(S, me) {
  var N = S.items.length, top = 'Unit ' + S.u.unit + ': ' + esc(S.u.title.bm) + ' <i>' + esc(S.u.title.en) + '</i>';
  return '<article class="sheet"><section class="ws-paper ws-main"><header class="ws-head"><div class="ws-title"><h1>Lembaran Latihan <i>Practice Worksheet</i></h1><span class="ws-code">No. ' + S.no + '</span></div>' +
    '<p class="ws-unit">Matematik Tahun ' + S.u.year + ' · ' + top + '</p><p class="ws-topics">' + names(S) + '</p>' +
    '<div class="ws-fields"><span>Nama <i>Name</i>: <b>' + esc(me.name) + '</b></span><span>Tahun <i>Year</i>: <b>' + S.u.year + '</b></span><span>Tarikh <i>Date</i>: ______________</span><span>Markah <i>Score</i>: ______ / ' + N + '</span></div><p class="ws-made">Dicetak <i>Printed</i>: ' + today() + '</p></header>' +
    S.ex.map(function (e) {
      var q = e.q, list = q.answer.type === 'select' || q.answer.type === 'order' ? '<div class="ws-nums">' + q.answer.options.map(function (n) { return '<span' + (q.answer.type === 'select' && q.answer.value.indexOf(n) >= 0 ? ' class="ring"' : '') + '>' + nb(KA.sp(n)) + '</span>'; }).join('') + '</div>' : q.answer.type === 'choice' ? answerSpace(q, true) : '';
      return '<section class="ws-ex"><h2>Contoh <i>Example</i> · ' + e.sub.id + '</h2>' + A.asked(paper(q)) + list + '<p class="ws-exans">Jawapan <i>Answer</i>: <b>' + rich(keyText(q)) + '</b></p>' + A.why(q) + '</section>';
    }).join('') + '<div class="ws-list">' + questions(S.items) + '</div></section>' +
    '<section class="ws-paper ws-key"><header class="ws-head"><div class="ws-title"><h1>Skema Jawapan <i>Answer Key</i></h1><span class="ws-code">No. ' + S.no + '</span></div><p class="ws-unit">Matematik Tahun ' + S.u.year + ' · ' + top + '</p></header><ol class="ws-answers">' +
    S.items.map(function (it, i) { return '<li data-i="' + i + '"><span class="ws-no">' + (i + 1) + '.</span><div><strong class="ws-ans">' + rich(keyText(it.q)) + '</strong>' + working(it.q) + '</div></li>'; }).join('') +
    '</ol><p class="ws-cut">✂ Potong atau lipat di sini <i>Cut or fold here</i></p></section></article>';
}

/* options */
A.SCREENS.print = function () {
  var me = A.me(), U = A.units(), u = U.filter(function (x) { return x.unit === pick.unit; })[0];
  if (!u || pick.year !== me.year) { u = u || U[0]; pick.whole = true; pick.topics = []; pick.unit = u.unit; pick.year = me.year; }
  function opt(cls, v, on, text) { return '<button type="button" class="ws-opt ' + cls + '" data-v="' + v + '" aria-pressed="' + !!on + '">' + (cls === 'o-sub' ? text : '<span>' + text + '</span>') + '</button>'; }
  function group(title, body) { return '<section class="panel"><h2>' + title + '</h2>' + body + '</section>'; }
  A.html(A.bar('<strong>' + label('Cetak Lembaran', 'Print Worksheet') + '</strong>', 1) + '<main class="wrap narrow ws-options">' +
    group(label('Subtopik', 'Subtopics'), (U.length > 1 ? '<div class="ws-opts three">' + U.map(function (x) { return opt('o-unit', x.unit, x === u, 'Unit ' + x.unit); }).join('') + '</div>' : '') +
      '<div class="ws-opts one">' + opt('o-whole', 1, pick.whole, label('Seluruh unit (campuran)', 'Whole unit (mixed review)')) + '</div><p class="small">' + label('Atau pilih satu atau beberapa subtopik:', 'Or choose one or more subtopics:') + '</p><div class="ws-opts two-col">' +
      u.subs.map(function (s, i) { return opt('o-sub', i, !pick.whole && pick.topics.indexOf(i) >= 0, '<b>' + s.id + '</b><span>' + two(s.title) + '</span>'); }).join('') + '</div>') +
    group(label('Bilangan soalan', 'Number of questions'), '<div class="ws-opts three">' + COUNTS.map(function (n) { return opt('o-n', n, n === pick.n, n); }).join('') + '</div>') +
    group(label('Sumber soalan', 'Question source'), '<div class="ws-opts two-col">' + opt('o-book', 0, !pick.book, label('Soalan baharu sahaja', 'New questions only')) + opt('o-book', 1, pick.book, label('Soalan baharu + soalan buku', 'New + book questions')) + '</div>') +
    group(label('Contoh di bahagian atas?', 'Lesson example at the top?'), '<div class="ws-opts two-col">' + opt('o-ex', 1, pick.ex, label('Ya', 'Yes')) + opt('o-ex', 0, !pick.ex, label('Tidak', 'No')) + '</div>') +
    '<button type="button" class="big ws-make">' + label('Buat lembaran', 'Make the worksheet') + '</button>' +
    group(label('Cetak semula', 'Reprint'), '<form class="ws-again"><label for="ws-no">' + label('Taip nombor lembaran, contoh ' + encode({ year: me.year, unit: u.unit, topics: [], n: 10, seed: 2026 }) + '.', 'Type the sheet number from the paper.') + '</label><input id="ws-no" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="60"><p class="msg" role="status"></p><button class="big alt">' + label('Buka lembaran', 'Open the worksheet') + '</button></form>') + '</main>');
  A.backTo({ name: 'home', who: me.id });
  function press(cls, f) { A.on('.' + cls, 'click', function (el) { f(+el.dataset.v); A.on2('.' + cls, function (b) { b.setAttribute('aria-pressed', b === el); }); }); }
  press('o-n', function (v) { pick.n = v; }); press('o-book', function (v) { pick.book = !!v; }); press('o-ex', function (v) { pick.ex = !!v; });
  function topics() { A.on2('.o-whole', function (b) { b.setAttribute('aria-pressed', pick.whole); }); A.on2('.o-sub', function (b) { b.setAttribute('aria-pressed', !pick.whole && pick.topics.indexOf(+b.dataset.v) >= 0); }); }
  A.on('.o-whole', 'click', function () { pick.whole = true; pick.topics = []; topics(); });
  A.on('.o-sub', 'click', function (el) { var v = +el.dataset.v, i = pick.topics.indexOf(v); if (i < 0) pick.topics.push(v); else pick.topics.splice(i, 1); pick.whole = !pick.topics.length; topics(); });
  A.on('.o-unit', 'click', function (el) { pick.unit = +el.dataset.v; pick.whole = true; pick.topics = []; A.SCREENS.print(); });
  A.on('.ws-make', 'click', function () { A.go({ name: 'sheet', who: me.id, no: fresh({ year: me.year, unit: u.unit, topics: pick.topics, n: pick.n, book: pick.book, ex: pick.ex }) }); });
  A.on('.ws-again', 'submit', function (f, e) {
    e.preventDefault(); var o = decode(A.$('#ws-no').value), m = A.$('.ws-again .msg'), v = o && U.filter(function (x) { return x.unit === o.unit; })[0];
    if (o && o.year !== me.year) m.innerHTML = label('Lembaran ini untuk Tahun ' + o.year + '. Buka profil yang betul dahulu.', 'This sheet is for Year ' + o.year + '. Open the right profile first.');
    else if (!v || o.topics.some(function (i) { return i >= v.subs.length; })) m.innerHTML = label('Nombor lembaran tidak betul. Semak semula.', 'That sheet number is not right. Please check it.');
    else A.go({ name: 'sheet', who: me.id, no: encode(o) });
  });
};
function fresh(o) { return encode(Object.assign({}, o, { seed: Math.floor(Math.random() * SEEDS) })); }

/* If the last question page holds only 1 or 2 questions, use a little less working space so they fit on the page before. */
var PAGE = 271 * 96 / 25.4, LEAST = 0.62;    /* A4 less the margins, in px */
function pages(el, spare) {                             /* the same page breaks as the printer: header, examples and rows are never split */
  var y = 0, n = 1, last = 0, gap = 0;
  Array.prototype.forEach.call(el.querySelectorAll('.ws-main > .ws-head, .ws-ex, .ws-row'), function (b) {
    var h = b.getBoundingClientRect().height;
    if (y && y + gap + h > PAGE - spare) { n++; y = 0; gap = 0; last = 0; }
    y += gap + h; gap = parseFloat(getComputedStyle(b).marginBottom); last += b.querySelectorAll('.ws-q').length;
  });
  return { n: n, last: last };
}
function fit(sheet) {
  var probe = sheet.cloneNode(true), was, now, t = 1;
  probe.className = 'sheet ws-probe'; sheet.parentNode.appendChild(probe); was = now = pages(probe, 0);
  if (was.n > 1 && was.last < 3) while (t > LEAST && now.n >= was.n) { t = Math.round(t * 100 - 2) / 100; probe.style.setProperty('--tight', t); now = pages(probe, 3); }
  probe.remove(); if (now.n >= was.n) { t = 1; now = was; }
  if (t < 1) sheet.style.setProperty('--tight', t);
  return { tight: t, pages: now.n, last: now.last, before: was };
}

/* preview; the paper looks the same here as in print */
A.SCREENS.sheet = function () {
  var me = A.me(), o = decode(A.view().no), S = build(A.units().filter(function (x) { return x.unit === o.unit; })[0], o);
  KA.currentSheet = S;                             /* read by tests/print_test.py */
  A.html('<style>@page { @bottom-left { content: "No. ' + S.no + '"; } }</style>' + A.bar('<strong>' + label('Lembaran', 'Worksheet') + '</strong><span class="en">No. ' + S.no + '</span>', 1) +
    '<main class="ws-view"><div class="ws-tools"><button type="button" class="big ws-print">' + label('Cetak', 'Print') + '</button><button type="button" class="big alt ws-other">' + label('Lembaran lain', 'Another worksheet') + '</button></div>' +
    '<p class="msg ws-note" role="status">' + (S.items.length < o.n ? label('Hanya ' + S.items.length + ' soalan berlainan boleh dibuat.', 'Only ' + S.items.length + ' different questions are possible.') : '') + '</p>' + sheetHTML(S, me) + '</main>');
  S.fit = fit(A.$('.sheet'));
  A.backTo({ name: 'print', who: me.id });
  A.on('.ws-print', 'click', function () {
    if (!window.print) { A.$('.ws-note').innerHTML = label('Pelayar ini tidak boleh mencetak. Guna Chrome.', 'This browser cannot print. Please use Chrome.'); return; }
    var t = document.title; document.title = 'Lembaran ' + S.no;                 /* suggested name for "Save as PDF" */
    window.addEventListener('afterprint', function back() { document.title = t; window.removeEventListener('afterprint', back); });
    window.print();
  });
  A.on('.ws-other', 'click', function () { A.go({ name: 'sheet', who: me.id, no: fresh(o) }, true); });
};
};
})();
