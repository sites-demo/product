(function () {
  var h = R.h, add = R.add, clear = R.clear, S = R.S;
  var SUBJ = ['Математика', 'Русский язык', 'Обществознание', 'Английский', 'Физика', 'Химия', 'Биология', 'История', 'Информатика', 'Литература', 'География'];
  var LEV = ['много пробелов', 'средне', 'уверенно'], GOAL = ['сдать', 'хороший результат', 'максимум'];
  var PH = [
    ['diag', 'Диагностика', 'Пробный вариант и разбор: где теряются баллы.'],
    ['base', 'База и пробелы', 'Закрываем темы, на которых теряются простые баллы.'],
    ['hard', 'Сложные задания', 'Задания с развёрнутым ответом и оформление по критериям.'],
    ['mock', 'Пробники и разбор', 'Вариант на время раз в неделю и разбор каждой ошибки.'],
    ['rev', 'Повторение', 'Слабые темы по списку ошибок, спокойный режим перед экзаменом.']
  ];

  R.tools['plan'] = function (root) {
    var st = { exam: 'ЕГЭ', subj: 'Математика', months: 6, lev: 1, goal: 1, week: 2 };
    var out = h('div', { class: 'plan-out', 'aria-live': 'polite' });
    var sel = h('select', { class: 'sel', 'aria-label': 'Предмет' }, SUBJ.map(function (s) { return h('option', { value: s, text: s }); }));
    sel.addEventListener('change', function () { st.subj = sel.value; draw(); });
    var mo = h('output', { class: 'mo' });
    var rng = h('input', { type: 'range', min: 1, max: 9, step: 1, value: st.months, 'aria-label': 'Месяцев до экзамена' });
    rng.addEventListener('input', function () { st.months = +rng.value; draw(); });
    function draw() {
      mo.textContent = R.plural(st.months, 'месяц', 'месяца', 'месяцев');
      var W = st.months * 4;
      var p = { base: [0.45, 0.3, 0.15][st.lev], hard: [0.1, 0.25, 0.4][st.goal], mock: 0.25 };
      p.rev = Math.max(0.1, 1 - p.base - p.hard - p.mock);
      var sum = p.base + p.hard + p.mock + p.rev, rest = W - 1, wk = { diag: 1 }, used = 0;
      ['base', 'hard', 'mock'].forEach(function (k) { wk[k] = Math.round(rest * p[k] / sum); used += wk[k]; });
      wk.rev = Math.max(0, rest - used);
      var at = 0, seg = [];
      PH.forEach(function (ph) { if (wk[ph[0]] > 0) { seg.push({ ph: ph, s: at, e: at + wk[ph[0]] }); at += wk[ph[0]]; } });
      var lessons = Math.round(st.months * 4.3 * st.week);
      var need = Math.round([60, 40, 25][st.lev] * [0.7, 1, 1.4][st.goal]);
      var warn = '';
      if (lessons < need * 0.75) {
        var n = Math.ceil(need / (st.months * 4.3));
        warn = n <= 3 && n > st.week ? 'Времени впритык. Чтобы успеть спокойно, лучше ' + R.plural(n, 'занятие', 'занятия', 'занятий') + ' в неделю.' :
          'Времени мало. Сосредоточимся на заданиях, которые дают больше всего баллов.';
      } else if (lessons > need * 1.6) warn = 'Времени с запасом, можно заниматься в спокойном темпе.';
      clear(out);
      add(out,
        h('div', { class: 'res-top' }, h('span', { class: 'mark', text: lessons }), h('p', { html: 'Примерно столько занятий до экзамена. ' + warn })),
        h('div', { class: 'plan-bar', 'aria-hidden': 'true' }, seg.map(function (x, i) { return h('i', { class: 'p' + i, style: 'flex:' + (x.e - x.s) }); })),
        h('ol', { class: 'plan-m' }, Array.apply(null, Array(st.months)).map(function (_, m) {
          var a = m * 4, b = a + 4;
          var in_ = seg.filter(function (x) { return x.s < b && x.e > a; });
          return h('li', null, h('b', { text: (m + 1) + ' месяц' }), h('span', null, in_.map(function (x) {
            var first = x.s >= a;
            return h('span', { class: 'phase p' + seg.indexOf(x) }, h('em', { text: x.ph[1] }), h('small', { html: first ? x.ph[2] : 'Продолжаем' }));
          })));
        })),
        S.price ? h('p', { class: 'small', html: 'По деньгам: около ' + (Math.round(st.week * 4.3 * S.price / 100) * 100).toLocaleString('ru-RU') + ' ₽ в месяц при ' + R.plural(st.week, 'занятии', 'занятиях', 'занятиях').replace(/^1 занятии/, 'одном занятии') + ' в неделю.' }) : null,
        R.sendBox(R.hello() + ' Составили план на сайте: ' + st.exam + ', ' + st.subj.toLowerCase() + ', до экзамена ' + R.plural(st.months, 'месяц', 'месяца', 'месяцев').replace(' ', ' ') +
          ', сейчас ' + LEV[st.lev] + ', цель: ' + GOAL[st.goal] + ', ' + R.plural(st.week, 'занятие', 'занятия', 'занятия').replace(' ', ' ') + ' в неделю. Хотим записаться на пробное занятие.',
          'Отправьте план мне, на пробном уточним его по результатам диагностики.'));
    }
    add(root,
      h('div', { class: 'plan-in' },
        h('div', null, h('p', { class: 'lbl', text: 'Экзамен' }), R.seg([{ key: 'ОГЭ', label: 'ОГЭ, 9 класс' }, { key: 'ЕГЭ', label: 'ЕГЭ, 11 класс' }], 'ЕГЭ', function (k) { st.exam = k; draw(); })),
        h('div', null, h('p', { class: 'lbl', text: 'Предмет' }), sel),
        h('div', { class: 'full' }, h('p', { class: 'lbl' }, 'До экзамена ', mo), rng),
        h('div', null, h('p', { class: 'lbl', text: 'Как сейчас с предметом' }), R.seg(LEV.map(function (l, i) { return { key: i, label: l[0].toUpperCase() + l.slice(1) }; }), 1, function (k) { st.lev = k; draw(); }, 'wrap')),
        h('div', null, h('p', { class: 'lbl', text: 'Цель' }), R.seg(GOAL.map(function (l, i) { return { key: i, label: l[0].toUpperCase() + l.slice(1) }; }), 1, function (k) { st.goal = k; draw(); }, 'wrap')),
        h('div', null, h('p', { class: 'lbl', text: 'Занятий в неделю' }), R.seg([1, 2, 3].map(function (n) { return { key: n, label: String(n) }; }), 2, function (k) { st.week = k; draw(); }))),
      out);
    draw();
  };

  R.tools['lesson'] = function (root) {
    var P = [[10, 'Домашка и ошибки', 'Разбираем, что не получилось дома.'], [25, 'Новый тип заданий', 'Объясняю на примерах из настоящих вариантов.'],
      [20, 'Решаем на время', 'Как на экзамене, с таймером и бланком.'], [5, 'План и домашка', 'Записываем, что делать до следующего раза.']];
    add(root,
      h('div', { class: 'ls-bar', 'aria-hidden': 'true' }, P.map(function (p, i) { return h('i', { class: 'p' + i, style: 'flex:' + p[0] }, p[0] >= 10 ? p[0] + ' мин' : ''); })),
      h('ol', { class: 'ls' }, P.map(function (p, i) { return h('li', null, h('b', { class: 'p' + i, text: p[0] + ' мин' }), h('span', null, h('em', { text: p[1] }), h('small', { html: p[2] }))); })),
      h('p', { class: 'small', html: 'Раз в две недели пробник в формате экзамена. После него пишу родителям, сколько баллов и что подтянуть.' }));
  };

  R.run();
})();
