(function () {
  var h = R.h, add = R.add, clear = R.clear;
  // o: варианты, первый верный; ins: что вставить в слово (если отличается от подписи)
  var W = [
    { w: 'пр_красный', o: ['е', 'и'], t: 'Приставки пре и при', r: 'Пре‑ здесь значит «очень»: прекрасный, то есть очень красивый.' },
    { w: 'пр_ехать', o: ['и', 'е'], t: 'Приставки пре и при', r: 'При‑ значит приближение: приехать, пришить, пристроить.' },
    { w: 'р_стение', o: ['а', 'о'], t: 'Чередование в корне', r: 'Перед ст и щ в корне раст/рос пишем а: растение, выращивать. Исключения: росток, Ростов, отрасль.' },
    { w: 'к_снуться', o: ['о', 'а'], t: 'Чередование в корне', r: 'Кас/кос: если после корня суффикс а, пишем а (касаться), если нет, пишем о (коснуться).' },
    { w: 'ц_рк', o: ['и', 'ы'], t: 'Буквы после ц', r: 'После ц в корне пишем и: цирк, цифра. Исключения: цыган, на цыпочках, цыплёнок, цыц.' },
    { w: 'ж_лтый', o: ['ё', 'о'], t: 'Гласные после шипящих', r: 'Под ударом после шипящих в корне пишем ё, если есть слово с е: жёлтый, желтеть.' },
    { w: 'со_нце', o: ['л', 'без л'], ins: ['л', ''], t: 'Непроизносимые согласные', r: 'Подбираем слово, где согласная слышна: солнце, солнышко.' },
    { w: 'ра_каз', o: ['сс', 'с'], t: 'Приставки на з и с', r: 'Приставка рас‑ и корень сказ: рас + сказ, поэтому две с.' },
    { w: 'деревя_ый', o: ['нн', 'н'], t: 'Н и нн', r: 'Стеклянный, оловянный, деревянный пишем с нн. Это исключения.' },
    { w: 'не_навидеть', o: ['слитно', 'раздельно'], ins: ['', ' '], t: 'Не с глаголами', r: 'Без не это слово не употребляется, поэтому слитно: ненавидеть, негодовать.' },
    { w: 'об_ём', o: ['ъ', 'ь'], t: 'Разделительные ъ и ь', r: 'После приставки на согласную перед е, ё, ю, я пишем ъ: объём, подъезд.' },
    { w: 'тиш_', o: ['ь', 'без ь'], ins: ['ь', ''], t: 'Ь после шипящих', r: 'У существительных женского рода после шипящих на конце пишем ь: тишь, ночь, мышь.' }
  ];
  function ins(w, k) { return w.ins ? w.ins[k] : w.o[k]; }

  R.tools['ru-dict'] = function (root) {
    var pick, rows;
    function start() {
      pick = W.map(function () { return -1; });
      clear(root);
      var list = h('ol', { class: 'dict' });
      rows = W.map(function (w, i) {
        var parts = w.w.split('_');
        var gap = h('span', { class: 'gap', text: ' ' });
        var opts = R.seg(R.shuffle(w.o.map(function (o, k) { return { key: k, label: o }; })), -1, function (k) {
          pick[i] = k; gap.textContent = ins(w, k) || '·'; gap.classList.add('set'); left();
        }, 'mini');
        var li = h('li', { class: 'd-row' }, h('span', { class: 'd-w' }, parts[0], gap, parts[1]), opts);
        list.appendChild(li);
        return { li: li, gap: gap, opts: opts };
      });
      var btn = h('button', { type: 'button', class: 'btn', text: 'Проверить', onclick: check });
      var cnt = h('span', { class: 'small' });
      function left() { var n = pick.filter(function (p) { return p < 0; }).length; cnt.textContent = n ? 'Осталось ' + R.plural(n, 'слово', 'слова', 'слов') : 'Все слова заполнены'; }
      left();
      add(root, h('p', { class: 'q-pick', html: 'Выберите пропущенную букву в каждом слове. Сомневаетесь, выбирайте как чувствуете: так результат будет честнее.' }),
        list, h('div', { class: 'd-ctl' }, btn, cnt));
    }
    function check() {
      var bad = [], topics = [];
      W.forEach(function (w, i) {
        var r = rows[i], ok = pick[i] === 0;
        r.opts.remove();
        r.li.classList.add(ok ? 'ok' : 'no');
        if (ok) r.gap.textContent = ins(w, 0);
        if (!ok) {
          bad.push(w);
          if (topics.indexOf(w.t) < 0) topics.push(w.t);
          r.gap.className = 'gap fix';
          r.gap.innerHTML = '<s>' + (pick[i] < 0 ? '_' : (ins(w, pick[i]) || '·')) + '</s><em>' + (ins(w, 0) || 'слитно') + '</em>';
          r.li.appendChild(h('p', { class: 'rule', html: '<b>' + w.t + '.</b> ' + w.r }));
        }
      });
      var ok = W.length - bad.length;
      root.querySelector('.d-ctl').remove();
      root.querySelector('.q-pick').remove();
      var msg = R.hello() + ' Написали диктант на сайте: верно ' + ok + ' из ' + W.length + '.' +
        (topics.length ? ' Ошибки: ' + R.low(topics).join(', ') + '.' : ' Без ошибок.') + ' Хотим записаться на пробное занятие.';
      root.insertBefore(h('div', { class: 'res-top' }, h('span', { class: 'mark', text: ok + ' из ' + W.length }),
        h('p', { html: !bad.length ? 'Ни одной ошибки, отличная грамотность.' : 'Ошибки исправлены красной ручкой, под каждой правило. ' + (bad.length > 3 ? 'С этих тем и начнём.' : 'Немного, но правила стоит повторить.') })), root.firstChild);
      add(root, R.sendBox(msg), h('button', { type: 'button', class: 'link', text: 'Написать ещё раз', onclick: start }));
      R.reveal(root.closest('.panel'));
    }
    start();
  };

  R.tools['ru-essay'] = function (root) {
    var K = [
      { key: 'Сочинение ОГЭ', label: 'Сочинение ОГЭ' },
      { key: 'Сочинение ЕГЭ', label: 'Сочинение ЕГЭ' },
      { key: 'Итоговое сочинение', label: 'Итоговое сочинение' },
      { key: 'Изложение', label: 'Изложение' },
      { key: 'Школьное сочинение', label: 'Школьное сочинение' }
    ];
    var out = h('div');
    function msg(k) { return R.hello() + ' Хочу прислать на проверку ' + (k === 'Изложение' ? 'изложение' : k.toLowerCase()) + ', сейчас отправлю фото.'; }
    add(root,
      h('div', { class: 'checks' },
        h('p', { html: '<b>Ошибки на полях.</b> Подчёркиваю, пишу правило и как исправить.' }),
        h('p', { html: '<b>Баллы по критериям.</b> Считаю так, как будут проверять на экзамене.' }),
        h('p', { html: '<b>Что исправить первым.</b> Две‑три вещи, которые дадут больше всего баллов.' })),
      h('p', { class: 'lbl', text: 'Что пришлёте' }),
      R.seg(K, 'Сочинение ОГЭ', function (k) { clear(out); add(out, R.sendBox(msg(k), 'Сфотографируйте работу и отправьте вместе с этим сообщением.')); }, 'wrap'),
      out);
    add(out, R.sendBox(msg('Сочинение ОГЭ'), 'Сфотографируйте работу и отправьте вместе с этим сообщением.'));
  };

  R.run();
})();
