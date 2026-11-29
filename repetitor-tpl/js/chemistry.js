(function () {
  var h = R.h, add = R.add, clear = R.clear;
  // Относительные атомные массы, округлённые как в школьных задачах
  var AR = { H: 1, He: 4, Li: 7, Be: 9, B: 11, C: 12, N: 14, O: 16, F: 19, Ne: 20, Na: 23, Mg: 24, Al: 27, Si: 28, P: 31, S: 32, Cl: 35.5, Ar: 40,
    K: 39, Ca: 40, Cr: 52, Mn: 55, Fe: 56, Cu: 64, Zn: 65, Br: 80, Ag: 108, I: 127, Ba: 137, Pb: 207 };
  var NUM = { H: 1, He: 2, Li: 3, Be: 4, B: 5, C: 6, N: 7, O: 8, F: 9, Ne: 10, Na: 11, Mg: 12, Al: 13, Si: 14, P: 15, S: 16, Cl: 17, Ar: 18,
    K: 19, Ca: 20, Cr: 24, Mn: 25, Fe: 26, Cu: 29, Zn: 30, Br: 35, Ag: 47, I: 53, Ba: 56, Pb: 82 };
  var KEYS = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca', 'Mn', 'Fe', 'Cu', 'Zn', 'Br', 'Ag', 'I', 'Ba'];
  var EX = ['H2SO4', 'Ca(OH)2', 'Al2(SO4)3', 'CuSO4·5H2O', 'C6H12O6'];

  function parse(f) {
    var i = 0;
    f = f.replace(/\s+/g, '').replace(/[*.•]/g, '·');
    function num() { var s = ''; while (i < f.length && /\d/.test(f[i])) s += f[i++]; return s ? parseInt(s, 10) : 1; }
    function group(depth) {
      var m = {};
      function put(g, k) { for (var e in g) m[e] = (m[e] || 0) + g[e] * k; }
      while (i < f.length) {
        var c = f[i];
        if (c === '(') { i++; var g = group(depth + 1); if (f[i] !== ')') throw 'Не закрыта скобка'; i++; put(g, num()); }
        else if (c === ')') { if (!depth) throw 'Лишняя скобка'; break; }
        else if (c === '·') { i++; var k = num(); put(group(depth), k); }
        else if (/[A-Z]/.test(c)) {
          var el = c; i++;
          if (i < f.length && /[a-z]/.test(f[i])) el += f[i++];
          if (!(el in AR)) throw 'Не знаю элемент ' + el;
          var o = {}; o[el] = 1; put(o, num());
        }
        else if (/[a-z]/.test(c)) throw 'Символ элемента пишется с заглавной буквы';
        else throw 'Непонятный символ ' + c;
      }
      return m;
    }
    if (!f) throw 'Введите формулу';
    if (/^\d/.test(f)) throw 'Формула начинается с элемента, без коэффициента';
    var m = group(0);
    if (!Object.keys(m).length) throw 'Введите формулу';
    return m;
  }
  function pretty(f) { return f.replace(/(\d+)/g, function (d, x, p, s) { return s[p - 1] === '·' ? d : '<sub>' + d + '</sub>'; }); }
  function n2(x) { return String(Math.round(x * 10) / 10).replace('.', ','); }

  R.tools['molar'] = function (root) {
    var inp = h('input', { class: 'f-in', type: 'text', value: 'H2SO4', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Формула вещества' });
    var out = h('div', { class: 'f-out', 'aria-live': 'polite' });
    function calc() {
      clear(out);
      var f = inp.value.trim();
      var m;
      try { m = parse(f); } catch (e) { add(out, h('p', { class: 'f-err', text: e })); return; }
      var els = Object.keys(m), M = 0;
      els.forEach(function (e) { M += m[e] * AR[e]; });
      var sum = els.map(function (e) { return (m[e] > 1 ? m[e] + ' · ' : '') + 'Ar(' + e + ')'; }).join(' + ');
      var vals = els.map(function (e) { return (m[e] > 1 ? m[e] + ' · ' : '') + n2(AR[e]); }).join(' + ');
      add(out,
        h('p', { class: 'f-line', html: 'M(' + pretty(f) + ') = ' + sum }),
        h('p', { class: 'f-line', html: '= ' + vals + ' = <b>' + n2(M) + ' г/моль</b>' }),
        h('div', { class: 'f-scroll' }, h('table', { class: 'f-tab' },
          h('thead', null, h('tr', null, ['Элемент', 'Атомов', 'Ar', 'Масса', 'Доля ω'].map(function (t) { return h('th', { text: t }); }))),
          h('tbody', null, els.map(function (e) {
            return h('tr', null, h('td', { text: e }), h('td', { text: m[e] }), h('td', { text: n2(AR[e]) }), h('td', { text: n2(m[e] * AR[e]) }), h('td', { text: n2(m[e] * AR[e] / M * 100) + '%' }));
          })))),
        h('p', { class: 'hand', html: 'Массовая доля: масса элемента делится на M и умножается на 100%' }));
    }
    function put(s) {
      var a = inp.selectionStart == null ? inp.value.length : inp.selectionStart, b = inp.selectionEnd == null ? a : inp.selectionEnd;
      if (s === '⌫') { if (a === b && a > 0) a--; inp.value = inp.value.slice(0, a) + inp.value.slice(b); inp.setSelectionRange && inp.setSelectionRange(a, a); }
      else { inp.value = inp.value.slice(0, a) + s + inp.value.slice(b); var p = a + s.length; inp.setSelectionRange && inp.setSelectionRange(p, p); }
      calc();
    }
    inp.addEventListener('input', calc);
    var table = h('div', { class: 'pt' }, KEYS.map(function (e) {
      return h('button', { type: 'button', class: 'el', onclick: function () { put(e); } }, h('small', { text: NUM[e] }), h('b', { text: e }), h('i', { text: n2(AR[e]) }));
    }));
    var digits = h('div', { class: 'digits' }, '2 3 4 5 6 7 8 9 ( ) · ⌫'.split(' ').map(function (d) {
      return h('button', { type: 'button', text: d, 'aria-label': d === '⌫' ? 'Стереть' : d, onclick: function () { put(d); } });
    }));
    add(root,
      h('div', { class: 'f-row' }, inp, h('button', { type: 'button', class: 'btn ghost sm', text: 'Очистить', onclick: function () { inp.value = ''; calc(); inp.focus(); } })),
      h('div', { class: 'chips' }, EX.map(function (x) { return h('button', { type: 'button', html: pretty(x), onclick: function () { inp.value = x; calc(); } }); })),
      out,
      h('details', { class: 'keys' }, h('summary', { text: 'Таблица элементов для ввода' }), table, digits));
    calc();
  };

  R.tools['chem-topics'] = function (root) {
    R.topics(root, { classes: ['8 класс', '9 класс, ОГЭ', '10 класс', '11 класс, ЕГЭ'],
      topics: ['Расчётные задачи', 'Уравнения реакций', 'Окислительно-восстановительные реакции', 'Электролиты и ионные уравнения', 'Классы неорганических веществ', 'Органика', 'Цепочки превращений'],
      tail: 'Хотим записаться на пробное занятие.' });
  };

  R.run();
})();
