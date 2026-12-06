// Ana sayfadaki canlı ders kartı ve alan seçici. Ekranlar HTML'de hazır gelir; bu dosya yalnızca sırayı ve etkileşimi yönetir.
(function () {
  var d = document;
  var tabs = function (wrap, onChange) {
    var list = wrap.querySelector('[role=tablist]'), btns = [].slice.call(list.querySelectorAll('[role=tab]'));
    var pick = function (b, focus) {
      btns.forEach(function (x) { var on = x === b; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; d.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
      if (focus) b.focus();
      if (b.scrollIntoView && list.scrollWidth > list.clientWidth) list.scrollTo({ left: b.offsetLeft - list.offsetLeft - 20, behavior: 'smooth' });
      if (onChange) onChange(b);
    };
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { pick(b); });
      b.addEventListener('keydown', function (e) {
        var k = e.key, n = k === 'ArrowRight' || k === 'ArrowDown' ? i + 1 : k === 'ArrowLeft' || k === 'ArrowUp' ? i - 1 : k === 'Home' ? 0 : k === 'End' ? btns.length - 1 : null;
        if (n === null) return; e.preventDefault(); pick(btns[(n + btns.length) % btns.length], true);
      });
    });
    return { pick: pick, btns: btns };
  };
  d.querySelectorAll('[data-atlas]').forEach(function (a) { tabs(a); });

  d.querySelectorAll('[data-lesson]').forEach(function (L) {
    var stepTpl = L.dataset.step, demos = [].slice.call(L.querySelectorAll('.demo'));
    var T = tabs(L, function (b) { var dm = d.getElementById(b.getAttribute('aria-controls')); dm._show(dm._i || 0); });
    demos.forEach(function (dm) {
      var screens = [].slice.call(dm.querySelectorAll('.ls')), prog = dm.querySelectorAll('.demo-prog i'), next = dm.querySelector('[data-next]'), back = dm.querySelector('[data-back]'), nudge = dm.querySelector('[data-nudge]'), pos = dm.querySelector('[data-pos]');
      dm._i = 0;
      var cur = function () { return screens[dm._i]; };
      var ready = function (s) {
        if (s.dataset.type === 'build') return +s.dataset.beat >= +s.dataset.beats - 1;
        if (s.dataset.type === 'mc' || s.dataset.type === 'slider') return s.dataset.done === '1';
        return true;
      };
      var paint = function () { next.classList.toggle('is-locked', !ready(cur()) && cur().dataset.type !== 'build'); nudge.textContent = ''; };
      dm._show = function (i) {
        dm._i = i;
        screens.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
        prog.forEach(function (p, k) { p.classList.toggle('on', k <= i); });
        back.disabled = i === 0;
        dm.classList.toggle('at-end', cur().dataset.type === 'end');
        if (pos) pos.textContent = stepTpl.replace('{i}', i + 1).replace('{n}', screens.length);
        var s = cur(); requestAnimationFrame(function () { requestAnimationFrame(function () { s.classList.add('is-drawn'); }); });
        paint();
      };
      // build: Devam önce adımları tek tek açar
      screens.forEach(function (s) {
        if (s.dataset.type === 'build') s.dataset.beat = 0;
        if (s.dataset.type === 'mc') {
          var opts = [].slice.call(s.querySelectorAll('.opt')), fbs = s.querySelectorAll('.fb p');
          opts.forEach(function (o) {
            o.addEventListener('click', function () {
              var ok = o.hasAttribute('data-ok');
              opts.forEach(function (x) { x.classList.remove('is-picked', 'is-wrong'); if (x.hasAttribute('data-ok')) x.classList.toggle('is-right', ok || s.dataset.done === '1'); });
              o.classList.add(ok ? 'is-right' : 'is-wrong');
              if (!ok) opts.forEach(function (x) { if (x.hasAttribute('data-ok')) x.classList.add('is-right'); });
              fbs.forEach(function (p) { p.hidden = p.dataset.i !== o.dataset.i; });
              s.dataset.done = '1'; paint();
            });
          });
        }
        if (s.dataset.type === 'slider') {
          var r = s.querySelector('input[type=range]'), outIn = s.querySelector('[data-in]'), out = s.querySelector('[data-out]'), bar1 = s.querySelector('[data-bar1]'), axis = s.querySelector('[data-axis]'), v1 = s.querySelector('[data-val1]'), hit = s.querySelector('.hit');
          var fmt = function (n) { return (d.documentElement.lang === 'tr' ? String(n).replace('.', ',') : String(n)); };
          var upd = function () {
            var a = +r.value, h = (50 - a) / (52 - a) * 120;
            bar1.setAttribute('height', h.toFixed(1)); bar1.setAttribute('y', (156 - h).toFixed(1)); v1.setAttribute('y', (156 - h - 8).toFixed(1));
            axis.textContent = a; outIn.textContent = a; out.textContent = fmt(Math.round((52 - a) / (50 - a) * 100) / 100);
            r.style.setProperty('--fill', (a - r.min) / (r.max - r.min) * 100 + '%');
            if (a === +s.dataset.target) { hit.hidden = false; s.dataset.done = '1'; paint(); }
          };
          r.addEventListener('input', upd); upd();
        }
      });
      next.addEventListener('click', function () {
        var s = cur();
        if (s.dataset.type === 'build' && !ready(s)) {
          var beats = s.querySelectorAll('.beats li'), b = +s.dataset.beat + 1; s.dataset.beat = b;
          beats.forEach(function (li, k) { li.classList.toggle('is-on', k === b); li.classList.toggle('was-on', k < b); });
          if (b === beats.length - 1) { var dot = s.querySelector('.bs-dot'); dot.classList.remove('pulse'); void dot.offsetWidth; dot.classList.add('pulse'); }
          return;
        }
        if (!ready(s)) { nudge.textContent = s.dataset.need || ''; next.classList.remove('shake'); void next.offsetWidth; next.classList.add('shake'); return; }
        if (dm._i < screens.length - 1) dm._show(dm._i + 1);
      });
      back.addEventListener('click', function () { if (dm._i > 0) dm._show(dm._i - 1); });
      // Baştan başla: cevapları ve açılan adımları da sıfırlar
      var reset = function () {
        screens.forEach(function (s) {
          delete s.dataset.done;
          if (s.dataset.type === 'build') { s.dataset.beat = 0; s.querySelectorAll('.beats li').forEach(function (li, k) { li.classList.toggle('is-on', k === 0); li.classList.remove('was-on'); }); var h = s.querySelector('details'); if (h) h.open = false; }
          if (s.dataset.type === 'mc') { s.querySelectorAll('.opt').forEach(function (o) { o.classList.remove('is-right', 'is-wrong', 'is-picked'); }); s.querySelectorAll('.fb p').forEach(function (p) { p.hidden = true; }); }
          if (s.dataset.type === 'slider') { var r = s.querySelector('input[type=range]'); r.value = r.min; s.querySelector('.hit').hidden = true; r.dispatchEvent(new Event('input')); }
        });
      };
      var again = dm.querySelector('[data-again]'); if (again) again.addEventListener('click', function () { reset(); dm._show(0); });
      var oth = dm.querySelector('[data-other]'); if (oth) oth.addEventListener('click', function () { var k = (demos.indexOf(dm) + 1) % demos.length; demos[k]._i = 0; T.pick(T.btns[k]); L.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });
      dm._show(0);
    });
  });
})();
