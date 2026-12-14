(function () {
  var d = document;
  var root = d.documentElement;
  var LS = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------- mobil menü ---------- */
  var head = d.querySelector('.site-head');
  var mb = d.querySelector('[data-menu]');
  if (mb && head) {
    var nav = d.getElementById('nav');
    var setMenu = function (open) {
      head.classList.toggle('nav-open', open);
      mb.setAttribute('aria-expanded', String(open));
    };
    mb.addEventListener('click', function () {
      setMenu(mb.getAttribute('aria-expanded') !== 'true');
    });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && head.classList.contains('nav-open')) {
        setMenu(false);
        mb.focus();
      }
    });
    if (nav) {
      nav.addEventListener('click', function (e) {
        if (e.target.closest('a')) setMenu(false);
      });
    }
  }

  /* ---------- tema: otomatik / açık / koyu ---------- */
  var paintTheme = function () {
    var cur = LS.get('kroki-theme') || 'auto';
    d.querySelectorAll('[data-theme-set]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.themeSet === cur));
    });
  };
  d.querySelectorAll('[data-theme-set]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.dataset.themeSet;
      if (v === 'auto') { delete root.dataset.theme; LS.set('kroki-theme', ''); }
      else { root.dataset.theme = v; LS.set('kroki-theme', v); }
      paintTheme();
    });
  });
  paintTheme();

  /* ---------- kaydırmada belirme ---------- */
  var els = d.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- mağaza düğmeleri (App Store & Google Play ayrı, erişilebilir Yakında) ---------- */
  var tr = root.lang === 'tr';
  d.querySelectorAll('[data-store]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var group = btn.closest('.stores');
      var status = group && group.querySelector('.store-status');
      if (!status) return;
      var soon = btn.dataset.soon || (tr ? 'Yakında' : 'Coming soon');
      status.textContent = btn.dataset.store + ' · ' + soon;
      status.classList.add('is-visible');
    });
  });

  /* ---------- 01 · ilk bakış sahnesi (üç soru, tek açık açıklama) ---------- */
  var portal = d.querySelector('[data-portal]');
  if (portal) {
    var activeSpot = null;
    var lastTrigger = null;

    var syncSpot = function (id, triggerEl) {
      if (activeSpot === id) id = null;
      activeSpot = id;
      if (id) portal.dataset.active = id;
      else delete portal.dataset.active;

      portal.querySelectorAll('[data-spot]').forEach(function (btn) {
        var on = btn.dataset.spot === id;
        btn.setAttribute('aria-expanded', String(on));
        btn.classList.toggle('is-active', on);
      });
      portal.querySelectorAll('[data-spot-item]').forEach(function (item) {
        item.classList.toggle('is-active', item.dataset.spotItem === id);
      });
      portal.querySelectorAll('[data-panel]').forEach(function (panel) {
        panel.hidden = panel.dataset.panel !== id;
      });
      if (id && triggerEl) lastTrigger = triggerEl;
    };

    portal.querySelectorAll('[data-spot]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        syncSpot(btn.dataset.spot, btn);
      });
    });

    portal.querySelectorAll('[data-spot-close]').forEach(function (closeBtn) {
      closeBtn.addEventListener('click', function () {
        var restore = lastTrigger;
        syncSpot(null);
        if (restore) restore.focus();
      });
    });

    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && activeSpot) {
        var restore = lastTrigger;
        syncSpot(null);
        if (restore) restore.focus();
      }
    });

    // 03 Sinema: iki kadraj karşılaştırması
    var cinemaDiag = portal.querySelector('[data-diag="cinema"]');
    portal.querySelectorAll('[data-frame-set]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mode = btn.dataset.frameSet;
        if (cinemaDiag) cinemaDiag.dataset.frame = mode;
        portal.querySelectorAll('[data-frame-set]').forEach(function (b) {
          b.setAttribute('aria-pressed', String(b.dataset.frameSet === mode));
        });
      });
    });
  }

  /* ---------- 02 · kitap seçkisi (gerçek gruplar arası geçiş) ---------- */
  var dataEl = d.getElementById('collections-data');
  var fan = d.querySelector('[data-books-fan]');
  if (dataEl && fan) {
    var collections = [];
    try { collections = JSON.parse(dataEl.textContent); } catch (e) {}
    var titleEl = d.querySelector('[data-col-title]');
    var counterEl = d.querySelector('[data-col-counter]');
    var prevBtn = d.querySelector('[data-col-prev]');
    var nextBtn = d.querySelector('[data-col-next]');
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    var idx = 0;

    var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
    var renderCollection = function (nextIdx) {
      if (!collections.length) return;
      idx = (nextIdx + collections.length) % collections.length;
      var col = collections[idx];
      if (titleEl) titleEl.textContent = col.title;
      if (counterEl) counterEl.textContent = pad2(idx + 1) + ' / ' + pad2(collections.length);
      var cards = fan.querySelectorAll('.book');
      col.books.forEach(function (b, i) {
        var a = cards[i];
        if (!a) return;
        a.href = b.href;
        a.dataset.course = b.id;
        var img = a.querySelector('.book-art');
        if (img) {
          img.src = b.img;
          img.style.objectPosition = b.pos || '50% 54%';
        }
        var ttl = a.querySelector('.book-title');
        if (ttl) ttl.textContent = b.title;
      });
      if (window.innerWidth < 900) {
        fan.scrollTo({ left: 0, behavior: reduced.matches ? 'instant' : 'smooth' });
      }
    };

    if (prevBtn) prevBtn.addEventListener('click', function () { renderCollection(idx - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { renderCollection(idx + 1); });
  }

  /* ---------- 20 alan dizini (+ açılır panel) ---------- */
  var fieldsBtn = d.querySelector('[data-fields-toggle]');
  var fieldsDrawer = d.getElementById('all-fields-drawer');
  if (fieldsBtn && fieldsDrawer) {
    fieldsBtn.addEventListener('click', function () {
      var open = fieldsDrawer.hidden;
      fieldsDrawer.hidden = !open;
      fieldsBtn.setAttribute('aria-expanded', String(open));
      fieldsBtn.setAttribute('aria-label', open ? fieldsBtn.dataset.labelClose : fieldsBtn.dataset.labelOpen);
    });
  }
})();
