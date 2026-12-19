/* Matematik Tahun 6, Unit 1.
   To add Unit 2: copy this file to data/t6-unit2.js and change the contents. The app finds it by itself. */
(function () {
'use strict';
var K = KA, M = KA.M, ri = K.ri, pick = K.pick, bi = K.bi, sp = K.sp, jd = K.jd, jf = K.jf;
var J = 1000000;
/* book question: the id matches data/t6-unit1-answers.json */
function B(id, qn) { qn.id = 't6-' + id; return qn; }
function E(t) { return M.expr(t, null, 'juta'); }
function exprs(page, sub, sec, list) { return list.map(function (t, i) { return B('p' + page + '-' + sub + '-' + sec + (i + 1), E(t)); }); }
function steps(from, d, n) { var o = []; for (var i = 0; i < n; i++) o.push(from + d * i); return o; }
function seven() {            /* numbers in millions, with the tricky zeros the book uses */
  return pick([
    function () { return ri(1000000, 9999999); },
    function () { return ri(1000000, 9999999); },
    function () { return ri(1, 9) * J + ri(100, 999) * 1000; },
    function () { return ri(1, 9) * J + ri(1, 99) * 1000 + ri(1, 999); },
    function () { return ri(1, 9) * J + ri(1, 19) * 1000 + ri(1, 19); },
    function () { return ri(1, 9) * J + ri(1, 99); },
    function () { return ri(2, 99) * J; }
  ])();
}
/* fr: e.g. 2 1/8 juta. dc: e.g. 2.065 juta. Both give the whole-number value. */
function fr(lo, hi, dens) { var d = pick(dens || [2, 4, 5, 8, 10]); return ri(lo, hi) * J + ri(1, d - 1) * J / d; }
function dc(lo, hi, places) { var u = J / Math.pow(10, places); return K.until(function () { return ri(lo * J / u, (hi + 1) * J / u) * u; }, function (v) { return v % J; }); }
function good(make) {         /* keep answers positive and whole */
  return function () {
    return K.until(function () { return E(make()); }, function (qn) { var v = qn.answer.value; return v.n > 0n && v.isInt() && v.n % 50n === 0n && v.num() < 9e7; });
  };
}
function list8() { return K.until(function () { return steps(ri(1, 92), 1, 8); }, function (l) { return l.some(K.prime); }); }
function ask(full) {
  var i = ri(0, full.length - 1);
  return pick([
    function () { return M.seq(full, 'rule'); },
    function () { return M.seq(full, 'nth', i + 1); },
    function () { return M.seq(full, 'pos', i + 1); },
    function () { return M.seq(full, 'miss', 0, ri(1, full.length - 2), pick(['x', 'p', 'q'])); }
  ])();
}
var p1 = steps(8024100, -10, 6), p3 = [320, 1600, 8000, 40000, 200000, 1000000], p4 = [58320, 9720, 1620, 270, 45], ex = steps(3213405, 100000, 5);

/* ----- word problems: one function each, used for the book question and for new ones ----- */
var NAMES = [['Gobinath', 'Azura'], ['Mei Ling', 'Hakim'], ['Siva', 'Farah'], ['Daniel', 'Nurin'], ['Kavita', 'Amir']];
var BY = { 2: ['dua-dua', 'twos'], 3: ['tiga-tiga', 'threes'], 4: ['empat-empat', 'fours'], 5: ['lima-lima', 'fives'], 6: ['enam-enam', 'sixes'], 7: ['tujuh-tujuh', 'sevens'], 8: ['lapan-lapan', 'eights'], 9: ['sembilan-sembilan', 'nines'] };
function twoPatterns(n, g, gs, a, as) {
  var G = steps(g, gs, 60), A = steps(a, as, 60), v = G.filter(function (x) { return A.indexOf(x) >= 0; })[0];
  var cut = function (L) { var i = L.indexOf(v); return L.slice(Math.max(0, i - 4), i + 1).map(sp); };
  return M.story({ tpl: 1, value: v,
    bm: n[0] + ' dan ' + n[1] + ' masing-masing mempunyai ' + sp(g) + ' dan ' + sp(a) + ' orang pengikut di Instagram. ' + n[0] + ' membina pola tertib menaik ' + BY[gs][0] + '. ' + n[1] + ' pula membina pola tertib menaik ' + BY[as][0] + '. Apakah nombor pertama yang terdapat dalam kedua-dua pola?',
    en: n[0] + ' and ' + n[1] + ' have ' + sp(g) + ' and ' + sp(a) + ' followers on Instagram respectively. ' + n[0] + ' builds an ascending pattern by ' + BY[gs][1] + '. ' + n[1] + ' builds an ascending pattern by ' + BY[as][1] + '. What is the first number that appears in both patterns?',
    why: [bi('Senaraikan kedua-dua pola sehingga jumpa nombor yang sama.', 'List both patterns until you find the same number.'), bi(n[0] + ':', ''), { list: cut(G) }, bi(n[1] + ':', ''), { list: cut(A) }] });
}
function vaccine(s, a, b, less) {
  var t = a + b;
  return M.story({ tpl: 2, pad: 'juta', post: bi('dos', 'doses'),
    bm: 'PPV di ' + s[0] + ' telah menerima ' + jd(a) + ' dos vaksin dan PPV di ' + s[1] + ' menerima ' + jd(b) + ' dos. PPV di ' + s[2] + ' menerima ' + jd(less) + ' dos kurang daripada jumlah dos di ' + s[0] + ' dan ' + s[1] + '. Berapakah jumlah dos vaksin yang diterima oleh ketiga-tiga negeri tersebut?',
    en: 'The PPV in ' + s[0] + ' received ' + jd(a) + ' (million) doses of vaccine and the PPV in ' + s[1] + ' received ' + jd(b) + ' doses. The PPV in ' + s[2] + ' received ' + jd(less) + ' doses less than the total of ' + s[0] + ' and ' + s[1] + '. How many doses were received by all three states?',
    work: [sp(a) + ' + ' + sp(b), sp(t) + ' − ' + sp(less), sp(t) + ' + ' + sp(t - less)] });
}
function milk(s, a, c, tot) {
  return M.story({ tpl: 3, pad: 'juta', head: [bi('Sekolah', 'School'), bi('Bilangan kotak susu', 'Number of milk cartons')],
    table: [[s[0], sp(a)], [s[1], '*x*'], [s[2], sp(c)], [bi('Jumlah', 'Total'), sp(tot)]],
    bm: 'Jadual menunjukkan bilangan kotak susu yang diagihkan kepada murid-murid. Apakah nilai *x*?',
    en: 'The table shows the number of milk cartons distributed to students. What is the value of *x*?',
    why: [bi('Tolak nombor yang diketahui daripada jumlah.', 'Subtract the known numbers from the total.')], work: [sp(tot) + ' − ' + sp(a) + ' − ' + sp(c)] });
}
function flood(st, a, b, c, n) {
  return M.story({ tpl: 4, pad: 'juta', pre: 'RM',
    bm: 'Kerajaan mengagihkan bantuan banjir kepada mangsa banjir di negeri ' + st + ' sebanyak RM' + jf(a) + '. Pihak Zakat menyumbang RM' + jd(b) + ' dan Syarikat Telekomunikasi menyumbang RM' + sp(c) + '. Kesemua wang itu diagihkan sama banyak kepada ' + n + ' kawasan. Berapakah bantuan yang diterima oleh setiap kawasan?',
    en: 'The government gives flood relief of RM' + jf(a) + ' (million) to flood victims in ' + st + '. Zakat contributed RM' + jd(b) + ' and a telecommunications company contributed RM' + sp(c) + '. All the money is shared equally among ' + n + ' areas. How much aid does each area receive?',
    work: [sp(a) + ' + ' + sp(b) + ' + ' + sp(c), sp(a + b + c) + ' ÷ ' + n] });
}
function kits(a, b, thing, mth) {
  return M.story({ tpl: 5, pad: 'juta',
    bm: 'Sebuah kilang mengeluarkan ' + jf(a) + ' ' + thing[0] + ' selama dua bulan. Pada bulan ' + mth[0] + ', sebanyak ' + jd(b) + ' dihasilkan. Pada bulan ' + mth[1] + ', sebanyak *p* dihasilkan. Apakah nilai *p* dalam perpuluhan juta?',
    en: 'A factory manufactures ' + jf(a) + ' (million) ' + thing[1] + ' in two months. In ' + mth[2] + ', ' + jd(b) + ' were produced. In ' + mth[3] + ', *p* were produced. What is the value of *p* as a decimal of a million?',
    work: [sp(a) + ' − ' + sp(b)] });
}
function buyers(t, teen, men, yr) {
  return M.story({ tpl: 6, pad: 'juta', post: bi('orang', 'people'),
    bm: 'Syarikat pengeluar telefon pintar menyasarkan ' + jd(t) + ' pembeli pada tahun ' + yr + '. Didapati ' + jf(teen) + ' orang ialah remaja manakala selebihnya dewasa. Jika ' + jd(men) + ' ialah dewasa lelaki, berapakah jumlah pembeli dewasa perempuan?',
    en: 'A smartphone company is targeting ' + jd(t) + ' (million) buyers in ' + yr + '. It is found that ' + jf(teen) + ' are teenagers while the rest are adults. If ' + jd(men) + ' are male adults, how many are female adults?',
    work: [sp(t) + ' − ' + sp(teen), sp(t - teen) + ' − ' + sp(men)] });
}
var STATES = ['Kedah', 'Selangor', 'Johor', 'Perak', 'Pahang', 'Sabah', 'Sarawak', 'Kelantan', 'Melaka'];
var SCH = ['SK Ampang', 'SK Kuang', 'SK Kepong', 'SK Rawang', 'SK Damai', 'SK Seri Indah', 'SK Cempaka'];
function randomDecimal() { return ri(0, 9) + '.' + String(K.until(function () { return ri(1, 999); }, function (v) { return v % 100 || Math.random() < 0.3; })).padStart(3, '0').replace(/0+$/, ''); }
/* always in simplest form; only book questions keep tenths such as 8/10 */
function randomFraction() { var d = pick([3, 4, 5, 6, 7, 8, 9, 10]), w = pick([0, ri(1, 9)]), a = K.until(function () { return ri(1, d - 1); }, function (v) { return K.Q(v, d).d === BigInt(d); }); return (w ? w + ' ' : '') + a + '/' + d; }

KA.unit({
  year: 6, unit: 1, title: bi('Nombor Bulat dan Operasi', 'Whole Numbers and Operations'),
  subs: [
  { id: '1.1', title: bi('Baca dan Sebut Nombor', 'Read and Say Numbers'),
    lesson: {
      tip: [bi('Baca nombor dalam kumpulan tiga digit: juta, ribu, kemudian baki.', 'Read a number in groups of three digits: millions, thousands, then the rest.'),
        bi('Jika sesuatu tempat kosong, tulis 0. Contoh: "Dua juta lapan belas ribu sembilan" = 2 018 009.', 'If a place is empty, write 0. Example: "Two million eighteen thousand and nine" = 2 018 009.')],
      ex: [M.n2w(3245639), M.digits([7, 4, 6, 0, 5, 9, 3], true), M.digits([7, 4, 6, 0, 5, 9, 3], false)] },
    book: [3815000, 6450318, 2018009, 4000007].map(function (n, i) { return B('p01-1.1-A' + (i + 1), M.w2n(n)); }).concat(
      [7345231, 1009306, 4204315, 20000000].map(function (n, i) { return B('p01-1.1-A' + (i + 5), M.n2w(n)); }),
      [[1, 0, 8, 2, 6, 7, 5], [7, 0, 9, 2, 3, 5, 4], [1, 2, 5, 0, 6, 8, 0]].reduce(function (o, d, i) {
        return o.concat([B('p02-1.1-B' + (i + 1) + 'a', M.digits(d, true)), B('p02-1.1-B' + (i + 1) + 'b', M.digits(d, false))]); }, [])),
    gen: [
      function () { return M.w2n(seven()); },
      function () { return M.n2w(seven()); },
      function () { var d = K.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, pick([5, 6, 6])); while (d.length < 7) d.push(0); return M.digits(K.shuffle(d), Math.random() < 0.5); }] },

  { id: '1.2', title: bi('Pola Nombor', 'Number Patterns'),
    lesson: {
      tip: [bi('Nombor semakin besar = tertib menaik. Nombor semakin kecil = tertib menurun.', 'Numbers getting bigger = ascending order. Numbers getting smaller = descending order.'),
        bi('Cari beza dahulu. Jika bezanya tidak sama, cuba darab atau bahagi.', 'Find the difference first. If it is not the same each time, try multiplying or dividing.')],
      ex: [M.seq(ex, 'rule'), M.seq(ex, 'nth', 2), M.seq(ex, 'pos', 5), M.seq([5, 20, 80, 320, 1280], 'miss', 0, 3, 'p')] },
    book: [B('p03-1.2-A1a', M.seq(p1, 'rule')), B('p03-1.2-A1b', M.seq(p1, 'nth', 4)), B('p03-1.2-A1c', M.seq(p1, 'pos', 2)),
      B('p03-1.2-A2', M.seq(steps(5413216, 10000, 5), 'miss', 0, 2, 'x')),
      B('p03-1.2-A3a', M.seq(p3, 'rule', 0, 3, 'p')), B('p03-1.2-A3b', M.seq(p3, 'miss', 0, 3, 'p')),
      B('p03-1.2-A4a', M.seq(p4, 'rule', 0, 2, 'q')), B('p03-1.2-A4b', M.seq(p4, 'miss', 0, 2, 'q')), B('p03-1.2-A4c', M.seq(p4, 'pos', 4, 2, 'q'))],
    gen: [
      function () { return ask(steps(ri(2000000, 8999999), pick([10, 100, 1000, 10000, 100000]) * pick([1, -1]), pick([5, 6]))); },
      function () { var k = ri(2, 6), n = pick([5, 5, 6]), o = [ri(2, 9) * pick([1, 5, 10])]; while (o.length < n) o.push(o[o.length - 1] * k); return ask(Math.random() < 0.5 ? o : o.reverse()); }] },

  { id: '1.3', title: bi('Kenali Pecahan Juta dan Perpuluhan Juta', 'Recognise Fraction of a Million and Decimal'),
    lesson: {
      tip: [bi('Pecahan: sebut pengangka, kemudian "per" + penyebut. 2/5 juta = dua perlima juta.', 'Fraction: say the top number, then the bottom number as "fifths" or "tenths". 2/5 juta = two-fifths of a million.'),
        bi('Perpuluhan: sebut digit selepas titik satu demi satu.', 'Decimal: say the digits after the point one by one.')],
      ex: [M.juta2words('3 2/5'), M.juta2words('0.425'), M.words2juta('6.08')] },
    book: ['0.425', '8/10', '3 2/5'].map(function (s, i) { return B('p04-1.3-A' + (i + 1), M.words2juta(s)); }).concat(
      ['3/7', '4 3/10', '3.537', '8.092'].map(function (s, i) { return B('p04-1.3-A' + (i + 4), M.juta2words(s)); })),
    gen: [
      function () { return M.words2juta(randomDecimal()); },
      function () { return M.words2juta(randomFraction()); },
      function () { return M.juta2words(randomDecimal()); },
      function () { return M.juta2words(randomFraction()); }] },

  { id: '1.4', title: bi('Penukaran Nombor', 'Convert Numbers'),
    lesson: {
      tip: [bi('1 juta = 1 000 000.', '1 million = 1 000 000.'),
        bi('Juta → nombor bulat: darab 1 000 000. Nombor bulat → juta: bahagi 1 000 000.', 'Million → whole number: multiply by 1 000 000. Whole number → million: divide by 1 000 000.')],
      ex: [M.conv(2400000, 'decimal', 'whole'), M.conv(1750000, 'whole', 'decimal'), M.conv(450000, 'whole', 'fraction')] },
    book: [[5053000, 'decimal'], [6912000, 'decimal'], [6300000, 'fraction'], [700000, 'decimal'], [204000, 'decimal'], [800000, 'fraction'], [7600000, 'fraction'], [8250000, 'fraction']]
      .map(function (x, i) { return B('p04-1.4-A' + (i + 1), M.conv(x[0], x[1], 'whole')); }).concat(
        [2235000, 7350000, 150000, 3200000, 320000, 860000].map(function (v, i) { return B('p05-1.4-B' + (i + 1), M.conv(v, 'whole', 'decimal')); }),
        [5300000, 8700000, 9300000, 550000, 800000, 650000].map(function (v, i) { return B('p05-1.4-C' + (i + 1), M.conv(v, 'whole', 'fraction')); })),
    gen: [
      function () { return M.conv(dc(0, 9, pick([1, 2, 3, 3])), 'decimal', 'whole'); },
      function () { return M.conv(fr(0, 9), 'fraction', 'whole'); },
      function () { return M.conv(dc(0, 9, pick([1, 2, 2, 3])), 'whole', 'decimal'); },
      function () { return M.conv(fr(0, 9, [4, 5, 10, 10, 20, 20]), 'whole', 'fraction'); }] },

  { id: '1.5', title: bi('Operasi Asas', 'Basic Operations'),
    lesson: {
      tip: [bi('Tukarkan semua "juta" kepada nombor bulat dahulu. Kemudian susun digit mengikut nilai tempat dan kira.', 'Change every "juta" (million) to a whole number first. Then line up the digits by place value and calculate.')],
      ex: [E('1.5 juta + 230 000 + 1 1/4 juta = ____'), E('0.045 juta × 4 = ____'), E('2 1/2 juta ÷ 4 = ____ juta')] },
    book: exprs('05', '1.5', 'A', ['1 279 135 + 721 877 = ____', '4 276 213 + 367 546 + 12 675 = ____', '2.065 juta + 745 223 + 2 1/8 juta = ____', '2 4/5 juta + 1 034 000 = ____']).concat(
      exprs('06', '1.5', 'B', ['3 457 188 − 1 879 297 = ____', '8 231 342 − 657 217 − 216 756 = ____', '8 230 000 − 2 2/5 juta = ____', '7.034 juta − 1 675 554 − 1 1/4 juta = ____']),
      exprs('06', '1.5', 'C', ['12 345 × 34 = ____', '0.032 juta × 6 = ____', '5/8 juta × 7 = ____', '4 3/10 juta × 8 = ____']),
      exprs('07', '1.5', 'D', ['1 350 000 ÷ 10 = ____ juta', '6.34 juta ÷ 8 = ____ juta', '8 3/4 juta ÷ 5 = ____ juta', '7 3/5 juta ÷ 16 = ____ juta'])),
    gen: [
      function () { return E(sp(ri(1000000, 4999999)) + ' + ' + sp(ri(100000, 999999)) + ' = ____'); },
      function () { return E(sp(ri(1000000, 4999999)) + ' + ' + sp(ri(100000, 999999)) + ' + ' + sp(ri(10000, 99999)) + ' = ____'); },
      function () { return E(jd(dc(1, 4, 3)) + ' + ' + sp(ri(100000, 999999)) + ' + ' + jf(fr(1, 3)) + ' = ____'); },
      function () { return E(jf(fr(1, 4)) + ' + ' + sp(ri(1001, 2999) * 1000) + ' = ____'); },
      function () { return E(sp(ri(3000000, 8999999)) + ' − ' + sp(ri(1000000, 2999999)) + ' = ____'); },
      function () { return E(sp(ri(5000000, 9999999)) + ' − ' + sp(ri(100000, 999999)) + ' − ' + sp(ri(100000, 999999)) + ' = ____'); },
      function () { return E(sp(ri(500, 999) * 10000) + ' − ' + jf(fr(1, 3)) + ' = ____'); },
      function () { return E(jd(dc(6, 9, 3)) + ' − ' + sp(ri(1000000, 2999999)) + ' − ' + jf(fr(1, 1)) + ' = ____'); },
      function () { return E(sp(ri(10001, 49999)) + ' × ' + ri(12, 79) + ' = ____'); },
      function () { return E('0.0' + ri(11, 99) + ' juta × ' + ri(3, 9) + ' = ____'); },
      function () { return E(jf(fr(0, 0)) + ' × ' + ri(3, 9) + ' = ____'); },
      function () { return E(jf(fr(1, 5)) + ' × ' + ri(3, 9) + ' = ____'); },
      function () { return E(sp(ri(101, 899) * 10000) + ' ÷ ' + pick(['10', '100']) + ' = ____ juta'); },
      good(function () { return jd(dc(1, 9, 2)) + ' ÷ ' + pick([2, 4, 5, 8]) + ' = ____ juta'; }),
      good(function () { return jf(fr(2, 9, [2, 4, 5])) + ' ÷ ' + pick([4, 5, 8]) + ' = ____ juta'; }),
      good(function () { return jf(fr(2, 9, [2, 4, 5])) + ' ÷ ' + pick([10, 16, 20, 25]) + ' = ____ juta'; })] },

  { id: '1.6', title: bi('Operasi Bergabung', 'Mixed Operations'),
    lesson: {
      tip: [bi('Urutan: kurungan, kemudian × dan ÷, kemudian + dan −. Kira dari kiri ke kanan.', 'Order: brackets, then × and ÷, then + and −. Work from left to right.'),
        bi('Untuk mencari *x*, buat operasi songsang: + dengan −, × dengan ÷.', 'To find *x*, use the inverse operation: + with −, × with ÷.')],
      ex: [E('3.5 juta − 250 000 × 2 = ____'), E('4 × x + 0.2 juta = 1.4 juta')] },
    book: exprs('07', '1.6', 'A', ['0.16 juta + 3 400 000 − 1 3/8 juta = ____', '5 3/5 juta − 1.07 juta + 34 250 = ____', '4/5 juta × 3 ÷ 6 = ____ juta', '5.25 juta ÷ 8 × 3/5 = ____ juta']).concat(
      exprs('08', '1.6', 'B', ['1/8 juta × 3 + 230 000 = ____ juta', '5.03 juta − 1 034 000 × 2 = ____ juta', '5 7/10 juta ÷ 8 − 0.24 juta = ____', '9.013 juta − 5 125 000 ÷ 8 = ____']),
      exprs('08', '1.6', 'C', ['x + 2.04 juta = 3.23 juta', 'x − 3/8 juta = 2 2/5 juta', '5 × x + 0.34 juta = 6.45 juta', '3 1/5 juta ÷ x + 1.07 juta = 1.198 juta']),
      exprs('09', '1.6', 'D', ['8 × p = 1.3 juta', '6.34 juta ÷ p = 792 500', '7 1/4 juta ÷ 5 × p = 8.7 juta', '(4 3/5 juta + p) ÷ 8 = 968 125'])),
    gen: [
      good(function () { return jd(dc(0, 1, 2)) + ' + ' + sp(ri(25, 49) * 100000) + ' − ' + jf(fr(1, 1)) + ' = ____'; }),
      good(function () { return jf(fr(3, 7)) + ' − ' + jd(dc(1, 2, 2)) + ' + ' + sp(ri(101, 999) * 50) + ' = ____'; }),
      good(function () { return jf(fr(0, 0)) + ' × ' + ri(2, 9) + ' ÷ ' + ri(2, 8) + ' = ____ juta'; }),
      good(function () { return jd(dc(2, 9, 2)) + ' ÷ ' + pick([2, 4, 5, 8]) + ' × ' + pick(['1/2', '2/5', '3/5', '3/4', '4/5']) + ' = ____ juta'; }),
      good(function () { return jf(fr(0, 0)) + ' × ' + ri(2, 9) + ' + ' + sp(ri(11, 89) * 10000) + ' = ____ juta'; }),
      good(function () { return jd(dc(5, 9, 2)) + ' − ' + sp(ri(1001, 1999) * 1000) + ' × 2 = ____ juta'; }),
      good(function () { return jf(fr(4, 9, [2, 4, 5, 10])) + ' ÷ ' + pick([2, 4, 5, 8]) + ' − ' + jd(dc(0, 1, 2)) + ' = ____'; }),
      good(function () { return jd(dc(7, 9, 3)) + ' − ' + sp(ri(126, 799) * 8000) + ' ÷ 8 = ____'; }),
      good(function () { return 'x + ' + jd(dc(1, 3, 2)) + ' = ' + jd(dc(4, 9, 2)); }),
      good(function () { return 'x − ' + jf(fr(0, 0)) + ' = ' + jf(fr(1, 4)); }),
      function () { var x = ri(201, 1499) * 1000, k = ri(2, 6), b = dc(0, 1, 2); return E(k + ' × x + ' + jd(b) + ' = ' + jd(k * x + b)); },
      function () { return K.until(function () { var a = fr(1, 5, [2, 4, 5]), x = pick([4, 5, 8, 10, 16, 20, 25]), b = dc(1, 2, 2); return (a / x) % 1000 ? null : E(jf(a) + ' ÷ x + ' + jd(b) + ' = ' + jd(a / x + b)); }, Boolean); },
      function () { var k = ri(3, 9), p = ri(21, 799) * 500; return E(k + ' × p = ' + jd(k * p)); },
      function () { var k = ri(3, 9), p = ri(201, 999) * 1000; return E(jd(k * p) + ' ÷ p = ' + sp(p)); },
      function () { return K.until(function () { var a = fr(2, 8, [2, 4, 5]), d = pick([2, 4, 5]), p = ri(2, 9); return (a / d) % 1000 ? null : E(jf(a) + ' ÷ ' + d + ' × p = ' + jd(a / d * p)); }, Boolean); },
      function () { return K.until(function () { var a = fr(1, 5), p = ri(101, 399) * 10000, d = pick([4, 5, 8]); return (a + p) % d ? null : E('(' + jf(a) + ' + p) ÷ ' + d + ' = ' + sp((a + p) / d)); }, Boolean); }] },

  { id: '1.7', title: bi('Nombor Perdana dan Nombor Gubahan', 'Prime Numbers and Composite Numbers'),
    lesson: {
      tip: [bi('Nombor perdana: hanya boleh dibahagi dengan 1 dan dirinya sendiri (2, 3, 5, 7, 11 …).', 'Prime number: can only be divided by 1 and itself (2, 3, 5, 7, 11 …).'),
        bi('Nombor gubahan: ada faktor lain (4, 6, 8, 9 …). Nombor 1 bukan perdana dan bukan gubahan.', 'Composite number: has other factors (4, 6, 8, 9 …). The number 1 is neither prime nor composite.'),
        bi('Uji dengan membahagi dengan 2, 3, 5 dan 7.', 'Test by dividing by 2, 3, 5 and 7.')],
      ex: [M.circle([19, 20, 21, 22, 23]), M.pc(57)] },
    book: [1, 11, 23, 31, 41, 53].map(function (a, i) { return B('p09-1.7-A' + (i + 1), M.circle(steps(a, 1, 8))); }).concat(
      [[1, 10], [31, 40], [71, 80], [23, 30], [62, 70]].map(function (r, i) { return B('p10-1.7-B' + (i + 1), M.range(r[0], r[1], 'composite')); }),
      [23, 74, 43, 91, 52, 89].map(function (n, i) { return B('p10-1.7-C' + (i + 1), M.pc(n)); }),
      [B('p10-1.7-D1a', M.digitValue(1, 'composite')), B('p10-1.7-D1b', M.digitValue(1, 'prime'))]),
    gen: [
      function () { return M.circle(list8()); },
      function () { var a = ri(1, 91); return M.range(a, a + ri(7, 9), 'composite'); },
      function () { return M.pc(Math.random() < 0.4 ? pick([39, 49, 51, 57, 77, 87, 91, 61, 71, 83, 97, 79]) : ri(2, 99)); },
      function () { return M.digitValue(pick([1, 3, 7, 9]), pick(['prime', 'composite'])); }] },

  { id: '1.8', title: bi('Selesaikan Masalah', 'Solve the Problems'),
    lesson: {
      tip: [bi('1. Baca dan cari nombor yang penting. 2. Pilih operasi. 3. Tukarkan juta kepada nombor bulat. 4. Kira dan semak.', '1. Read and find the important numbers. 2. Choose the operation. 3. Change millions to whole numbers. 4. Calculate and check.'),
        bi('"Jumlah" → tambah. "Kurang", "baki", "selebihnya" → tolak. "Sama banyak" → bahagi.', '"Total" → add. "Less than", "balance", "the rest" → subtract. "Equally" → divide.')],
      ex: [flood('Johor', 2500000, 1200000, 300000, 5)] },
    book: [
      B('p11-1.8-A1', twoPatterns(NAMES[0], 3027222, 8, 3027210, 6)),
      B('p11-1.8-A2', vaccine(['Kedah', 'Selangor', 'Wilayah Persekutuan Putrajaya'], 1340000, 2130000, 1980000)),
      B('p11-1.8-A3', milk(['SK Ampang', 'SK Kuang', 'SK Kepong'], 208131, 2037433, 4987401)),
      B('p12-1.8-A4', flood('Selangor', 5300000, 2500000, 1500000, 8)),
      B('p12-1.8-A5', kits(4600000, 1050000, ['kit ujian Covid-19', 'Covid-19 test kits'], ['Januari', 'Februari', 'January', 'February'])),
      B('p12-1.8-A6', buyers(2300000, 750000, 300000, 2025))],
    gen: [
      function () { return K.until(function () { var s = K.shuffle([2, 3, 4, 5, 6, 7, 8, 9]), g = ri(1000000, 8999999), a = g + s[0] * ri(0, 5) - s[1] * ri(2, 7); return a < g ? twoPatterns(pick(NAMES), g, s[0], a, s[1]) : null; }, Boolean); },
      function () { var a = dc(1, 3, 2), b = dc(1, 3, 2); return vaccine(K.shuffle(STATES).slice(0, 3), a, b, K.until(function () { return dc(1, 4, 2); }, function (v) { return v < a + b - 100000; })); },
      function () { var a = ri(100000, 999999), x = ri(1000000, 2999999), c = ri(1000000, 2999999); return milk(K.shuffle(SCH).slice(0, 3), a, c, a + x + c); },
      function () { return K.until(function () { var a = fr(2, 6), b = dc(1, 4, 1), c = ri(11, 29) * 100000, n = pick([4, 5, 8, 10]); return (a + b + c) % (n * 100) ? null : flood(pick(STATES), a, b, c, n); }, Boolean); },
      function () { return kits(fr(4, 7), dc(1, 2, 2), pick([['pelitup muka', 'face masks'], ['botol air', 'water bottles'], ['buku latihan', 'exercise books'], ['pen', 'pens']]), pick([['Mac', 'April', 'March', 'April'], ['Mei', 'Jun', 'May', 'June'], ['Julai', 'Ogos', 'July', 'August']])); },
      function () { return K.until(function () { var t = dc(2, 5, 1), y = fr(0, 1, [2, 4, 5]), m = dc(0, 1, 1); return t - y - m > 100000 ? buyers(t, y, m, ri(2026, 2030)) : null; }, Boolean); }] }
  ]
});
})();
