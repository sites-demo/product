(function () {
  var h = R.h, add = R.add, clear = R.clear;
  var G = 9.8;
  function n1(x) { return (Math.round(x * 10) / 10).toFixed(1).replace('.', ','); }

  R.tools['throw'] = function (root) {
    var ang = 45, v = 14, X = 0, tries = 0, flying = false, trails = [];
    var cv = h('canvas', { class: 'th-cv', 'aria-label': 'Траектория полёта мяча' });
    var info = h('p', { class: 'th-info', 'aria-live': 'polite' });
    var fA = h('output'), fV = h('output');
    var sA = h('input', { type: 'range', min: 10, max: 80, step: 1, value: ang, 'aria-label': 'Угол броска' });
    var sV = h('input', { type: 'range', min: 5, max: 20, step: 0.5, value: v, 'aria-label': 'Скорость броска' });
    var fx = h('div', { class: 'th-fx' });
    var go = h('button', { type: 'button', class: 'btn', text: 'Бросить' });
    var W = 40, H = 20, ctx, cw, ch, dpr;
    function newBasket() { X = 12 + Math.round(Math.random() * 22); tries = 0; trails = []; info.innerHTML = 'Корзина стоит в ' + X + ' м. Подберите угол и скорость, чтобы попасть.'; draw(); }
    function size() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cw = cv.clientWidth; ch = Math.round(cw * (cw < 500 ? 0.62 : 0.5));
      cv.width = cw * dpr; cv.height = ch * dpr; cv.style.height = ch + 'px';
      ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }
    function px(x) { return 14 + x / W * (cw - 28); }
    function py(y) { return ch - 16 - y / H * (ch - 30); }
    function draw(ball) {
      if (!ctx) return;
      ctx.clearRect(0, 0, cw, ch);
      ctx.strokeStyle = 'rgba(194,65,12,.12)'; ctx.lineWidth = 1;
      for (var x = 0; x <= W; x += 2) { ctx.beginPath(); ctx.moveTo(px(x), py(0)); ctx.lineTo(px(x), py(H)); ctx.stroke(); }
      for (var y = 0; y <= H; y += 2) { ctx.beginPath(); ctx.moveTo(px(0), py(y)); ctx.lineTo(px(W), py(y)); ctx.stroke(); }
      ctx.fillStyle = '#5d6b82'; ctx.font = '11px system-ui, sans-serif';
      for (x = 0; x <= W; x += 10) ctx.fillText(x + ' м', px(x) - (x === W ? 26 : x ? 10 : 0), ch - 2);
      ctx.strokeStyle = '#13213a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px(0), py(0)); ctx.lineTo(px(W), py(0)); ctx.stroke();
      // корзина
      var bx = px(X), bw = Math.max(14, px(0.8) - px(0) + 10);
      ctx.strokeStyle = '#c2410c'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(bx - bw, py(0) - 14); ctx.lineTo(bx - bw * 0.7, py(0)); ctx.lineTo(bx + bw * 0.7, py(0)); ctx.lineTo(bx + bw, py(0) - 14); ctx.stroke();
      // прошлые броски
      trails.forEach(function (tr, k) {
        ctx.strokeStyle = k === trails.length - 1 ? 'rgba(19,33,58,.75)' : 'rgba(19,33,58,.18)'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
        ctx.beginPath(); tr.forEach(function (p, i) { if (i) ctx.lineTo(px(p[0]), py(p[1])); else ctx.moveTo(px(p[0]), py(p[1])); }); ctx.stroke(); ctx.setLineDash([]);
      });
      // направление броска
      var a = ang * Math.PI / 180, Lp = 24 + v * 2;
      ctx.strokeStyle = '#c2410c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px(0), py(0)); ctx.lineTo(px(0) + Lp * Math.cos(a), py(0) - Lp * Math.sin(a)); ctx.stroke();
      if (ball) { ctx.fillStyle = '#c2410c'; ctx.beginPath(); ctx.arc(px(ball[0]), py(ball[1]), 6, 0, 7); ctx.fill(); }
    }
    function formulas() {
      var a = ang * Math.PI / 180, t = 2 * v * Math.sin(a) / G, L = v * v * Math.sin(2 * a) / G, Hm = v * v * Math.pow(Math.sin(a), 2) / (2 * G);
      fA.textContent = ang + '°'; fV.textContent = n1(v) + ' м/с';
      clear(fx);
      add(fx,
        h('p', { html: 'Время полёта: t = 2v·sin α / g = <b>' + n1(t) + ' с</b>' }),
        h('p', { html: 'Дальность: L = v²·sin 2α / g = <b>' + n1(L) + ' м</b>' }),
        h('p', { html: 'Высота: H = v²·sin² α / 2g = <b>' + n1(Hm) + ' м</b>' }),
        h('p', { class: 'small', text: 'g = 9,8 м/с², сопротивление воздуха не учитываем' }));
      draw();
    }
    sA.addEventListener('input', function () { ang = +sA.value; formulas(); });
    sV.addEventListener('input', function () { v = +sV.value; formulas(); });
    go.addEventListener('click', function () {
      if (flying) return; flying = true; tries++;
      var a = ang * Math.PI / 180, T = 2 * v * Math.sin(a) / G, L = v * v * Math.sin(2 * a) / G, tr = [], t0 = performance.now();
      trails.push(tr);
      (function step(now) {
        var t = Math.min(T, (now - t0) / 1000);
        var p = [v * Math.cos(a) * t, v * Math.sin(a) * t - G * t * t / 2];
        tr.push(p); draw(p);
        if (t < T) requestAnimationFrame(step);
        else {
          flying = false;
          var d = L - X;
          if (Math.abs(d) <= 0.8) {
            info.innerHTML = '<b>Попали</b> с ' + tries + '‑й попытки. Дальность ' + n1(L) + ' м.';
            go.textContent = 'Новая корзина'; go.onclick = function () { go.onclick = null; go.textContent = 'Бросить'; newBasket(); };
          } else info.innerHTML = (d > 0 ? 'Перелёт ' : 'Недолёт ') + n1(Math.abs(d)) + ' м. ' + (tries >= 3 ? 'Подсказка: посчитайте нужную скорость из формулы дальности.' : 'Попробуйте ещё.');
        }
      })(t0);
    });
    add(root, cv, info,
      h('div', { class: 'th-ctl' },
        h('label', null, h('span', null, 'Угол ', fA), sA),
        h('label', null, h('span', null, 'Скорость ', fV), sV)),
      go, fx);
    window.addEventListener('resize', size);
    setTimeout(function () { size(); newBasket(); formulas(); }, 0);
  };

  var Q = [
    { t: 'Кинематика', q: 'Машина проехала 120 км за 1,5 часа. Какова средняя скорость?', a: ['80 км/ч', '180 км/ч', '60 км/ч', '90 км/ч'] },
    { t: 'Динамика', q: 'Чему равна сила тяжести, действующая на тело массой 5 кг? g = 10 Н/кг', a: ['50 Н', '5 Н', '0,5 Н', '15 Н'] },
    { t: 'Электричество', q: 'Напряжение 12 В, сила тока 3 А. Найдите сопротивление.', a: ['4 Ом', '36 Ом', '15 Ом', '0,25 Ом'] },
    { t: 'Свободное падение', q: 'Тело падает без начальной скорости 2 секунды. Какой станет его скорость? g = 10 м/с²', a: ['20 м/с', '10 м/с', '40 м/с', '5 м/с'] },
    { t: 'Плотность', q: 'Брусок массой 200 г имеет объём 250 см³. Найдите плотность.', a: ['0,8 г/см³', '1,25 г/см³', '50 г/см³', '450 г/см³'] },
    { t: 'Законы сохранения', q: 'Найдите импульс тела массой 2 кг, движущегося со скоростью 3 м/с.', a: ['6 кг·м/с', '1,5 кг·м/с', '9 кг·м/с', '5 кг·м/с'] }
  ];
  R.tools['phys-check'] = function (root) {
    R.quiz(root, { levels: [{ key: 'all', label: 'с 7 по 9 класс', qs: Q }], unit: 'Задача',
      intro: '<p>6 задач по основным темам физики с 7 по 9 класс. Решайте на черновике, калькулятор можно.</p>', startText: 'Начать',
      done: function (el, lv, ans, again) {
        R.gaps(el, lv, ans, again, { msg: function (lv, ok, n) { return 'Прошли проверку по физике на сайте: верно ' + ok + ' из ' + n + '.'; } });
      } });
  };

  R.run();
})();
