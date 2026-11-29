(function () {
  var h = R.h, add = R.add, clear = R.clear;
  var GOALS = [
    { key: 'school', label: 'Школа и оценки', p: [
      ['На занятиях', 'Грамматика по школьной программе, разбор домашки, чтение и пересказ. Объясняю то, что в классе прошли слишком быстро.'],
      ['Дома', '15 минут в день: слова и короткие задания, без многочасовой домашки.'],
      ['Через три месяца', 'Уверенные четвёрки и пятёрки, ребёнок не боится отвечать у доски.']] },
    { key: 'exam', label: 'ОГЭ и ЕГЭ', p: [
      ['На занятиях', 'Все разделы экзамена: аудирование, чтение, грамматика, письмо и устная часть. Пишем по критериям, с которыми проверяют на экзамене.'],
      ['Дома', 'Один раздел в неделю на время, письмо или эссе на проверку.'],
      ['Через три месяца', 'Формат экзамена знаком, письмо и эссе без потери баллов на структуре.']] },
    { key: 'talk', label: 'Разговорный', p: [
      ['На занятиях', 'Большую часть времени говорите вы. Разбираем ошибки, учим фразы, которые нужны в жизни.'],
      ['Дома', 'Короткие видео и подкасты по вашим интересам, голосовые сообщения на английском.'],
      ['Через три месяца', 'Говорите медленно, но без страха, и понимаете собеседника.']] },
    { key: 'work', label: 'Для работы', p: [
      ['На занятиях', 'Переписка, созвоны, рассказ о себе и проекте, лексика вашей сферы.'],
      ['Дома', 'Письма и сообщения, которые реально нужны на работе, я их проверяю.'],
      ['Через три месяца', 'Пишете письма без переводчика и спокойно держитесь на созвоне.']] },
    { key: 'kids', label: 'Ребёнок от 7 до 10 лет', p: [
      ['На занятиях', 'Игры, песни, короткие истории. Первые фразы и чтение простых слов.'],
      ['Дома', '10 минут в день: мультфильм или песня на английском.'],
      ['Через три месяца', 'Читает простые слова, отвечает на простые вопросы и любит занятия.']] }
  ];
  var goal = null;

  var Q = [
    { t: 'A1', q: 'She ___ a teacher.', a: ['is', 'are', 'am', 'be'] },
    { t: 'A1', q: 'I ___ coffee in the morning.', a: ['drink', 'drinks', 'drinking', 'am drink'] },
    { t: 'A1, на слух', say: 'I have two brothers and one sister.', q: 'Послушайте. How many brothers does the speaker have?', a: ['two', 'one', 'three', 'none'] },
    { t: 'A2', q: 'Yesterday we ___ to the cinema.', a: ['went', 'go', 'gone', 'going'] },
    { t: 'A2', q: 'This bag is ___ than that one.', a: ['cheaper', 'more cheap', 'cheapest', 'the cheaper'] },
    { t: 'A2', q: 'There isn’t ___ milk in the fridge.', a: ['any', 'some', 'no', 'a'] },
    { t: 'B1', q: 'I ___ here since 2019.', a: ['have lived', 'live', 'am living', 'lived'] },
    { t: 'B1', q: 'If it rains tomorrow, we ___ at home.', a: ['will stay', 'stay', 'would stay', 'stayed'] },
    { t: 'B1, на слух', say: 'Sorry, I can’t come on Friday, I’m working late. How about Saturday morning?', q: 'Послушайте. When does the speaker suggest meeting?', a: ['on Saturday morning', 'on Friday evening', 'on Saturday evening', 'on Sunday'] },
    { t: 'B2', q: 'The report ___ by the time the meeting started.', a: ['had been finished', 'has been finished', 'was finishing', 'would finish'] },
    { t: 'B2', q: 'I wish I ___ more time to travel last year.', a: ['had had', 'have', 'would have', 'had'] },
    { t: 'B2', q: 'They decided to ___ the meeting until next week.', a: ['put off', 'put up', 'put out', 'put on'] }
  ];
  var LV = [
    ['A1', 'Понимаете простые фразы и знаете базовые слова. Начнём с основ грамматики и первых разговоров.'],
    ['A2', 'Объясняетесь в простых ситуациях. Дальше времена, связная речь и понимание на слух.'],
    ['B1', 'Свободно говорите на знакомые темы. Дальше сложная грамматика, новая лексика и беглость.'],
    ['B2', 'Уверенный уровень. Работаем над точностью, экзаменом или профессиональной лексикой.']
  ];

  R.tools['en-test'] = function (root) {
    R.quiz(root, { levels: [{ key: 'all', label: 'тест', qs: Q }], unit: 'Вопрос',
      intro: '<p>12 вопросов от простых к сложным, два из них на слух. Включите звук. Если не знаете ответ, нажмите «Не знаю», так результат будет точнее.</p>',
      startText: 'Начать тест',
      done: function (el, lv, ans, again) {
        var ok = ans.filter(function (a) { return a.ok; }).length;
        var li = ok <= 3 ? 0 : ok <= 6 ? 1 : ok <= 9 ? 2 : 3;
        var by = ['A1', 'A2', 'B1', 'B2'].map(function (l) {
          var g = ans.filter(function (a) { return a.q.t.indexOf(l) === 0; });
          return [l, g.filter(function (a) { return a.ok; }).length, g.length];
        });
        var listen = ans.filter(function (a) { return a.q.say; });
        var gl = goal ? GOALS.filter(function (g) { return g.key === goal; })[0].label : '';
        var msg = R.hello() + ' Прошли тест на сайте: ' + ok + ' из 12, уровень примерно ' + LV[li][0] + '.' +
          ' На слух: ' + listen.filter(function (a) { return a.ok; }).length + ' из ' + listen.length + '.' +
          (gl ? ' Цель: ' + gl.toLowerCase() + '.' : '') + ' Хочу записаться на пробное занятие.';
        add(el,
          h('div', { class: 'res-top' }, h('span', { class: 'mark', text: LV[li][0] }), h('p', { html: 'Примерно ваш уровень. ' + LV[li][1] })),
          h('div', { class: 'lv' }, by.map(function (b) {
            return h('div', { class: 'lv-i' + (b[1] >= 2 ? ' ok' : '') }, h('b', { text: b[0] }), h('span', { text: b[1] + ' из ' + b[2] }));
          })),
          h('p', { class: 'small', html: 'Точный уровень и слабые места определю на пробном занятии, там же поговорим вслух.' }),
          goal ? null : h('p', { class: 'small', html: 'Выберите цель в блоке ниже, и она добавится в сообщение.' }),
          R.sendBox(msg),
          h('button', { type: 'button', class: 'link', text: 'Пройти ещё раз', onclick: again }));
        el._msgGoal = function (g) {
          var ta = el.querySelector('.send-txt'); if (!ta) return;
          ta.value = ta.value.replace(/ Цель: [^.]*\./, '').replace(' Хочу записаться', ' Цель: ' + g.toLowerCase() + '. Хочу записаться');
        };
      } });
  };

  R.tools['en-goal'] = function (root) {
    var out = h('div', { class: 'prog' });
    function show(g) {
      clear(out);
      add(out, g.p.map(function (r) { return h('div', { class: 'prog-r' }, h('b', { text: r[0] }), h('p', { html: r[1] })); }));
    }
    add(root, R.seg(GOALS, null, function (k, g) {
      goal = k; show(g);
      var t = document.querySelector('[data-tool="en-test"]');
      if (t && t._msgGoal) t._msgGoal(g.label);
    }, 'wrap'), out);
    add(out, h('p', { class: 'small', text: 'Выберите цель, и я покажу, как будут устроены занятия.' }));
  };

  R.run();
})();
