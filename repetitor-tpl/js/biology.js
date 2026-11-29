(function () {
  var h = R.h, add = R.add, clear = R.clear;
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function list(a) { return a.length < 2 ? a[0] : a.slice(0, -1).join(', ') + ' и ' + a[a.length - 1]; }
  function norm(g) { return g.split('').sort(function (a, b) { return a.toLowerCase() === b.toLowerCase() ? (a < b ? -1 : 1) : a.toLowerCase() < b.toLowerCase() ? -1 : 1; }).join(''); }
  // аллели гена: AA -> [A], Aa -> [A, a]
  function alleles(pair) { return pair[0] === pair[1] ? [pair[0]] : [pair[0], pair[1]]; }

  var MODES = [
    { key: 'mono', label: 'Один признак' },
    { key: 'di', label: 'Два признака' },
    { key: 'sex', label: 'Сцеплено с полом' }
  ];
  var SEX_M = ['XᴴXᴴ', 'XᴴXʰ', 'XʰXʰ'], SEX_F = ['XᴴY', 'XʰY'];

  function pheno(mode, g) {
    if (mode === 'sex') {
      var son = g.indexOf('Y') >= 0, sick = son ? g.indexOf('Xʰ') >= 0 : g === 'XʰXʰ';
      return son ? (sick ? 'сын с гемофилией' : 'здоровый сын') : (sick ? 'дочь с гемофилией' : g === 'XᴴXʰ' ? 'здоровая дочь, носитель' : 'здоровая дочь');
    }
    var a = /A/.test(g) ? 'жёлтые' : 'зелёные';
    if (mode === 'mono') return a;
    return a + ', ' + (/B/.test(g) ? 'гладкие' : 'морщинистые');
  }
  function gametes(mode, g) {
    if (mode === 'sex') return g === 'XᴴXᴴ' ? ['Xᴴ'] : g === 'XʰXʰ' ? ['Xʰ'] : g === 'XᴴXʰ' ? ['Xᴴ', 'Xʰ'] : [g.slice(0, 2), 'Y'];
    if (mode === 'mono') return alleles(g);
    var A = alleles(g.slice(0, 2)), B = alleles(g.slice(2));
    var out = []; A.forEach(function (a) { B.forEach(function (b) { out.push(a + b); }); }); return out;
  }
  function child(mode, x, y) {
    if (mode === 'sex') { return y === 'Y' ? x + 'Y' : (x === 'Xʰ' && y === 'Xᴴ' ? 'XᴴXʰ' : x + y); }
    if (mode === 'mono') return norm(x + y);
    return norm(x[0] + y[0]) + norm(x[1] + y[1]);
  }
  function ratio(list) {
    var cnt = {}, keys = [];
    list.forEach(function (k) { if (!(k in cnt)) { cnt[k] = 0; keys.push(k); } cnt[k]++; });
    var g = keys.reduce(function (a, k) { return gcd(a, cnt[k]); }, 0);
    return keys.map(function (k) { return [k, cnt[k] / g]; });
  }

  var PH_COL = {};
  R.tools['punnett'] = function (root) {
    var mode = 'mono', p1 = 'Aa', p2 = 'Aa';
    var sel = h('div'), grid = h('div', { class: 'pn-wrap' }), sum = h('div', { class: 'pn-sum' });
    function opts(m, who) {
      if (m === 'sex') return who === 1 ? SEX_M : SEX_F;
      if (m === 'mono') return ['AA', 'Aa', 'aa'];
      var o = []; ['AA', 'Aa', 'aa'].forEach(function (a) { ['BB', 'Bb', 'bb'].forEach(function (b) { o.push(a + b); }); }); return o;
    }
    function setMode(m) {
      mode = m;
      p1 = m === 'sex' ? 'XᴴXʰ' : m === 'mono' ? 'Aa' : 'AaBb';
      p2 = m === 'sex' ? 'XᴴY' : m === 'mono' ? 'Aa' : 'AaBb';
      PH_COL = {};
      clear(sel);
      var n1 = m === 'sex' ? 'Мать' : 'Родитель 1', n2 = m === 'sex' ? 'Отец' : 'Родитель 2';
      add(sel,
        m === 'sex' ? h('p', { class: 'small', html: 'Гемофилия: ген h в X‑хромосоме, рецессивный. Xᴴ норма, Xʰ гемофилия.' }) :
          h('p', { class: 'small', html: 'Горох Менделя: A жёлтые семена, a зелёные' + (m === 'di' ? ', B гладкие, b морщинистые.' : '.') }),
        h('p', { class: 'lbl', text: n1 }), R.seg(opts(m, 1).map(function (g) { return { key: g, label: g }; }), p1, function (k) { p1 = k; draw(); }, 'wrap mono-f'),
        h('p', { class: 'lbl', text: n2 }), R.seg(opts(m, 2).map(function (g) { return { key: g, label: g }; }), p2, function (k) { p2 = k; draw(); }, 'wrap mono-f'));
      draw();
    }
    function draw() {
      var G1 = gametes(mode, p1), G2 = gametes(mode, p2), kids = [];
      clear(grid); clear(sum);
      var t = h('table', { class: 'pn' + (G1.length * G2.length > 8 ? ' big' : '') });
      t.appendChild(h('tr', null, h('th', { class: 'corner', html: '<span>' + (mode === 'sex' ? '♀' : 'P1') + '</span><span>' + (mode === 'sex' ? '♂' : 'P2') + '</span>' }), G2.map(function (g) { return h('th', { text: g }); })));
      G1.forEach(function (a) {
        t.appendChild(h('tr', null, h('th', { text: a }), G2.map(function (b) {
          var c = child(mode, a, b), ph = pheno(mode, c);
          kids.push(c);
          if (!(ph in PH_COL)) PH_COL[ph] = Object.keys(PH_COL).length;
          return h('td', { class: 'ph' + PH_COL[ph], title: ph, text: c });
        })));
      });
      add(grid, h('p', { class: 'small', html: 'Гаметы: ' + (mode === 'sex' ? 'мать' : 'первый родитель') + ' даёт ' + list(G1) + ', ' + (mode === 'sex' ? 'отец' : 'второй') + ' даёт ' + list(G2) + '.' }), t);
      var rg = ratio(kids), rp = ratio(kids.map(function (k) { return pheno(mode, k); }));
      add(sum,
        h('p', null, h('b', { text: 'По генотипу: ' }), rg.map(function (x) { return x[1] + ' ' + x[0]; }).join(' : ')),
        h('p', null, h('b', { text: 'По фенотипу: ' }), rp.map(function (x) { return x[1] + ' ' + x[0]; }).join(' : ')),
        h('div', { class: 'pn-leg' }, rp.map(function (x) { return h('span', { class: 'ph' + PH_COL[x[0]], text: x[0] }); })));
    }
    add(root, R.seg(MODES, 'mono', function (k) { setMode(k); }, 'wrap'), sel, grid, sum);
    setMode('mono');
  };

  R.tools['bio-topics'] = function (root) {
    R.topics(root, { classes: ['6 и 7 класс', '8 класс', '9 класс, ОГЭ', '10 класс', '11 класс, ЕГЭ'],
      topics: ['Генетика', 'Клетка и обмен веществ', 'Ботаника', 'Зоология', 'Анатомия человека', 'Эволюция и экология', 'Задачи с развёрнутым ответом'],
      tail: 'Хотим записаться на пробное занятие.' });
  };

  R.run();
})();
