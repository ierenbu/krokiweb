// Bir kursun krokisi: bölümlerinden üretilen kıvrımlı bir yol ve numaralı duraklar. Çizim kursun id'sinden türediği
// için her kursun yolu kendine özgüdür ve her derlemede aynı çıkar. (Uygulamadaki elle çizilmiş kroki değildir.)
import { esc, hash, rng } from './util.mjs';

export function krokiList(titles, seedStr) {
  const R = rng(hash(seedStr)); const ROW = 88, W = 96, n = titles.length;
  const pts = titles.map((_, i) => ({ x: (i % 2 ? 66 : 30) + Math.round((R() - .5) * 14), y: ROW * i + ROW / 2 }));
  let d = `M${pts[0].x - 6},0 Q${pts[0].x - 10},${ROW / 4} ${pts[0].x},${pts[0].y}`;
  for (let i = 1; i < n; i++) {
    const a = pts[i - 1], b = pts[i], k = 26 + Math.round(R() * 16);
    d += ` C${a.x + (i % 2 ? -k : k) * .3},${a.y + k} ${b.x + (i % 2 ? k : -k)},${b.y - k} ${b.x},${b.y}`;
  }
  const last = pts[n - 1]; d += ` Q${last.x + 6},${last.y + ROW / 3} ${last.x - 4},${ROW * n}`;
  const stops = pts.map((p, i) => `<g class="kroki-stop" style="--i:${i}"><circle cx="${p.x}" cy="${p.y}" r="14"/><text x="${p.x}" y="${p.y + 5}" text-anchor="middle">${i + 1}</text></g>`).join('');
  return `<div class="kroki" style="--rows:${n}">
<svg class="kroki-svg" viewBox="0 0 ${W} ${ROW * n}" width="${W}" height="${ROW * n}" aria-hidden="true"><path class="kroki-road" d="${d}"/><path class="kroki-line draw" pathLength="1" d="${d}"/>${stops}</svg>
<ol class="kroki-list">${titles.map(t => `<li><span>${esc(t)}</span></li>`).join('')}</ol></div>`;
}
