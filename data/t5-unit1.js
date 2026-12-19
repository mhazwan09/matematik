/* Matematik Tahun 5, Unit 1.
   To add Unit 2: copy this file to data/t5-unit2.js and change the contents. The app finds it by itself. */
(function () {
'use strict';
var K = KA, M = KA.M, ri = K.ri, pick = K.pick, bi = K.bi, sp = K.sp, X = KA.M.expr;
/* book question: the id matches data/t5-unit1-answers.json */
function B(id, qn) { qn.id = 't5-' + id; return qn; }
function exprs(page, sub, sec, list, pad) { return list.map(function (t, i) { return B('p' + page + '-' + sub + '-' + sec + (i + 1), X(t, null, pad)); }); }
function steps(from, d, n) { var o = []; for (var i = 0; i < n; i++) o.push(from + d * i); return o; }
function six() {
  return pick([
    function () { return ri(100000, 999999); },
    function () { return ri(100000, 999999); },
    function () { return ri(100, 999) * 1000 + ri(1, 99); },
    function () { return ri(1, 9) * 100000 + ri(1, 19) * 1000 + ri(1, 999); },
    function () { return ri(1, 9) * 100000 + ri(1, 999); }
  ])();
}
function ask(full) {
  var i = ri(0, full.length - 1);
  return pick([
    function () { return M.seq(full, 'rule'); },
    function () { return M.seq(full, 'nth', i + 1); },
    function () { return M.seq(full, 'pos', i + 1); },
    function () { return M.seq(full, 'miss', 0, ri(1, full.length - 2), pick(['x', 'P', 'Q'])); }
  ])();
}
function five(near) {
  return K.until(function () {
    if (near) { var b = ri(10, 70) * 10000 + ri(0, 9999); return K.shuffle([0, 1, 2, 3, 4]).map(function (i) { return b + i * 10000; }); }
    var h = ri(1, 9) * 100000; return steps(0, 0, 5).map(function () { return h + ri(0, 99999); });
  }, function (l) { return new Set(l).size === 5; });
}
function close(n) { var p = Math.pow(10, ri(1, 5)), m = n + p * pick([1, -1]) * ri(1, 4); return m >= 100000 && m <= 999999 ? m : n > 500000 ? n - p : n + p; }
function list8() { return K.until(function () { return steps(ri(1, 92), 1, 8); }, function (l) { return l.some(K.prime); }); }
var p1 = steps(231467, 1000, 6), p3 = steps(777451, -1, 5), p4 = steps(239875, -10, 6), ex = steps(451269, 100000, 5);

/* ----- word problems: one function each, used for the book question and for new ones ----- */
var STATES = ['Kedah', 'Selangor', 'Sabah', 'Johor', 'Perak', 'Pahang', 'Sarawak', 'Kelantan'];
var PEOPLE = ['Jeremy', 'Rozi', 'Jannah', 'Wei Jie', 'Priya', 'Haziq', 'Melissa'];
function factory(perDay, days, thing) {
  return M.story({ tpl: 1, post: bi('hari', 'days'),
    bm: 'Sebuah kilang menghasilkan ' + sp(perDay) + ' ' + thing[0] + ' sehari. Jika kilang itu telah menghasilkan ' + sp(perDay * days) + ' ' + thing[0] + ', berapa harikah yang diambil?',
    en: 'A factory produces ' + sp(perDay) + ' ' + thing[1] + ' per day. If the factory has produced ' + sp(perDay * days) + ' ' + thing[1] + ', how many days did it take?',
    why: [bi('Jumlah ÷ hasil sehari = bilangan hari.', 'Total ÷ amount per day = number of days.')], work: [sp(perDay * days) + ' ÷ ' + sp(perDay)] });
}
function run(s, v) {
  return M.story({ tpl: 2, post: bi('peserta', 'participants'), head: [bi('Negeri', 'State'), bi('Bilangan peserta', 'Number of participants')],
    table: s.map(function (n, i) { return [n, sp(v[i])]; }),
    bm: 'Jadual menunjukkan bilangan peserta Larian Merdeka dari beberapa negeri. Kirakan jumlah peserta dari semua negeri.',
    en: 'The table shows the number of participants in the Merdeka Run from different states. Calculate the total number of participants from all the states.',
    work: [v.map(sp).join(' + ')] });
}
function fence(n, a, b) {
  return M.story({ tpl: 3, post: bi('cm', 'cm'),
    bm: n + ' mempunyai pagar sepanjang ' + sp(a) + ' cm untuk memagar kebun. Jika ' + sp(b) + ' cm pagar telah digunakan, berapakah baki pagar yang belum digunakan?',
    en: n + ' has a ' + sp(a) + ' cm long fence for a garden. If ' + sp(b) + ' cm of the fence has been used, how much of the fence has not been used yet?',
    work: [sp(a) + ' − ' + sp(b)] });
}
function goods(n, bad, all) {
  return M.story({ tpl: 4, post: bi('unit', 'units'),
    bm: n + ' memantau barangan elektrik di beberapa buah kedai. Didapati ' + sp(bad) + ' unit daripada ' + sp(all) + ' unit tidak mengikut piawaian yang ditetapkan. Kirakan bilangan barangan yang mengikut piawaian.',
    en: n + ' monitors electrical goods in several shops. It was found that ' + sp(bad) + ' units out of ' + sp(all) + ' units did not follow the set standards. Calculate the number of goods that follow the standards.',
    work: [sp(all) + ' − ' + sp(bad)] });
}
function sales(n, thing, m, a, less, more) {
  return M.story({ tpl: 5, post: bi(thing[2], 'pieces'),
    bm: n + ' menjual ' + sp(a) + ' ' + thing[0] + ' pada bulan ' + m[0] + '. Berbanding bulan ' + m[0] + ', jualan pada bulan ' + m[1] + ' berkurang sebanyak ' + sp(less) + ' dan jualan pada bulan ' + m[2] + ' bertambah sebanyak ' + sp(more) + '. Kirakan jumlah jualan bagi ketiga-tiga bulan itu.',
    en: n + ' sold ' + sp(a) + ' ' + thing[1] + ' in ' + m[3] + '. Compared to ' + m[3] + ', sales in ' + m[4] + ' decreased by ' + sp(less) + ' and sales in ' + m[5] + ' increased by ' + sp(more) + '. Calculate the total sales for the three months.',
    work: [sp(a) + ' − ' + sp(less), sp(a) + ' + ' + sp(more), [a, a - less, a + more].map(sp).join(' + ')] });
}
function funds(total, learn) {
  return M.story({ tpl: 6, pre: 'RM', head: [bi('Peruntukan', 'Allocation'), bi('Wang yang diperuntukkan', 'Allocated fund')],
    table: [[bi('Peralatan sukan', 'Sports equipment'), bi('50% daripada jumlah', '50% of the total')], [bi('Bahan pembelajaran', 'Learning materials'), 'RM' + sp(learn)], [bi('Peralatan bilik darjah', 'Classroom equipment'), '?'], [bi('Jumlah', 'Total'), 'RM' + sp(total)]],
    bm: 'Jadual menunjukkan peruntukan wang untuk penambahbaikan sekolah. Hitung wang yang diperuntukkan untuk peralatan bilik darjah.',
    en: 'The table shows the funds for school improvements. Calculate the funds allocated for classroom equipment.',
    why: [bi('50% ialah separuh, jadi bahagi dengan 2.', '50% is half, so divide by 2.')], work: [sp(total) + ' ÷ 2', sp(total) + ' − ' + sp(total / 2) + ' − ' + sp(learn)] });
}

/* decimals written as text, never ending in 0 */
function dec(lo, hi, places) { var s = String(ri(lo, hi)).padStart(places + 1, '0'); return (s.slice(0, -places) + '.' + s.slice(-places)).replace(/0$/, '5'); }
function times(s, k) { return sp(K.q(s).mul(K.Q(k))); }
function over(s, k) { return sp(K.q(s).div(K.Q(k))); }
function D(t) { return X(t, null, 'dec'); }

KA.unit({
  year: 5, unit: 1, title: bi('Nombor Bulat dan Operasi', 'Whole Numbers and Operations'),
  subs: [
  { id: '1.1', title: bi('Kenal dan Tulis Nombor', 'Recognise and Write Numbers'),
    lesson: {
      tip: [bi('Baca tiga digit pertama dan sebut "ribu". Kemudian baca tiga digit terakhir.', 'Read the first three digits and say "thousand". Then read the last three digits.'),
        bi('Ingat: 100 = seratus, 11 = sebelas, dan 12 hingga 19 guna "belas".', 'Remember: use "and" in the last part, e.g. six hundred and twenty-three.')],
      ex: [M.n2w(347623), M.w2n(405011)] },
    book: [257890, 107234, 223755].map(function (n, i) { return B('p01-1.1-A' + (i + 1), M.n2w(n)); }).concat(
      [749261, 405711, 356208, 735069].map(function (n, i) { return B('p01-1.1-A' + (i + 4), M.w2n(n)); })),
    gen: [function () { return M.n2w(six()); }, function () { return M.w2n(six()); }] },

  { id: '1.2', title: bi('Teroka Nombor', 'Explore Numbers'),
    lesson: {
      tip: [bi('Nilai tempat = nama tempat digit itu. Nilai digit = berapa nilainya.', 'Place value = the name of the place. Digit value = how much the digit is worth.')],
      ex: [M.place(625492, 4, 'place'), M.place(625492, 4, 'value'), M.terms(518306, [5, 4, 3, 2, 1, 0], [3], 3, false)] },
    book: [[162347, 0], [634219, 3], [213456, 5], [457009, 1], [961293, 2]].reduce(function (o, x, i) {
        return o.concat([B('p02-1.2-B' + (i + 1) + 'a', M.place(x[0], x[1], 'place')), B('p02-1.2-B' + (i + 1) + 'b', M.place(x[0], x[1], 'value'))]); }, []).concat([
      B('p02-1.2-C1a', M.terms(342763, [5, 4, 3, 2, 1, 0], [4, 0], 4)), B('p02-1.2-C1b', M.terms(342763, [5, 4, 3, 2, 1, 0], [4, 0], 0)),
      B('p02-1.2-C2a', M.terms(637628, [5, 4, 3, 2, 1, 0], [5, 3], 5, true)), B('p02-1.2-C2b', M.terms(637628, [5, 4, 3, 2, 1, 0], [5, 3], 3, true)),
      B('p02-1.2-C3a', M.terms(213702, [5, 4, 3, 2, 1, 0], [5, 2], 5)), B('p02-1.2-C3b', M.terms(213702, [5, 4, 3, 2, 1, 0], [5, 2], 2)),
      B('p02-1.2-C4', M.terms(629421, [5, 4, 3, 2, 1, 0], [1], 1, true)), B('p02-1.2-C5', M.terms(48728, [0, 4, 3, 2, 1], [3], 3))]),
    gen: [
      function () { return M.place(six(), ri(0, 5), 'place'); },
      function () { return M.place(six(), ri(0, 5), 'value'); },
      function () {
        var s = String(K.until(function () { return pick([six(), ri(10000, 99999)]); }, function (v) { return String(v).replace(/0/g, '').length > 3; })), all = [], nz = [];
        for (var p = s.length - 1; p >= 0; p--) { all.push(p); if (s[s.length - 1 - p] !== '0') nz.push(p); }
        var h = K.shuffle(nz).slice(0, pick([1, 2]));
        return M.terms(+s, Math.random() < 0.3 ? K.shuffle(all) : all, h, h[0], Math.random() < 0.4);
      }] },

  { id: '1.3', title: bi('Banding dan Susun Nombor', 'Compare and Arrange Numbers'),
    lesson: {
      tip: [bi('Banding digit dari kiri. Digit pertama yang berbeza menentukan nombor yang lebih besar.', 'Compare the digits from the left. The first different digit decides which number is larger.')],
      ex: [M.larger(472318, 472381), M.order([215400, 251400, 205400], true), M.seq(steps(310250, 1000, 5), 'miss', 0, 3, 'x')] },
    book: [[323999, 323898], [764675, 786675], [127654, 127754], [421254, 521254]].map(function (x, i) { return B('p03-1.3-A' + (i + 1), M.larger(x[0], x[1])); }).concat(
      [[354266, 354256], [713876, 723876], [413489, 613489, 1], [365123, 378654], [123456, 123446, 1]].map(function (x, i) { return B('p03-1.3-B' + (i + 1), M.compare(x[0], x[1], !!x[2])); }),
      [[145442, 135837, 168527, 183726, 103285], [327637, 307637, 347637, 317637, 337637], [353470, 364571, 338672, 397732, 378643]].reduce(function (o, l, i) {
        var p = i < 2 ? 'p03' : 'p04'; return o.concat([B(p + '-1.3-C' + (i + 1) + 'a', M.order(l, true)), B(p + '-1.3-C' + (i + 1) + 'b', M.order(l, false))]); }, []),
      [B('p04-1.3-C4', M.seq(steps(123532, 10000, 5), 'miss', 0, 3, 'x')), B('p04-1.3-C5', M.seq(steps(265341, -10000, 5), 'miss', 0, 2, 'x')), B('p04-1.3-C6', M.seq(steps(437296, 1000, 5), 'miss', 0, 4, 'x'))]),
    gen: [
      function () { var n = six(); return M.larger(n, close(n)); },
      function () { var n = six(); return M.compare(n, close(n), Math.random() < 0.5); },
      function () { return M.order(five(false), Math.random() < 0.5); },
      function () { return M.order(five(true), Math.random() < 0.5); },
      function () { return M.seq(steps(ri(200000, 799999), pick([100, 1000, 10000]) * pick([1, -1]), 5), 'miss', 0, ri(2, 4), 'x'); }] },

  { id: '1.4', title: bi('Nombor Perdana', 'Prime Numbers'),
    lesson: {
      tip: [bi('Nombor perdana lebih besar daripada 1 dan hanya boleh dibahagi dengan 1 dan diri sendiri.', 'A prime number is greater than 1 and can only be divided by 1 and itself.'),
        bi('Uji dengan membahagi dengan 2, 3, 5 dan 7.', 'Test by dividing by 2, 3, 5 and 7.')],
      ex: [M.circle([11, 12, 13, 14, 15]), M.range(20, 30, 'prime')] },
    book: [1, 31, 53, 71].map(function (a, i) { return B('p04-1.4-A' + (i + 1), M.circle(steps(a, 1, 8))); }).concat([B('p04-1.4-B1', M.range(20, 50, 'prime')), B('p04-1.4-B2', M.range(70, 100, 'prime'))]),
    gen: [
      function () { return M.circle(list8()); },
      function () { var a = ri(1, 80); return M.range(a, a + ri(10, 20), 'prime'); }] },

  { id: '1.5', title: bi('Pola Nombor', 'Number Patterns'),
    lesson: {
      tip: [bi('Menaik = semakin besar. Menurun = semakin kecil. Cari digit yang berubah.', 'Ascending = getting bigger. Descending = getting smaller. Look for the digit that changes.')],
      ex: [M.seq(ex, 'rule'), M.seq(ex, 'nth', 3), M.seq(ex, 'pos', 5)] },
    book: [B('p05-1.5-A1a', M.seq(p1, 'rule')), B('p05-1.5-A1b', M.seq(p1, 'nth', 3)), B('p05-1.5-A1c', M.seq(p1, 'pos', 5)),
      B('p05-1.5-A2', M.seq(steps(523856, -100, 5), 'miss', 0, 3, 'x')),
      B('p05-1.5-A3a', M.seq(p3, 'rule', 0, 3, 'P')), B('p05-1.5-A3b', M.seq(p3, 'miss', 0, 3, 'P')),
      B('p06-1.5-A4a', M.seq(p4, 'rule', 0, 1, 'Q')), B('p06-1.5-A4b', M.seq(p4, 'miss', 0, 1, 'Q')), B('p06-1.5-A4c', M.seq(p4, 'pos', 4, 1, 'Q'))],
    gen: [
      function () { return ask(steps(ri(150000, 849999), pick([1, 10, 100, 1000, 10000]) * pick([1, -1]), pick([5, 6]))); },
      function () { var up = Math.random() < 0.5; return ask(steps(up ? ri(100000, 399999) : ri(600000, 999999), up ? 100000 : -100000, 5)); }] },

  { id: '1.6', title: bi('Anggar Kuantiti', 'Estimate Quantities'),
    lesson: {
      tip: [bi('Banding dengan yang penuh. Adakah ia suku, separuh atau tiga suku penuh?', 'Compare with the full one. Is it a quarter, half or three quarters full?'),
        bi('Garis putus-putus membahagikannya kepada 4 bahagian yang sama.', 'The dotted lines split it into 4 equal parts.')],
      ex: [M.estimate('bottle', 400000, 1, 'B')] },
    book: [B('p06-1.6-A1', M.estimate('bottle', 300000, 2, 'B')), B('p06-1.6-A2', M.estimate('lorry', 200000, 2, 'A')), B('p07-1.6-A3', M.estimate('box', 600000, 2, 'B'))],
    gen: ['bottle', 'lorry', 'box'].map(function (k) { return function () { return M.estimate(k, ri(2, 24) * 40000, ri(1, 3), pick(['A', 'B'])); }; }) },

  { id: '1.7', title: bi('Bundar Nombor', 'Rounding Off Numbers'),
    lesson: {
      tip: [bi('Lihat digit di sebelah kanan tempat yang hendak dibundarkan.', 'Look at the digit to the right of the place you are rounding to.'),
        bi('0 hingga 4: kekal. 5 hingga 9: tambah 1. Kemudian tukar digit di kanan kepada 0.', '0 to 4: it stays. 5 to 9: round up by 1. Then change the digits on the right to 0.')],
      ex: [M.round(343866, 1000), M.round(343866, 100000)] },
    book: [['A', 1000, [343866, 219134, 766423, 579999]], ['B', 10000, [296435, 387776, 621129, 452443]], ['C', 100000, [246435, 263776, 913552, 454761]]].reduce(function (o, g) {
        return o.concat(g[2].map(function (n, i) { return B('p07-1.7-' + g[0] + (i + 1), M.round(n, g[1])); })); }, []).concat([
      B('p08-1.7-D1', M.round(343866, 10000, 'RM')), B('p08-1.7-D2', M.round(320252, 1000, '', 'g')), B('p08-1.7-D3', M.round(761232, 100000, '', 'ml')), B('p08-1.7-D4', M.round(579999, 10000, '', 'km')),
      B('p08-1.7-E1', M.isRound([245200, 234000, 226000, 245000], 1000)), B('p08-1.7-E2', M.isRound([312293, 331000, 328000, 372050, 367000], 1000)),
      B('p08-1.7-F1', M.isRound([210000, 349000, 270000, 113000, 450000], 10000)), B('p08-1.7-F2', M.isRound([450500, 690000, 341030, 263000, 120000], 10000)),
      B('p08-1.7-F3', M.roundTo([370500, 369798, 371230, 363999, 372981], 10000, 370000)), B('p08-1.7-F4', M.roundTo([835271, 869000, 841500, 839723, 844107], 10000, 840000))]),
    gen: [
      function () { return M.round(ri(100000, 949999), pick([1000, 10000, 100000])); },
      function () { var u = pick([['RM', ''], ['', 'g'], ['', 'ml'], ['', 'km'], ['', 'cm']]); return M.round(ri(100000, 949999), pick([1000, 10000, 100000]), u[0], u[1]); },
      function () { var k = pick([1000, 10000]); return M.isRound(K.until(
        function () { return steps(0, 0, 5).map(function () { return pick([ri(100000 / k, 999999 / k) * k, ri(1000, 9999) * 100, ri(10000, 99999) * 10]); }); },
        function (l) { var c = l.filter(function (n) { return n % k === 0; }).length; return new Set(l).size === 5 && c > 0 && c < 5; }), k); },
      function () { var k = pick([1000, 10000]), t = ri(20, 90) * 10000 + (k === 1000 ? ri(1, 9) * 1000 : 0); return M.roundTo(K.until(
        function () { return steps(0, 0, 5).map(function () { return t + ri(-9 * k / 10, 9 * k / 10); }); },
        function (l) { var c = l.filter(function (n) { return n >= t - k / 2 && n < t + k / 2; }).length; return new Set(l).size === 5 && c > 0 && c < 5; }), k, t); }] },

  { id: '1.8', title: bi('Tambah', 'Addition'),
    lesson: { tip: [bi('Susun digit mengikut nilai tempat. Tambah dari kanan dan kumpul semula jika 10 atau lebih.', 'Line up the digits by place value. Add from the right and regroup when you get 10 or more.')],
      ex: [X('125 480 + 34 750 = ____'), X('210 000 + ____ = 350 500')] },
    book: exprs('09', '1.8', 'A', ['234 165 + 387 269 = ____', '142 276 + 9 897 + 675 + 12 764 = ____', '345 469 + 1 456 + ____ = 563 219', '____ + 2 192 + 114 000 = 434 721']),
    gen: [
      function () { return X(sp(ri(100000, 499999)) + ' + ' + sp(ri(100000, 499999)) + ' = ____'); },
      function () { return X([ri(100000, 699999), ri(1000, 9999), ri(100, 999), ri(10000, 99999)].map(sp).join(' + ') + ' = ____'); },
      function () { var a = ri(100000, 499999), b = ri(1000, 9999); return X(sp(a) + ' + ' + sp(b) + ' + ____ = ' + sp(a + b + ri(100000, 399999))); },
      function () { var a = ri(1000, 9999), b = ri(100, 299) * 1000; return X('____ + ' + sp(a) + ' + ' + sp(b) + ' = ' + sp(a + b + ri(100000, 499999))); }] },

  { id: '1.9', title: bi('Tolak', 'Subtraction'),
    lesson: { tip: [bi('Susun digit mengikut nilai tempat. Jika digit atas lebih kecil, kumpul semula dari tempat di sebelah kiri.', 'Line up the digits by place value. If the top digit is smaller, regroup from the place on the left.')],
      ex: [X('450 000 − 125 300 − 20 000 = ____'), X('____ − 15 000 = 42 500')] },
    book: exprs('09', '1.9', 'A', ['379 323 − 42 568 − 123 689 = ____', '451 602 − 117 305 − 18 765 = ____', '____ − 136 853 − 79 326 = 87 926', '563 336 − 119 623 − ____ = 125 762']),
    gen: [
      function () { return X(sp(ri(400000, 899999)) + ' − ' + sp(ri(10000, 99999)) + ' − ' + sp(ri(100000, 249999)) + ' = ____'); },
      function () { return X(sp(ri(400000, 899999)) + ' − ' + sp(ri(100000, 249999)) + ' − ' + sp(ri(10000, 99999)) + ' = ____'); },
      function () { return X('____ − ' + sp(ri(100000, 299999)) + ' − ' + sp(ri(10000, 99999)) + ' = ' + sp(ri(10000, 299999))); },
      function () { var x = ri(100000, 399999), b = ri(100000, 199999), c = ri(100000, 299999); return X(sp(x + b + c) + ' − ' + sp(b) + ' − ____ = ' + sp(c)); }] },

  { id: '1.10', title: bi('Darab', 'Multiplication'),
    lesson: { tip: [bi('Darab dengan 10, 100 atau 1 000: tambah 1, 2 atau 3 sifar di belakang.', 'Multiply by 10, 100 or 1 000: put 1, 2 or 3 zeros at the end.'),
        bi('Nombor dua digit: darab dengan sa, darab dengan puluh, kemudian tambah.', 'Two-digit number: multiply by the ones, multiply by the tens, then add.')],
      ex: [X('46 × 100 = ____'), X('1 250 × 24 = ____')] },
    book: exprs('10', '1.10', 'A', ['273 × 1 000 = ____', '1 321 × 97 = ____', '____ × 27 = 476 658', '100 × ____ = 135 600']),
    gen: [
      function () { return X(Math.random() < 0.5 ? ri(101, 999) + ' × 1 000 = ____' : sp(ri(1001, 9999)) + ' × 100 = ____'); },
      function () { return X(sp(ri(1001, 9999)) + ' × ' + ri(12, 99) + ' = ____'); },
      function () { var a = ri(1001, 19999), b = ri(12, 49); return X('____ × ' + b + ' = ' + sp(a * b)); },
      function () { var k = pick([100, 1000]), a = k === 100 ? ri(1001, 9999) : ri(101, 999); return X(sp(k) + ' × ____ = ' + sp(a * k)); }] },

  { id: '1.11', title: bi('Bahagi', 'Division'),
    lesson: { tip: [bi('Jika nombor berakhir dengan sifar, bahagi dengan 10, 100 atau 1 000: buang 1, 2 atau 3 sifar.', 'If the number ends in zeros, divide by 10, 100 or 1 000: remove 1, 2 or 3 zeros.'), bi('Semak jawapan dengan mendarab semula.', 'Check your answer by multiplying back.')],
      ex: [X('84 600 ÷ 100 = ____'), X('____ ÷ 12 = 350')] },
    book: exprs('10', '1.11', 'A', ['233 500 ÷ 100 = ____', '47 040 ÷ 24 = ____', '____ ÷ 45 = 5 672', '575 800 ÷ ____ = 5 758']),
    gen: [
      function () { var k = pick([100, 1000]); return X(sp((k === 100 ? ri(1001, 9999) : ri(101, 999)) * k) + ' ÷ ' + sp(k) + ' = ____'); },
      function () { var b = ri(12, 89); return X(sp(ri(201, 4999) * b) + ' ÷ ' + b + ' = ____'); },
      function () { return X('____ ÷ ' + ri(12, 89) + ' = ' + sp(ri(1001, 9999))); },
      function () { var k = pick([100, 1000]), a = k === 100 ? ri(1001, 9999) : ri(101, 999); return X(sp(a * k) + ' ÷ ____ = ' + sp(a)); }] },

  { id: '1.12', title: bi('Anu dalam Darab', 'Unknown in Multiplication'),
    lesson: { tip: [bi('Anu ialah nombor yang belum diketahui. Songsang bagi darab ialah bahagi.', 'An unknown is a number we do not know yet. The inverse of multiplication is division.'),
        bi('Nombor perpuluhan × 10, 100, 1 000: titik bergerak ke kanan 1, 2, 3 tempat.', 'Decimal × 10, 100, 1 000: the point moves right 1, 2, 3 places.')],
      ex: [D('y × 15 = 1 800'), D('4.25 × y = 425')] },
    book: exprs('11', '1.12', 'A', ['3.237 × 10 = y', 'y × 2.75 = 2 750', '19.65 × y = 19 650', '10 × y = 765.2', 'y × 7.921 = 79.21', '332 × y = 332 000', '2 313 × y = 34 695', 'y × 234 = 293 202', 'y × 12 = 513 420', '7 452 × y = 171 396'], 'dec'),
    gen: [
      function () { return D(dec(1001, 99999, 3) + ' × ' + sp(pick([10, 100, 1000])) + ' = y'); },
      function () { var s = dec(101, 9999, 2); return D(pick(['y × ' + s, s + ' × y']) + ' = ' + times(s, pick([10, 100, 1000]))); },
      function () { var k = pick([10, 100]); return D(k + ' × y = ' + times(dec(1001, 99999, 2), k)); },
      function () { var a = ri(101, 999); return D(a + ' × y = ' + sp(a * pick([100, 1000]))); },
      function () { var a = ri(1001, 9999), b = ri(11, 49); return D(Math.random() < 0.5 ? 'y × ' + b + ' = ' + sp(a * b) : sp(a) + ' × y = ' + sp(a * b)); }] },

  { id: '1.13', title: bi('Anu dalam Bahagi', 'Unknown in Division'),
    lesson: { tip: [bi('Jika *z* dibahagi: darab untuk mencari *z*. Contoh: *z* ÷ 5 = 8, maka *z* = 8 × 5.', 'If *z* is being divided: multiply to find *z*. Example: *z* ÷ 5 = 8, so *z* = 8 × 5.'),
        bi('Jika *z* ialah pembahagi: bahagi. Contoh: 40 ÷ *z* = 8, maka *z* = 40 ÷ 8.', 'If *z* is the divisor: divide. Example: 40 ÷ *z* = 8, so *z* = 40 ÷ 8.')],
      ex: [D('z ÷ 25 = 300'), D('36.5 ÷ z = 3.65')] },
    book: exprs('11', '1.13', 'B', ['128.6 ÷ z = 12.86', 'z ÷ 1 000 = 6.87', 'z ÷ 100 = 45.672', '245.6 ÷ z = 2.456', '29 496 ÷ 12 = z', '129 651 ÷ 23 = z', '528 000 ÷ z = 9 600', '637 952 ÷ z = 7 168', 'z ÷ 75 = 152', 'z ÷ 76 = 5 366'], 'dec'),
    gen: [
      function () { var s = dec(1001, 9999, 1); return D(s + ' ÷ z = ' + over(s, pick([10, 100, 1000]))); },
      function () { return D('z ÷ ' + sp(pick([10, 100, 1000])) + ' = ' + dec(1001, 99999, pick([2, 3]))); },
      function () { var a = ri(101, 9999), b = ri(11, 89); return D(pick(['z ÷ ' + b + ' = ' + sp(a), sp(a * b) + ' ÷ z = ' + sp(a), sp(a * b) + ' ÷ ' + b + ' = z'])); },
      function () { var a = ri(11, 99) * 100; return D(sp(a * ri(12, 89)) + ' ÷ z = ' + sp(a)); }] },

  { id: '1.14', title: bi('Tambah dan Darab', 'Addition and Multiplication'),
    lesson: { tip: [bi('Darab dahulu, kemudian tambah. Tetapi jika ada kurungan, kira dalam kurungan dahulu.', 'Multiply first, then add. But if there are brackets, do the brackets first.')],
      ex: [X('40 + 12 × 30 = ____'), X('(40 + 12) × (3 + 7) = ____')] },
    book: exprs('12', '1.14', 'A', ['75 + 23 × 254 = ____', '(231 + 112) × (56 + 9) = ____', '132 + 890 × 13 = ____', '(6 075 + 338) × (3 + 13) = ____']),
    gen: [
      function () { return X(ri(25, 999) + ' + ' + ri(12, 49) + ' × ' + ri(101, 899) + ' = ____'); },
      function () { return X('(' + ri(101, 499) + ' + ' + ri(101, 499) + ') × (' + ri(11, 79) + ' + ' + ri(2, 9) + ') = ____'); },
      function () { return X(ri(101, 999) + ' + ' + ri(101, 999) + ' × ' + ri(11, 29) + ' = ____'); },
      function () { return X('(' + sp(ri(1001, 8999)) + ' + ' + ri(101, 899) + ') × (' + ri(2, 9) + ' + ' + ri(11, 19) + ') = ____'); }] },

  { id: '1.15', title: bi('Tolak dan Darab', 'Subtraction and Multiplication'),
    lesson: { tip: [bi('Darab dahulu, kemudian tolak. Jika ada kurungan, kira dalam kurungan dahulu.', 'Multiply first, then subtract. If there are brackets, do the brackets first.')],
      ex: [X('900 − 25 × 12 = ____'), X('(90 − 25) × 12 = ____')] },
    book: exprs('12', '1.15', 'B', ['55 × 12 − 213 = ____', '(337 − 64) × 9 = ____', '(8 208 − 4 054) × (15 − 9) = ____', '21 765 − 124 × 9 = ____']),
    gen: [
      function () { return X(ri(41, 99) + ' × ' + ri(11, 29) + ' − ' + ri(101, 399) + ' = ____'); },
      function () { return X('(' + ri(301, 999) + ' − ' + ri(21, 199) + ') × ' + ri(3, 9) + ' = ____'); },
      function () { return X('(' + sp(ri(5001, 9999)) + ' − ' + sp(ri(1001, 4999)) + ') × (' + ri(12, 19) + ' − ' + ri(3, 9) + ') = ____'); },
      function () { return X(sp(ri(10001, 49999)) + ' − ' + ri(101, 999) + ' × ' + ri(3, 9) + ' = ____'); }] },

  { id: '1.16', title: bi('Tambah dan Bahagi', 'Addition and Division'),
    lesson: { tip: [bi('Bahagi dahulu, kemudian tambah. Jika ada kurungan, kira dalam kurungan dahulu.', 'Divide first, then add. If there are brackets, do the brackets first.')],
      ex: [X('50 + 120 ÷ 6 = ____'), X('(50 + 130) ÷ (4 + 2) = ____')] },
    book: exprs('13', '1.16', 'A', ['34 + 125 ÷ 5 = ____', '5 672 ÷ 8 + 1 924 = ____', '34 256 ÷ (9 + 7) = ____', '(356 000 + 125 000) ÷ (12 + 8) = ____']),
    gen: [
      function () { var d = ri(3, 9); return X(ri(21, 199) + ' + ' + ri(12, 99) * d + ' ÷ ' + d + ' = ____'); },
      function () { var d = ri(3, 9); return X(sp(ri(201, 999) * d) + ' ÷ ' + d + ' + ' + sp(ri(1001, 2999)) + ' = ____'); },
      function () { var a = ri(2, 9), b = ri(3, 9); return X(sp(ri(1001, 3999) * (a + b)) + ' ÷ (' + a + ' + ' + b + ') = ____'); },
      function () { var t = pick([10, 20, 25, 40]), a = ri(3, t - 3), s = ri(101, 499) * 1000, p = ri(20, s / 1000 - 20) * 1000; return X('(' + sp(p) + ' + ' + sp(s - p) + ') ÷ (' + a + ' + ' + (t - a) + ') = ____'); }] },

  { id: '1.17', title: bi('Tolak dan Bahagi', 'Subtraction and Division'),
    lesson: { tip: [bi('Bahagi dahulu, kemudian tolak. Jika ada kurungan, kira dalam kurungan dahulu.', 'Divide first, then subtract. If there are brackets, do the brackets first.')],
      ex: [X('300 − 96 ÷ 8 = ____'), X('(300 − 60) ÷ (20 − 8) = ____')] },
    book: exprs('13', '1.17', 'B', ['520 − 152 ÷ 8 = ____', '(820 − 140) ÷ 20 = ____', '(980 − 240) ÷ (35 − 31) = ____', '6 740 ÷ (200 − 180) = ____']),
    gen: [
      function () { var d = ri(3, 9); return X(ri(201, 899) + ' − ' + ri(12, 99) * d + ' ÷ ' + d + ' = ____'); },
      function () { var d = pick([10, 20, 30, 40]), b = ri(11, 29) * 10; return X('(' + sp(ri(5, 20) * d + b) + ' − ' + b + ') ÷ ' + d + ' = ____'); },
      function () { var d = ri(3, 9), c = ri(11, 49), b = ri(101, 399); return X('(' + sp(ri(51, 199) * d + b) + ' − ' + b + ') ÷ (' + (c + d) + ' − ' + c + ') = ____'); },
      function () { var d = pick([10, 20, 30, 40, 50]), c = ri(5, 25) * 10; return X(sp(ri(101, 999) * d) + ' ÷ (' + (c + d) + ' − ' + c + ') = ____'); }] },

  { id: '1.18', title: bi('Selesaikan Masalah', 'Solve the Problems'),
    lesson: { tip: [bi('1. Cari nombor penting. 2. Pilih operasi. 3. Kira. 4. Semak.', '1. Find the important numbers. 2. Choose the operation. 3. Calculate. 4. Check.'),
        bi('"Jumlah" → tambah. "Baki", "berkurang" → tolak. "Berapa hari", "sama banyak" → bahagi.', '"Total" → add. "Balance", "decreased" → subtract. "How many days", "equally" → divide.')],
      ex: [factory(12500, 8, ['biji bola', 'balls'])] },
    book: [
      B('p14-1.18-A1', factory(73670, 9, ['bilah pisau', 'knife blades'])),
      B('p14-1.18-A2', run(['Kedah', 'Selangor', 'Sabah'], [123250, 245128, 148340])),
      B('p14-1.18-A3', fence('Jeremy', 212300, 127125)),
      B('p15-1.18-A4', goods('Rozi', 23456, 359300)),
      B('p15-1.18-A5', sales('Jannah', ['helai tudung', 'hijabs', 'helai'], ['Mei', 'Jun', 'Julai', 'May', 'June', 'July'], 172345, 375, 1670)),
      B('p15-1.18-A6', funds(230000, 50350))],
    gen: [
      function () { var d = ri(4, 12); return factory(ri(1001, Math.floor(99999 / d)) * 10, d, pick([['biji bola', 'balls'], ['batang pensel', 'pencils'], ['buah kerusi', 'chairs'], ['botol air', 'water bottles']])); },
      function () { return run(K.shuffle(STATES).slice(0, 3), steps(0, 0, 3).map(function () { return ri(100000, 299999); })); },
      function () { return fence(pick(PEOPLE), ri(2001, 8999) * 100, ri(100000, 199999)); },
      function () { return goods(pick(PEOPLE), ri(10000, 99999), ri(2001, 8999) * 100); },
      function () { return sales(pick(PEOPLE), pick([['helai tudung', 'hijabs', 'helai'], ['helai baju', 'shirts', 'helai'], ['buah beg', 'bags', 'buah']]), pick([['Mei', 'Jun', 'Julai', 'May', 'June', 'July'], ['Januari', 'Februari', 'Mac', 'January', 'February', 'March']]), ri(100000, 299999), ri(101, 999), ri(1001, 4999)); },
      function () { var t = ri(101, 450) * 2000; return funds(t, ri(1001, t / 20 - 500) * 10); }] }
  ]
});
})();
