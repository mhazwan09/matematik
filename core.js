/* Maths engine: exact fractions, number words, equation solving, marking,
   and the question makers used by every data/tX-unitN.js file. No screens here. */
(function (g) {
'use strict';
var KA = g.KA = { units: [], M: {} };
var M = KA.M;
var MIL = 1000000;

/* Each data file calls this once. */
KA.unit = function (u) { KA.units.push(u); };

/* ---------- exact fractions ---------- */
function gcd(a, b) { if (a < 0n) a = -a; while (b) { var t = a % b; a = b; b = t; } return a; }
function Q(n, d) {
  if (!(this instanceof Q)) return new Q(n, d);
  n = BigInt(n); d = BigInt(d === undefined ? 1 : d);
  if (d === 0n) throw new Error('zero denominator');
  if (d < 0n) { n = -n; d = -d; }
  var k = gcd(n, d) || 1n;
  this.n = n / k; this.d = d / k;
}
Q.prototype = {
  add: function (o) { return new Q(this.n * o.d + o.n * this.d, this.d * o.d); },
  sub: function (o) { return new Q(this.n * o.d - o.n * this.d, this.d * o.d); },
  mul: function (o) { return new Q(this.n * o.n, this.d * o.d); },
  div: function (o) { return new Q(this.n * o.d, this.d * o.n); },
  eq: function (o) { return this.n === o.n && this.d === o.d; },
  isInt: function () { return this.d === 1n; },
  num: function () { return Number(this.n) / Number(this.d); }
};
KA.Q = Q;

/* "3 815 000", "2.4", "3/5", "2 2/5" or a whole JS number -> exact value */
function q(v) {
  if (v instanceof Q) return v;
  if (typeof v === 'number') { if (Math.floor(v) !== v) throw new Error('use text for decimals'); return new Q(v); }
  var s = String(v).trim(), m;
  if ((m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(s))) return new Q(BigInt(m[1] || 0) * BigInt(m[3]) + BigInt(m[2]), m[3]);
  s = s.replace(/ /g, '');
  if (!/^(\d+\.?\d*|\.\d+)$/.test(s)) throw new Error('not a number: ' + v);
  var p = s.split('.');
  return new Q(BigInt((p[0] || '0') + (p[1] || '')), 10n ** BigInt((p[1] || '').length));
}
KA.q = q;

function group(s) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
KA.group = group;
function decimal(x) {            /* null when it never ends, e.g. 3/7 */
  for (var k = 0n; k <= 12n; k++) {
    var t = x.n * 10n ** k;
    if (t % x.d === 0n) {
      var s = String(t / x.d).padStart(Number(k) + 1, '0');
      return k ? s.slice(0, -Number(k)) + '.' + s.slice(-Number(k)) : s;
    }
  }
  return null;
}
function mixed(x) {
  var w = x.n / x.d, r = x.n % x.d;
  if (!r) return String(w);
  return (w ? w + ' ' : '') + r + '/' + x.d;
}
function sp(v) {
  var x = q(v), d = decimal(x);
  if (d === null) return mixed(x);
  var p = d.split('.');
  return group(p[0]) + (p[1] ? '.' + p[1] : '');
}
function jd(v) { return sp(q(v).div(Q(MIL))) + ' juta'; }
function jf(v) { return mixed(q(v).div(Q(MIL))) + ' juta'; }
KA.sp = sp; KA.mixed = mixed; KA.jd = jd; KA.jf = jf;

/* ---------- random ---------- */
function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function pick(a) { return a[ri(0, a.length - 1)]; }
function shuffle(a) {
  a = a.slice();
  for (var i = a.length - 1; i > 0; i--) { var j = ri(0, i), t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function until(make, ok) { for (var i = 0; i < 5000; i++) { var v = make(); if (ok(v)) return v; } throw new Error('generator stuck'); }
KA.ri = ri; KA.pick = pick; KA.shuffle = shuffle; KA.until = until;

/* ---------- number words ---------- */
var BM = 'sifar satu dua tiga empat lima enam tujuh lapan sembilan'.split(' ');
var EN = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function bm3(n) {
  var o = [], h = Math.floor(n / 100), r = n % 100;
  if (h) o.push(h === 1 ? 'seratus' : BM[h] + ' ratus');
  if (r === 10) o.push('sepuluh');
  else if (r === 11) o.push('sebelas');
  else if (r > 11 && r < 20) o.push(BM[r - 10] + ' belas');
  else { if (r >= 20) o.push(BM[Math.floor(r / 10)] + ' puluh'); if (r % 10) o.push(BM[r % 10]); }
  return o.join(' ');
}
function bmWords(n) {
  if (!n) return 'sifar';
  var m = Math.floor(n / MIL), t = Math.floor(n / 1000) % 1000, u = n % 1000, o = [];
  if (m) o.push(bm3(m) + ' juta');
  if (t) o.push(t === 1 ? 'seribu' : bm3(t) + ' ribu');
  if (u) o.push(bm3(u));
  return o.join(' ');
}
function en2(r) { return r < 20 ? EN[r] : TENS[Math.floor(r / 10)] + (r % 10 ? '-' + EN[r % 10] : ''); }
function en3(n, and) {
  var h = Math.floor(n / 100), r = n % 100, o = [];
  if (h) o.push(EN[h] + ' hundred');
  if (r) { if (h && and) o.push('and'); o.push(en2(r)); }
  return o.join(' ');
}
function enWords(n) {            /* book style: "and" only in the last group */
  if (!n) return 'zero';
  var p = [[Math.floor(n / MIL), ' million'], [Math.floor(n / 1000) % 1000, ' thousand'], [n % 1000, '']].filter(function (x) { return x[0]; });
  return p.map(function (x, i) {
    var last = i === p.length - 1;
    return (last && !x[1] && x[0] < 100 && p.length > 1 ? 'and ' : '') + en3(x[0], last) + x[1];
  }).join(' ');
}
KA.bmWords = bmWords; KA.enWords = enWords;
var PER = { 2: 'perdua', 3: 'pertiga', 4: 'perempat', 5: 'perlima', 6: 'perenam', 7: 'pertujuh', 8: 'perlapan', 9: 'persembilan', 10: 'persepuluh' };
var ORD = { 3: 'third', 4: 'quarter', 5: 'fifth', 6: 'sixth', 7: 'seventh', 8: 'eighth', 9: 'ninth', 10: 'tenth' };
function fracWords(w, a, b) {
  return { bm: (w ? bmWords(w) + ' ' : '') + BM[a] + ' ' + PER[b] + ' juta',
           en: (w ? enWords(w) + ' and ' : '') + EN[a] + '-' + ORD[b] + (a > 1 ? 's' : '') + ' of a million' };
}
function decWords(s) {
  var p = s.split('.'), f = function (T) { return p[1].split('').map(function (c) { return T[+c]; }).join(' '); };
  return { bm: bmWords(+p[0]) + ' perpuluhan ' + f(BM) + ' juta', en: enWords(+p[0]) + ' point ' + f(EN) + ' million' };
}
KA.fracWords = fracWords; KA.decWords = decWords;
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

/* Bring every accepted wording to one standard form. Returns null if badly formed. */
function normBM(s) {
  return s.toLowerCase().trim().replace(/\s+/g, ' ')
    .replace(/^satu juta\b/, 'sejuta').replace(/(^|juta )satu ribu\b/, '$1seribu');
}
function normEN(s) {
  var t = s.toLowerCase().replace(/-/g, ' ').trim().split(/\s+/);
  for (var i = 0; i < t.length; i++) {
    if (t[i] === 'and' && (!/^(hundred|thousand|million)$/.test(t[i - 1] || '') || !(EN.indexOf(t[i + 1]) > 0 || TENS.indexOf(t[i + 1]) > 1))) return null;
  }
  return t.filter(function (w) { return w !== 'and'; }).join(' ');
}
function checkWords(a, lang, text) {
  if (a.kind === 'int') {
    return lang === 'bm' ? normBM(text) === normBM(a.bm) : normEN(text) === normEN(a.en);
  }
  var f = function (s) {
    s = s.toLowerCase().replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
    if (lang === 'bm' && a.kind === 'frac') s = s.replace(/^(\S+) dan /, '$1 ');
    if (lang === 'en') s = s.replace(/ of a million$/, ' million');
    return s;
  };
  return f(text) === f(a[lang]);
}
var ONES_EN = EN.slice(1, 10), ONES_BM = BM.slice(1);
KA.tiles = function (a, lang) {
  if (a.kind === 'int') return lang === 'bm'
    ? ONES_BM.concat(['sepuluh', 'sebelas', 'belas', 'puluh', 'seratus', 'ratus', 'seribu', 'ribu', 'sejuta', 'juta'])
    : EN.slice(1).concat(TENS.slice(2), ['hundred', 'thousand', 'million', 'and']);
  if (a.kind === 'dec') return lang === 'bm' ? BM.concat(['perpuluhan', 'juta', 'ribu']) : EN.slice(0, 10).concat(['point', 'million', 'thousand']);
  if (lang === 'bm') return ONES_BM.concat(Object.keys(PER).map(function (k) { return PER[k]; }), ['dan', 'juta']);
  var ds = [a.den].concat([5, 7, 8, 10, 4].filter(function (d) { return d !== a.den; }).slice(0, 3)).sort(function (x, y) { return x - y; });
  var o = ONES_EN.slice();
  ds.forEach(function (d) { o.push(ORD[d], ORD[d] + 's'); });
  return o.concat(['and', 'of a million']);
};

/* ---------- sums and equations ---------- */
var OPS = { '+': 'add', '−': 'sub', '×': 'mul', '÷': 'div' };
function parse(text) {
  var re = /(____|[xypz])|(\d+ \d+\/\d+|\d+\/\d+|\d{1,3}(?: \d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)( juta)?|([()+−×÷])/g, t = [], m;
  while ((m = re.exec(text))) {
    if (m[1]) t.push({ x: true, s: m[1] === '____' ? '?' : m[1] });
    else if (m[2]) t.push({ v: m[3] ? q(m[2]).mul(Q(MIL)) : q(m[2]), raw: m[0], juta: !!m[3] });
    else t.push(m[4]);
  }
  var i = 0;
  function atom() { var k = t[i++]; if (k === '(') { var e = sum(); i++; return { op: e.op, l: e.l, r: e.r, par: true }; } return k; }
  function prod() { var l = atom(); while (t[i] === '×' || t[i] === '÷') { var op = t[i++]; l = { op: op, l: l, r: atom() }; } return l; }
  function sum() { var l = prod(); while (t[i] === '+' || t[i] === '−') { var op = t[i++]; l = { op: op, l: l, r: prod() }; } return l; }
  var e = sum();
  if (i !== t.length) throw new Error('cannot read: ' + text);
  return e;
}
function hasX(n) { return n.x || (n.op && (hasX(n.l) || hasX(n.r))); }
function leaf(n) { return /\//.test(n.raw || '') && !n.juta ? n.raw : sp(n.v); }
function str(n) {
  if (n.x) return n.s;
  if (!n.op) return leaf(n);
  var s = str(n.l) + ' ' + n.op + ' ' + str(n.r);
  return n.par ? '(' + s + ')' : s;
}
function evalTree(n, steps) {
  if (!n.op) return n.v;
  var a = evalTree(n.l, steps), b = evalTree(n.r, steps), v = a[OPS[n.op]](b);
  steps.push((n.l.op ? sp(a) : leaf(n.l)) + ' ' + n.op + ' ' + (n.r.op ? sp(b) : leaf(n.r)) + ' = ' + sp(v));
  return v;
}
function undo(n, r, steps) {       /* n contains the unknown and equals r */
  if (n.x) return r;
  var left = hasX(n.l), kid = left ? n.l : n.r, o = left ? n.r : n.l, b = evalTree(o, steps), v, how;
  var bs = o.op ? sp(b) : leaf(o);
  if (left) { how = { '+': '−', '−': '+', '×': '÷', '÷': '×' }[n.op]; v = r[OPS[how]](b); how = sp(r) + ' ' + how + ' ' + bs; }
  else if (n.op === '+' || n.op === '×') { how = n.op === '+' ? '−' : '÷'; v = r[OPS[how]](b); how = sp(r) + ' ' + how + ' ' + bs; }
  else { v = b[OPS[n.op]](r); how = bs + ' ' + n.op + ' ' + sp(r); }
  var bare = kid.op ? str({ op: kid.op, l: kid.l, r: kid.r }) : str(kid);
  steps.push(bare + ' = ' + how + ' = ' + sp(v));
  return undo(kid, v, steps);
}
function collect(n, f) { if (n.op) { collect(n.l, f); collect(n.r, f); } else f(n); }
/* solve('132 + 890 × 13 = ____') -> { value, printed, steps, unknown } */
KA.solve = function (text) {
  var printed = /____ juta$/.test(text);
  var side = text.replace(/____ juta$/, '____').split(' = ');
  var L = parse(side[0]), R = parse(side[1]), steps = [], value, unknown = hasX(L);
  [L, R].forEach(function (e) { collect(e, function (n) { if (n.juta) steps.push(n.raw + ' = ' + sp(n.v)); }); });
  if (unknown) value = undo(L, evalTree(R, steps), steps);
  else value = evalTree(L, steps);
  if (printed) steps.push(sp(value) + ' = ' + jd(value));
  return { value: value, printed: printed, steps: steps, unknown: unknown, mix: /[×÷]/.test(text) && /[+−]/.test(text), par: /\(/.test(text) };
};

/* ---------- marking ---------- */
/* "2 2/5 juta" -> { v, frac, juta } or null when unfinished */
KA.readEntry = function (s) {
  s = String(s).trim();
  var juta = /juta$/i.test(s); s = s.replace(/\s*juta$/i, '').trim();
  try { var v = q(s); return { v: v, frac: /\//.test(s), juta: juta, dot: /\./.test(s) }; } catch (e) { return null; }
};
var NUDGE = {
  empty: { bm: 'Tulis jawapan dahulu.', en: 'Enter your answer first.' },
  unfinished: { bm: 'Nombor belum lengkap.', en: 'The number is not finished yet.' },
  juta: { bm: 'Hampir betul! Perlukah "juta"?', en: 'Almost! Does it need "juta" (million)?' },
  whole: { bm: 'Tulis sebagai nombor bulat, tanpa "juta".', en: 'Write it as a whole number, without "juta".' },
  decimal: { bm: 'Tulis sebagai perpuluhan juta, contoh 1.5 juta.', en: 'Write it as a decimal of a million, e.g. 1.5 juta.' },
  fraction: { bm: 'Tulis sebagai pecahan juta, contoh 1 1/2 juta.', en: 'Write it as a fraction of a million, e.g. 1 1/2 juta.' }
};
/* -> { ok:true } | { ok:false } | { nudge:{bm,en} } (a nudge never breaks the streak) */
KA.check = function (qn, r) {
  var a = qn.answer;
  if (a.type === 'number') {
    if (r === '' || r == null) return { nudge: NUDGE.empty };
    var e = KA.readEntry(r);
    if (!e) return { nudge: NUDGE.unfinished };
    var big = e.v.mul(Q(MIL)), val = e.juta ? big : e.v;
    if (a.printed) return { ok: val.eq(a.value) || (!e.juta && big.eq(a.value)) };
    if (a.form && a.form !== 'any') {
      var same = val.eq(a.value) || big.eq(a.value);
      if (!same) return { ok: false };
      if (a.form === 'whole') return val.eq(a.value) && !e.juta && !e.frac ? { ok: true } : val.eq(a.value) ? { nudge: NUDGE.whole } : { ok: false };
      if (!e.juta && big.eq(a.value)) return { nudge: NUDGE.juta };
      return e.juta && e.frac === (a.form === 'fraction') ? { ok: true } : { nudge: NUDGE[a.form] };
    }
    if (val.eq(a.value)) return { ok: true };
    if (a.pad === 'juta' && !e.juta && big.eq(a.value)) return { nudge: NUDGE.juta };
    return { ok: false };
  }
  if (a.type === 'words') return r && r.text ? { ok: checkWords(a, r.lang, r.text) } : { nudge: NUDGE.empty };
  if (a.type === 'choice') return r == null ? { nudge: NUDGE.empty } : { ok: r === a.value };
  if (!r || !r.length) return { nudge: NUDGE.empty };
  if (a.type === 'select') return { ok: r.slice().sort().join() === a.value.slice().sort().join() };
  if (a.type === 'order') {
    if (r.length < a.value.length) return { nudge: { bm: 'Susun semua nombor dahulu.', en: 'Place all the numbers first.' } };
    return { ok: r.join() === a.value.join() };
  }
  throw new Error('unknown answer type ' + a.type);
};
KA.answerText = function (qn) {
  var a = qn.answer;
  if (a.type === 'words') return cap(a.bm) + ' / ' + cap(a.en);
  if (a.type === 'choice') return a.options.filter(function (o) { return o.v === a.value; }).map(function (o) { return o.bm === o.en || !o.en ? o.bm : o.bm + ' / ' + o.en; })[0];
  if (a.type !== 'number') return a.value.map(sp).join(', ');
  var s;
  if (a.form === 'fraction') s = a.shown || jf(a.value);
  else if (a.printed || a.form === 'decimal') s = jd(a.value);
  else s = (a.pre || '') + sp(a.value) + (a.pad === 'juta' && q(a.value).num() >= 10000 && !a.pre && jd(a.value).length <= 13 ? '  (= ' + jd(a.value) + ')' : '');
  return s + (a.post ? ' ' + a.post.bm + (a.post.en && a.post.en !== a.post.bm ? ' / ' + a.post.en : '') : '');
};

/* ---------- question makers ---------- */
function bi(bm, en) { return { bm: bm, en: en }; }
KA.bi = bi;
function num(v, o) { var a = { type: 'number', value: q(v), pad: 'int', form: 'any' }; for (var k in o || {}) a[k] = o[k]; return a; }
KA.num = num;
function opt(v, bm, en) { return { v: v, bm: bm, en: en }; }

M.w2n = function (n) {
  return { k: 'w2n', prompt: bi('Tulis dalam angka.', 'Write in figures.'), show: { t: 'say', bm: cap(bmWords(n)), en: cap(enWords(n)) },
    answer: num(n, { form: 'whole' }), why: [bi('Letak setiap digit pada nilai tempatnya. Tempat kosong diisi dengan 0.', 'Put each digit in its place. Fill empty places with 0.'), { pv: n }] };
};
M.n2w = function (n) {
  return { k: 'n2w', prompt: bi('Tulis nombor dalam perkataan.', 'Write the number in words.'), show: { t: 'math', v: sp(n) },
    answer: { type: 'words', kind: 'int', bm: bmWords(n), en: enWords(n) }, why: [bi('Baca satu kumpulan pada satu masa: juta, ribu, kemudian baki.', 'Read one group at a time: millions, thousands, then the rest.'), { pv: n }] };
};
M.digits = function (ds, big) {
  var s = ds.slice().sort(function (a, b) { return a - b; }), v;
  if (big) v = s.slice().reverse().join('');
  else { var i = s.findIndex(function (d) { return d > 0; }); v = [s[i]].concat(s.slice(0, i), s.slice(i + 1)).join(''); }
  return { k: 'digits', big: big, prompt: big ? bi('Guna semua digit. Bina nombor terbesar.', 'Use all the digits. Form the largest number.') : bi('Guna semua digit. Bina nombor terkecil.', 'Use all the digits. Form the smallest number.'),
    show: { t: 'seq', v: ds.map(String), style: 'digit' }, answer: num(v, { form: 'whole' }),
    why: [big ? bi('Susun digit daripada yang terbesar kepada yang terkecil.', 'Arrange the digits from largest to smallest.')
              : bi('Susun digit daripada yang terkecil. Nombor tidak boleh bermula dengan 0, jadi digit terkecil selain 0 diletak di hadapan.', 'Arrange from the smallest. A number cannot start with 0, so the smallest digit that is not 0 goes first.')] };
};

var STEP = { 1: ['satu-satu', 'ones'], 10: ['sepuluh-sepuluh', 'tens'], 100: ['seratus-seratus', 'hundreds'], 1000: ['seribu-seribu', 'thousands'],
  10000: ['sepuluh ribu-sepuluh ribu', 'ten thousands'], 100000: ['seratus ribu-seratus ribu', 'hundred thousands'], 1000000: ['sejuta-sejuta', 'millions'] };
function addRule(d) { var s = STEP[Math.abs(d)]; return opt('', 'tertib ' + (d > 0 ? 'menaik ' : 'menurun ') + s[0], (d > 0 ? 'ascending' : 'descending') + ' order by ' + s[1]); }
function mulRule(up, k) { return up ? opt('', 'tertib menaik, darab ' + k + ' setiap kali', 'ascending order, multiply by ' + k + ' each time') : opt('', 'tertib menurun, bahagi ' + k + ' setiap kali', 'descending order, divide by ' + k + ' each time'); }
/* full: every number. hide: index shown as letter. ask: rule | nth | pos | miss. k: which place for nth/pos */
M.seq = function (full, ask, k, hide, letter) {
  var d = full[1] - full[0], isAdd = full[2] - full[1] === d, up = d > 0, f = up ? full[1] / full[0] : full[0] / full[1];
  letter = letter || 'x';
  var qn = { k: 'seq', ask: ask, nth: k, show: { t: 'seq', v: full.map(function (n, i) { return i === hide ? letter : sp(n); }) } };
  var rule = isAdd ? addRule(d) : mulRule(up, f), i = hide === 0 || hide === 1 ? 2 : 0;
  var calc = isAdd ? (up ? sp(full[i + 1]) + ' − ' + sp(full[i]) : sp(full[i]) + ' − ' + sp(full[i + 1])) + ' = ' + sp(Math.abs(d))
                   : (up ? sp(full[i + 1]) + ' ÷ ' + sp(full[i]) : sp(full[i]) + ' ÷ ' + sp(full[i + 1])) + ' = ' + f;
  qn.why = [bi('Cari beza antara dua nombor bersebelahan: ' + rule.bm + '.', 'Compare two neighbouring numbers: ' + rule.en + '.'), { m: calc }];
  if (ask === 'rule') {
    var a = Math.abs(d), s = up ? 1 : -1;
    var all = isAdd ? [rule, addRule(-d), addRule(s * (a >= 10 ? a / 10 : 100)), addRule(s * (a < MIL ? a * 10 : 1000))]
                    : [rule, mulRule(!up, f), mulRule(up, f + 1), mulRule(up, f > 2 ? f - 1 : f + 3)];
    all.forEach(function (o) { o.v = o.bm + ' / ' + o.en; });
    qn.prompt = bi('Nyatakan pola nombor ini.', 'State the number pattern.');
    qn.answer = { type: 'choice', value: rule.v, options: shuffle(all), shuffled: true };
  } else if (ask === 'miss') {
    qn.prompt = bi('Nyatakan nilai *' + letter + '*.', 'State the value of *' + letter + '*.');
    qn.answer = num(full[hide], { form: 'whole' });
    if (hide) qn.why.push({ m: sp(full[hide - 1]) + (isAdd ? (up ? ' + ' : ' − ') + sp(Math.abs(d)) : (up ? ' × ' : ' ÷ ') + f) + ' = ' + sp(full[hide]) });
  } else if (ask === 'nth') {
    qn.prompt = bi('Nyatakan nombor ke-' + k + '.', 'State the ' + KA.ord(k) + ' number.');
    qn.answer = num(full[k - 1], { form: 'whole' });
    qn.why = [bi('Kira kedudukan dari kiri: 1, 2, 3 …', 'Count the positions from the left: 1, 2, 3 …')];
  } else {
    qn.prompt = bi(sp(full[k - 1]) + ' ialah nombor ke berapa dalam pola ini?', 'At which position is ' + sp(full[k - 1]) + ' in this pattern?');
    qn.answer = num(k, { form: 'whole', pre: 'ke-' });
    qn.why = [bi('Kira dari kiri. ' + sp(full[k - 1]) + ' ialah nombor ke-' + k + '.', 'Count from the left. ' + sp(full[k - 1]) + ' is the ' + KA.ord(k) + ' number.')];
  }
  return qn;
};
KA.ord = function (k) { return k + ({ 1: 'st', 2: 'nd', 3: 'rd' }[k] || 'th'); };

/* s: "3 2/5" or "0.425" (in millions) */
function jutaWords(s) {
  var m = /^(?:(\d+) )?(\d+)\/(\d+)$/.exec(s);
  if (!m) { var d = decWords(s); d.kind = 'dec'; return d; }
  var w = fracWords(+(m[1] || 0), +m[2], +m[3]); w.kind = 'frac'; w.den = +m[3]; return w;
}
M.words2juta = function (s) {
  var w = jutaWords(s), fr = w.kind === 'frac';
  return { k: 'words2juta', prompt: fr ? bi('Tulis sebagai pecahan juta.', 'Write as a fraction of a million.') : bi('Tulis sebagai perpuluhan juta.', 'Write as a decimal of a million.'),
    show: { t: 'say', bm: cap(w.bm), en: cap(w.en) }, answer: num(q(s).mul(Q(MIL)), { pad: 'juta', form: fr ? 'fraction' : 'decimal', shown: s + ' juta' }),
    why: [fr ? bi('"per" memisahkan pengangka dan penyebut.', 'The last word ("-fifths", "-tenths") tells you the denominator.') : bi('"perpuluhan" ialah titik. Tulis digit satu demi satu selepasnya.', '"point" is the dot. Write the digits one by one after it.'), { m: s + ' juta' }] };
};
M.juta2words = function (s) {
  var w = jutaWords(s); w.type = 'words';
  return { k: 'juta2words', prompt: bi('Tulis dalam perkataan.', 'Write in words.'), show: { t: 'math', v: s + ' juta' }, answer: w,
    why: [w.kind === 'frac' ? bi('Baca nombor bulat, pengangka, "per" + penyebut, kemudian juta.', 'Read the whole number, "and", the fraction, then "of a million".') : bi('Selepas titik, baca digit satu demi satu.', 'After the point, read the digits one by one.')] };
};
/* v: whole value; from/to: whole | decimal | fraction */
M.conv = function (v, from, to) {
  var f = { whole: sp, decimal: jd, fraction: jf }, x = q(v).div(Q(MIL)), why;
  if (to === 'whole') why = [bi('1 juta = 1 000 000. Darabkan dengan 1 000 000.', '1 million = 1 000 000. Multiply by 1 000 000.'), { m: f[from](v).replace(' juta', '') + ' × 1 000 000 = ' + sp(v) }];
  else {
    why = [bi('Bahagikan dengan 1 000 000.', 'Divide by 1 000 000.'), { m: sp(v) + ' ÷ 1 000 000 = ' + sp(x) }];
    if (to === 'fraction') {
      var p = sp(x).split('.'), raw = (p[0] !== '0' ? p[0] + ' ' : '') + Number(p[1]) + '/' + Math.pow(10, p[1].length);
      why.push({ m: sp(x) + ' = ' + raw + (raw !== mixed(x) ? ' = ' + mixed(x) : '') });
    }
  }
  return { k: 'conv', to: to, prompt: { whole: bi('Tukarkan kepada nombor bulat.', 'Convert to a whole number.'), decimal: bi('Tukarkan kepada perpuluhan juta.', 'Convert to a decimal of a million.'), fraction: bi('Tukarkan kepada pecahan juta.', 'Convert to a fraction of a million.') }[to],
    show: { t: 'math', v: f[from](v) + ' = ____' }, answer: num(v, { pad: 'juta', form: to }), why: why };
};

M.expr = function (text, prompt, pad) {
  var s = KA.solve(text), why = [];
  var L = /([xypz])/.exec(text);
  if (!prompt) prompt = L ? bi('Cari nilai *' + L[1] + '*.', 'Find the value of *' + L[1] + '*.') : s.unknown ? bi('Cari nombor yang hilang.', 'Find the missing number.') : bi('Kira.', 'Calculate.');
  if (s.unknown) why.push(bi('Guna operasi songsang untuk mencari nombor yang hilang.', 'Use the inverse operation to find the missing number.'));
  else if (s.par) why.push(bi('Kira dalam kurungan dahulu.', 'Work out the brackets first.'));
  else if (s.mix) why.push(bi('Darab atau bahagi dahulu, kemudian tambah atau tolak.', 'Multiply or divide first, then add or subtract.'));
  else if (/juta/.test(text)) why.push(bi('Tukarkan semua kepada nombor bulat dahulu.', 'Change everything to whole numbers first.'));
  else if (/[×÷] 1(0+|( 000)+)\b/.test(text)) why.push(bi('Kira bilangan sifar, kemudian gerakkan digit sebanyak itu.', 'Count the zeros, then move the digits that many places.'));
  s.steps.forEach(function (m) { why.push({ m: m }); });
  return { k: 'expr', prompt: prompt, show: { t: 'math', v: text }, answer: num(s.value, { pad: pad || 'int', printed: s.printed }), why: why };
};

/* ---------- prime and composite ---------- */
function factor(n) { for (var i = 2; i * i <= n; i++) if (n % i === 0) return i; return 0; }
function prime(n) { return n > 1 && !factor(n); }
function composite(n) { return n > 1 && !!factor(n); }
KA.prime = prime; KA.composite = composite;
function whyPrime(list) {
  var w = [bi('Nombor perdana hanya boleh dibahagi dengan 1 dan dirinya sendiri. Nombor gubahan ada faktor lain. 1 bukan kedua-duanya.', 'A prime number can only be divided by 1 and itself. A composite number has other factors. 1 is neither.')];
  var c = list.filter(composite).slice(0, 16).map(function (n) { var f = factor(n); return n + ' = ' + f + ' × ' + n / f; });
  if (c.length) w.push({ list: c });
  return w;
}
function select(list, value, extra) { var a = { type: 'select', options: list, value: value }; for (var k in extra || {}) a[k] = extra[k]; return a; }
M.circle = function (list) {
  return { k: 'circle', prompt: bi('Ketik semua nombor perdana.', 'Tap all the prime numbers.'), answer: select(list, list.filter(prime)), why: whyPrime(list) };
};
M.range = function (a, b, want) {
  var list = []; for (var i = a; i <= b; i++) list.push(i);
  return { k: 'range', want: want, prompt: want === 'prime' ? bi('Ketik semua nombor perdana daripada ' + a + ' hingga ' + b + '.', 'Tap all the prime numbers from ' + a + ' to ' + b + '.')
      : bi('Ketik semua nombor gubahan daripada ' + a + ' hingga ' + b + '.', 'Tap all the composite numbers from ' + a + ' to ' + b + '.'),
    answer: select(list, list.filter(want === 'prime' ? prime : composite)), why: whyPrime(list) };
};
M.pc = function (n) {
  return { k: 'pc', prompt: bi('Nombor perdana atau nombor gubahan?', 'Prime number or composite number?'), show: { t: 'math', v: String(n) },
    answer: { type: 'choice', value: prime(n) ? 'perdana' : 'gubahan', options: [opt('perdana', 'Nombor perdana', 'Prime number'), opt('gubahan', 'Nombor gubahan', 'Composite number')] }, why: whyPrime([n]) };
};
M.digitValue = function (d, want) {
  var list = []; for (var i = d; i <= 100; i += 10) list.push(i);
  var other = [0, 2, 3, 4, 7, 9].filter(function (o) { return o !== d; }).slice(0, 5).map(function (o) { return d * 10 + o; });
  return { k: 'digitValue', d: d, want: want, prompt: want === 'prime' ? bi('Ketik semua nombor perdana yang mempunyai nilai digit ' + d + '.', 'Tap all the prime numbers that have a digit value of ' + d + '.')
      : bi('Ketik semua nombor gubahan yang mempunyai nilai digit ' + d + '.', 'Tap all the composite numbers that have a digit value of ' + d + '.'),
    answer: select(list.concat(other).sort(function (a, b) { return a - b; }), list.filter(want === 'prime' ? prime : composite)),
    why: [bi('Nilai digit ' + d + ' bermaksud digit ' + d + ' berada di tempat sa. Dalam ' + (d * 10 + other[1] % 10) + ', nilai digit ' + d + ' ialah ' + d * 10 + '.', 'A digit value of ' + d + ' means the digit ' + d + ' is in the ones place. In ' + (d * 10 + other[1] % 10) + ', the digit ' + d + ' has a value of ' + d * 10 + '.')].concat(whyPrime(list)) };
};

/* ---------- place value, comparing, ordering ---------- */
var PLACE = [['sa', 'ones'], ['puluh', 'tens'], ['ratus', 'hundreds'], ['ribu', 'thousands'], ['puluh ribu', 'ten thousands'], ['ratus ribu', 'hundred thousands'], ['juta', 'millions'], ['puluh juta', 'ten millions']];
KA.PLACE = PLACE;
/* at: 0 = ones, 1 = tens ... */
M.place = function (n, at, ask) {
  var s = String(n), d = +s[s.length - 1 - at], v = d * Math.pow(10, at);
  var qn = { k: 'place', ask: ask, show: { t: 'under', v: s, at: at }, why: [bi('Digit ' + d + ' berada di tempat ' + PLACE[at][0] + ', jadi nilainya ' + sp(v) + '.', 'The digit ' + d + ' is in the ' + PLACE[at][1] + ' place, so its value is ' + sp(v) + '.'), { pv: n }] };
  if (ask === 'value') { qn.prompt = bi('Apakah nilai digit yang bergaris?', 'What is the digit value of the underlined digit?'); qn.answer = num(v, { form: 'whole' }); }
  else {
    qn.prompt = bi('Apakah nilai tempat bagi digit yang bergaris?', 'What is the place value of the underlined digit?');
    qn.answer = { type: 'choice', value: PLACE[at].join(' / '), options: PLACE.slice(0, s.length).reverse().map(function (p) { return opt(p.join(' / '), p[0], p[1]); }) };
  }
  return qn;
};
/* order: places in the order printed; hide: places left blank; ask: the one to answer */
M.terms = function (n, order, hide, ask, worded) {
  var s = String(n), dg = function (p) { return +s[s.length - 1 - p]; };
  return { k: 'terms', prompt: bi('Lengkapkan. Apakah nombor dalam kotak kuning?', 'Complete it. What number goes in the yellow box?'),
    show: { t: 'terms', n: sp(n), v: order.map(function (p) {
      if (p === ask) return '?';
      if (hide.indexOf(p) >= 0) return '';
      return worded ? bi(dg(p) + ' ' + PLACE[p][0], dg(p) + ' ' + PLACE[p][1]) : sp(dg(p) * Math.pow(10, p));
    }) }, answer: num(dg(ask) * Math.pow(10, ask), { form: 'whole' }),
    why: [bi('Pecahkan nombor mengikut nilai digit. Yang tiada ialah ' + dg(ask) + ' ' + PLACE[ask][0] + '.', 'Split the number by digit value. The missing part is ' + dg(ask) + ' ' + PLACE[ask][1] + '.'), { pv: n }] };
};
function diff(a, b) {
  a = String(a); b = String(b);
  for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) {
    var p = PLACE[a.length - 1 - i];
    return bi('Banding dari kiri. Digit pertama yang berbeza ialah di tempat ' + p[0] + ': ' + a[i] + ' dan ' + b[i] + '.', 'Compare from the left. The first different digit is in the ' + p[1] + ' place: ' + a[i] + ' and ' + b[i] + '.');
  }
}
M.larger = function (a, b) {
  return { k: 'larger', prompt: bi('Nombor yang manakah lebih besar?', 'Which number is larger?'), answer: { type: 'choice', value: Math.max(a, b), options: [opt(a, sp(a)), opt(b, sp(b))] }, why: [diff(a, b)] };
};
M.compare = function (a, b, lessFirst) {
  var o = [opt('lebih', 'lebih daripada', 'more than'), opt('kurang', 'kurang daripada', 'less than')];
  return { k: 'compare', prompt: bi('Pilih jawapan yang sesuai.', 'Choose the correct answer.'), show: { t: 'math', v: sp(a) + '  ____  ' + sp(b) }, answer: { type: 'choice', value: a > b ? 'lebih' : 'kurang', options: lessFirst ? o.reverse() : o }, why: [diff(a, b)] };
};
M.order = function (list, up) {
  var v = list.slice().sort(function (a, b) { return up ? a - b : b - a; });
  return { k: 'order', up: up, prompt: up ? bi('Susun dalam tertib menaik (kecil ke besar).', 'Arrange in ascending order (small to large).') : bi('Susun dalam tertib menurun (besar ke kecil).', 'Arrange in descending order (large to small).'),
    answer: { type: 'order', options: list, value: v }, why: [bi('Banding digit dari kiri, satu tempat pada satu masa.', 'Compare the digits from the left, one place at a time.'), { list: v.map(sp) }] };
};

/* ---------- rounding ---------- */
var TO = { 1000: ['ribu', 'thousand'], 10000: ['puluh ribu', 'ten thousand'], 100000: ['ratus ribu', 'hundred thousand'] };
function near(n, k) { return Math.floor((n + k / 2) / k) * k; }
function whyRound(n, k) {
  var d = Math.floor(n / (k / 10)) % 10;
  return bi(sp(n) + ': lihat digit di sebelah kanan tempat ' + TO[k][0] + ', iaitu ' + d + '. ' + (d >= 5 ? '5 atau lebih, jadi tambah 1.' : 'Kurang daripada 5, jadi kekal.') + ' → ' + sp(near(n, k)),
    'Look at the digit to the right of the ' + TO[k][1] + 's place: ' + d + '. ' + (d >= 5 ? '5 or more, so round up.' : 'Less than 5, so it stays.'));
}
M.round = function (n, k, pre, unit) {
  return { k: 'round', to: k, prompt: bi('Bundarkan kepada ' + TO[k][0] + ' terdekat.', 'Round off to the nearest ' + TO[k][1] + '.'), show: { t: 'math', v: (pre || '') + sp(n) + (unit ? ' ' + unit : '') },
    answer: num(near(n, k), { form: 'whole', pre: pre, post: unit ? bi(unit, unit) : null }), why: [whyRound(n, k)] };
};
M.isRound = function (list, k) {
  return { k: 'isRound', to: k, prompt: bi('Ketik semua nombor yang telah dibundarkan kepada ' + TO[k][0] + ' terdekat.', 'Tap all the numbers that are rounded off to the nearest ' + TO[k][1] + '.'),
    answer: select(list, list.filter(function (n) { return n % k === 0; })), why: [bi('Nombor yang dibundarkan kepada ' + TO[k][0] + ' terdekat berakhir dengan ' + String(k).slice(1) + '.', 'Numbers rounded to the nearest ' + TO[k][1] + ' end with ' + String(k).slice(1) + '.')] };
};
M.roundTo = function (list, k, target) {
  return { k: 'roundTo', to: k, target: target, prompt: bi('Ketik semua nombor yang menjadi ' + sp(target) + ' apabila dibundarkan kepada ' + TO[k][0] + ' terdekat.', 'Tap all the numbers that become ' + sp(target) + ' when rounded off to the nearest ' + TO[k][1] + '.'),
    answer: select(list, list.filter(function (n) { return near(n, k) === target; })), why: [bi('Nombor dari ' + sp(target - k / 2) + ' hingga ' + sp(target + k / 2 - 1) + ' menjadi ' + sp(target) + '.', 'Numbers from ' + sp(target - k / 2) + ' to ' + sp(target + k / 2 - 1) + ' become ' + sp(target) + '.')] };
};

/* ---------- estimating with drawings ---------- */
var THING = {
  bottle: { a: ['Bekas', 'Container'], unit: ['ml', 'ml'], ask: ['Apakah anggaran isi padu air di dalam bekas ', 'What is the estimated volume of water in container '] },
  lorry: { a: ['Lori', 'Lorry'], unit: ['batu-bata', 'bricks'], ask: ['Apakah anggaran bilangan batu-bata di dalam lori ', 'What is the estimated number of bricks in lorry '] },
  box: { a: ['Kotak', 'Box'], unit: ['kit ujian', 'test kits'], ask: ['Apakah anggaran bilangan kit ujian di dalam kotak ', 'What is the estimated number of test kits in box '] }
};
/* quarters: 1, 2 or 3 out of 4 full. who: 'A' or 'B' is the one to estimate */
M.estimate = function (kind, full, quarters, who) {
  var T = THING[kind], v = full * quarters / 4, f = { 1: ['suku', 'a quarter', '1/4'], 2: ['separuh', 'half', '1/2'], 3: ['tiga suku', 'three quarters', '3/4'] }[quarters];
  return { k: 'estimate', prompt: bi(T.ask[0] + who + '?', T.ask[1] + who + '?'),
    show: { t: 'est', kind: kind, label: T.a, who: who, quarters: quarters, full: full, cap: bi(sp(full) + ' ' + T.unit[0], sp(full) + ' ' + T.unit[1]) },
    answer: { type: 'choice', value: v, options: [1, 2, 3, 4].map(function (i) { return opt(full * i / 4, sp(full * i / 4) + ' ' + T.unit[0], T.unit[0] === T.unit[1] ? '' : sp(full * i / 4) + ' ' + T.unit[1]); }) },
    why: [bi('Guna garis aras. ' + T.a[0] + ' ' + who + ' berisi kira-kira ' + f[0] + '.', 'Use the level lines. ' + T.a[1] + ' ' + who + ' is about ' + f[1] + ' full.'), { m: sp(full) + (quarters === 2 ? ' ÷ 2' : ' × ' + f[2]) + ' = ' + sp(v) }] };
};

/* ---------- word problems ---------- */
/* work: lines of working; the answer is calculated from the last one (or give value) */
M.story = function (o) {
  o.work = o.work || [];
  var last = o.value === undefined ? KA.solve(o.work[o.work.length - 1] + ' = ____').value : null;
  var why = (o.why || []).concat(o.work.map(function (w) { return { m: w + ' = ' + sp(KA.solve(w + ' = ____').value) }; }));
  var a = num(o.value === undefined ? last : o.value, { pad: o.pad || 'int', pre: o.pre, post: o.post });
  return { k: 'story', tpl: o.tpl, prompt: bi(o.bm, o.en), long: true, show: o.table ? { t: 'table', head: o.head, rows: o.table } : null, answer: a, why: why };
};
})(typeof window !== 'undefined' ? window : globalThis);
