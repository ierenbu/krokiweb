#!/usr/bin/env node
// Katalog anlık kopyası: kroki reposundan yalnızca sitede gösterilecek alanları alır ve data/catalog.json'a yazar.
// Kullanım: node scripts/sync-catalog.mjs [kroki-reposunun-yolu]   (varsayılan: ../kroki)
// Ders metni, soru, kaynak ve çizim ALINMAZ. Alınanlar: alan/kategori adları ve satırları, kursun başlığı, kart sorusu,
// giriş cümlesi (hook), vaadi (promise), bölüm başlıkları, süre (uygulamanın saydığı gibi) ve kaynak sayısı.
import { readFileSync, writeFileSync, existsSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const KROKI = resolve(process.argv[2] || join(ROOT, '..', 'kroki'));
const read = p => JSON.parse(readFileSync(join(KROKI, p), 'utf8'));
if (!existsSync(join(KROKI, 'courses/_categories.json'))) {
  console.error(`kroki reposu bulunamadı: ${KROKI}`); process.exit(1);
}

const cats = read('courses/_categories.json');
const live = read('app/native/content/live.json');
const en = read('app/native/content/en.json');
const pairs = read('brand/pairs.json').pairs;
// Süre: uygulamanın kendi sayımı (app/native/scripts/minutes.mjs), aynı kelime hızlarıyla (pack-minutes.mjs: tr 200, en 290).
const { chapterMinutes } = await import(pathToFileURL(join(KROKI, 'app/native/scripts/minutes.mjs')).href);
const WPM = { tr: 200, en: 290 };

const slugify = s => s.toLowerCase()
  .replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
  .normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const catById = Object.fromEntries(cats.categories.map(c => [c.id, c]));
const pairOfArea = id => pairs.find(p => p.areas.includes(id));

const courses = [];
const usedEn = new Set();
for (const id of live.courses) {
  const tr = read(`courses/${id}/course.tr.json`);
  const enPath = `courses/${id}/course.en.json`;
  const e = existsSync(join(KROKI, enPath)) ? read(enPath) : null;
  const own = (tr.categories || []).filter(c => catById[c]);
  if (!own.length) { console.warn(`kategorisi yok, atlandı: ${id}`); continue; }
  const mins = (c, lang) => Math.max(1, Math.round(c.chapters.filter(ch => (ch.track || 'short') === 'short')
    .reduce((s, ch) => s + chapterMinutes(ch, c.glossary, WPM[lang]), 0)));
  const pick = (c, lang) => c && {
    title: c.title,
    question: c.card_title || (lang === 'tr' ? live.names?.[id] : null) || c.title,
    hook: c.hook || '',
    promise: c.promise || '',
    chapters: c.chapters.filter(ch => (ch.track || 'short') === 'short').map(ch => ch.title),
    minutes: mins(c, lang),
  };
  let enSlug = e ? slugify(e.title) : id;
  if (!enSlug || usedEn.has(enSlug)) enSlug = `${enSlug}-${id}`;
  usedEn.add(enSlug);
  courses.push({
    id, slug: { tr: id, en: enSlug }, area: catById[own[0]].area, categories: own,
    sources: (tr.sources || []).length, tr: pick(tr, 'tr'), en: pick(e, 'en'),
  });
}

const liveIds = new Set(courses.map(c => c.id));
const areas = cats.areas.map(a => {
  const p = pairOfArea(a.id);
  const nameEn = en.areas[a.id] || a.name;
  return { id: a.id, slug: { tr: slugify(a.name), en: slugify(nameEn) }, name: { tr: a.name, en: nameEn },
    pair: p ? { id: p.id, name: p.name, ground: p.ground, partner: p.partner } : null };
}).filter(a => courses.some(c => c.area === a.id));

const categories = cats.categories.map(c => {
  // sıra: editörün listesi, sonra kursun kendi beyanıyla bu kategoride olup listede olmayanlar
  const listed = (c.courses || []).filter(id => liveIds.has(id) && courses.find(x => x.id === id).categories.includes(c.id));
  const rest = courses.filter(x => x.categories.includes(c.id) && !listed.includes(x.id)).map(x => x.id);
  return { id: c.id, area: c.area, name: { tr: c.name, en: en.categories[c.id]?.name || c.name },
    line: { tr: c.line || '', en: en.categories[c.id]?.line || '' },
    color: c.color, partner: c.partner, disclaimer: c.disclaimer || null, courses: [...listed, ...rest] };
}).filter(c => c.courses.length);

// Gerçek sürreal kart ve madalyon görsellerini eşitle (yalnızca canlı alanlar ve kurslar)
const cardsDest = join(ROOT, 'src/assets/cards');
const imgRoot = join(KROKI, 'app/server/images');
if (existsSync(imgRoot)) {
  rmSync(cardsDest, { recursive: true, force: true });
  for (const sub of ['areas', 'wide', 'square', 'medallions']) mkdirSync(join(cardsDest, sub), { recursive: true });
  const copyImg = (from, to) => {
    if (!existsSync(from)) throw new Error(`eksik görsel varlığı: ${from}`);
    copyFileSync(from, to);
  };
  for (const a of areas) copyImg(join(imgRoot, 'cards', `alan-${a.id}.webp`), join(cardsDest, 'areas', `${a.id}.webp`));
  for (const c of courses) {
    copyImg(join(imgRoot, 'cards', `kurs-${c.id}-genis.webp`), join(cardsDest, 'wide', `${c.id}.webp`));
    copyImg(join(imgRoot, 'cards', `kurs-${c.id}-kare.webp`), join(cardsDest, 'square', `${c.id}.webp`));
    copyImg(join(imgRoot, 'medallions', `${c.id}.webp`), join(cardsDest, 'medallions', `${c.id}.webp`));
  }
}

let commit = '', date = '';
try {
  commit = execSync('git rev-parse --short HEAD', { cwd: KROKI }).toString().trim();
  date = execSync('git log -1 --format=%cI', { cwd: KROKI }).toString().trim().slice(0, 10);
} catch {}

const out = { source: { repo: 'ierenbu/kroki', commit, date }, areas, categories, courses };
writeFileSync(join(ROOT, 'data/catalog.json'), JSON.stringify(out, null, 1) + '\n');
console.log(`catalog.json: ${areas.length} alan, ${categories.length} kategori, ${courses.length} kurs + kart görselleri (kroki@${commit}, ${date})`);
