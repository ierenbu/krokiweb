#!/usr/bin/env node
// Derlenen siteyi denetler: kırık iç bağlantı, eksik dosya, başlık/açıklama/canonical/hreflang,
// marka yazımı (küçük harf kroki), bildirim formunun yokluğu, özel dosya sızıntısı ve yeni ana sayfa yapıları.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
if (!existsSync(DIST)) { console.error('dist/ yok. Önce: node build.mjs'); process.exit(1); }
const walk = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk(DIST), html = files.filter(f => f.endsWith('.html'));
const redirects = new Set(readFileSync(join(DIST, '_redirects'), 'utf8').split('\n').map(l => l.split(/\s+/)[0]).filter(Boolean));
const exists = url => {
  const path = decodeURI(url.split('#')[0].split('?')[0]); if (!path) return true;
  if (redirects.has(path) || redirects.has(path.replace(/\/$/, '')) || path.startsWith('/api/')) return true;
  const p = join(DIST, path); return existsSync(p) && (statSync(p).isFile() || existsSync(join(p, 'index.html')));
};
const problems = []; const bad = (file, msg) => problems.push(`${file.slice(DIST.length)}: ${msg}`);
const pages = new Map(); let links = 0;

// Özel kaynakların dist içine sızmaması
for (const f of files) {
  const rel = f.slice(DIST.length);
  if (/handoff|catalog\.json|course\.(tr|en)\.json|PROMPT\.md|DESIGN\.md/i.test(rel)) bad(f, 'özel dosya dist içine sızmış');
}

for (const f of html) {
  const s = readFileSync(f, 'utf8'); const is404 = f.endsWith('404.html');
  for (const m of s.matchAll(/\s(?:href|src|action)="([^"]+)"/g)) {
    const u = m[1]; if (/^(https?:|mailto:|data:|#)/.test(u)) continue;
    links++; if (!u.startsWith('/')) bad(f, `göreli adres: ${u}`); else if (!exists(u)) bad(f, `kırık bağlantı: ${u}`);
  }
  for (const m of s.matchAll(/content="https:\/\/learnwithkroki\.com(\/assets\/[^"]+)"/g)) if (!exists(m[1])) bad(f, `eksik görsel: ${m[1]}`);
  for (const id of [...s.matchAll(/href="#([^"]+)"/g)].map(m => m[1])) if (!s.includes(`id="${id}"`)) bad(f, `sayfada #${id} yok`);
  if (!/<title>[^<]{5,}<\/title>/.test(s)) bad(f, 'başlık yok');
  if ((s.match(/<h1[\s>]/g) || []).length !== (is404 ? 2 : 1)) bad(f, 'h1 sayısı beklenenden farklı');
  if (is404) continue;
  const desc = s.match(/<meta name="description" content="([^"]*)"/)?.[1] || '';
  if (desc.length < 50 || desc.length > 200) bad(f, `açıklama ${desc.length} karakter`);
  const canon = s.match(/<link rel="canonical" href="https:\/\/learnwithkroki\.com([^"]+)"/)?.[1];
  if (!canon) bad(f, 'canonical yok'); else if (!exists(canon)) bad(f, `canonical kırık: ${canon}`);
  pages.set(canon, Object.fromEntries([...s.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="https:\/\/learnwithkroki\.com([^"]+)"/g)].map(m => [m[1], m[2]])));
  if (!/<html lang="(tr|en)"/.test(s)) bad(f, 'lang yok');
  for (const m of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) try { JSON.parse(m[1]); } catch { bad(f, 'JSON-LD bozuk'); }
}

for (const [path, alt] of pages) for (const [lang, to] of Object.entries(alt)) {
  if (lang === 'x-default') continue;
  if (!pages.has(to)) problems.push(`${path}: hreflang ${lang} → ${to} yok`);
  else if (!Object.values(pages.get(to)).includes(path)) problems.push(`${path}: ${to} geri bağlamıyor (hreflang)`);
}

const sm = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
for (const m of sm.matchAll(/<loc>https:\/\/learnwithkroki\.com([^<]+)<\/loc>/g)) if (!exists(m[1])) problems.push(`sitemap: ${m[1]} yok`);

// Emekli edilen marka, büyük harf Kroki, bildirim formu denetimi
for (const f of files.filter(f => /\.(html|css|js|svg|xml)$/.test(f))) {
  const s = readFileSync(f, 'utf8');
  for (const old of [/#2347B5/i, /defter-pattern/i, /kroki-logo-blue/i]) if (old.test(s)) bad(f, `emekli marka izi: ${old}`);
  if (/\.(html|xml|js|svg)$/.test(f)) {
    if (/\bK[rR][oO][kK][iİ]/u.test(s)) bad(f, 'büyük harfle Kroki yazımı');
    if (/<form[\s>]|data-notify|\/api\/notify|haber ver|notify me/i.test(s)) bad(f, 'bildirim formu izi');
  }
}
for (const wf of ['worker/index.js', 'worker/notify.js']) {
  const wp = join(DIST, '..', wf);
  if (existsSync(wp)) {
    const ws = readFileSync(wp, 'utf8').replace(/\/\/.*$/gm, '');
    if (/\bK[rR][oO][kK][iİ]/u.test(ws)) problems.push(`${wf}: büyük harfle Kroki yazımı`);
  }
}

// Yeni ana sayfa (TR + EN) yapısal denetimi
for (const homePath of ['/index.html', '/en/index.html']) {
  const f = join(DIST, homePath);
  const s = readFileSync(f, 'utf8');
  if (!s.includes('/assets/photos/portal.webp')) bad(f, 'portal.webp eksik');
  for (const spot of ['arch', 'moon', 'cinema']) if (!s.includes(`data-spot="${spot}"`)) bad(f, `soru noktası eksik: ${spot}`);
  if (s.includes('id="dene"') || s.includes('blindspot')) bad(f, 'eski kör nokta dersi kalmış');
  const colMatch = s.match(/<script type="application\/json" id="collections-data">([\s\S]*?)<\/script>/);
  if (!colMatch) bad(f, 'collections-data eksik');
  else {
    const cols = JSON.parse(colMatch[1]);
    if (cols.length < 5) bad(f, `seçki sayısı yetersiz: ${cols.length}`);
    for (const col of cols) {
      if (col.books.length !== 5) bad(f, `${col.id} seçkisinde 5 kitap yok`);
      for (const b of col.books) {
        if (!exists(b.href)) bad(f, `kırık kitap bağlantısı: ${b.href}`);
        if (!exists(b.img)) bad(f, `eksik kitap kapağı: ${b.img}`);
      }
    }
  }
  if (!s.includes('App Store') || !s.includes('Google Play')) bad(f, 'iki mağaza düğmesi eksik');
}

if (problems.length) { console.error(problems.slice(0, 60).join('\n')); console.error(`\nCHECK FAILED: ${problems.length} sorun`); process.exit(1); }
console.log(`CHECK OK: ${html.length} sayfa, ${links} iç bağlantı, ${pages.size} canonical, sitemap, hreflang ve yeni ana sayfa tutarlı`);
