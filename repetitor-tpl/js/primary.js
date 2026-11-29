(function () {
  var h = R.h, add = R.add, clear = R.clear;
  var T = [
    { key: 1, label: '1 класс', norm: [30, 40], title: 'Лиса и ёж',
      text: 'Жила в лесу лиса. Утром она пошла к реке. У реки сидел ёж. Лиса хотела схватить ежа. Ёж свернулся в клубок. Лиса уколола нос и убежала. А ёж пошёл домой. Дома его ждали ежата. Он принёс им грибы и яблоко. Ежата были рады. Вечером они долго пили чай с мамой и папой.' },
    { key: 2, label: '2 класс', norm: [50, 60], title: 'Скворечник',
      text: 'Весной Миша и папа сделали скворечник. Папа выпилил доски, а Миша забивал гвозди. Скворечник получился крепкий и красивый. Они повесили его на старую берёзу у дома. Несколько дней домик стоял пустой. Миша каждое утро смотрел в окно. Однажды он увидел пару скворцов. Птицы осмотрели домик и стали носить туда сухую траву. Скоро в скворечнике запищали птенцы. Родители летали за едой с утра до вечера. Миша радовался, что у птиц появился свой дом. Осенью скворцы улетели на юг, но весной вернулись снова.' },
    { key: 3, label: '3 класс', norm: [70, 80], title: 'Первый снег',
      text: 'Ночью выпал первый снег. Утром Катя открыла глаза и не узнала двор. Крыши, скамейки и машины стали белыми, а деревья словно надели пушистые шубы. Катя быстро оделась и выбежала на улицу. Снег скрипел под ногами и сверкал на солнце. Возле подъезда уже трудился дворник. Он расчищал дорожку широкой лопатой. Соседские ребята лепили снеговика. Они скатали три больших кома и поставили их друг на друга. Вместо носа снеговику дали морковку, а глаза сделали из угольков. Катя принесла старое ведро и надела его снеговику на голову. Все засмеялись. Снеговик получился весёлый и важный. Вечером Катя долго смотрела на него из окна и думала, что зима только начинается. Завтра она позовёт друзей кататься с горки.' },
    { key: 4, label: '4 класс', norm: [90, 100], title: 'Как появился компас',
      text: 'Много веков назад люди путешествовали по морю и по пустыне. Днём они находили дорогу по солнцу, а ночью по звёздам. Но в пасмурную погоду небо закрывали тучи, и путешественники сбивались с пути. Однажды люди заметили удивительное свойство одного камня. Если положить его на дощечку и опустить в воду, он всегда поворачивается в одну сторону. Этот камень был природным магнитом. Позже научились делать магнитные стрелки из железа. Стрелку закрепляли так, чтобы она могла свободно вращаться. Один её конец всегда указывал на север, а другой на юг. Так появился компас. Сначала им пользовались только моряки. Компас помогал кораблям находить путь даже в сильный туман. Со временем его стали брать с собой путешественники, учёные и военные. Сегодня электронный компас есть почти в каждом телефоне. Он работает по тому же правилу и тоже чувствует, где север. Но умение ориентироваться по солнцу и звёздам по-прежнему пригодится в походе.' }
  ];
  var HOW = [{ key: 'по слогам', label: 'По слогам' }, { key: 'целыми словами', label: 'Целыми словами' }, { key: 'бегло, с выражением', label: 'Бегло, с выражением' }];

  function beep() {
    try {
      var C = window.AudioContext || window.webkitAudioContext, c = new C(), o = c.createOscillator(), g = c.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(c.destination); g.gain.setValueAtTime(0.25, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.6); o.start(); o.stop(c.currentTime + 0.6);
    } catch (e) {}
    try { navigator.vibrate && navigator.vibrate(300); } catch (e) {}
  }

  R.tools['read-speed'] = function (root) {
    var tx, timer, t0, words, ended;
    function start() {
      clearInterval(timer); clear(root);
      add(root, h('p', { class: 'q-pick', html: 'Выберите класс. Ребёнок читает вслух, а вы следите за временем на экране.' }),
        h('div', { class: 'pick' }, T.map(function (t) { return h('button', { type: 'button', class: 'opt', text: t.label, onclick: function () { ready(t); } }); })));
    }
    function ready(t) {
      tx = t; ended = false; clear(root);
      var clock = h('span', { class: 'clock', text: '1:00' });
      var go = h('button', { type: 'button', class: 'btn', text: 'Старт' });
      var stop = h('button', { type: 'button', class: 'btn ghost', text: 'Дочитал раньше', hidden: true });
      var tip = h('p', { class: 'small', html: 'Нажмите «Старт», когда ребёнок будет готов. Через минуту прозвучит сигнал.' });
      var box = h('div', { class: 'read-txt hidden' }, h('p', { class: 'read-h', text: t.title }));
      var p = h('p', { class: 'read-p' });
      words = t.text.split(' ').map(function (w, i) {
        var s = h('span', { class: 'w', text: w, 'data-i': i + 1 });
        add(p, s, ' ');
        return s;
      });
      box.appendChild(p);
      add(root, h('div', { class: 'read-ctl' }, clock, go, stop), tip, box);
      go.addEventListener('click', function () {
        go.hidden = true; stop.hidden = false; box.classList.remove('hidden');
        tip.innerHTML = 'Читаем вслух. Не подсказывайте, просто слушайте.';
        t0 = Date.now();
        timer = setInterval(function () {
          var left = Math.max(0, 60 - Math.floor((Date.now() - t0) / 1000));
          clock.textContent = '0:' + (left < 10 ? '0' : '') + left;
          if (left === 0) finish(60);
        }, 250);
        R.reveal(root.closest('.panel'));
      });
      stop.addEventListener('click', function () { finish(Math.max(5, Math.round((Date.now() - t0) / 1000)), true); });
      function finish(sec, early) {
        if (ended) return; ended = true;
        clearInterval(timer); stop.hidden = true;
        if (!early) beep();
        clock.textContent = early ? sec + ' сек' : 'Стоп';
        tip.innerHTML = '<b>Время вышло.</b> Нажмите на слово, на котором ребёнок остановился.';
        if (early) tip.innerHTML = 'Нажмите на последнее прочитанное слово.';
        box.classList.add('pickable');
        p.addEventListener('click', function (e) {
          var w = e.target.closest('.w'); if (!w || !box.classList.contains('pickable')) return;
          box.classList.remove('pickable');
          var n = +w.getAttribute('data-i');
          words.forEach(function (s, i) { s.classList.toggle('read', i < n); });
          result(Math.round(n * 60 / sec), tip, clock);
        });
      }
    }
    function result(wpm, tip, clock) {
      tip.remove();
      var lo = tx.norm[0], hi = tx.norm[1];
      var where = wpm < lo ? 'Пока ниже ориентира, но это поправимо: тренируем каждый день по несколько минут.' :
        wpm <= hi ? 'Это ориентир для конца ' + tx.key + ' класса. Хороший результат.' : 'Выше ориентира, отлично. Дальше работаем над пониманием и пересказом.';
      var how = '';
      var out = h('div');
      function msg() {
        return R.hello() + ' Проверили технику чтения на сайте: ' + tx.label + ', ' + R.plural(wpm, 'слово', 'слова', 'слов').replace(' ', ' ') + ' в минуту' +
          (how ? ', читает ' + how : '') + '. Хотим записаться на пробное занятие.';
      }
      function upd() { clear(out); add(out, R.sendBox(msg())); }
      var res = h('div', { class: 'res-top' }, h('span', { class: 'mark', text: wpm }), h('p', { html: R.plural(wpm, 'слово', 'слова', 'слов') + ' в минуту. ' + where }));
      root.insertBefore(res, root.firstChild);
      add(root,
        h('p', { class: 'small', html: 'Ориентир к концу ' + tx.key + ' класса примерно от\u00a0' + lo + ' до\u00a0' + hi + ' слов в минуту. В разных школах требования немного отличаются.' }),
        h('p', { class: 'lbl', text: 'Как читает' }),
        R.seg(HOW, null, function (k) { how = k; upd(); }, 'wrap'),
        out,
        h('button', { type: 'button', class: 'link', text: 'Проверить ещё раз', onclick: start }));
      upd();
      R.reveal(res);
    }
    start();
  };

  // Таблица умножения на время: 10 примеров, своя клавиатура
  R.tools['mult'] = function (root) {
    var qs, i, val, t0, res;
    function start() {
      clear(root);
      add(root, h('p', { class: 'q-pick', html: '10 примеров из таблицы умножения. Отвечайте кнопками на экране, время пойдёт само.' }),
        h('button', { type: 'button', class: 'btn', text: 'Начать', onclick: go }));
    }
    function go() {
      qs = []; for (var k = 0; k < 10; k++) qs.push([2 + Math.floor(Math.random() * 8), 2 + Math.floor(Math.random() * 8)]);
      i = 0; res = []; t0 = Date.now(); show();
    }
    function show() {
      clear(root); val = '';
      var q = qs[i];
      var ans = h('span', { class: 'm-ans', text: '?' });
      add(root, h('div', { class: 'q-top' }, h('span', { text: 'Пример ' + (i + 1) + ' из 10' })),
        h('div', { class: 'bar' }, h('i', { style: 'width:' + i * 10 + '%' })),
        h('p', { class: 'm-q' }, q[0] + ' · ' + q[1] + ' = ', ans),
        h('div', { class: 'pad' }, '1 2 3 4 5 6 7 8 9 стереть 0 ок'.split(' ').map(function (k) {
          return h('button', { type: 'button', class: k === 'ок' ? 'go' : k === 'стереть' ? 'del' : '', text: k === 'стереть' ? 'Стереть' : k === 'ок' ? 'Ответ' : k, onclick: function () {
            if (k === 'стереть') val = val.slice(0, -1);
            else if (k === 'ок') { if (!val) return; res.push({ q: q, a: +val, ok: +val === q[0] * q[1] }); i++; if (i < 10) show(); else done(); return; }
            else if (val.length < 2) val += k;
            ans.textContent = val || '?';
          } });
        })));
    }
    function done() {
      var sec = Math.round((Date.now() - t0) / 1000), ok = res.filter(function (r) { return r.ok; }).length;
      var bad = res.filter(function (r) { return !r.ok; });
      var cols = [];
      bad.forEach(function (r) { [r.q[0], r.q[1]].forEach(function (c) { if (cols.indexOf(c) < 0) cols.push(c); }); });
      cols.sort(function (a, b) { return a - b; });
      clear(root);
      add(root,
        h('div', { class: 'res-top' }, h('span', { class: 'mark', text: ok + ' из 10' }), h('p', { html: 'За ' + R.plural(sec, 'секунду', 'секунды', 'секунд') + '. ' + (ok === 10 ? 'Без ошибок, молодец.' : 'Повторить столбики на ' + cols.join(', ') + '.') })),
        ok >= 8 ? h('div', { class: 'stickers', 'aria-hidden': 'true' }, [0, 1, 2, 3, 4].map(function (k) { return h('i', { style: '--k:' + k }); })) : null,
        bad.length ? h('ol', { class: 'res' }, bad.map(function (r) {
          return h('li', { class: 'no' }, h('span', { class: 'res-t' }, h('b', { text: r.q[0] + ' · ' + r.q[1] + ' = ' + r.q[0] * r.q[1] }), h('small', { text: 'Ответ ребёнка: ' + r.a })), h('span', { class: 'pen', text: '−' }));
        })) : null,
        h('button', { type: 'button', class: 'btn ghost', text: 'Ещё 10 примеров', onclick: go }));
    }
    start();
  };

  R.run();
})();
