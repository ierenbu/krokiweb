#!/usr/bin/env node
// kroki web sitesinin derleyicisi. Bağımlılık yok: `node build.mjs` → dist/
// Girdi: data/catalog.json (katalog anlık kopyası), content/ (yazılar ve düz sayfalar, Markdown), src/ (şablon, stil, betik).
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, cpSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import cfg from './src/site.config.mjs';
import { T, fill } from './src/i18n.mjs';
import * as tpl from './src/templates.mjs';
import { markdown, frontMatter } from './src/lib/markdown.mjs';
import { num, words, esc } from './src/lib/util.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const DIST = join(ROOT, 'dist');
const read = p => readFileSync(join(ROOT, p), 'utf8');
const t0 = Date.now();
rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

const out = (path, content) => { // '/katalog/' -> dist/katalog/index.html
  const file = join(DIST, path.endsWith('/') ? path + 'index.html' : path);
  mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, content);
};
const hashOf = buf => createHash('sha256').update(buf).digest('hex').slice(0, 10);

/* ---------- varlıklar ---------- */
cpSync(join(ROOT, 'src/assets'), join(DIST, 'assets'), { recursive: true, filter: s => !/\/(css|js)$/.test(s) && !/\.(css|js)$/.test(s) });
if (existsSync(join(ROOT, 'static'))) cpSync(join(ROOT, 'static'), DIST, { recursive: true });
const fontV = n => `/assets/fonts/${n}?v=${hashOf(readFileSync(join(ROOT, 'src/assets/fonts', n)))}`;
const assets = { fontDisplay: fontV('RedHatDisplay.woff2'), fontText: fontV('RedHatText.woff2') };
const emit = (src, dir) => {
  let body = read(src);
  if (src.endsWith('.css')) body = body.replace('__FONT_DISPLAY__', assets.fontDisplay).replace('__FONT_TEXT__', assets.fontText);
  const name = src.split('/').pop().replace(/\.(css|js)$/, `.${hashOf(body)}.$1`);
  out(`/assets/${dir}/${name}`, body); return `/assets/${dir}/${name}`;
};
assets.css = emit('src/assets/css/site.css', 'css');
assets.js = emit('src/assets/js/site.js', 'js');
assets.catalogJs = emit('src/assets/js/catalog.js', 'js');
writeFileSync(join(DIST, 'favicon.svg'), read('src/assets/icons/app-icon-ios.svg'));

/* ---------- veri ---------- */
const cat = JSON.parse(read('data/catalog.json'));
const index = (list) => Object.fromEntries(list.map(x => [x.id, x]));
const byArea = {};
for (const a of cat.areas) {
  const order = cat.categories.filter(c => c.area === a.id).flatMap(c => c.courses);
  byArea[a.id] = [...new Set(order)].map(id => cat.courses.find(c => c.id === id));
}
const totals = { areas: cat.areas.length, categories: cat.categories.length, courses: cat.courses.length,
  chapters: cat.courses.reduce((s, c) => s + c.tr.chapters.length, 0), sources: cat.courses.reduce((s, c) => s + c.sources, 0) };
const vars = lang => Object.fromEntries(Object.entries(totals).map(([k, v]) => [k, num(v, lang)]));

/* ---------- içerik ---------- */
const figure = lang => (name, caption) => {
  const svg = read(`content/blog/figures/${name}.svg`).replace(/<\?xml[^>]*>\s*/, '');
  return `<figure class="fig reveal" lang="${lang}"><div class="fig-scroll" lang="${lang}">${svg}</div>${caption ? `<figcaption>${caption}</figcaption>` : ''}</figure>`;
};
const posts = {};
for (const lang of ['tr', 'en']) {
  posts[lang] = readdirSync(join(ROOT, 'content/blog', lang)).filter(f => f.endsWith('.md') && !f.startsWith('_')).map(f => {
    const { meta, body } = frontMatter(read(`content/blog/${lang}/${f}`));
    for (const k of ['key', 'title', 'description', 'date']) if (!meta[k]) throw new Error(`content/blog/${lang}/${f}: "${k}" eksik`);
    const html = markdown(body, { figure: figure(lang) });
    return { ...meta, slug: meta.slug || f.replace(/\.md$/, ''), html, minutes: Math.max(1, Math.round(words(html) / (lang === 'tr' ? 180 : 220))),
      thumb: meta.thumb ? read(`content/blog/figures/${meta.thumb}.svg`) : '',
      og: existsSync(join(ROOT, `src/assets/og/${meta.key}-${lang}.jpg`)) ? `/assets/og/${meta.key}-${lang}.jpg` : '' };
  }).sort((a, b) => b.date.localeCompare(a.date) || (+a.order || 99) - (+b.order || 99) || a.slug.localeCompare(b.slug));
}
const pages = {};
for (const lang of ['tr', 'en']) {
  pages[lang] = readdirSync(join(ROOT, 'content/pages', lang)).filter(f => f.endsWith('.md')).map(f => {
    const { meta, body } = frontMatter(read(`content/pages/${lang}/${f}`));
    const live = !!cfg.appStoreUrl;
    const cut = body.replace(new RegExp(`<!-- ${live ? 'soon' : 'live'} -->[\\s\\S]*?<!-- /${live ? 'soon' : 'live'} -->\\n?`, 'g'), '').replace(/<!-- \/?(soon|live) -->\n?/g, '');
    const html = markdown(fill(cut, { ...vars(lang), email: cfg.contactEmail }));
    const faq = meta.faq ? [...html.matchAll(/<h3[^>]*>(.*?)<\/h3>\n<p>([\s\S]*?)<\/p>/g)].map(m => [m[1], m[2]].map(s => s.replace(/<[^>]+>/g, ''))) : null;
    return { ...meta, html, faq, band: meta.band === 'true' };
  });
}
for (const lang of ['tr', 'en']) for (const pg of pages[lang]) {
  pg.path = tpl.R[pg.key]?.[lang]; if (!pg.path) throw new Error(`content/pages/${lang}: "${pg.key}" için yol yok`);
  const other = lang === 'tr' ? 'en' : 'tr';
  pg.alt = pages[other].some(x => x.key === pg.key) ? tpl.R[pg.key][other] : null;
}

// Uygulamadaki bağlantılar iki dilde de aynı belgeyi açmalı.
for (const key of ['privacy', 'terms', 'kvkk', 'support']) {
  for (const lang of ['tr', 'en']) {
    const matches = pages[lang].filter(pg => pg.key === key);
    if (matches.length !== 1 || !matches[0].alt) throw new Error(`${key} için Türkçe ve İngilizce sayfa gerekli`);
    const pg = matches[0];
    if (/class=["'](?:draft|ph)["']|\{\{|\b(?:draft|taslak)\s*·|teyit edilecek|legal name and address pending/i.test(pg.html)) {
      throw new Error(`${pg.path} içinde yayımlanmaması gereken çalışma notu var`);
    }
    if (!pg.html.includes(`href="mailto:${cfg.contactEmail}"`)) throw new Error(`${pg.path} iletişim bağlantısı eksik`);
  }
}

const logo = read('src/assets/logo/kroki-wordmark-current.svg').replace(/<title>.*?<\/title>/, '').replace(' role="img" aria-label="kroki"', ' aria-hidden="true"');
const ctx = { cat, byArea, posts, assets, logo, vars, year: new Date().getUTCFullYear(),
  courseById: index(cat.courses), catById: index(cat.categories), areaById: index(cat.areas) };
for (const id of cfg.heroExamples) if (!ctx.courseById[id]) throw new Error(`site.config heroExamples: "${id}" katalogda yok`);
for (const col of tpl.COLLECTIONS) for (const id of col.courses) {
  if (!ctx.courseById[id]) throw new Error(`collections: "${id}" katalogda yok`);
  if (!existsSync(join(ROOT, `src/assets/cards/square/${id}.webp`))) throw new Error(`collections: "${id}" kapak görseli eksik`);
}
for (const a of cat.areas) if (!existsSync(join(ROOT, `src/assets/cards/areas/${a.id}.webp`))) throw new Error(`alan görseli eksik: ${a.id}`);
for (const c of cat.courses) for (const kind of ['wide', 'square', 'medallions']) {
  if (!existsSync(join(ROOT, `src/assets/cards/${kind}/${c.id}.webp`))) throw new Error(`kurs görseli eksik: ${kind}/${c.id}`);
}

/* ---------- sayfalar ---------- */
const urls = []; // sitemap: {loc, alt:{tr,en}, lastmod}
const page = (path, html, alt, lastmod) => { out(path, html); urls.push({ path, alt, lastmod }); };
const R = tpl.R;
for (const lang of ['tr', 'en']) {
  const o = lang === 'tr' ? 'en' : 'tr';
  page(R.home[lang], tpl.home(ctx, lang), { [lang]: R.home[lang], [o]: R.home[o] }, cat.source.date);
  page(R.catalog[lang], tpl.catalog(ctx, lang), { [lang]: R.catalog[lang], [o]: R.catalog[o] }, cat.source.date);
  for (const a of cat.areas) page(R.area(a)[lang], tpl.area(ctx, lang, a), R.area(a), cat.source.date);
  for (const c of cat.courses) if (c[lang]) page(R.course(c)[lang], tpl.course(ctx, lang, c), c[o] ? R.course(c) : { [lang]: R.course(c)[lang] }, cat.source.date);
  page(R.blog[lang], tpl.blogIndex(ctx, lang), { [lang]: R.blog[lang], [o]: R.blog[o] }, posts[lang][0]?.date);
  for (const p of posts[lang]) {
    const twin = posts[o].find(x => x.key === p.key);
    page(R.post(lang, p.slug), tpl.post(ctx, lang, p), { [lang]: R.post(lang, p.slug), ...(twin ? { [o]: R.post(o, twin.slug) } : {}) }, p.updated || p.date);
  }
  for (const pg of pages[lang]) page(pg.path, tpl.staticPage(ctx, lang, pg), { [lang]: pg.path, ...(pg.alt ? { [o]: pg.alt } : {}) }, pg.updated);
  // RSS
  out(`${R.blog[lang]}rss.xml`, `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>kroki · ${T[lang].blog.h1}</title><link>${cfg.origin}${R.blog[lang]}</link><description>${esc(T[lang].blog.desc)}</description><language>${lang}</language>
<atom:link href="${cfg.origin}${R.blog[lang]}rss.xml" rel="self" type="application/rss+xml"/>
${posts[lang].map(p => `<item><title>${esc(p.title)}</title><link>${cfg.origin}${R.post(lang, p.slug)}</link><guid>${cfg.origin}${R.post(lang, p.slug)}</guid><pubDate>${new Date(p.date).toUTCString()}</pubDate><description>${esc(p.description)}</description></item>`).join('\n')}
</channel></rss>\n`);
}
out('/404.html', tpl.notFound(ctx));

/* ---------- sitemap, robots, başlıklar, yönlendirmeler ---------- */
out('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.map(u => `<url><loc>${cfg.origin}${u.path}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}${Object.entries(u.alt || {}).filter(([, v]) => v).map(([l, v]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${cfg.origin}${v}"/>`).join('')}</url>`).join('\n')}
</urlset>\n`);
out('/robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${cfg.origin}/sitemap.xml\n`);
out('/_headers', `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; form-action 'self'; base-uri 'self'; frame-ancestors 'none'
/assets/css/*
  Cache-Control: public, max-age=31536000, immutable
/assets/js/*
  Cache-Control: public, max-age=31536000, immutable
/assets/fonts/*
  Cache-Control: public, max-age=31536000, immutable
/assets/cards/*
  Cache-Control: public, max-age=604800
/assets/photos/*
  Cache-Control: public, max-age=604800
/assets/og/*
  Cache-Control: public, max-age=86400
`);
// Kısa adresler (App Store Connect alanları ve elle yazanlar için) ve eski adresler
out('/_redirects', `/privacy.html /gizlilik/ 301
/terms.html /kosullar/ 301
/support.html /destek/ 301
/privacy /en/privacy/ 301
/terms /en/terms/ 301
/support /en/support/ 301
/about /en/about/ 301
/catalog /en/catalog/ 301
/gizlilik-politikasi /gizlilik/ 301
/kullanim-kosullari /kosullar/ 301
/iletisim /destek/ 301
/aydinlatma-metni /kvkk/ 301
`);

console.log(`dist/: ${urls.length} sayfa (${totals.areas} alan, ${totals.courses} kurs, ${posts.tr.length}+${posts.en.length} yazı) · ${Date.now() - t0} ms`);
