/* Screens, answer input and saved progress. The maths is in core.js; the content is in data/. */
(function () {
'use strict';
var YEARS = [5, 6], MAX_PROFILES = 2, GOAL = 10, KEY = 'latih-matematik.v1';
var root = document.getElementById('app'), bi = KA.bi;

/* ---------- helpers ---------- */
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
/* text with numbers: stacks fractions, keeps 3 815 000 on one line, *x* becomes italic */
function rich(s) {
  return esc(s).replace(/\*([a-zA-Z])\*/g, '<i class="var">$1</i>')
    .replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0')
    .replace(/(?:(\d+) )?(\d+)\/(\d+)/g, function (m, w, a, b) { return '<span class="mixed">' + (w || '') + '<span class="fr"><span>' + a + '</span><span>' + b + '</span></span></span>'; })
    .replace(/(\d|<\/span>) juta/g, '$1\u00a0juta');
}
function math(s) {
  return rich(s).replace(/____/g, '<span class="blank">?</span>').replace(/(^|[^a-zA-Z<>\/"=])([xypzPQq])(?![a-zA-Z"=])/g, '$1<i class="var">$2</i>')
    .replace(/ ([+−×÷=]) /g, ' <span class="op">$1</span> ');
}
function two(o, tag) { tag = tag || 'span'; return '<' + tag + ' class="bm">' + rich(o.bm) + '</' + tag + '>' + (o.en && o.en !== o.bm ? '<' + tag + ' class="en" lang="en">' + rich(o.en) + '</' + tag + '>' : ''); }
function label(bm, en) { return two(bi(bm, en)); }
function $(sel) { return root.querySelector(sel); }
function on(sel, ev, f) { Array.prototype.forEach.call(root.querySelectorAll(sel), function (el) { el.addEventListener(ev, function (e) { f(el, e); }); }); }
function html(s) { root.innerHTML = s; window.scrollTo(0, 0); }

/* ---------- saved data ---------- */
var db = { profiles: [], lang: 'bm' };
try { var raw = localStorage.getItem(KEY); if (raw) db = JSON.parse(raw); } catch (e) { /* storage blocked: the app still works, without saving */ }
function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* see above */ } }
var me = null, view = { name: 'start' };
function units() { return KA.units.filter(function (u) { return u.year === me.year; }).sort(function (a, b) { return a.unit - b.unit; }); }
/* progress of one subtopic: s streak, b best streak, m mastered, r right, w wrong, d book questions done, c book questions counted in this streak */
function prog(u, sub) {
  var k = u.unit + ':' + sub.id;
  return me.p[k] || (me.p[k] = { s: 0, b: 0, m: 0, r: 0, w: 0, d: [], c: [] });
}
function peek(u, sub) { return me.p[u.unit + ':' + sub.id] || { s: 0, b: 0, m: 0, r: 0, w: 0, d: [], c: [] }; }
function stars(p) { return p.m ? 3 : p.b >= 7 ? 2 : p.b >= 4 ? 1 : 0; }
function state(p) { return p.m ? 'done' : p.r + p.w ? 'doing' : 'new'; }
var STATE = { 'new': ['Belum mula', 'Not started'], doing: ['Sedang belajar', 'In progress'], done: ['Dikuasai', 'Mastered'] };
function starHTML(n) { var s = ''; for (var i = 0; i < 3; i++) s += '<span class="star' + (i < n ? ' on' : '') + '">★</span>'; return '<span class="stars" role="img" aria-label="' + n + ' / 3">' + s + '</span>'; }

/* ---------- moving between screens (the tablet's Back button works) ---------- */
function go(v, replace) { view = v; try { history[replace ? 'replaceState' : 'pushState'](v, ''); } catch (e) { /* not allowed in some viewers */ } render(); }
window.addEventListener('popstate', function (e) { view = e.state || { name: 'start' }; render(); });
function render() {
  document.onkeydown = null;
  me = view.who == null ? null : db.profiles.filter(function (p) { return p.id === view.who; })[0] || null;
  if (!me && view.name !== 'start' && view.name !== 'edit') view = { name: 'start' };
  SCREENS[view.name]();
}
function bar(title, back, right) {
  return '<header class="bar"><button class="back" aria-label="Kembali / Back">‹</button><div class="bar-title">' + title + '</div>' + (right || '') + '</header>';
}
function backTo(v) { on('.back', 'click', function () { go(v); }); }
function find() { var u = units().filter(function (x) { return x.unit === view.unit; })[0]; return { u: u, sub: u.subs.filter(function (s) { return s.id === view.sub; })[0] }; }

var SCREENS = {};

/* ---------- start: choose or add a child ---------- */
SCREENS.start = function () {
  if (!db.profiles.length) { view = { name: 'edit' }; return SCREENS.edit(); }
  html('<main class="start"><h1>' + label('Siapa yang belajar hari ini?', 'Who is learning today?') + '</h1><div class="who">' +
    db.profiles.map(function (p, i) { return '<div class="who-box"><button class="who-card c' + i + '" data-id="' + p.id + '"><span class="face">' + esc(p.name.charAt(0).toUpperCase()) + '</span><span class="who-name">' + esc(p.name) + '</span><span class="who-year">Tahun ' + p.year + ' / Year ' + p.year + '</span></button><button class="link edit" data-id="' + p.id + '">' + 'Ubah / Edit' + '</button></div>'; }).join('') +
    (db.profiles.length < MAX_PROFILES ? '<div class="who-box"><button class="who-card add"><span class="face">+</span><span class="who-name">Tambah</span><span class="who-year">Add a child</span></button></div>' : '') + '</div></main>');
  on('.who-card[data-id]', 'click', function (el) { go({ name: 'home', who: +el.dataset.id }); });
  on('.add', 'click', function () { go({ name: 'edit' }); });
  on('.edit', 'click', function (el) { go({ name: 'edit', who: +el.dataset.id }); });
};
SCREENS.edit = function () {
  var first = !db.profiles.length, year = me ? me.year : 0;
  html('<main class="start"><form class="panel form"><h1>' + (me ? label('Ubah profil', 'Edit profile') : first ? label('Selamat datang!', 'Welcome!') : label('Tambah profil', 'Add a child')) + '</h1>' +
    '<label for="name">' + label('Nama', 'Name') + '</label><input id="name" maxlength="20" autocomplete="off" value="' + (me ? esc(me.name) : '') + '">' +
    '<p class="q-label">' + label('Tahun berapa?', 'Which year?') + '</p><div class="years">' + YEARS.map(function (y) { return '<button type="button" class="year" aria-pressed="' + (y === year) + '" data-y="' + y + '"' + (me ? ' disabled' : '') + '>Tahun ' + y + '<span class="en">Year ' + y + '</span></button>'; }).join('') + '</div>' +
    '<p class="msg" role="status"></p><button class="big go">' + label('Simpan', 'Save') + '</button>' +
    '<p class="small">' + label('Nama disimpan dalam tablet ini sahaja.', 'The name is saved on this tablet only.') + '</p>' +
    (me ? '<button type="button" class="link danger del">Padam profil / Delete profile</button>' : '') + (first ? '' : '<button type="button" class="link cancel">Batal / Cancel</button>') + '</form></main>');
  on('.year', 'click', function (el) { year = +el.dataset.y; on2('.year', function (b) { b.setAttribute('aria-pressed', b === el); }); });
  on('form', 'submit', function (f, e) {
    e.preventDefault(); var n = $('#name').value.trim();
    if (!n || !year) { $('.msg').textContent = !n ? 'Tulis nama dahulu. / Enter a name first.' : 'Pilih tahun. / Choose a year.'; return; }
    if (me) me.name = n;
    else { me = { id: Date.now(), name: n, year: year, p: {} }; db.profiles.push(me); }
    save(); go({ name: 'home', who: me.id }, true);
  });
  var sure = false;
  on('.del', 'click', function (el) {
    if (!sure) { sure = true; el.textContent = 'Semua kemajuan akan hilang. Ketik sekali lagi untuk padam. / All progress will be lost. Tap again to delete.'; return; }
    db.profiles = db.profiles.filter(function (p) { return p !== me; }); save(); go({ name: 'start' }, true);
  });
  on('.cancel', 'click', function () { go({ name: 'start' }, true); });
};
function on2(sel, f) { Array.prototype.forEach.call(root.querySelectorAll(sel), f); }

/* ---------- home: list of subtopics ---------- */
SCREENS.home = function () {
  var U = units();
  html(bar('<strong>' + esc(me.name) + '</strong><span class="en">Matematik Tahun ' + me.year + '</span>', 1, '<button class="bar-btn progress">' + starHTML(3).replace(/(<span class="star on">★<\/span>){2}/, '') + '<span>Kemajuan<span class="en">Progress</span></span></button>') + '<main class="wrap">' +
    (SCREENS.print ? '<button class="big alt ws-open">' + label('Cetak Lembaran', 'Print Worksheet') + '</button>' : '') +
    U.map(function (u) {
      var done = u.subs.filter(function (s) { return peek(u, s).m; }).length;
      return '<section><h2 class="unit"><span class="unit-no">Unit ' + u.unit + '</span><span>' + two(u.title) + '</span><span class="count">' + done + ' / ' + u.subs.length + '</span></h2><div class="subs">' +
        u.subs.map(function (s, i) { var p = peek(u, s), st = state(p); return '<button class="sub ' + st + '" data-u="' + u.unit + '" data-s="' + s.id + '"><span class="sub-no k' + i % 5 + '">' + s.id + '</span><span class="sub-title">' + two(s.title) + '</span><span class="sub-state">' + starHTML(stars(p)) + '<span class="chip">' + STATE[st][0] + '<span class="en">' + STATE[st][1] + '</span></span></span></button>'; }).join('') + '</div></section>';
    }).join('') + '</main>');
  backTo({ name: 'start' });
  on('.progress', 'click', function () { go({ name: 'progress', who: me.id }); });
  on('.ws-open', 'click', function () { go({ name: 'print', who: me.id }); });
  on('.sub', 'click', function (el) { go({ name: 'sub', who: me.id, unit: +el.dataset.u, sub: el.dataset.s }); });
};

/* ten beads on a rod: one slides across for every correct answer in a row */
function beads(p) {
  var n = Math.min(p.s, GOAL), s = '';
  for (var i = 0; i < GOAL; i++) s += '<span class="bead' + (i < n ? ' on' : '') + '"></span>';
  return '<div class="beads" role="img" aria-label="' + n + ' / 10"><span class="rod"></span>' + s + '</div>';
}
function streakText(p) { return p.m ? label('Sudah dikuasai! Teruskan berlatih.', 'Mastered! Keep practising.') : label(p.s + ' betul berturut-turut. Sasaran: 10.', p.s + ' correct in a row. Goal: 10.'); }

/* ---------- one subtopic ---------- */
SCREENS.sub = function () {
  var f = find(), p = peek(f.u, f.sub), base = { who: me.id, unit: view.unit, sub: view.sub };
  html(bar('<strong>' + f.sub.id + ' ' + esc(f.sub.title.bm) + '</strong><span class="en">' + esc(f.sub.title.en) + '</span>', 1) + '<main class="wrap narrow"><section class="panel centre">' + beads(p) + '<p>' + streakText(p) + '</p>' + starHTML(stars(p)) + '</section><div class="parts">' +
    '<button class="part a"><span class="n">1</span><span>' + label('Belajar', 'Lesson') + '</span></button>' +
    '<button class="part b"><span class="n">2</span><span>' + label('Soalan buku', 'Book questions') + '</span><span class="count">' + p.d.length + ' / ' + f.sub.book.length + '</span></button>' +
    '<button class="part c"><span class="n">3</span><span>' + label('Soalan baharu', 'New questions') + '</span><span class="count">∞</span></button></div></main>');
  backTo({ name: 'home', who: me.id });
  function to(name, mode) { return function () { go({ name: name, mode: mode, who: base.who, unit: base.unit, sub: base.sub }); }; }
  on('.part.a', 'click', to('lesson')); on('.part.b', 'click', to('ask', 'book')); on('.part.c', 'click', to('ask', 'new'));
};

SCREENS.lesson = function () {
  var f = find();
  html(bar('<strong>' + label('Belajar', 'Lesson') + '</strong>', 1) + '<main class="wrap narrow lesson"><section class="panel"><h1>' + two(f.sub.title) + '</h1>' + f.sub.lesson.tip.map(function (t) { return '<div class="tip">' + two(t, 'p') + '</div>'; }).join('') + '</section>' +
    f.sub.lesson.ex.map(function (q) {
      return '<section class="panel example"><h2 class="tag">Contoh <span class="en">Example</span></h2>' + asked(q) + (q.answer.type === 'select' || q.answer.type === 'order' ? numbers(q.answer.options, q.answer.type === 'select' ? q.answer.value : []) : '') +
        '<div class="answer"><span class="q-label">' + label('Jawapan', 'Answer') + '</span><strong>' + rich(KA.answerText(q)) + '</strong></div>' + why(q) + '</section>';
    }).join('') + '<div class="two"><button class="big book">' + label('Soalan buku', 'Book questions') + '</button><button class="big alt new">' + label('Soalan baharu', 'New questions') + '</button></div></main>');
  var b = { who: me.id, unit: view.unit, sub: view.sub };
  backTo({ name: 'sub', who: b.who, unit: b.unit, sub: b.sub });
  on('.book', 'click', function () { go({ name: 'ask', mode: 'book', who: b.who, unit: b.unit, sub: b.sub }); });
  on('.new', 'click', function () { go({ name: 'ask', mode: 'new', who: b.who, unit: b.unit, sub: b.sub }); });
};
function numbers(list, good) { return '<div class="list">' + list.map(function (n) { return '<span class="pill' + (good.indexOf(n) >= 0 ? ' good' : '') + '">' + KA.sp(n).replace(/ /g, '\u00a0') + '</span>'; }).join('') + '</div>'; }

/* ---------- drawing a question ---------- */
function chart(n) {
  var s = String(n), P = KA.PLACE, c = '', d = '';
  for (var i = 0; i < s.length; i++) { var p = P[s.length - 1 - i]; c += '<th scope="col">' + p[0] + '<span class="en">' + p[1] + '</span></th>'; d += '<td>' + s[i] + '</td>'; }
  return '<div class="scroll"><table class="pv n' + s.length + '"><tr>' + c + '</tr><tr>' + d + '</tr></table></div>';
}
function cell(v) { return typeof v === 'string' ? rich(v) : two(v); }
function drawing(kind, level) {          /* level 0..4 = quarters full */
  var i, s = '', y = function (q) { return 150 - q * 30; };
  function marks(x1, x2) { var m = ''; for (var k = 1; k <= 4; k++) m += '<line class="mark" x1="' + x1 + '" x2="' + x2 + '" y1="' + y(k) + '" y2="' + y(k) + '"/>'; return m; }
  if (kind === 'bottle') s = '<rect class="water" x="40" y="' + y(level) + '" width="80" height="' + level * 30 + '" rx="' + (level ? 6 : 0) + '"/><path class="glass" d="M40 36V144q0 8 8 8H112q8 0 8-8V36q0-10-20-16V8H60V20Q40 26 40 36Z"/>' + marks(34, 126);
  else if (kind === 'box') {
    for (i = 0; i < level * 2; i++) for (var j = 0; j < 4; j++) s += '<rect class="kit" x="' + (32 + j * 24) + '" y="' + (136 - i * 15) + '" width="22" height="12" rx="4"/><circle class="dot" cx="' + (38 + j * 24) + '" cy="' + (142 - i * 15) + '" r="2"/>';
    s = '<path class="side" d="M130 30L148 16V136L130 150Z"/>' + s + '<rect class="glass" x="30" y="30" width="100" height="120"/>' + marks(24, 130);
  } else {
    for (i = 0; i < level * 2; i++) for (var c = 0; c < 5; c++) s += '<rect class="brick" x="' + (62 + c * 18 - (i % 2 ? 4 : 0)) + '" y="' + (124 - i * 12 + 0) + '" width="17" height="11" rx="1"/>';
    s = '<path class="cab" d="M6 136V96l12-26h30v66Z"/><path class="cab-glass" d="M17 94l8-17h16v17Z"/>' + s + '<rect class="bed" x="50" y="136" width="106" height="8"/><path class="post" d="M55 136V36M154 136V36"/>';
    for (i = 1; i <= 4; i++) s += '<line class="mark" x1="52" x2="158" y1="' + (136 - i * 24) + '" y2="' + (136 - i * 24) + '"/>';
    [28, 92, 130].forEach(function (x) { s += '<circle class="tyre" cx="' + x + '" cy="148" r="11"/><circle class="hub" cx="' + x + '" cy="148" r="4"/>'; });
  }
  return '<svg viewBox="0 0 164 162" aria-hidden="true">' + s + '</svg>';
}
function shown(q) {
  var s = q.show; if (!s) return '';
  if (s.t === 'math') return '<div class="math">' + math(s.v) + '</div>';
  if (s.t === 'say') return '<blockquote class="say">' + two(s) + '</blockquote>';
  if (s.t === 'under') return '<div class="math">' + KA.group(s.v).split('').reverse().reduce(function (o, c) { var d = c === ' ' ? '\u00a0' : o.i++ === s.at ? '<u>' + c + '</u>' : c; o.h = d + o.h; return o; }, { i: 0, h: '' }).h + '</div>';
  if (s.t === 'seq') return '<ol class="seq ' + (s.style || '') + '">' + s.v.map(function (v) { return /^[a-zA-Z]$/.test(v) ? '<li class="hole"><i class="var">' + v + '</i></li>' : '<li>' + v.replace(/ /g, '\u00a0') + '</li>'; }).join('') + '</ol>';
  if (s.t === 'terms') return '<div class="terms"><strong>' + s.n.replace(/ /g, '\u00a0') + '</strong><span class="op">=</span>' + s.v.map(function (v) { return v === '?' ? '<span class="blank">?</span>' : v === '' ? '<span class="blank other"></span>' : '<span class="term">' + (typeof v === 'string' ? v.replace(/ /g, '\u00a0') : two(v)) + '</span>'; }).join('<span class="op">+</span>') + '</div>';
  if (s.t === 'table') return '<div class="scroll"><table class="data"><tr>' + s.head.map(function (h) { return '<th scope="col">' + two(h) + '</th>'; }).join('') + '</tr>' + s.rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + cell(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>';
  if (s.t === 'est') return '<div class="est">' + ['A', 'B'].map(function (w) { var ask = w === s.who; return '<figure><figcaption>' + s.label[0] + ' ' + w + ' <span class="en">' + s.label[1] + ' ' + w + '</span></figcaption>' + drawing(s.kind, ask ? s.quarters : 4) + '<p class="cap">' + (ask ? '<span class="blank">?</span>' : two(s.cap)) + '</p></figure>'; }).join('') + '</div>';
  return '';
}
function asked(q) { return '<div class="prompt' + (q.long ? ' long' : '') + '">' + two(q.prompt, 'p') + '</div>' + shown(q); }
function why(q) {
  return '<div class="why">' + q.why.map(function (w) {
    if (w.m) return '<p class="step">' + math(w.m) + '</p>';
    if (w.pv) return chart(w.pv);
    if (w.list) return '<p class="step list">' + w.list.map(function (s) { return '<span class="pill">' + esc(s).replace(/ /g, '\u00a0') + '</span>'; }).join('') + '</p>';
    return '<div>' + two(w, 'p') + '</div>';
  }).join('') + '</div>';
}

/* ---------- answer input: each returns { html, start(), value() } ---------- */
var INPUT = {};
INPUT.number = function (q, submit) {
  var a = q.answer, e = { w: '', n: '', d: '', at: 'w', frac: false, juta: false }, canFrac = a.pad === 'juta', canJuta = canFrac && !a.printed, canDot = a.pad !== 'int';
  function k(v, bm, cls, aria) { return '<button type="button" class="key ' + (cls || '') + '" data-k="' + v + '"' + (aria ? ' aria-label="' + aria + '"' : '') + '>' + bm + '</button>'; }
  function paint() {
    var slot = function (s, t) { return '<span class="slot' + (e.at === s && e.frac ? ' here' : '') + '" data-at="' + s + '">' + (t || '\u00a0') + '</span>'; };
    var p = e.w.split('.'), w = KA.group(p[0]).replace(/ /g, '\u00a0') + (p.length > 1 ? '.' + p[1] : '');
    $('.screen').innerHTML = (a.pre ? '<span class="unit-text">' + a.pre + '</span>' : '') + (e.frac ? slot('w', w) + '<span class="fr">' + slot('n', e.n) + slot('d', e.d) + '</span>' : '<span>' + (w || '<span class="ghost">?</span>') + '</span>') +
      (e.juta || a.printed ? '<span class="unit-text">juta</span>' : '') + (a.post ? '<span class="unit-text">' + two(a.post) + '</span>' : '');
    on('.slot', 'click', function (el) { e.at = el.dataset.at; paint(); });
    var f = $('[data-k=frac]'), j = $('[data-k=juta]');
    if (f) f.setAttribute('aria-pressed', e.frac); if (j) j.setAttribute('aria-pressed', e.juta);
  }
  function press(c) {
    if (/^\d+$/.test(c)) { var max = e.at === 'w' ? 12 : 7; if ((e[e.at] + c).replace('.', '').length <= max) e[e.at] = (e[e.at] === '0' ? '' : e[e.at]) + c; if (/^0\d/.test(e[e.at])) e[e.at] = '0'; }
    else if (c === '.' && canDot) { if (!e.frac && e.w.indexOf('.') < 0) e.w = (e.w || '0') + '.'; }
    else if (c === 'frac' && canFrac) { if (!e.frac) { e.frac = true; e.w = e.w.split('.')[0]; e.at = 'n'; } else if (e.at === 'n' && e.n) e.at = 'd'; else if (!e.n && !e.d) { e.frac = false; e.at = 'w'; } else e.at = e.at === 'd' ? 'w' : 'n'; }
    else if (c === 'juta' && canJuta) e.juta = !e.juta;
    else if (c === 'del') { if (e[e.at]) e[e.at] = e[e.at].slice(0, -1); else if (e.at === 'd') e.at = 'n'; else if (e.at === 'n') { if (!e.d) e.frac = false; e.at = 'w'; } else if (e.juta) e.juta = false; }
    else if (c === 'clear') e = { w: '', n: '', d: '', at: 'w', frac: false, juta: false };
    paint();
  }
  var keys = [7, 8, 9].map(function (n) { return k(n, n); }).join('') + k('del', '⌫', 'tool', 'Padam satu / Delete one') + [4, 5, 6].map(function (n) { return k(n, n); }).join('') + k('clear', 'C', 'tool', 'Padam semua / Clear all') +
    [1, 2, 3].map(function (n) { return k(n, n); }).join('') + (canFrac ? k('frac', '<span class="fr"><span>a</span><span>b</span></span>', 'tool', 'Pecahan / Fraction') : k('000', '000')) + k(0, 0, canDot ? '' : 'wide') + (canDot ? k('.', '.') : '') +
    (canFrac ? k('000', '000') : '') + (canJuta ? k('juta', 'juta', 'tool') : k('go', '✓', 'go' + (canDot && !canFrac ? ' wide' : canDot ? '' : ' wide'), 'Semak / Check'));
  return {
    html: '<div class="screen" aria-live="polite"></div><div class="pad">' + keys + '</div>' + (canFrac ? '<p class="hint">' + label('Pecahan: ketik a/b, isi nombor atas, ketik a/b lagi untuk nombor bawah.', 'Fraction: tap a/b, fill the top, tap a/b again for the bottom.') + '</p>' : ''),
    start: function () {
      paint();
      on('.key', 'click', function (el) { if (el.dataset.k === 'go') submit(); else press(el.dataset.k); });
      document.onkeydown = function (ev) {       /* laptop keyboard */
        var c = ev.key; if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
        if (/^[0-9.]$/.test(c)) press(c); else if (c === '/') press('frac'); else if (c === 'j') press('juta'); else if (c === 'Backspace') press('del'); else if (c === 'Enter') submit(); else return;
        ev.preventDefault();
      };
    },
    value: function () {
      if (!e.w && !e.n && !e.d) return '';
      return (e.frac ? ((e.w && e.w !== '0' ? e.w + ' ' : '') + e.n + '/' + e.d) : e.w) + (e.juta ? ' juta' : '');
    }
  };
};
function joinWords(list) { return list.join(' ').replace(/\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety) (one|two|three|four|five|six|seven|eight|nine)\b/g, '$1-$2').replace(/\b(one|two|three|four|five|six|seven|eight|nine) (thirds?|quarters?|fifths?|sixths?|sevenths?|eighths?|ninths?|tenths?)\b/g, '$1-$2'); }
INPUT.words = function (q) {
  var a = q.answer, picked = [];
  function paint() {
    $('.built').innerHTML = picked.length ? esc(joinWords(picked)) : '<span class="ghost">' + (db.lang === 'bm' ? 'Ketik perkataan di bawah' : 'Tap the words below') + '</span>';
  }
  function tiles() {
    $('.tiles').innerHTML = KA.tiles(a, db.lang).map(function (w) { return '<button type="button" class="tile">' + w + '</button>'; }).join('');
    $('.tiles').className = 'tiles ' + db.lang;
    on('.tile', 'click', function (el) { if (picked.length < 24) picked.push(el.textContent); paint(); });
    on2('.lang', function (b) { b.setAttribute('aria-pressed', b.dataset.l === db.lang); });
    paint();
  }
  return {
    html: '<div class="langs" role="group" aria-label="Bahasa / Language"><button type="button" class="lang" data-l="bm">Bahasa Melayu</button><button type="button" class="lang" data-l="en">English</button></div><div class="built" aria-live="polite"></div><div class="tiles"></div><div class="tools"><button type="button" class="key tool undo" aria-label="Padam satu / Delete one">⌫</button><button type="button" class="key tool clear" aria-label="Padam semua / Clear all">C</button></div>',
    start: function () {
      tiles();
      on('.lang', 'click', function (el) { if (db.lang !== el.dataset.l) { db.lang = el.dataset.l; picked = []; save(); tiles(); } });
      on('.undo', 'click', function () { picked.pop(); paint(); }); on('.clear', 'click', function () { picked = []; paint(); });
    },
    value: function () { return picked.length ? { lang: db.lang, text: picked.join(' ') } : null; }
  };
};
INPUT.choice = function (q) {
  var v = null, o = q.answer.options;
  return {
    html: '<div class="choices' + (o.length === 2 ? ' pair' : '') + '">' + o.map(function (x, i) { return '<button type="button" class="choice" aria-pressed="false" data-i="' + i + '">' + two(x) + '</button>'; }).join('') + '</div>',
    start: function () { on('.choice', 'click', function (el) { v = o[+el.dataset.i].v; on2('.choice', function (b) { b.setAttribute('aria-pressed', b === el); }); }); },
    value: function () { return v; }
  };
};
INPUT.select = function (q) {
  var o = q.answer.options, v = [];
  return {
    html: '<div class="grid ' + (o[o.length - 1] > 999 ? 'large' : '') + '">' + o.map(function (n) { return '<button type="button" class="num" aria-pressed="false" data-n="' + n + '">' + KA.sp(n).replace(/ /g, '\u00a0') + '</button>'; }).join('') + '</div>',
    start: function () { on('.num', 'click', function (el) { var n = +el.dataset.n, i = v.indexOf(n); if (i < 0) v.push(n); else v.splice(i, 1); el.setAttribute('aria-pressed', i < 0); }); },
    value: function () { return v; }
  };
};
INPUT.order = function (q) {
  var o = q.answer.options, v = [];
  function paint() {
    $('.places').innerHTML = o.map(function (_, i) { return '<li><span class="idx">' + (i + 1) + '</span>' + (v[i] === undefined ? '<span class="empty"></span>' : '<button type="button" class="num placed" data-n="' + v[i] + '">' + KA.sp(v[i]).replace(/ /g, '\u00a0') + '</button>') + '</li>'; }).join('');
    $('.supply').innerHTML = o.map(function (n) { var used = v.indexOf(n) >= 0; return '<button type="button" class="num" data-n="' + n + '"' + (used ? ' disabled' : '') + '>' + KA.sp(n).replace(/ /g, '\u00a0') + '</button>'; }).join('');
    on('.supply .num', 'click', function (el) { v.push(+el.dataset.n); paint(); });
    on('.placed', 'click', function (el) { v.splice(v.indexOf(+el.dataset.n), 1); paint(); });
  }
  return { html: '<p class="hint">' + label('Ketik nombor mengikut susunan. Ketik semula untuk mengeluarkannya.', 'Tap the numbers in order. Tap a placed number to take it out.') + '</p><ol class="places"></ol><div class="supply"></div>', start: paint, value: function () { return v; } };
};
function replyText(q, r) {
  var a = q.answer;
  if (a.type === 'words') return joinWords(r.text.split(' '));
  if (a.type === 'choice') return a.options.filter(function (o) { return o.v === r; }).map(function (o) { return o.bm + (o.en ? ' / ' + o.en : ''); })[0];
  if (a.type === 'number') { var m = /^([\d.]+)( juta)?$/.exec(r); return (a.pre || '') + (m ? KA.group(m[1].split('.')[0]) + (m[1].indexOf('.') >= 0 ? '.' + m[1].split('.')[1] : '') + (m[2] || '') : r) + (a.printed ? ' juta' : ''); }
  return r.slice().sort(a.type === 'select' ? function (x, y) { return x - y; } : function () { return 0; }).map(KA.sp).join(', ');
}

/* ---------- practice ---------- */
var recent = [];
function newQuestion(sub) {
  var q, sig, i = 0;
  do { q = KA.pick(sub.gen)(); sig = JSON.stringify([q.prompt, q.show, q.answer.options]); } while (recent.indexOf(sig) >= 0 && i++ < 20);
  recent.push(sig); if (recent.length > 12) recent.shift();
  return q;
}
var PRAISE = [['Betul!', 'Correct!'], ['Bagus!', 'Well done!'], ['Hebat!', 'Great!'], ['Syabas!', 'Excellent!'], ['Tepat sekali!', 'Spot on!']];
SCREENS.ask = function () {
  var f = find(), isBook = view.mode === 'book', skipped = [], base = { who: me.id, unit: view.unit, sub: view.sub }, idx, q, input, again = false;
  var v0 = view;
  function nextBook() {
    var p = prog(f.u, f.sub), all = f.sub.book.map(function (_, i) { return i; }).filter(function (i) { return again ? again.indexOf(i) >= 0 : p.d.indexOf(i) < 0; });
    var fresh = all.filter(function (i) { return skipped.indexOf(i) < 0; });
    if (!fresh.length && all.length) { skipped = []; fresh = all.length > 1 ? all.filter(function (i) { return i !== idx; }) : all; }
    return fresh.length ? fresh[0] : -1;
  }
  function ask() {
    if (view !== v0) return;
    if (isBook) { idx = nextBook(); if (idx < 0) return finished(); q = f.sub.book[idx]; } else q = newQuestion(f.sub);
    var p = peek(f.u, f.sub), ref = isBook ? /^t\d-p0?(\d+)-[\d.]+-(\w\d+)(\w?)$/.exec(q.id) : null;
    KA.current = q;                              /* read by tests/ui_test.py */
    input = INPUT[q.answer.type](q, check);
    html(bar('<strong>' + f.sub.id + ' ' + esc(f.sub.title.bm) + '</strong><span class="en">' + esc(f.sub.title.en) + '</span>', 1, '<div class="bar-beads">' + beads(p) + '</div>') +
      '<main class="ask t-' + q.answer.type + '"><section class="question panel"><p class="ref">' + (isBook ? 'Buku m/s ' + ref[1] + ', ' + ref[2] + (ref[3] ? ' (' + ref[3] + ')' : '') + ' <span class="en">Book p. ' + ref[1] + '</span>' : 'Soalan baharu <span class="en">New question</span>') + '</p>' + asked(q) + '</section>' +
      '<section class="input panel">' + input.html + '<p class="msg" role="status"></p><button type="button" class="big check">' + label('Semak', 'Check') + '</button></section></main>');
    backTo({ name: 'sub', who: base.who, unit: base.unit, sub: base.sub });
    input.start();
    on('.check', 'click', check);
  }
  function check() {
    var r = input.value(), res = KA.check(q, r);
    if (res.nudge) { var m = $('.msg'); m.innerHTML = two(res.nudge); m.classList.remove('shake'); void m.offsetWidth; m.classList.add('shake'); return; }
    document.onkeydown = null;
    var p = prog(f.u, f.sub), was = p.m, counted = true;
    if (res.ok) {
      p.r++;
      if (isBook) {
        if (p.d.indexOf(idx) < 0) p.d.push(idx);
        counted = p.c.indexOf(idx) < 0; if (counted) p.c.push(idx);       /* the same book question counts once per streak */
        if (again) again = again.filter(function (i) { return i !== idx; });
      }
      if (counted) p.s++;
      p.b = Math.max(p.b, Math.min(p.s, 999)); if (p.s >= GOAL) p.m = 1;
    } else { p.w++; p.s = 0; p.c = []; if (isBook) skipped.push(idx); }
    save();
    var praise = KA.pick(PRAISE), won = p.m && !was;
    $('.bar-beads').innerHTML = beads(p);
    var box = $('.input'); box.className = 'input panel result ' + (res.ok ? 'right' : 'wrong');
    box.innerHTML = '<h2 class="verdict"><span class="mark-icon">' + (res.ok ? '✓' : '✗') + '</span><span>' + (res.ok ? label(praise[0], praise[1]) : label('Belum tepat', 'Not quite')) + '</span></h2>' +
      (res.ok ? '' : '<div class="answer yours"><span class="q-label">' + label('Jawapan kamu', 'Your answer') + '</span><strong>' + rich(replyText(q, r)) + '</strong></div>') +
      '<div class="answer"><span class="q-label">' + label('Jawapan betul', 'Correct answer') + '</span><strong>' + rich(KA.answerText(q)) + '</strong></div>' + (res.ok ? '' : why(q)) +
      (won ? '' : '<p class="small">' + (res.ok && !counted ? label('Soalan ini sudah dikira. Cuba soalan lain untuk menambah manik.', 'This one was already counted. Try another to add a bead.') : res.ok ? streakText(p) : label('Manik bermula semula. Cuba lagi!', 'The beads start again. Have another go!')) + '</p>') +
      '<button type="button" class="big next">' + label('Seterusnya', 'Next') + '</button>' + (res.ok ? '<button type="button" class="link how">Tunjuk cara / Show working</button>' : '');
    on('.how', 'click', function (el) { var d = document.createElement('div'); d.innerHTML = why(q); el.replaceWith(d); });
    on('.next', 'click', ask); $('.next').focus({ preventScroll: true });
    if (box.getBoundingClientRect().top > window.innerHeight * 0.55) box.scrollIntoView({ block: 'start' });
    document.onkeydown = function (e) { if (e.key === 'Enter' && document.activeElement !== $('.next')) ask(); };
    if (won) celebrate();
  }
  function celebrate() {
    document.onkeydown = null;
    var d = document.createElement('div'); d.className = 'win'; var dots = '';
    for (var i = 0; i < 28; i++) dots += '<i style="left:' + (i * 37 % 100) + '%;animation-delay:' + (i % 7) * 0.12 + 's" class="k' + i % 5 + '"></i>';
    d.innerHTML = dots + '<div class="panel centre" role="dialog" aria-label="Dikuasai / Mastered">' + starHTML(3) + '<h1>' + label('Dikuasai!', 'Mastered!') + '</h1><p>' + label('10 jawapan betul berturut-turut untuk ' + f.sub.id + '.', '10 correct answers in a row for ' + f.sub.id + '.') + '</p><button type="button" class="big home">' + label('Pilih topik lain', 'Choose another topic') + '</button><button type="button" class="link more">Teruskan berlatih / Keep practising</button></div>';
    root.appendChild(d);
    on('.win .home', 'click', function () { go({ name: 'home', who: base.who }); }); on('.win .more', 'click', function () { d.remove(); ask(); }); $('.win .home').focus();
  }
  function finished() {
    var p = peek(f.u, f.sub);
    html(bar('<strong>' + f.sub.id + ' ' + esc(f.sub.title.bm) + '</strong><span class="en">' + esc(f.sub.title.en) + '</span>', 1) + '<main class="wrap narrow"><section class="panel centre"><h1>' + label('Semua soalan buku sudah siap!', 'All the book questions are done!') + '</h1>' + beads(p) + '<p>' + streakText(p) + '</p><button class="big new">' + label('Cuba soalan baharu', 'Try new questions') + '</button><button class="link redo">Buat semula soalan buku / Do the book questions again</button></section></main>');
    backTo({ name: 'sub', who: base.who, unit: base.unit, sub: base.sub });
    on('.new', 'click', function () { go({ name: 'ask', mode: 'new', who: base.who, unit: base.unit, sub: base.sub }, true); });
    on('.redo', 'click', function () { again = f.sub.book.map(function (_, i) { return i; }); skipped = []; ask(); });
  }
  ask();
};

/* ---------- progress, save code and load code ---------- */
SCREENS.progress = function () {
  var U = units(), n = { 'new': 0, doing: 0, done: 0 }, total = 0, right = 0;
  U.forEach(function (u) { u.subs.forEach(function (s) { var p = peek(u, s); n[state(p)]++; total += stars(p); right += p.r; }); });
  html(bar('<strong>' + label('Kemajuan', 'Progress') + '</strong><span class="en">' + esc(me.name) + '</span>', 1) + '<main class="wrap"><section class="tally">' +
    [['done', n.done], ['doing', n.doing], ['new', n['new']]].map(function (x) { return '<div class="panel t-' + x[0] + '"><strong>' + x[1] + '</strong><span>' + label(STATE[x[0]][0], STATE[x[0]][1]) + '</span></div>'; }).join('') +
    '<div class="panel"><strong>' + total + '</strong><span>' + label('Bintang', 'Stars') + '</span></div><div class="panel"><strong>' + right + '</strong><span>' + label('Jawapan betul', 'Correct answers') + '</span></div></section>' +
    '<section class="panel"><p class="small">' + label('Betul berturut-turut: 4 = 1 bintang, 7 = 2 bintang, 10 = 3 bintang dan dikuasai.', 'Correct in a row: 4 = 1 star, 7 = 2 stars, 10 = 3 stars and mastered.') + '</p>' + U.map(function (u) {
      return '<h2>Unit ' + u.unit + ' <span class="en">' + esc(u.title.bm) + ' / ' + esc(u.title.en) + '</span></h2><ul class="rows">' + u.subs.map(function (s) { var p = peek(u, s), st = state(p); return '<li class="' + st + '"><span class="row-no">' + s.id + '</span><span class="row-title">' + two(s.title) + '</span><span class="row-best">' + (st === 'new' ? '' : 'Terbaik ' + Math.min(p.b, 10) + '/10<span class="en">Best</span>') + '</span>' + starHTML(stars(p)) + '<span class="chip">' + STATE[st][0] + '<span class="en">' + STATE[st][1] + '</span></span></li>'; }).join('') + '</ul>'; }).join('') + '</section>' +
    '<section class="panel"><h2>' + label('Simpan / Muat kemajuan', 'Save / Load progress') + '</h2><p>' + label('Salin kod ini dan masukkannya dalam tablet lain.', 'Copy this code and enter it on the other tablet.') + '</p><textarea class="code out" readonly rows="3" aria-label="Kod simpan / Save code">' + makeCode() + '</textarea><button class="big copy">' + label('Salin kod', 'Copy code') + '</button>' +
    '<p>' + label('Ada kod dari tablet lain? Tampal di sini.', 'Have a code from the other tablet? Paste it here.') + '</p><textarea class="code in" rows="3" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Kod muat / Load code"></textarea><button class="big alt load">' + label('Muat kemajuan', 'Load progress') + '</button><p class="msg" role="status"></p></section></main>');
  backTo({ name: 'home', who: me.id });
  on('.copy', 'click', function (el) {
    var t = $('.out'), ok = function () { el.innerHTML = label('Sudah disalin ✓', 'Copied ✓'); };
    function old() { t.focus(); t.select(); try { if (document.execCommand('copy')) ok(); } catch (e) { /* the text stays selected for copying by hand */ } }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t.value).then(ok, old); else old();
  });
  on('.load', 'click', function () {
    var r = readCode($('.in').value), m = $('.msg');
    if (r.error) { m.innerHTML = two(r.error); return; }
    save(); var n = r.count; SCREENS.progress(); $('.msg').innerHTML = label('Siap! ' + n + ' topik dimuatkan.', 'Done! ' + n + ' topics loaded.'); $('.msg').scrollIntoView({ block: 'center' });
  });
};
function sum(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 1679616; return ('000' + h.toString(36)).slice(-4); }
/* LM1-5-<topics>-<check>. One topic: unit.sub.mastered.best.streak.right.wrong.doneBits, in base 36. No name inside. */
function makeCode() {
  var parts = Object.keys(me.p).filter(function (k) { return me.p[k].r + me.p[k].w; }).map(function (k) {
    var p = me.p[k], bits = 0n; p.d.forEach(function (i) { bits |= 1n << BigInt(i); });
    return [k.replace(':', '.'), p.m, p.b.toString(36), p.s.toString(36), p.r.toString(36), p.w.toString(36), bits.toString(36)].join('.');
  });
  var body = 'LM1-' + me.year + '-' + parts.join('_');
  return body + '-' + sum(body);
}
function big36(s) { var n = 0n; for (var i = 0; i < s.length; i++) n = n * 36n + BigInt(parseInt(s[i], 36)); return n; }
function readCode(text) {
  var s = text.replace(/\s+/g, ''), m = /^LM1-(\d)-([0-9a-z._]*)-([0-9a-z]{4})$/.exec(s);
  if (!m || sum(s.slice(0, -5)) !== m[3]) return { error: bi('Kod tidak lengkap atau salah. Salin semula keseluruhan kod.', 'The code is incomplete or wrong. Copy the whole code again.') };
  if (+m[1] !== me.year) return { error: bi('Kod ini untuk Tahun ' + m[1] + '. Buka profil yang betul dahulu.', 'This code is for Year ' + m[1] + '. Open the right profile first.') };
  var count = 0;
  if (m[2]) m[2].split('_').forEach(function (t) {
    var x = t.split('.'); if (x.length !== 9) return;            /* unit . 1 . 1 . m . b . s . r . w . bits */
    var k = x[0] + ':' + x[1] + '.' + x[2], v = x.slice(3).map(function (c) { return parseInt(c, 36); }), d = [], bits = big36(x[8]);
    for (var i = 0; bits > 0n; i++, bits >>= 1n) if (bits & 1n) d.push(i);
    var p = me.p[k] || { s: 0, b: 0, m: 0, r: 0, w: 0, d: [], c: [] }, theirs = v[3] + v[4] > p.r + p.w;
    /* join both tablets: nothing already earned is lost */
    me.p[k] = { m: p.m || v[0] ? 1 : 0, b: Math.max(p.b, v[1]), s: theirs ? v[2] : p.s, c: theirs ? [] : p.c, r: Math.max(p.r, v[3]), w: Math.max(p.w, v[4]), d: p.d.concat(d.filter(function (i) { return p.d.indexOf(i) < 0; })) };
    count++;
  });
  return { count: count };
}

/* ---------- printable worksheets (print.js) ---------- */
if (KA.printScreens) KA.printScreens({ SCREENS: SCREENS, esc: esc, rich: rich, math: math, two: two, label: label, $: $, on: on, on2: on2, html: html, go: go, bar: bar, backTo: backTo, units: units, asked: asked, why: why,
  me: function () { return me; }, view: function () { return view; } });

/* ---------- start-up: load data/t5-unit1.js, t5-unit2.js ... until one is missing ---------- */
function loadYear(year, n) {
  return new Promise(function (done) {
    var s = document.createElement('script'); s.src = 'data/t' + year + '-unit' + n + '.js';
    s.onload = function () { done(loadYear(year, n + 1)); }; s.onerror = function () { s.remove(); done(); };
    document.head.appendChild(s);
  });
}
Promise.all(YEARS.map(function (y) { return loadYear(y, 1); })).then(function () {
  if (!KA.units.length) { html('<p class="loading">Data tidak dijumpai. Sambung ke Internet dan buka semula. / Data not found. Connect to the Internet and open again.</p>'); return; }
  try { history.replaceState({ name: 'start' }, ''); } catch (e) { /* not allowed in some viewers */ }
  render();
});
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
if (navigator.storage && navigator.storage.persist && window.isSecureContext) navigator.storage.persist().catch(function () {});
})();
