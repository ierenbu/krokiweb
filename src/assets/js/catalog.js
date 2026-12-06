// Katalog araması: sayfaya gömülü kurs kartlarını süzer (sunucu yok). Türkçe harfler sadeleştirilerek eşleşir.
(function () {
  var d = document, box = d.querySelector('[data-search]'); if (!box) return;
  var input = box.querySelector('input'), count = box.querySelector('[data-count]'), res = d.querySelector('[data-results]'), grid = d.querySelector('[data-results-grid]'), none = d.querySelector('[data-none]'), areas = d.querySelector('[data-areas]');
  var fold = function (s) { return s.toLocaleLowerCase(d.documentElement.lang).replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c').normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); };
  var cards = [].slice.call(d.querySelectorAll('[data-index] .ccard')).map(function (el) { return { el: el, q: ' ' + fold(el.dataset.q) }; });
  var run = function () {
    var q = fold(input.value.trim()), words = q.split(/\s+/).filter(Boolean);
    if (!words.length) { res.hidden = true; none.hidden = true; areas.hidden = false; count.textContent = ''; return; }
    var hits = cards.filter(function (c) { return words.every(function (w) { return c.q.indexOf(' ' + w) > -1; /* kelime başından eşleşir */ }); });
    grid.replaceChildren.apply(grid, hits.map(function (c) { return c.el.cloneNode(true); }));
    res.hidden = false; areas.hidden = true; none.hidden = hits.length > 0;
    count.textContent = box.dataset.found.replace('{n}', hits.length);
  };
  input.addEventListener('input', run);
  var q0 = new URLSearchParams(location.search).get('q'); if (q0) { input.value = q0; run(); }
})();
