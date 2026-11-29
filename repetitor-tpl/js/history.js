(function () {
  var h = R.h, add = R.add, clear = R.clear;
  var E = [
    { key: 'rus', label: 'Древняя Русь', ev: [
      [862, 'Призвание варягов', 'Рюрик приходит княжить в Новгород, начало династии Рюриковичей.'],
      [988, 'Крещение Руси', 'Владимир Святославич принимает христианство из Византии.'],
      [1237, 'Нашествие Батыя', 'Батый начинает поход на Северо‑Восточную Русь, первой пала Рязань.'],
      [1380, 'Куликовская битва', 'Дмитрий Донской разбивает войско Мамая на Куликовом поле.'],
      [1480, 'Стояние на реке Угре', 'Иван III не принимает бой, Ахмат уходит. Конец ордынской зависимости.']] },
    { key: '16-18', label: 'От Грозного до Екатерины', ev: [
      [1547, 'Венчание Ивана IV на царство', 'Иван Грозный первым из московских правителей принимает титул царя.'],
      [1613, 'Избрание Михаила Романова', 'Земский собор выбирает нового царя, Смута заканчивается.'],
      [1703, 'Основание Петербурга', 'Пётр I закладывает Петропавловскую крепость в устье Невы.'],
      [1709, 'Полтавская битва', 'Русская армия разбивает шведов, перелом в Северной войне.'],
      [1773, 'Восстание Пугачёва', 'Начало крупнейшего крестьянского восстания при Екатерине II.']] },
    { key: '19', label: 'XIX век', ev: [
      [1812, 'Отечественная война', 'Наполеон вторгается в Россию, Бородинское сражение.'],
      [1825, 'Восстание декабристов', 'Офицеры выводят полки на Сенатскую площадь в Петербурге.'],
      [1853, 'Начало Крымской войны', 'Война с Турцией, Англией и Францией, оборона Севастополя.'],
      [1861, 'Отмена крепостного права', 'Александр II подписывает манифест об освобождении крестьян.'],
      [1881, 'Гибель Александра II', 'Народовольцы убивают императора в Петербурге.']] },
    { key: '20', label: 'XX век', ev: [
      [1905, 'Кровавое воскресенье', 'Расстрел рабочего шествия, начало Первой русской революции.'],
      [1917, 'Октябрьская революция', 'Большевики берут власть в Петрограде.'],
      [1941, 'Начало Великой Отечественной', 'Германия нападает на СССР 22 июня.'],
      [1961, 'Полёт Гагарина', 'Юрий Гагарин первым в мире летит в космос.'],
      [1991, 'Распад СССР', 'Союз прекращает существование, создаётся СНГ.']] }
  ];
  var done = {};

  R.tools['timeline'] = function (root) {
    var box = h('div');
    var out = h('div');
    function show(set) {
      clear(box); clear(out);
      var order = [];
      var cards = R.shuffle(set.ev);
      var pool = h('div', { class: 'tl-pool' });
      var line = h('ol', { class: 'tl-line' });
      var btn = h('button', { type: 'button', class: 'btn', text: 'Проверить', disabled: true });
      var hint = h('p', { class: 'small', html: 'Нажимайте на события по порядку, от самого раннего. Ошиблись, нажмите на событие в ленте, и оно вернётся.' });
      function draw() {
        clear(pool); clear(line);
        cards.forEach(function (e) {
          if (order.indexOf(e) >= 0) return;
          pool.appendChild(h('button', { type: 'button', class: 'ev', text: e[1], onclick: function () { order.push(e); draw(); } }));
        });
        order.forEach(function (e, i) {
          line.appendChild(h('li', null, h('button', { type: 'button', class: 'ev in', onclick: function () { order.splice(i, 1); draw(); } }, h('span', { class: 'ev-n', text: i + 1 }), e[1])));
        });
        for (var k = order.length; k < set.ev.length; k++) line.appendChild(h('li', { class: 'empty' }, h('span', { class: 'ev-n', text: k + 1 })));
        btn.disabled = order.length < set.ev.length;
      }
      btn.addEventListener('click', function () {
        var right = set.ev.slice().sort(function (a, b) { return a[0] - b[0]; });
        var ok = order.filter(function (e, i) { return e === right[i]; }).length;
        done[set.label] = ok;
        clear(box);
        add(box,
          h('div', { class: 'res-top' }, h('span', { class: 'mark', text: ok + ' из 5' }), h('p', { html: ok === 5 ? 'Все события на своих местах.' : 'На своём месте ' + R.plural(ok, 'событие', 'события', 'событий') + '. Вот верный порядок:' })),
          h('ol', { class: 'tl-res' }, right.map(function (e, i) {
            var was = order.indexOf(e);
            return h('li', { class: was === i ? 'ok' : 'no' }, h('span', { class: 'yr', text: e[0] }),
              h('span', null, h('b', { text: e[1] }), h('small', { text: e[2] }), was !== i ? h('em', { class: 'hand', text: 'у вас было ' + (was + 1) + '-м' }) : null));
          })));
        sendOut();
        R.reveal(box);
      });
      add(box, hint, h('p', { class: 'lbl', text: 'События' }), pool, h('p', { class: 'lbl', text: 'Лента времени' }), line, btn);
      draw();
    }
    function sendOut() {
      clear(out);
      var parts = Object.keys(done).map(function (k) { return k + ': ' + done[k] + ' из 5'; });
      add(out, R.sendBox(R.hello() + ' Проверили хронологию на сайте. ' + parts.join(', ') + '. Хотим записаться на пробное занятие.',
        'Попробуйте другие эпохи, результат добавится в сообщение. Или отправьте как есть.'));
    }
    add(root, R.seg(E.map(function (e) { return { key: e.key, label: e.label, set: e }; }), 'rus', function (k, it) { show(it.set); }, 'wrap'), box, out);
    show(E[0]);
  };

  var TF = [
    ['Конституция РФ обладает высшей юридической силой.', true, 'Право', 'Все законы должны ей соответствовать.'],
    ['Голосовать на выборах в России можно с 16 лет.', false, 'Политика', 'Активное избирательное право наступает с 18 лет.'],
    ['Инфляция означает рост общего уровня цен.', true, 'Экономика', 'На те же деньги можно купить меньше товаров.'],
    ['Президент РФ избирается на 4 года.', false, 'Политика', 'Срок полномочий Президента 6 лет.'],
    ['Когда цена товара растёт, величина спроса на него тоже растёт.', false, 'Экономика', 'По закону спроса при росте цены величина спроса снижается.'],
    ['Государственная Дума является нижней палатой Федерального Собрания.', true, 'Политика', 'Верхняя палата это Совет Федерации.'],
    ['Полная дееспособность по общему правилу наступает с 18 лет.', true, 'Право', 'Раньше, с 16 лет, возможна при эмансипации или вступлении в брак.'],
    ['Налог на доходы физических лиц относится к косвенным налогам.', false, 'Экономика', 'НДФЛ прямой налог: его платят с собственного дохода.']
  ];

  R.tools['soc-tf'] = function (root) {
    var i, ans;
    function start() { i = 0; ans = []; ask(); }
    function ask() {
      clear(root);
      var s = TF[i];
      var expl = h('div', { class: 'tf-ex', hidden: true });
      var next = h('button', { type: 'button', class: 'btn', text: i < TF.length - 1 ? 'Дальше' : 'Итог', hidden: true, onclick: function () { i++; if (i < TF.length) ask(); else res(); } });
      function pick(v, b) {
        if (!expl.hidden) return;
        var ok = v === s[1];
        ans.push({ ok: ok, t: s[2] });
        b.classList.add(ok ? 'right' : 'wrong');
        expl.hidden = false; next.hidden = false;
        add(expl, h('b', { class: ok ? 'tf-ok' : 'tf-no', text: ok ? 'Верно.' : 'Ошибка.' }), ' Утверждение ' + (s[1] ? 'верное' : 'неверное') + '. ' + s[3]);
      }
      var yes = h('button', { type: 'button', class: 'opt', text: 'Верно', onclick: function () { pick(true, yes); } });
      var no = h('button', { type: 'button', class: 'opt', text: 'Неверно', onclick: function () { pick(false, no); } });
      add(root, h('div', { class: 'q-top' }, h('span', { text: 'Вопрос ' + (i + 1) + ' из ' + TF.length }), h('span', { class: 'q-topic', text: s[2] })),
        h('div', { class: 'bar' }, h('i', { style: 'width:' + (i / TF.length * 100) + '%' })),
        h('p', { class: 'q', text: s[0] }), h('div', { class: 'opts two' }, yes, no), expl, next);
    }
    function res() {
      clear(root);
      var ok = ans.filter(function (a) { return a.ok; }).length, g = [];
      ans.forEach(function (a) { if (!a.ok && g.indexOf(a.t) < 0) g.push(a.t); });
      add(root, h('div', { class: 'res-top' }, h('span', { class: 'mark', text: ok + ' из ' + TF.length }),
        h('p', { html: g.length ? 'Повторить: ' + R.low(g).join(', ') + '.' : 'Без ошибок, понятия знаете.' })),
        R.sendBox(R.hello() + ' Прошли вопросы по обществознанию на сайте: ' + ok + ' из ' + TF.length + '.' + (g.length ? ' Ошибки: ' + R.low(g).join(', ') + '.' : '') + ' Хотим записаться на пробное занятие.'),
        h('button', { type: 'button', class: 'link', text: 'Пройти ещё раз', onclick: start }));
    }
    start();
  };

  R.run();
})();
