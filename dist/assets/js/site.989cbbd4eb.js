// Kroki web: menü, tema, dil önerisi, görünürken belirme, "haber ver" formu. Bağımlılık yok.
(function () {
  var d = document, root = d.documentElement, LS = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  // menü (mobil)
  var head = d.querySelector('.site-head'), mb = d.querySelector('[data-menu]');
  if (mb) {
    var setMenu = function (open) { head.classList.toggle('nav-open', open); mb.setAttribute('aria-expanded', open); };
    mb.addEventListener('click', function () { setMenu(mb.getAttribute('aria-expanded') !== 'true'); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    d.getElementById('nav').addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  }

  // tema: otomatik / açık / koyu
  var paintTheme = function () { var cur = LS.get('kroki-theme') || 'auto'; d.querySelectorAll('[data-theme-set]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.themeSet === cur); }); };
  d.querySelectorAll('[data-theme-set]').forEach(function (b) {
    b.addEventListener('click', function () { var v = b.dataset.themeSet; if (v === 'auto') { delete root.dataset.theme; LS.set('kroki-theme', ''); } else { root.dataset.theme = v; LS.set('kroki-theme', v); } paintTheme(); });
  });
  paintTheme();

  // dil: seçimi hatırla; tarayıcının dili sayfanınkinden farklıysa bir kez, sessizce öner (kendiliğinden yönlendirme yok)
  var pageLang = root.lang, other = pageLang === 'tr' ? 'en' : 'tr';
  d.querySelectorAll('[data-lang-switch]').forEach(function (a) { a.addEventListener('click', function () { LS.set('kroki-lang', a.dataset.langSwitch); }); });
  var bar = d.querySelector('[data-langbar]');
  if (bar && !LS.get('kroki-lang')) {
    var nav = (navigator.language || '').slice(0, 2).toLowerCase();
    var wantsOther = pageLang === 'tr' ? nav !== 'tr' : nav === 'tr';
    if (wantsOther) {
      bar.hidden = false;
      bar.querySelector('[data-lang-go]').addEventListener('click', function () { LS.set('kroki-lang', other); });
      bar.querySelector('[data-lang-stay]').addEventListener('click', function () { LS.set('kroki-lang', pageLang); bar.hidden = true; });
    }
  }

  // görünürken belir
  var els = d.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) els.forEach(function (el) { el.classList.add('in'); });
  else {
    var io = new IntersectionObserver(function (entries) { entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    els.forEach(function (el) { io.observe(el); });
  }
  // logo: ilk açılışta bir kez kendini çizer
  var logo = d.querySelector('.logo svg');
  if (logo && !sessionStorage.getItem('kroki-logo') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    try { sessionStorage.setItem('kroki-logo', '1'); } catch (e) {}
    logo.querySelectorAll('path').forEach(function (p, i) { var len = p.getTotalLength(); p.style.strokeDasharray = len; p.style.strokeDashoffset = len; p.getBoundingClientRect(); p.style.transition = 'stroke-dashoffset .7s cubic-bezier(.5,0,.3,1) ' + (i * .09) + 's'; p.style.strokeDashoffset = 0; });
    var dot = logo.querySelector('circle'); if (dot) { dot.style.opacity = 0; dot.style.transition = 'opacity .3s .9s'; requestAnimationFrame(function () { dot.style.opacity = 1; }); }
  }

  // haber ver formu
  d.querySelectorAll('[data-notify]').forEach(function (f) {
    var input = f.querySelector('input[type=email]'), msg = f.querySelector('[data-msg]');
    var show = function (state, text, mail) {
      f.classList.remove('is-error', 'is-done', 'is-busy'); if (state) f.classList.add(state);
      msg.textContent = text || '';
      if (mail) { var a = d.createElement('a'); a.href = 'mailto:' + mail; a.textContent = mail; msg.append(' ', a); }
    };
    input.addEventListener('input', function () { if (f.classList.contains('is-error')) show('', ''); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { show('is-error', msg.dataset.invalid); input.focus(); return; }
      show('is-busy', '');
      fetch(f.action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email, lang: f.dataset.lang, website: f.querySelector('.hp').value }) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (j) { if (!j.ok) throw new Error('rejected'); show('is-done', msg.dataset.ok); })
        .catch(function () { show('is-error', msg.dataset.fail, msg.dataset.mail); });
    });
  });
})();
