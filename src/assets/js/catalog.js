// Katalog araması: hafif JSON dizininden eşleşen kurs kartlarını isteğe bağlı oluşturur (sunucu yok).
(function () {
  var d = document, box = d.querySelector('[data-search]'); if (!box) return;
  var raw = d.getElementById('catalog-index'); if (!raw) return;
  var input = box.querySelector('input'), count = box.querySelector('[data-count]'), res = d.querySelector('[data-results]'), grid = d.querySelector('[data-results-grid]'), none = d.querySelector('[data-none]'), areas = d.querySelector('[data-areas]');
  var fold = function (s) { return s.toLocaleLowerCase(d.documentElement.lang).replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c').normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); };
  var data = JSON.parse(raw.textContent);
  var items = data.courses.map(function (c) { return { c: c, q: ' ' + fold(c.t + ' ' + c.q + ' ' + c.a) }; });
  var makeCard = function (c) {
    var a = d.createElement('a');
    a.className = 'ccard'; a.href = c.u;
    var img = d.createElement('img');
    img.className = 'c-img'; img.src = '/assets/cards/wide/' + c.id + '.webp';
    img.width = 960; img.height = 536; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
    var scrim = d.createElement('span');
    scrim.className = 'c-scrim'; scrim.setAttribute('aria-hidden', 'true');
    var body = d.createElement('div');
    body.className = 'c-body';
    var h3 = d.createElement('h3'); h3.textContent = c.q;
    var meta = d.createElement('p'); meta.className = 'c-meta';
    var sp1 = d.createElement('span'); sp1.textContent = c.t;
    var dot = d.createElement('span'); dot.className = 'c-dot'; dot.setAttribute('aria-hidden', 'true');
    var sp2 = d.createElement('span'); sp2.className = 'tnum'; sp2.textContent = c.n + ' ' + data.ch;
    meta.append(sp1, dot, sp2);
    body.append(h3, meta);
    a.append(img, scrim, body);
    return a;
  };
  var run = function () {
    var q = fold(input.value.trim()), words = q.split(/\s+/).filter(Boolean);
    if (!words.length) { res.hidden = true; none.hidden = true; areas.hidden = false; count.textContent = ''; return; }
    var hits = items.filter(function (x) { return words.every(function (w) { return x.q.indexOf(' ' + w) > -1; }); });
    grid.replaceChildren.apply(grid, hits.map(function (x) { return makeCard(x.c); }));
    res.hidden = false; areas.hidden = true; none.hidden = hits.length > 0;
    count.textContent = box.dataset.found.replace('{n}', hits.length);
  };
  input.addEventListener('input', run);
  var q0 = new URLSearchParams(location.search).get('q'); if (q0) { input.value = q0; run(); }
})();
