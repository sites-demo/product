// Доска с примерами: выбрали тему, на доске задание; по нажатию появляется ответ, «Другой пример» листает.
(function () {
  var B = window.BOARD;
  var wb = document.querySelector('.wb');
  var list = document.querySelector('.qw');
  if (!B || !wb || !list) return;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var T = {};
  B.topics.forEach(function (t) { T[t.key] = t; });
  var qEl = wb.querySelector('.wb-q'), aEl = wb.querySelector('.wb-a'), ruEl = wb.querySelector('.wb-ru');
  var cur = B.topics[0].key, idx = 0, open = false;

  var voice = null;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return;
    var re = B.lang === 'en' ? /^en[-_]/i : /^ru/i;
    var all = speechSynthesis.getVoices().filter(function (x) { return re.test(x.lang); });
    voice = all.filter(function (x) { return /GB/i.test(x.lang); })[0] || all[0] || null;
  }
  if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', pickVoice); }
  function say() {
    try {
      if (!('speechSynthesis' in window)) return;
      speechSynthesis.cancel();
      var e = T[cur].items[idx];
      var text = (e.say || (e.q + '. ' + (open ? e.a : ''))).replace(/[{}]/g, '');
      var u = new SpeechSynthesisUtterance(text);
      u.lang = voice ? voice.lang : (B.lang === 'en' ? 'en-GB' : 'ru-RU'); if (voice) u.voice = voice;
      u.rate = B.lang === 'en' ? 0.85 : 1; u.pitch = 1.05;
      speechSynthesis.speak(u);
    } catch (x) {}
  }

  function esc(x) { return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function nb(x) { return String(x).replace(/ (\S{1,2}) /g, ' $1 '); }

  function render(write) {
    var e = T[cur].items[idx];
    qEl.innerHTML = nb(esc(e.q)).replace(/\*(.+?)\*/g, '<b>$1</b>');
    aEl.innerHTML = open
      ? '<span class="wb-ans">' + nb(esc(e.a)) + '</span>'
      : '<button class="wb-slot" type="button">' + esc(B.reveal || 'Показать ответ') + '</button>';
    ruEl.textContent = open ? nb(e.n || '') : '';
    ruEl.hidden = !open || !e.n;
    if (write && !reduce) { wb.classList.remove('write'); void wb.offsetWidth; wb.classList.add('write'); }
  }

  function pick(btn) {
    var w = btn.getAttribute('data-w'); if (!T[w]) return;
    list.querySelectorAll('button[data-w]').forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
    var cs = getComputedStyle(btn.parentNode);
    wb.style.setProperty('--c', (cs.getPropertyValue('--d') || cs.getPropertyValue('--c')).trim());
    cur = w; idx = 0; open = false;
    render(true);
  }
  function show() {
    open = true; render(false);
    var s = aEl.querySelector('.wb-ans');
    if (s && !reduce) { s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); }
  }
  function next() {
    idx = (idx + 1) % T[cur].items.length; open = false;
    wb.classList.remove('write'); render(true);
  }

  list.addEventListener('click', function (e) { var b = e.target.closest('button[data-w]'); if (b) pick(b); });
  aEl.addEventListener('click', function (e) { if (e.target.closest('.wb-slot')) show(); });
  wb.querySelector('.wb-next').addEventListener('click', next);
  wb.querySelector('.wb-say').addEventListener('click', say);
  render(false);
})();
