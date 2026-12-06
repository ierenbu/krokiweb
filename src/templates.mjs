// Sayfa şablonları. Her fonksiyon HTML metni döndürür; build.mjs bunları dist/ altına yazar.
import cfg from './site.config.mjs';
import { T, fill } from './i18n.mjs';
import { DEMOS } from './demos.mjs';
import { art } from './art.mjs';
import { krokiList } from './lib/kroki.mjs';
import { esc, cardLight, cardDark, markDark, num, date, clip } from './lib/util.mjs';

export const R = {
  home: { tr: '/', en: '/en/' },
  catalog: { tr: '/katalog/', en: '/en/catalog/' },
  blog: { tr: '/blog/', en: '/en/blog/' },
  about: { tr: '/hakkinda/', en: '/en/about/' },
  support: { tr: '/destek/', en: '/en/support/' },
  privacy: { tr: '/gizlilik/', en: '/en/privacy/' },
  terms: { tr: '/kosullar/', en: '/en/terms/' },
  kvkk: { tr: '/kvkk/', en: '/en/kvkk/' },
  area: a => ({ tr: `/katalog/${a.slug.tr}/`, en: `/en/catalog/${a.slug.en}/` }),
  course: c => ({ tr: `/kurs/${c.slug.tr}/`, en: c.en ? `/en/course/${c.slug.en}/` : undefined }),
  post: (lang, slug) => (lang === 'tr' ? `/blog/${slug}/` : `/en/blog/${slug}/`),
};
const LIVE = !!cfg.appStoreUrl;
const abs = u => cfg.origin + u;
const tone = c => `--c:${cardLight(c)};--cd:${cardDark(c)};--m:${c};--md:${markDark(c)}`;
const arrow = '<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';

/* ---------- parçalar ---------- */
export function layout(ctx, { lang, path, alt = {}, title, desc, body, og, type = 'website', jsonld = [], cls = '', scripts = [], noindex = false }) {
  const t = T[lang]; const A = ctx.assets;
  const other = alt[t.other] || R.home[t.other];
  desc = clip(desc);
  const ogImg = abs(og || `/assets/og/default-${lang}.png`);
  const ld = [{ '@context': 'https://schema.org', '@type': 'Organization', name: 'Kroki', url: cfg.origin, logo: abs('/assets/icons/icon-512.png'), email: cfg.contactEmail }, ...jsonld];
  const nav = [[R.catalog[lang], t.nav.catalog], [R.blog[lang], t.nav.blog], [R.about[lang], t.nav.about]];
  const cur = u => (path.startsWith(u) && u !== R.home[lang] ? ' aria-current="page"' : '');
  const ctaBtn = LIVE
    ? `<a class="btn btn--sm" href="${cfg.appStoreUrl}" rel="noopener">${t.cta.downloadShort}</a>`
    : `<a class="btn btn--sm" href="${path === R.home[lang] ? '' : R.home[lang]}#haber">${t.cta.notifyShort}</a>`;
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${abs(path)}">`}
${noindex ? '' : Object.entries({ [lang]: path, ...alt }).map(([l, u]) => `<link rel="alternate" hreflang="${l}" href="${abs(u)}">`).join('\n')}
${noindex ? '' : `<link rel="alternate" hreflang="x-default" href="${abs(lang === 'en' ? path : alt.en || path)}">`}
<meta name="theme-color" content="#EEEEE8" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#141518" media="(prefers-color-scheme: dark)">
<meta property="og:site_name" content="Kroki">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${abs(path)}">
<meta property="og:image" content="${ogImg}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:locale" content="${t.locale}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/assets/icons/icon-48.png" sizes="48x48" type="image/png">
<link rel="apple-touch-icon" href="/assets/icons/apple-touch-icon.png">
<link rel="alternate" type="application/rss+xml" title="Kroki · ${t.nav.blog}" href="${R.blog[lang]}rss.xml">
<link rel="preload" href="${A.fontDisplay}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${A.fontText}" as="font" type="font/woff2" crossorigin>
<script>(function(){try{var t=localStorage.getItem('kroki-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}document.documentElement.classList.add('js')})()</script>
<link rel="stylesheet" href="${A.css}">
${ld.map(o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body class="${cls}">
<a class="skip" href="#icerik">${t.nav.skip}</a>
<div class="langbar" data-langbar hidden><p><span lang="${t.other}">${t.langBar.text}</span> <a href="${other}" lang="${t.other}" hreflang="${t.other}" data-lang-go>${t.langBar.go}</a></p><button type="button" data-lang-stay>${t.langBar.stay}</button></div>
<header class="site-head">
<div class="wrap head-row">
<a class="logo" href="${R.home[lang]}" aria-label="Kroki">${ctx.logo}</a>
<nav class="nav" id="nav" aria-label="${t.nav.menu}">
${nav.map(([u, l]) => `<a href="${u}"${cur(u)}>${l}</a>`).join('')}
</nav>
<div class="head-end">
<a class="lang" href="${other}" hreflang="${t.other}" lang="${t.other}" title="${t.otherLabel}" data-lang-switch="${t.other}"><b>${t.thisShort}</b><span>${t.otherShort}</span></a>
${ctaBtn}
<button class="menu-btn" type="button" aria-controls="nav" aria-expanded="false" data-menu><span class="vh">${t.nav.menu}</span><i></i><i></i></button>
</div>
</div>
</header>
<main id="icerik">
${body}
</main>
<footer class="site-foot">
<div class="wrap foot-grid">
<div class="foot-brand"><p>${t.footer.line}</p><p><a href="mailto:${cfg.contactEmail}">${cfg.contactEmail}</a></p></div>
<nav aria-label="${t.footer.explore}"><h2>${t.footer.explore}</h2><a href="${R.catalog[lang]}">${t.nav.catalog}</a><a href="${R.blog[lang]}">${t.nav.blog}</a><a href="${R.home[lang]}#dene">${t.home.demoEyebrow}</a></nav>
<nav aria-label="${t.footer.company}"><h2>${t.footer.company}</h2><a href="${R.about[lang]}">${t.nav.about}</a><a href="${R.support[lang]}">${t.nav.support}</a><a href="${other}" hreflang="${t.other}" lang="${t.other}" data-lang-switch="${t.other}">${t.otherLabel}</a></nav>
<nav aria-label="${t.footer.legal}"><h2>${t.footer.legal}</h2><a href="${R.privacy[lang]}">${t.footer.privacy}</a><a href="${R.terms[lang]}">${t.footer.terms}</a><a href="${R.kvkk[lang]}">${t.footer.kvkk}</a></nav>
</div>
<div class="wrap foot-end"><p>${fill(t.footer.rights, { year: ctx.year })}</p>
<div class="theme" role="group" aria-label="${t.footer.theme}"><button type="button" data-theme-set="auto">${t.footer.themeAuto}</button><button type="button" data-theme-set="light">${t.footer.themeLight}</button><button type="button" data-theme-set="dark">${t.footer.themeDark}</button></div></div>
</footer>
<script src="${A.js}" defer></script>
${scripts.map(s => `<script src="${s}" defer></script>`).join('\n')}
</body>
</html>`;
}

const station = (n, label) => `<p class="station reveal"><span class="station-n">${String(n).padStart(2, '0')}</span><svg viewBox="0 0 64 8" aria-hidden="true"><path class="draw" pathLength="1" d="M2,4 H62"/></svg><span>${label}</span></p>`;

/** "Çıkınca haber ver" formu ya da mağaza düğmesi */
let ctaSeq = 0; // sayfadaki birden çok form için sıra numarası (derleme her seferinde aynı çıktıyı verir)
export function cta(lang, { id = '', compact = false } = {}) {
  const t = T[lang].cta;
  if (LIVE) return `<div class="cta-live"${id ? ` id="${id}"` : ''}><a class="btn btn--lg" href="${cfg.appStoreUrl}" rel="noopener">${t.download}</a></div>`;
  const uid = id || 'n' + (++ctaSeq);
  return `<form class="notify${compact ? ' notify--compact' : ''}"${id ? ` id="${id}"` : ''} action="${cfg.notifyEndpoint}" method="post" data-notify data-lang="${lang}" novalidate>
<div class="notify-row"><label class="vh" for="e-${uid}">${t.emailLabel}</label>
<input id="e-${uid}" name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="${t.emailPlaceholder}" required>
<input class="hp" name="website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true"><input type="hidden" name="lang" value="${lang}">
<button class="btn" type="submit">${t.submit}</button></div>
<p class="notify-note" data-note>${t.note}</p>
<p class="notify-msg" role="status" aria-live="polite" data-msg data-ok="${esc(t.ok)}" data-invalid="${esc(t.invalid)}" data-fail="${esc(t.fail)}" data-mail="${cfg.contactEmail}"></p>
</form>`;
}

const courseCard = (ctx, lang, c, cat) => {
  const d = c[lang]; const t = T[lang];
  const q = d.question !== d.title ? d.question : d.title;
  return `<a class="ccard" href="${R.course(c)[lang]}" style="${tone((cat || ctx.catById[c.categories[0]]).color)}" data-q="${esc((d.title + ' ' + d.question).toLocaleLowerCase(lang))}">
<h3>${esc(q)}</h3><p><span>${esc(d.title)}</span><span class="tnum">${fill(t.minutesShort, { m: d.minutes })}</span></p></a>`;
};

/* ---------- canlı ders ---------- */
function lessonScreen(lang, s, demo) {
  const t = T[lang].demo;
  const head = (s.eyebrow ? `<p class="eyebrow">${esc(s.eyebrow)}</p>` : '') + (s.headline ? `<h3 class="ls-h">${esc(s.headline)}</h3>` : '');
  const body = (s.body || []).map(x => `<p>${esc(x)}</p>`).join('');
  if (s.type === 'hook') return `<section class="ls" data-type="hook">${head}<div class="ls-art">${art.room()}</div>${body}</section>`;
  if (s.type === 'build') return `<section class="ls" data-type="build" data-beats="${s.beats.length}">${head}
<div class="ls-art ls-art--bleed bs">${art.blindspot()}</div>
<ol class="beats">${s.beats.map((b, i) => `<li${i ? '' : ' class="is-on"'}><span class="beat-n">${i + 1}</span><p>${esc(b)}</p></li>`).join('')}</ol>
<details class="hint"><summary>${t.hint}</summary><p>${esc(s.hint)}</p></details></section>`;
  if (s.type === 'mc') return `<section class="ls" data-type="mc" data-need="${esc(t.pickFirst)}"><h3 class="ls-q">${esc(s.q)}</h3>
<div class="opts" role="group" aria-label="${esc(s.q)}">${s.options.map((o, i) => `<button type="button" class="opt" data-i="${i}"${o.ok ? ' data-ok' : ''}><span>${esc(o.t)}</span><i class="opt-mark" aria-hidden="true"></i></button>`).join('')}</div>
<div class="fb" role="status" aria-live="polite">${s.options.map((o, i) => `<p data-i="${i}" hidden><b>${o.ok ? t.right : t.wrong}.</b> ${esc(o.ok ? o.fb.replace(/^(Doğru|Right)\.\s*/, '') : o.fb)}</p>`).join('')}</div></section>`;
  if (s.type === 'story') return `<section class="ls" data-type="story">${head}<div class="ls-art">${art.eye()}</div>
<ol class="parts">${s.labels.map(l => `<li>${esc(l)}</li>`).join('')}</ol>${body}</section>`;
  if (s.type === 'slider') return `<section class="ls" data-type="slider" data-target="${s.target}" data-need="${esc(t.slideFirst)}">${head}
<p class="ls-task">${esc(s.q)}</p><div class="ls-art">${art.bars(s.bars)}</div>
<div class="slider"><label for="sl-${demo.id}">${esc(s.varLabel)} <output class="tnum" data-in>${s.start}</output></label>
<input id="sl-${demo.id}" type="range" min="${s.min}" max="${s.max}" step="1" value="${s.start}">
<p class="slider-out"><span>${esc(s.outLabel)}</span><b class="tnum" data-out>1,04</b></p></div>
<p class="hit" role="status" aria-live="polite" hidden>${esc(s.hit)}</p></section>`;
  return '';
}
function lesson(ctx, lang) {
  const t = T[lang]; const demos = DEMOS[lang];
  return `<div class="lesson" data-lesson data-step="${esc(t.demo.step)}">
<div class="lesson-tabs" role="tablist" aria-label="${t.home.demoTabs}">${demos.map((d, i) => `<button type="button" role="tab" id="tab-${d.id}" aria-controls="demo-${d.id}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${esc(d.tab)}</button>`).join('')}</div>
<div class="lesson-card">
${demos.map((d, i) => {
    const c = ctx.courseById[d.course]; const n = d.screens.length + 1;
    const end = `<section class="ls ls-end" data-type="end"><p class="eyebrow">${esc(c[lang].title)}</p><h3 class="ls-h">${t.demo.endTitle}</h3>
<p>${fill(t.demo.endBody, { course: esc(c[lang].title), chapter: d.chapter, n: c[lang].chapters.length })}</p>
<div class="ls-end-actions"><a class="btn" href="${R.course(c)[lang]}">${t.demo.course}</a><button type="button" class="btn btn--secondary" data-other>${t.demo.other}</button><button type="button" class="btn btn--text" data-again>${t.demo.again}</button></div></section>`;
    return `<article class="demo" id="demo-${d.id}" role="tabpanel" aria-labelledby="tab-${d.id}"${i ? ' hidden' : ''}>
<header class="demo-top"><p class="eyebrow">${esc(d.eyebrow)}</p><div class="demo-prog" aria-hidden="true">${'<i></i>'.repeat(n)}</div><p class="vh" data-pos aria-live="polite"></p></header>
<div class="demo-body">${d.screens.map(s => lessonScreen(lang, s, d)).join('\n')}${end}</div>
<footer class="demo-foot"><button type="button" class="btn btn--text demo-back" data-back>${t.demo.back}</button><p class="nudge" data-nudge role="status" aria-live="polite"></p><button type="button" class="btn demo-next" data-next>${t.demo.next}</button></footer>
</article>`;
  }).join('\n')}
</div></div>`;
}

/* ---------- ana sayfa ---------- */
export function home(ctx, lang) {
  const t = T[lang]; const h = t.home; const v = ctx.vars(lang);
  const whyArt = [art.whyDraw, art.whyTime, art.whyTouch, art.whySource];
  const areas = ctx.cat.areas;
  const body = `
<section class="hero">
<div class="wrap hero-grid">
<div class="hero-copy">
<p class="pill reveal">${LIVE ? t.cta.live : t.cta.soon}</p>
<h1 class="hero-h reveal">${h.h1a} <span class="k-mark">${h.h1mark}<svg viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><path class="draw" pathLength="1" d="M2,7 Q14,1 26,7 T50,7 T74,7 T98,7 T122,7 T146,7 T170,7 T198,7"/></svg></span>${h.h1b.startsWith('.') ? '' : ' '}${h.h1b}</h1>
<p class="hero-lead reveal">${fill(h.lead, v)}</p>
<div class="hero-cta reveal">${cta(lang, { id: 'haber-ust' })}<a class="more" href="#dene">${h.tryLink}${arrow}</a></div>
<dl class="stats reveal">${h.stats.map(([n, l]) => `<div><dt>${l}</dt><dd class="tnum">${fill(n, v)}</dd></div>`).join('')}</dl>
</div>
<div class="hero-demo reveal" id="dene"><p class="eyebrow hero-demo-eyebrow">${h.demoEyebrow}</p>${lesson(ctx, lang)}</div>
</div>
</section>

<section class="sec" id="kutuphane">
<div class="wrap">
${station(1, h.libEyebrow)}
<div class="sec-head"><h2 class="reveal">${fill(h.libH2, v)}</h2><p class="lead reveal">${h.libLead}</p></div>
<div class="atlas reveal" data-atlas>
<div class="atlas-tabs" role="tablist" aria-label="${h.libPick}">${areas.map((a, i) => `<button type="button" role="tab" id="at-${a.id}" aria-controls="ap-${a.id}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''} style="${tone(a.pair.ground)}"><span>${esc(a.name[lang])}</span><b class="tnum">${ctx.byArea[a.id].length}</b></button>`).join('')}</div>
<div class="atlas-panels">${areas.map((a, i) => {
    const list = ctx.byArea[a.id]; const cats = ctx.cat.categories.filter(c => c.area === a.id);
    return `<div class="atlas-panel" id="ap-${a.id}" role="tabpanel" aria-labelledby="at-${a.id}"${i ? ' hidden' : ''}>
<p class="atlas-meta"><span class="swatch" style="--g:${a.pair.ground};--p:${a.pair.partner}" aria-hidden="true"></span>${cats.slice(0, 6).map(c => esc(c.name[lang])).join(' · ')}${cats.length > 6 ? ' …' : ''}</p>
<div class="cgrid">${list.slice(0, 6).map(c => courseCard(ctx, lang, c)).join('')}</div>
<a class="more" href="${R.area(a)[lang]}">${h.libArea}${arrow}</a></div>`;
  }).join('')}</div>
</div>
<p class="sec-more reveal"><a class="btn btn--secondary" href="${R.catalog[lang]}">${h.libAll}</a></p>
</div>
</section>

<section class="sec" id="yaklasim">
<div class="wrap">
${station(2, h.whyEyebrow)}
<div class="sec-head"><h2 class="reveal">${h.whyH2}</h2><p class="lead reveal">${h.whyLead}</p></div>
<div class="why">${h.why.map(([q, a], i) => `<article class="why-item reveal" style="--d:${i}">${whyArt[i]()}<h3>${q}</h3><p>${fill(a, v)}</p></article>`).join('')}</div>
</div>
</section>

<section class="sec" id="yazilar">
<div class="wrap">
${station(3, h.blogEyebrow)}
<div class="sec-head sec-head--row"><h2 class="reveal">${h.blogH2}</h2><a class="more reveal" href="${R.blog[lang]}">${h.blogAll}${arrow}</a></div>
<div class="posts">${ctx.posts[lang].slice(0, 4).map(p => postCard(lang, p)).join('')}</div>
</div>
</section>
${endBand(lang)}`;
  return layout(ctx, { lang, path: R.home[lang], alt: { [t.other]: R.home[t.other] }, title: h.title, desc: fill(t.metaDesc, v), body, cls: 'page-home', scripts: [ctx.assets.lessonJs],
    jsonld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Kroki', url: abs(R.home[lang]), inLanguage: lang },
      { '@context': 'https://schema.org', '@type': 'MobileApplication', name: 'Kroki', operatingSystem: 'iOS', applicationCategory: 'EducationalApplication', inLanguage: ['tr', 'en'], description: fill(t.metaDesc, v), ...(LIVE ? { installUrl: cfg.appStoreUrl } : {}) }] });
}

const endBand = (lang, h2, lead) => { const h = T[lang].home; return `
<section class="band" id="haber">
<div class="wrap band-in"><div class="band-k" aria-hidden="true"><svg viewBox="21.75 13.75 61.5 75"><g fill="none" stroke="currentColor" stroke-width="13.5" stroke-linecap="round" stroke-linejoin="round"><path class="draw" pathLength="1" d="M28.5 20.5 V82"/><path class="draw d2" pathLength="1" d="M30 70 C39 46 78 41 74 57.5 C70.5 70 50 71 40.5 66.5 C54 72.5 66 78.5 76.5 82"/></g></svg></div>
<div><h2 class="reveal">${h2 || h.endH2}</h2><p class="lead reveal">${lead || (LIVE ? h.endLeadLive : h.endLead)}</p>${cta(lang, { id: 'haber-alt' })}</div></div>
</section>`; };

const postCard = (lang, p) => `<a class="post-card reveal" href="${R.post(lang, p.slug)}"><div class="post-fig" aria-hidden="true">${p.thumb || ''}</div><div class="post-card-txt"><p class="eyebrow">${date(p.date, lang)} · ${fill(T[lang].blog.read, { m: p.minutes })}</p><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p></div></a>`;

/* ---------- katalog ---------- */
const crumbs = (lang, items) => `<nav class="crumbs" aria-label="${lang === 'tr' ? 'Sayfa yolu' : 'Breadcrumb'}"><ol>${items.map(([u, l], i) => `<li>${u && i < items.length - 1 ? `<a href="${u}">${esc(l)}</a>` : `<span aria-current="page">${esc(l)}</span>`}</li>`).join('')}</ol></nav>`;
const crumbLd = items => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([u, l], i) => ({ '@type': 'ListItem', position: i + 1, name: l, ...(u ? { item: abs(u) } : {}) })) });

export function catalog(ctx, lang) {
  const t = T[lang]; const k = t.catalog; const v = ctx.vars(lang);
  const body = `
<section class="page-head"><div class="wrap">
<h1>${k.h1}</h1><p class="lead">${fill(k.lead, v)}</p>
<div class="search" data-search data-found="${esc(k.found)}"><label class="vh" for="q">${k.search}</label><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="6"/><path d="M14 14l4 4"/></svg><input id="q" type="search" placeholder="${esc(k.searchPlaceholder)}" autocomplete="off"><output class="tnum" for="q" data-count></output></div>
</div></section>
<section class="wrap" data-results hidden><div class="cgrid" data-results-grid></div><p class="none" data-none hidden>${k.none}</p></section>
<section class="wrap areas" data-areas>
${ctx.cat.areas.map(a => {
    const list = ctx.byArea[a.id]; const cats = ctx.cat.categories.filter(c => c.area === a.id);
    return `<a class="area-tile reveal" href="${R.area(a)[lang]}" style="${tone(a.pair.ground)}">
<span class="swatch" style="--g:${a.pair.ground};--p:${a.pair.partner}" aria-hidden="true"></span>
<h2>${esc(a.name[lang])}</h2><p class="area-count tnum">${list.length} ${k.courses} · ${cats.length} ${k.topics}</p>
<ul>${list.slice(0, 3).map(c => `<li>${esc(c[lang].question)}</li>`).join('')}</ul></a>`;
  }).join('\n')}
</section>
<div hidden data-index>${ctx.cat.courses.filter(c => c[lang]).map(c => courseCard(ctx, lang, c)).join('')}</div>
${endBand(lang)}`;
  const items = [[R.home[lang], 'Kroki'], [null, k.breadcrumb]];
  return layout(ctx, { lang, path: R.catalog[lang], alt: { [t.other]: R.catalog[t.other] }, title: fill(k.title, v) + ' · Kroki', desc: fill(k.desc, v), body, cls: 'page-catalog', scripts: [ctx.assets.catalogJs],
    jsonld: [crumbLd(items)] });
}

export function area(ctx, lang, a) {
  const t = T[lang]; const k = t.catalog;
  const list = ctx.byArea[a.id]; const cats = ctx.cat.categories.filter(c => c.area === a.id);
  const name = a.name[lang];
  const items = [[R.home[lang], 'Kroki'], [R.catalog[lang], k.breadcrumb], [null, name]];
  const examples = list.slice(0, 4).map(c => c[lang].title).join(', ');
  const body = `
<section class="page-head area-head" style="${tone(a.pair.ground)}"><div class="wrap">
${crumbs(lang, items)}
<h1>${esc(name)}</h1><p class="lead tnum">${fill(k.areaLead, { n: list.length, k: cats.length })}</p>
<nav class="chips" aria-label="${k.topics}">${cats.map(c => `<a href="#${c.id}">${esc(c.name[lang])}</a>`).join('')}</nav>
</div></section>
<div class="wrap cats">
${cats.map(c => `<section class="cat reveal" id="${c.id}"><div class="cat-head"><h2>${esc(c.name[lang])}</h2>${c.line[lang] ? `<p>${esc(c.line[lang])}</p>` : ''}${c.disclaimer && k.disclaimer[c.disclaimer] ? `<p class="disclaimer">${k.disclaimer[c.disclaimer]}</p>` : ''}</div>
<div class="cgrid">${c.courses.map(id => courseCard(ctx, lang, ctx.courseById[id], c)).join('')}</div></section>`).join('\n')}
</div>
<nav class="wrap other-areas" aria-label="${k.areaAll}"><h2>${k.areaAll}</h2><div class="chips">${ctx.cat.areas.filter(x => x.id !== a.id).map(x => `<a href="${R.area(x)[lang]}">${esc(x.name[lang])}</a>`).join('')}</div></nav>
${endBand(lang)}`;
  return layout(ctx, { lang, path: R.area(a)[lang], alt: { [t.other]: R.area(a)[t.other] }, title: fill(k.areaTitle, { area: name }), desc: fill(k.areaDesc, { area: name, n: list.length, examples }) + '.', body, cls: 'page-area',
    jsonld: [crumbLd(items), { '@context': 'https://schema.org', '@type': 'ItemList', name, itemListElement: list.map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(R.course(c)[lang]), name: c[lang].title })) }] });
}

export function course(ctx, lang, c) {
  const t = T[lang]; const k = t.course; const d = c[lang];
  const a = ctx.areaById[c.area]; const cat = ctx.catById[c.categories[0]];
  const items = [[R.home[lang], 'Kroki'], [R.catalog[lang], t.catalog.breadcrumb], [R.area(a)[lang], a.name[lang]], [null, d.title]];
  const hasQ = d.question !== d.title;
  const related = cat.courses.filter(id => id !== c.id).map(id => ctx.courseById[id]).filter(x => x[lang]).slice(0, 3);
  const disc = c.categories.map(id => ctx.catById[id].disclaimer).find(Boolean);
  const body = `
<article>
<section class="page-head course-head" style="${tone(cat.color)}"><div class="wrap course-head-in">
${crumbs(lang, items)}
<p class="eyebrow">${esc(a.name[lang])} · ${esc(cat.name[lang])}</p>
<h1>${esc(hasQ ? d.question : d.title)}</h1>
${hasQ ? `<p class="course-title">${esc(d.title)}</p>` : ''}
<p class="course-hook">${esc(d.hook)}</p>
<dl class="facts tnum"><div><dd>${d.minutes}</dd><dt>${k.factMin}</dt></div><div><dd>${d.chapters.length}</dd><dt>${k.factCh}</dt></div><div><dd>${c.sources}</dd><dt>${k.factSrc}</dt></div><div class="facts-lang"><dd><span>TR</span><span>EN</span></dd><dt>${k.factLang}</dt></div></dl>
</div></section>
<div class="wrap course-body">
<section class="course-kroki"><h2>${k.chaptersH}</h2><p class="lead tnum">${fill(k.chaptersLead, { n: d.chapters.length, m: d.minutes })}</p>
<div class="reveal">${krokiList(d.chapters, c.id)}</div></section>
<aside class="course-side">
<div class="promise reveal"><h2>${k.promiseH}</h2><p>${esc(d.promise)}</p></div>
${disc && t.catalog.disclaimer[disc] ? `<p class="disclaimer">${t.catalog.disclaimer[disc]}</p>` : ''}
<div class="course-cta reveal"><h2>${k.ctaH}</h2><p>${k.ctaLead}</p>${cta(lang, { compact: true })}</div>
</aside>
</div>
${related.length ? `<section class="wrap related"><h2>${k.more}</h2><div class="cgrid">${related.map(x => courseCard(ctx, lang, x, cat)).join('')}</div><a class="more" href="${R.area(a)[lang]}">${fill(k.moreArea, { area: esc(a.name[lang]) })}${arrow}</a></section>` : ''}
</article>`;
  const title = (hasQ ? `${d.question} · ${d.title}` : d.title) + ' · Kroki';
  const desc = `${d.promise} ${fill(k.metaTail, { n: d.chapters.length, m: d.minutes })}`;
  const alt = R.course(c)[t.other];
  return layout(ctx, { lang, path: R.course(c)[lang], alt: alt && c[t.other] ? { [t.other]: alt } : {}, title, desc, body, cls: 'page-course',
    jsonld: [crumbLd(items), { '@context': 'https://schema.org', '@type': 'Course', name: d.title, description: d.promise, inLanguage: lang, url: abs(R.course(c)[lang]), timeRequired: `PT${d.minutes}M`, about: a.name[lang], provider: { '@type': 'Organization', name: 'Kroki', url: cfg.origin } }] });
}

/* ---------- blog ---------- */
export function blogIndex(ctx, lang) {
  const t = T[lang]; const b = t.blog;
  const body = `<section class="page-head"><div class="wrap"><h1>${b.h1}</h1><p class="lead">${b.lead}</p></div></section>
<div class="wrap posts posts--index">${ctx.posts[lang].map(p => postCard(lang, p)).join('')}</div>${endBand(lang)}`;
  return layout(ctx, { lang, path: R.blog[lang], alt: { [t.other]: R.blog[t.other] }, title: b.title, desc: b.desc, body, cls: 'page-blog',
    jsonld: [{ '@context': 'https://schema.org', '@type': 'Blog', name: `Kroki · ${b.h1}`, url: abs(R.blog[lang]), inLanguage: lang }] });
}

export function post(ctx, lang, p) {
  const t = T[lang]; const b = t.blog;
  const list = ctx.posts[lang]; const next = list[(list.indexOf(p) + 1) % list.length];
  const twin = ctx.posts[t.other].find(x => x.key === p.key);
  const body = `<article class="post">
<header class="page-head post-head"><div class="wrap wrap--prose">
<a class="more more--back" href="${R.blog[lang]}">${arrow}${b.back}</a>
<h1>${esc(p.title)}</h1><p class="lead">${esc(p.description)}</p>
<p class="eyebrow"><time datetime="${p.date}">${date(p.date, lang)}</time> · ${fill(b.read, { m: p.minutes })}</p>
</div></header>
<div class="wrap wrap--prose prose">${p.html}</div>
</article>
<aside class="wrap wrap--prose post-end">
<div class="post-cta"><h2>${b.ctaH}</h2><p>${b.ctaLead}</p><a class="btn" href="${R.home[lang]}#dene">${b.ctaBtn}</a></div>
${next !== p ? `<a class="post-next" href="${R.post(lang, next.slug)}"><span class="eyebrow">${b.next}</span><b>${esc(next.title)}</b>${arrow}</a>` : ''}
</aside>`;
  return layout(ctx, { lang, path: R.post(lang, p.slug), alt: twin ? { [t.other]: R.post(t.other, twin.slug) } : {}, title: `${p.title} · Kroki`, desc: p.description, body, cls: 'page-post', type: 'article',
    og: p.og,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'Article', headline: p.title, description: p.description, datePublished: p.date, dateModified: p.updated || p.date, inLanguage: lang, mainEntityOfPage: abs(R.post(lang, p.slug)), image: abs(`/assets/og/${p.key}-${lang}.png`), author: { '@type': 'Organization', name: 'Kroki', url: cfg.origin }, publisher: { '@type': 'Organization', name: 'Kroki', logo: { '@type': 'ImageObject', url: abs('/assets/icons/icon-512.png') } } }] });
}

/* ---------- düz sayfalar (hakkında, destek, yasal) ---------- */
export function staticPage(ctx, lang, pg) {
  const t = T[lang];
  const body = `<article><header class="page-head"><div class="wrap wrap--prose"><h1>${esc(pg.title)}</h1>${pg.lead ? `<p class="lead">${esc(pg.lead)}</p>` : ''}${pg.updated ? `<p class="eyebrow">${t.updated}: <time datetime="${pg.updated}">${date(pg.updated, lang)}</time></p>` : ''}</div></header>
<div class="wrap wrap--prose prose prose--page">${pg.html}</div></article>${pg.band ? endBand(lang) : ''}`;
  return layout(ctx, { lang, path: pg.path, alt: pg.alt ? { [t.other]: pg.alt } : {}, title: `${pg.title} · Kroki`, desc: pg.description, body, cls: `page-static page-${pg.key}`,
    jsonld: pg.faq ? [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: pg.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] : [] });
}

export function notFound(ctx) {
  // Cloudflare tek 404.html sunar: iki dil aynı sayfada
  const blocks = ['tr', 'en'].map(l => { const n = T[l].notFound; return `<div lang="${l}"><h1>${n.h1}</h1><p class="lead">${n.lead}</p><p class="nf-actions"><a class="btn" href="${R.home[l]}">${n.home}</a><a class="btn btn--secondary" href="${R.catalog[l]}">${n.catalog}</a></p></div>`; });
  const body = `<section class="nf"><div class="wrap">${art.whyDraw()}${blocks.join('<hr>')}</div></section>`;
  return layout(ctx, { lang: 'tr', path: '/404.html', title: T.tr.notFound.title, desc: T.tr.notFound.lead, body, cls: 'page-404', noindex: true });
}
