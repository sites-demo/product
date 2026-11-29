/* Общий движок сайтов репетиторов: элементы, отправка результата репетитору, тест с вариантами ответа. */
(function () {
  var S = window.SITE || {};
  var R = window.R = { S: S, tools: {} };

  function h(tag, a) {
    var e = document.createElement(tag);
    if (a) for (var k in a) {
      var v = a[k];
      if (v == null || v === false) continue;
      if (k === 'html') e.innerHTML = v;
      else if (k === 'text') e.textContent = v;
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (var i = 2; i < arguments.length; i++) add1(e, arguments[i]);
    return e;
  }
  function add1(e, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { add1(e, x); }); return; }
    e.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
  }
  function add(e) { for (var i = 1; i < arguments.length; i++) add1(e, arguments[i]); }
  function clear(e) { while (e.firstChild) e.removeChild(e.firstChild); return e; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function plural(n, one, few, many) {
    var m10 = n % 10, m100 = n % 100;
    return n + ' ' + (m10 === 1 && m100 !== 11 ? one : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? few : many);
  }
  R.low = function (a) { return a.map(function (t) { return t.charAt(0).toLowerCase() + t.slice(1); }); };
  function plain(s) { var d = document.createElement('div'); d.innerHTML = s; return d.textContent.replace(/\s+/g, ' ').trim(); }
  function frac(a, b) { return '<span class="fr"><i>' + a + '</i><i>' + b + '</i></span>'; }
  // прокрутить к блоку, если его верх ушёл за экран
  function reveal(el) { var r = el.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * 0.6) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }

  function copy(text) {
    function fb() {
      var t = h('textarea', { style: 'position:fixed;top:-200px;opacity:0', readonly: true });
      t.value = text; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); } catch (e) {}
      t.remove();
    }
    try { if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).catch(fb); return; } } catch (e) {}
    fb();
  }
  var toastEl, toastT;
  function toast(msg) {
    if (!toastEl) { toastEl = h('div', { class: 'toast', role: 'status' }); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 3600);
  }

  var CH = { tg: 'Telegram', wa: 'WhatsApp', vk: 'ВКонтакте' };
  var IN = { tg: 'в Telegram', wa: 'в WhatsApp', vk: 'во ВКонтакте' };
  function channels() {
    if (S.sample) return ['tg', 'wa'];
    return ['tg', 'wa', 'vk'].filter(function (k) { return S[k]; });
  }
  function hello() { return 'Здравствуйте' + (S.call ? ', ' + S.call : '') + '.'; }

  function preview(kind, text) {
    var d = h('dialog', { class: 'pv', 'aria-label': 'Сообщение репетитору' },
      h('p', { class: 'pv-h', html: 'Так сообщение придёт репетитору ' + IN[kind] }),
      h('div', { class: 'pv-msg', text: text }),
      h('p', { class: 'pv-note', html: 'Это образец сайта. На\u00a0настоящем сайте кнопка ' + (kind === 'wa' ? 'сразу откроет WhatsApp с\u00a0этим текстом, останется нажать «Отправить».' : 'скопирует этот текст и\u00a0откроет чат ' + IN[kind] + ', останется вставить и\u00a0отправить.') }),
      h('button', { class: 'btn', type: 'button', text: 'Понятно', onclick: function () { d.close(); } }));
    d.addEventListener('close', function () { d.remove(); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    document.body.appendChild(d);
    if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  }

  function send(kind, text) {
    if (S.sample) { preview(kind, text); return; }
    if (kind === 'wa') {
      window.open('https://' + S.wa + (S.wa.indexOf('?') < 0 ? '?' : '&') + 'text=' + encodeURIComponent(text), '_blank', 'noopener');
      return;
    }
    copy(text);
    window.open('https://' + S[kind], '_blank', 'noopener');
    toast('Текст скопирован. Вставьте его в чат и отправьте');
  }

  // Блок отправки: текст можно поправить, потом кнопка мессенджера
  function sendBox(text, title) {
    var ta = h('textarea', { class: 'send-txt', rows: 4, 'aria-label': 'Текст сообщения' });
    ta.value = text;
    function fit() { ta.style.height = 'auto'; ta.style.height = (ta.scrollHeight + 2) + 'px'; }
    ta.addEventListener('input', fit);
    var box = h('div', { class: 'send' },
      h('p', { class: 'send-h', html: title || 'Отправьте результат мне, и на пробном занятии начнём с нужного.' }),
      ta,
      h('div', { class: 'send-btns' }, channels().map(function (k) {
        return h('button', { type: 'button', class: 'btn ' + k, onclick: function () { send(k, ta.value.trim()); } }, 'Отправить ' + IN[k].replace(' ', ' '));
      })));
    setTimeout(fit, 0);
    return box;
  }

  function seg(items, cur, onpick, cls) {
    var wrap = h('div', { class: 'seg' + (cls ? ' ' + cls.replace(/\bwrap\b/, 'wr') : ''), role: 'group' });
    items.forEach(function (it) {
      var b = h('button', { type: 'button', 'aria-pressed': String(it.key === cur), html: it.label, onclick: function () {
        [].forEach.call(wrap.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        onpick(it.key, it);
      } });
      wrap.appendChild(b);
    });
    return wrap;
  }

  // Тест с вариантами: o = {levels:[{key,label,qs:[{q,a:[верный,...],t,say}]}], pick, unit, intro, done(root, level, answers, again)}
  function quiz(root, o) {
    var lv, i, ans, busy;
    function start() {
      clear(root);
      if (o.levels.length === 1 && !o.intro) return begin(o.levels[0]);
      if (o.levels.length === 1) {
        add(root, h('div', { class: 'q-intro', html: o.intro }),
          h('button', { type: 'button', class: 'btn', text: o.startText || 'Начать', onclick: function () { begin(o.levels[0]); } }));
        return;
      }
      add(root, h('p', { class: 'q-pick', html: o.pick }),
        h('div', { class: 'pick' }, o.levels.map(function (l) {
          return h('button', { type: 'button', class: 'opt', html: l.label, onclick: function () { begin(l); } });
        })));
    }
    function begin(l) { lv = l; i = 0; ans = []; ask(); reveal(root.closest('.panel') || root); }
    function ask() {
      var q = lv.qs[i];
      var opts = shuffle(q.a.map(function (t, k) { return { t: t, ok: k === 0 }; }));
      clear(root);
      add(root,
        h('div', { class: 'q-top' }, h('span', { text: (o.unit || 'Задание') + ' ' + (i + 1) + ' из ' + lv.qs.length }), h('span', { class: 'q-topic', text: q.t })),
        h('div', { class: 'bar' }, h('i', { style: 'width:' + (i / lv.qs.length * 100) + '%' })),
        q.say ? R.sayBtn(q.say) : null,
        h('p', { class: 'q', html: q.q }),
        h('div', { class: 'opts' }, opts.map(function (op) {
          return h('button', { type: 'button', class: 'opt', html: op.t, onclick: function () { pick(this, op); } });
        })),
        h('button', { type: 'button', class: 'link', text: 'Не знаю', onclick: function () { pick(null, null); } }));
    }
    function pick(btn, op) {
      if (busy) return; busy = true;
      if (btn) btn.classList.add('on');
      ans.push({ q: lv.qs[i], ok: !!(op && op.ok), skip: !op, given: op ? op.t : '' });
      setTimeout(function () { busy = false; i++; if (i < lv.qs.length) ask(); else { clear(root); o.done(root, lv, ans, start); } }, 230);
    }
    start();
  }

  // Итог проверки по темам: отметки учителя, верные ответы, пробелы, отправка
  function gaps(root, lv, ans, again, o) {
    var ok = ans.filter(function (a) { return a.ok; }).length, n = ans.length, g = [];
    ans.forEach(function (a) { if (!a.ok && g.indexOf(a.q.t) < 0) g.push(a.q.t); });
    var verdict = !g.length ? 'Ошибок нет. На занятиях пойдём дальше программы.' :
      ok >= n - 2 ? 'Почти всё в порядке. Подтянуть: ' + R.low(g).join(', ') + '.' :
      'Есть что подтянуть: ' + R.low(g).join(', ') + '. С этого и начнём.';
    var msg = hello() + ' ' + o.msg(lv, ok, n) + (g.length ? ' Ошибки в темах: ' + R.low(g).join(', ') + '.' : ' Ошибок нет.') + ' Хотим записаться на пробное занятие.';
    add(root,
      h('div', { class: 'res-top' }, h('span', { class: 'mark', text: ok + ' из ' + n }), h('p', { html: verdict })),
      h('ol', { class: 'res' }, ans.map(function (a) {
        return h('li', { class: a.ok ? 'ok' : 'no' },
          h('span', { class: 'res-t' }, h('b', { text: a.q.t }),
            a.ok ? null : h('small', { html: 'Верный ответ: ' + a.q.a[0] + (a.skip ? '' : '. Ваш ответ: ' + a.given) })),
          h('span', { class: 'pen', 'aria-label': a.ok ? 'верно' : 'ошибка', text: a.ok ? '+' : '−' }));
      })),
      sendBox(msg),
      h('button', { type: 'button', class: 'link', text: o.againText || 'Пройти ещё раз', onclick: again }));
  }

  // Озвучка английских фраз через голос браузера
  R.sayBtn = function (text) {
    var ok = 'speechSynthesis' in window;
    var tr = h('p', { class: 'say-tr', hidden: true, text: text });
    var b = h('button', { type: 'button', class: 'btn ghost say', onclick: function () {
      if (!ok) { tr.hidden = false; return; }
      var u = new SpeechSynthesisUtterance(text);
      var v = speechSynthesis.getVoices().filter(function (x) { return /^en[-_]GB/i.test(x.lang); })[0] ||
        speechSynthesis.getVoices().filter(function (x) { return /^en/i.test(x.lang); })[0];
      if (v) u.voice = v;
      u.lang = v ? v.lang : 'en-GB'; u.rate = 0.9;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    } }, 'Слушать');
    var show = h('button', { type: 'button', class: 'link', text: 'Не слышно? Показать текст', onclick: function () { tr.hidden = false; show.remove(); } });
    return h('div', { class: 'say-row' }, b, show, tr);
  };

  // Выбор класса и тем, которые даются тяжело, с отправкой
  R.topics = function (root, o) {
    var cls = '', set = [];
    var out = h('div');
    function msg() {
      return hello() + ' ' + (cls ? cls + '. ' : '') + (set.length ? 'Сложнее всего: ' + R.low(set).join(', ') + '. ' : '') + o.tail;
    }
    function upd() { clear(out); add(out, sendBox(msg(), o.sendTitle)); }
    add(root,
      h('p', { class: 'lbl', text: 'Класс' }),
      seg(o.classes.map(function (c) { return { key: c, label: c }; }), '', function (k) { cls = k; upd(); }, 'wrap'),
      h('p', { class: 'lbl', text: o.topicsLabel || 'Что даётся тяжелее всего' }),
      h('div', { class: 'chips' }, o.topics.map(function (t) {
        return h('button', { type: 'button', 'aria-pressed': 'false', text: t, onclick: function () {
          var i = set.indexOf(t);
          if (i < 0) set.push(t); else set.splice(i, 1);
          this.setAttribute('aria-pressed', String(i < 0)); upd();
        } });
      })),
      out);
    upd();
  };

  R.h = h; R.add = add; R.clear = clear; R.shuffle = shuffle; R.plural = plural; R.plain = plain; R.frac = frac;
  R.reveal = reveal; R.toast = toast; R.send = send; R.sendBox = sendBox; R.seg = seg; R.quiz = quiz; R.gaps = gaps; R.hello = hello;

  R.run = function () {
    [].forEach.call(document.querySelectorAll('[data-tool]'), function (el) {
      var f = R.tools[el.getAttribute('data-tool')];
      if (f) { clear(el); f(el); }
    });
    // общие кнопки записи
    [].forEach.call(document.querySelectorAll('[data-send]'), function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        send(b.getAttribute('data-send'), hello() + ' ' + (S.signup || 'Хочу записаться на пробное занятие.'));
      });
    });
  };
})();
