// Sayfa şablonları. Her fonksiyon HTML metni döndürür; build.mjs bunları dist/ altına yazar.
import cfg from './site.config.mjs';
import { T, fill } from './i18n.mjs';
import { art } from './art.mjs';
import { esc, cardLight, cardDark, markDark, date, clip } from './lib/util.mjs';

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

/* ---------- onaylı seçki grupları (tüm kurslar data/catalog.json'dan çözülür, 25 benzersiz kurs) ---------- */
export const COLLECTIONS = [
  {
    id: 'gormek',
    title: { tr: 'Görmek ve algılamak', en: 'Seeing and perceiving' },
    courses: ['film-dili', 'gunes-sistemi', 'algi', 'kemer-kubbe', 'yildizlar'],
  },
  {
    id: 'strateji',
    title: { tr: 'Değer ve strateji', en: 'Value and strategy' },
    courses: ['fiyatlama', 'marka', 'strateji', 'pazarlama-nedir', 'is-modeli'],
  },
  {
    id: 'para',
    title: { tr: 'Paranın mekaniği', en: 'How money moves' },
    courses: ['enflasyon', 'banka', 'tahvil', 'borsa', 'finansal-sistem'],
  },
  {
    id: 'karar',
    title: { tr: 'Karar anı', en: 'Moments of decision' },
    courses: ['firsat-maliyeti', 'yanilgi', 'oyun-kurami', 'ikna', 'aliskanlik'],
  },
  {
    id: 'sehir',
    title: { tr: 'Şehir, bilim ve sanat', en: 'City, science and art' },
    courses: ['mimar-sinan', 'plan-kesit-cephe', 'karadelik', 'genetik-dna', 'sanat-tarihi'],
  },
];

// Kapak fotoğraflarında konuyu koruyan odaklar (object-position)
const COVER_POS = {
  'film-dili': '50% 62%',
  'gunes-sistemi': '50% 56%',
  'algi': '50% 54%',
  'kemer-kubbe': '50% 62%',
  'yildizlar': '50% 54%',
};

// Kitap seçkisi alt çubuğunda ilk satırda öne çıkan gerçek alanlar (14.12.2026 denge kararı)
const FEATURED_AREAS = ['para', 'pazarlama', 'is', 'psikoloji', 'bilim', 'mimari', 'sanat'];

const abs = u => cfg.origin + u;
const tone = c => `--c:${cardLight(c)};--cd:${cardDark(c)};--m:${c};--md:${markDark(c)}`;
const arrow = '<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';
const diagArrow = '<svg class="arr-diag" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12L12 4M6 4h6v6"/></svg>';
const thinArrow = '<svg class="thin-arr" viewBox="0 0 20 20" aria-hidden="true"><path d="M16 10H4M9 5l-5 5 5 5"/></svg>';
const checkSvg = '<svg class="chk" viewBox="0 0 18 18" aria-hidden="true"><path d="M3.5 9.5L7.2 13.2L14.5 5.5"/></svg>';
const appleSvg = '<svg viewBox="0 0 24 28" aria-hidden="true"><path d="M17.4 1c.2 2.8-2.3 5.9-5.4 5.8C11.8 4.2 14.4 1.2 17.4 1M21.9 9.7c-4.2 2.5-3.9 8 .7 10-1.2 3.5-3.6 7.2-5.8 7.2-1.7 0-2.5-1.1-4.6-1.1s-3.2 1.1-4.7 1.1C5 26.9 1 20.8 1 15.2 1 10.5 4 7.3 7.6 7.3c1.8 0 3.4 1.2 4.6 1.2 1.1 0 3.4-1.4 5.1-1.3 2 .1 3.5.9 4.6 2.5"/></svg>';
const playSvg = '<svg viewBox="0 0 26 28" aria-hidden="true"><path d="M2 2.2L15.2 14 2 25.8c-.4-.4-.6-1-.6-1.7V3.9c0-.7.2-1.3.6-1.7zM16.6 12.7L4.4 1.4l15 8.5-2.8 2.8zM18.1 14l2.9-2.8 3.6 2c1 .6 1 1.6 0 2.2l-3.6 2L18.1 14zM4.4 26.6l12.2-11.3 2.8 2.8-15 8.5z"/></svg>';

/* ---------- mağaza düğmeleri (App Store & Google Play ayrı) ---------- */
function storeButtons(lang, variant = 'default') {
  const s = T[lang].stores;
  const stores = [
    [s.appStore, appleSvg, cfg.appStoreUrl],
    [s.playStore, playSvg, cfg.playStoreUrl],
  ];
  const compact = variant === 'header';
  return `<div class="stores${compact ? ' stores--head' : ''}" role="group" aria-label="${esc(s.groupLabel)}">${stores.map(([name, icon, url]) => {
    const label = compact ? `${icon}<span>${name}</span>` : `${icon}<span><small>${s.downloadPrefix}</small>${name}</span>`;
    return url
      ? `<a class="store-btn" href="${esc(url)}" rel="noopener">${label}</a>`
      : `<button class="store-btn" type="button" data-store="${esc(name)}" data-soon="${esc(s.soon)}">${label}</button>`;
  }).join('')}<output class="store-status" role="status" aria-live="polite"></output></div>`;
}

export function cta(lang) {
  return storeButtons(lang, 'default');
}

/* ---------- genel sayfa iskeleti ---------- */
export function layout(ctx, { lang, path, alt = {}, title, desc, body, og, type = 'website', jsonld = [], cls = '', scripts = [], noindex = false }) {
  const t = T[lang]; const A = ctx.assets;
  const other = alt[t.other] || R.home[t.other];
  desc = clip(desc);
  const ogImg = abs(og || `/assets/og/default-${lang}.jpg`);
  const ld = [{ '@context': 'https://schema.org', '@type': 'Organization', name: 'kroki', url: cfg.origin, logo: abs('/assets/icons/icon-512.png'), email: cfg.contactEmail }, ...jsonld];
  const nav = [
    [R.catalog[lang], t.nav.courses],
    [R.blog[lang], t.nav.blog],
    [R.about[lang], t.nav.about],
  ];
  const cur = u => (path.startsWith(u) && u !== R.home[lang] ? ' aria-current="page"' : '');
  const langToggle = lang === 'tr'
    ? `<a class="lang-switch" href="${other}" hreflang="en" lang="en" aria-label="${t.otherLabel}"><b>TR</b><i>/</i><span>EN</span></a>`
    : `<a class="lang-switch" href="${other}" hreflang="tr" lang="tr" aria-label="${t.otherLabel}"><span>TR</span><i>/</i><b>EN</b></a>`;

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
<meta property="og:site_name" content="kroki">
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
<link rel="alternate" type="application/rss+xml" title="kroki · ${t.nav.blog}" href="${R.blog[lang]}rss.xml">
<link rel="preload" href="${A.fontDisplay}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${A.fontText}" as="font" type="font/woff2" crossorigin>
<script>(function(){try{var t=localStorage.getItem('kroki-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}document.documentElement.classList.add('js')})()</script>
<link rel="stylesheet" href="${A.css}">
${ld.map(o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body class="${cls}">
<a class="skip" href="#icerik">${t.nav.skip}</a>
<header class="site-head">
<div class="wrap head-inner">
<div class="head-row">
<a class="logo" href="${R.home[lang]}" aria-label="kroki">${ctx.logo}</a>
<nav class="nav" id="nav" aria-label="${t.nav.menu}">
${nav.map(([u, l]) => `<a href="${u}"${cur(u)}>${l}</a>`).join('')}
<div class="nav-stores">${storeButtons(lang, 'header')}</div>
</nav>
<div class="head-end">
${langToggle}
<div class="head-stores">${storeButtons(lang, 'header')}</div>
<button class="menu-btn" type="button" aria-controls="nav" aria-expanded="false" data-menu><span class="vh">${t.nav.menu}</span><i></i><i></i></button>
</div>
</div>
</div>
</header>
<main id="icerik">
${body}
</main>
<footer class="site-foot">
<div class="wrap foot-grid">
<div class="foot-brand"><a class="logo logo--foot" href="${R.home[lang]}" aria-label="kroki">${ctx.logo}</a><p>${t.footer.line}</p><p><a href="mailto:${cfg.contactEmail}">${cfg.contactEmail}</a></p></div>
<nav aria-label="${t.footer.explore}"><h2>${t.footer.explore}</h2><a href="${R.catalog[lang]}">${t.nav.courses}</a><a href="${R.blog[lang]}">${t.nav.blog}</a><a href="${R.home[lang]}#secki">${t.home.booksEyebrow}</a></nav>
<nav aria-label="${t.footer.company}"><h2>${t.footer.company}</h2><a href="${R.about[lang]}">${t.nav.about}</a><a href="${R.support[lang]}">${t.nav.support}</a><a href="${other}" hreflang="${t.other}" lang="${t.other}">${t.otherLabel}</a></nav>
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

const courseCard = (ctx, lang, c) => {
  const d = c[lang];
  const q = d.question !== d.title ? d.question : d.title;
  return `<a class="ccard" href="${R.course(c)[lang]}">
<img class="c-img" src="/assets/cards/wide/${c.id}.webp" width="960" height="536" alt="" loading="lazy" decoding="async">
<span class="c-scrim" aria-hidden="true"></span>
<div class="c-body"><h3>${esc(q)}</h3><p class="c-meta"><span>${esc(d.title)}</span><span class="c-dot" aria-hidden="true"></span><span class="tnum">${d.chapters.length} ${T[lang].course.factCh}</span></p></div></a>`;
};

/* ---------- ana sayfa · 01 İlk bakış + 02 Kitaplar ---------- */
function moonOrbitDiagram(lang) {
  const earth = lang === 'tr' ? 'Dünya' : 'Earth';
  const moon = lang === 'tr' ? 'Ay' : 'Moon';
  return `<svg class="orbit-svg" viewBox="0 0 220 120" role="img" aria-label="${lang === 'tr' ? 'Ayın eşzamanlı dönüş yörüngesi' : 'Tidal locking orbit of the Moon'}">
    <circle class="orbit-path" cx="110" cy="60" r="44"/>
    <circle class="orbit-earth" cx="110" cy="60" r="17"/>
    <text class="orbit-lbl" x="110" y="63.5" text-anchor="middle">${earth}</text>
    <g class="orbit-static">
      <g transform="translate(154 60)"><circle class="orbit-m" r="6"/><line class="orbit-face" x1="0" y1="0" x2="-6" y2="0"/><circle class="orbit-dot" cx="-5" cy="0" r="2"/></g>
      <g transform="translate(110 16)"><circle class="orbit-m" r="6"/><line class="orbit-face" x1="0" y1="0" x2="0" y2="6"/><circle class="orbit-dot" cx="0" cy="5" r="2"/></g>
      <g transform="translate(66 60)"><circle class="orbit-m" r="6"/><line class="orbit-face" x1="0" y1="0" x2="6" y2="0"/><circle class="orbit-dot" cx="5" cy="0" r="2"/></g>
      <g transform="translate(110 104)"><circle class="orbit-m" r="6"/><line class="orbit-face" x1="0" y1="0" x2="0" y2="-6"/><circle class="orbit-dot" cx="0" cy="-5" r="2"/></g>
    </g>
    <g class="orbit-live">
      <g class="orbit-spinner">
        <line class="orbit-ray" x1="110" y1="60" x2="154" y2="60"/>
        <g transform="translate(154 60)">
          <circle class="orbit-m" r="7.5"/>
          <circle class="orbit-dot" cx="-5.5" cy="0" r="2.6"/>
        </g>
      </g>
    </g>
    <text class="orbit-lbl orbit-lbl--m" x="184" y="64">${moon}</text>
  </svg>`;
}

function bookItem(ctx, lang, courseId, slotIndex) {
  const c = ctx.courseById[courseId];
  const title = c[lang].title;
  const href = R.course(c)[lang];
  const pos = COVER_POS[courseId] || '50% 54%';
  return `<a class="book" data-slot="${slotIndex}" data-course="${courseId}" href="${href}">
    <span class="book-body">
      <img class="book-art" src="/assets/cards/square/${courseId}.webp" width="600" height="600" alt="" style="object-position:${pos}" loading="lazy">
      <span class="book-shade" aria-hidden="true"></span>
      <span class="book-linen" aria-hidden="true"></span>
      <span class="book-spine" aria-hidden="true"></span>
      <span class="book-sheen" aria-hidden="true"></span>
      <span class="book-title">${esc(title)}</span>
      <span class="book-mark" aria-hidden="true">${ctx.logo}</span>
    </span>
    <span class="book-pages" aria-hidden="true"></span>
  </a>`;
}

export function home(ctx, lang) {
  const tr = lang === 'tr';
  const t = T[lang];
  const h = t.home;
  const v = ctx.vars(lang);

  const hotspots = [
    {
      id: 'arch',
      num: '01',
      field: tr ? 'Mimari' : 'Architecture',
      q: tr ? 'Bu kemer nasıl ayakta duruyor?' : 'What holds this arch up?',
      answer: tr
        ? 'Taşlar birbirini sıkıştırır. Kemer, yükü iki yandaki ayaklara aktarır.'
        : 'Each stone presses against the next. The arch carries the load down into the piers on both sides.',
      courseId: 'kemer-kubbe',
      x: 620,
      y: 210,
      line: 'M 338 156 H 492 L 620 210',
      side: 'left-top',
    },
    {
      id: 'moon',
      num: '02',
      field: tr ? 'Astronomi' : 'Astronomy',
      q: tr ? 'Ay’ın neden hep aynı yüzünü görüyoruz?' : 'Why do we always see the same side of the Moon?',
      answer: tr
        ? 'Ay, kendi ekseninde bir tur attığı sürede Dünya’nın çevresinde de bir tur atar.'
        : 'The Moon spins once on its axis in the same time it takes to orbit Earth once.',
      courseId: 'gunes-sistemi',
      x: 935,
      y: 435,
      line: 'M 1424 388 H 1044 L 935 435',
      side: 'right-mid',
    },
    {
      id: 'cinema',
      num: '03',
      field: tr ? 'Sinema' : 'Cinema',
      q: tr ? 'Gözün ilk nereye takıldı?' : 'What caught your eye first?',
      answer: tr
        ? 'Eşikteki tek silüet bakışı ilk anda kendine çeker ve taş kemerin ölçeğini kurar. Onu kadrajdan çıkardığında sahnenin büyüklük hissi de odak noktası da değişir.'
        : 'The lone figure in the archway catches your eye first and gives the stone its scale. Crop the figure out, and both the scale and the focus of the shot shift.',
      courseId: 'film-dili',
      x: 870,
      y: 703,
      line: 'M 326 703 H 870',
      side: 'left-bot',
    },
  ];

  // Seçki verisi (yalnızca halka açık başlık, adres ve kapak yolu)
  const collectionsPayload = COLLECTIONS.map(col => ({
    id: col.id,
    title: col.title[lang],
    books: col.courses.map(id => {
      const c = ctx.courseById[id];
      return {
        id,
        title: c[lang].title,
        href: R.course(c)[lang],
        img: `/assets/cards/square/${id}.webp`,
        pos: COVER_POS[id] || '50% 54%',
      };
    }),
  }));

  const firstCol = COLLECTIONS[0];
  const pad2 = n => String(n).padStart(2, '0');
  const featuredAreas = FEATURED_AREAS.map(id => ctx.areaById[id]).filter(Boolean);
  const storyPhotos = ['kemer-kubbe', 'ogrenme', 'cografya-nedir'];

  const body = `
<section class="hero-portal" id="ilk-bakis" aria-labelledby="hero-h1">
  <div class="wrap hero-head">
    <h1 id="hero-h1">${esc(h.h1)}</h1>
    <p class="hero-sub">${esc(h.sub)} <span class="hero-sign">${esc(h.sign)}</span></p>
  </div>
  <div class="portal-wrap">
    <div class="portal-stage" data-portal role="region" aria-label="${esc(h.sceneLabel)}">
      <div class="portal-canvas">
        <img class="portal-img" src="/assets/photos/portal.webp" width="1774" height="887" alt="" fetchpriority="high" decoding="async">
        <svg class="portal-svg" viewBox="0 0 1774 887" aria-hidden="true">
          <defs>
            <marker id="arch-arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
              <path d="M 1.5 1.5 L 8.5 5 L 1.5 8.5" fill="none" stroke="#F2C230" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </marker>
          </defs>
          <!-- Statik lider çizgileri (metinle asla kesişmez) -->
          <g class="leader-group">
            ${hotspots.map(s => `<g class="leader" data-leader="${s.id}">
              <path class="leader-halo" d="${s.line}"/>
              <path class="leader-line" d="${s.line}"/>
            </g>`).join('')}
          </g>
          <!-- 01 Mimari: kilit taşından iki yandaki ayaklara yük akışı -->
          <g class="diag-layer diag-arch" data-diag="arch" aria-hidden="true">
            <polygon class="keystone-hl" points="866,89 908,89 901,148 873,148"/>
            <path class="force-halo" d="M 870 116 A 330 330 0 0 0 562 426"/>
            <path class="force-halo" d="M 904 116 A 330 330 0 0 1 1212 426"/>
            <path class="force-arrow" d="M 870 116 A 330 330 0 0 0 562 426" marker-end="url(#arch-arr)"/>
            <path class="force-arrow" d="M 904 116 A 330 330 0 0 1 1212 426" marker-end="url(#arch-arr)"/>
            <path class="force-pier" d="M 556 446 V 556" marker-end="url(#arch-arr)"/>
            <path class="force-pier" d="M 1218 446 V 556" marker-end="url(#arch-arr)"/>
          </g>
          <!-- 02 Astronomi: Ay üzerinde eşzamanlı dönüş işareti -->
          <g class="diag-layer diag-moon" data-diag="moon" aria-hidden="true">
            <circle class="moon-ring" cx="905" cy="408" r="108"/>
            <line class="moon-axis" x1="905" y1="286" x2="905" y2="530"/>
            <circle class="moon-lock-dot" cx="905" cy="408" r="6"/>
          </g>
          <!-- 03 Sinema: kişi ve Ay etrafında iki kadraj karşılaştırması -->
          <g class="diag-layer diag-cinema" data-diag="cinema" data-frame="with" aria-hidden="true">
            <g class="frame-with">
              <rect class="crop-rect crop-rect--halo" x="652" y="256" width="468" height="494" rx="4"/>
              <rect class="crop-rect" x="652" y="256" width="468" height="494" rx="4"/>
              <path class="crop-corners" d="M652 284 V256 H680 M1092 256 H1120 V284 M652 722 V750 H680 M1092 750 H1120 V722"/>
            </g>
            <g class="frame-without">
              <path class="crop-dim" fill-rule="evenodd" d="M 652 256 H 1120 V 750 H 652 Z M 676 286 H 1096 V 592 H 676 Z"/>
              <rect class="crop-rect crop-rect--halo" x="676" y="286" width="420" height="306" rx="4"/>
              <rect class="crop-rect" x="676" y="286" width="420" height="306" rx="4"/>
              <path class="crop-corners" d="M676 314 V286 H704 M1068 286 H1096 V314 M676 564 V592 H704 M1068 592 H1096 V564"/>
            </g>
          </g>
        </svg>
        <!-- İşaret noktaları (+ düğmeleri, sorularla ortak etkileşimli) -->
        ${hotspots.map(s => `<button type="button" class="p-node p-node--${s.id}" data-spot="${s.id}" style="left:${(s.x / 1774 * 100).toFixed(3)}%;top:${(s.y / 887 * 100).toFixed(3)}%" aria-expanded="false" aria-controls="panel-${s.id}" aria-label="${esc(`${s.num} ${s.field}: ${s.q}`)}"><span class="p-plus" aria-hidden="true"></span></button>`).join('')}
      </div>

      <!-- Üç soru bloğu: masaüstünde sahnenin yanlarında, mobilde görselin altında numaralı satırlar -->
      <div class="portal-qs">
        ${hotspots.map(s => {
          const c = ctx.courseById[s.courseId];
          const cTitle = c[lang].title;
          const cHref = R.course(c)[lang];
          return `<div class="p-item p-item--${s.side}" data-spot-item="${s.id}">
            <button type="button" class="p-trigger" data-spot="${s.id}" aria-expanded="false" aria-controls="panel-${s.id}">
              <span class="p-meta" lang="${lang}"><span class="p-num">${s.num}</span><span class="p-field">${esc(s.field)}</span></span>
              <span class="p-q">${esc(s.q)}</span>
              <span class="p-m-plus" aria-hidden="true"></span>
            </button>
            <div class="p-panel" id="panel-${s.id}" data-panel="${s.id}" hidden>
              <button type="button" class="p-close" data-spot-close aria-label="${esc(h.closeQuestion)}">×</button>
              ${s.id === 'moon' ? `<div class="p-diagram">${moonOrbitDiagram(lang)}</div>` : ''}
              ${s.id === 'cinema' ? `<div class="p-frame-toggle" role="group" aria-label="${esc(s.field)}">
                <button type="button" data-frame-set="with" aria-pressed="true">${esc(h.frameWith)}</button>
                <button type="button" data-frame-set="without" aria-pressed="false">${esc(h.frameWithout)}</button>
              </div>` : ''}
              <p class="p-ans">${esc(s.answer)}</p>
              <a class="p-course" href="${cHref}"><span>${esc(cTitle)}</span>${arrow}</a>
            </div>
          </div>`;
        }).join('\n')}
      </div>
    </div>
    <div class="wrap hero-mobile-stores">${storeButtons(lang, 'default')}</div>
  </div>
</section>

<section class="books-sec" id="secki" aria-labelledby="books-h2">
  <div class="wrap books-head">
    <div class="books-titles">
      <p class="books-eyebrow" lang="${lang}">${esc(h.booksEyebrow)}</p>
      <h2 id="books-h2" data-col-title>${esc(firstCol.title[lang])}</h2>
    </div>
    <div class="books-ctrl">
      <span class="books-counter tnum" data-col-counter aria-live="polite">${pad2(1)} / ${pad2(COLLECTIONS.length)}</span>
      <div class="books-arrows">
        <button type="button" class="circle-btn" data-col-prev aria-label="${esc(h.booksPrev)}">${thinArrow}</button>
        <button type="button" class="circle-btn circle-btn--next" data-col-next aria-label="${esc(h.booksNext)}">${thinArrow}</button>
      </div>
    </div>
  </div>

  <div class="wrap books-stage-wrap">
    <div class="books-fan" data-books-fan>
      ${firstCol.courses.map((id, idx) => bookItem(ctx, lang, id, idx)).join('\n')}
    </div>
  </div>

  <div class="wrap books-all-wrap">
    <a class="books-all" href="${R.catalog[lang]}"><span>${esc(h.booksAll)}</span>${diagArrow}</a>
  </div>

  <div class="wrap fields-bar-wrap">
    <div class="fields-bar">
      <a class="fields-count" href="${R.catalog[lang]}">${esc(fill(h.fieldsCount, v))}</a>
      <nav class="fields-inline" aria-label="${esc(t.catalog.areaAll)}">
        ${featuredAreas.map(a => `<a href="${R.area(a)[lang]}">${esc(a.name[lang])}</a>`).join('')}
      </nav>
      <button type="button" class="fields-more" data-fields-toggle aria-expanded="false" aria-controls="all-fields-drawer" aria-label="${esc(h.fieldsExpand)}" data-label-open="${esc(h.fieldsExpand)}" data-label-close="${esc(h.fieldsCollapse)}"><span aria-hidden="true">+</span></button>
    </div>
    <div class="fields-drawer" id="all-fields-drawer" hidden>
      <div class="fields-drawer-grid">
        ${ctx.cat.areas.map(a => `<a href="${R.area(a)[lang]}">${esc(a.name[lang])}${arrow}</a>`).join('')}
      </div>
    </div>
  </div>
  <script type="application/json" id="collections-data">${JSON.stringify(collectionsPayload).replace(/</g, '\\u003c')}</script>
</section>

<section class="wrap journal" id="yazilar">
  <div class="journal-head">
    <h2>${esc(h.journalTitle)}</h2>
    <a class="more" href="${R.blog[lang]}">${esc(h.journalAll)}${arrow}</a>
  </div>
  <div class="journal-list">
    ${ctx.posts[lang].slice(0, 3).map((p, i) => `<a class="story" href="${R.post(lang, p.slug)}"><img src="/assets/cards/square/${p.photo || storyPhotos[i % storyPhotos.length]}.webp" width="120" height="120" alt="" loading="lazy"><h3>${esc(p.title)}</h3>${arrow}</a>`).join('')}
  </div>
</section>

${endBand(lang)}`;

  return layout(ctx, {
    lang,
    path: R.home[lang],
    alt: { [t.other]: R.home[t.other] },
    title: h.title,
    desc: fill(t.metaDesc, v),
    body,
    cls: 'page-home',
    jsonld: [
      { '@context': 'https://schema.org', '@type': 'WebSite', name: 'kroki', url: abs(R.home[lang]), inLanguage: lang },
      { '@context': 'https://schema.org', '@type': 'MobileApplication', name: 'kroki - learn wisely', operatingSystem: 'iOS', applicationCategory: 'EducationalApplication', inLanguage: ['tr', 'en'], ...(cfg.appStoreUrl ? { installUrl: cfg.appStoreUrl } : {}) },
    ],
  });
}

function endBand(lang) {
  const tr = lang === 'tr';
  return `<section class="download" id="indir"><div class="wrap">
  <h2>${tr ? 'kroki’yi indir' : 'Get kroki'}</h2>
  <p>${tr ? 'Tüm kurslar Türkçe ve İngilizce, reklamsız.' : 'All courses in English and Turkish, without ads.'}</p>
  ${cta(lang)}
  <small>${tr ? 'Kurslar abonelikle açılır. Yıllık planda yeni aboneler için ilk 7 gün ücretsizdir; aylık plan doğrudan başlar.' : 'Courses require a subscription. New yearly subscribers start with a 7-day free trial; the monthly plan starts right away.'} <a href="${R.terms[lang]}">${T[lang].footer.terms}</a></small></div></section>`;
}

const postCard = (lang, p) => `<a class="post-card reveal" href="${R.post(lang, p.slug)}"><div class="post-fig" aria-hidden="true">${p.photo ? `<img src="/assets/cards/square/${p.photo}.webp" width="480" height="480" alt="" loading="lazy" decoding="async">` : p.thumb || ''}</div><div class="post-card-txt"><p class="eyebrow">${date(p.date, lang)} · ${fill(T[lang].blog.read, { m: p.minutes })}</p><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p></div></a>`;

/* ---------- katalog ---------- */
const crumbs = (lang, items) => `<nav class="crumbs" aria-label="${lang === 'tr' ? 'Sayfa yolu' : 'Breadcrumb'}"><ol>${items.map(([u, l], i) => `<li>${u && i < items.length - 1 ? `<a href="${u}">${esc(l)}</a>` : `<span aria-current="page">${esc(l)}</span>`}</li>`).join('')}</ol></nav>`;
const crumbLd = items => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([u, l], i) => ({ '@type': 'ListItem', position: i + 1, name: l, ...(u ? { item: abs(u) } : {}) })) });

export function catalog(ctx, lang) {
  const t = T[lang]; const k = t.catalog; const v = ctx.vars(lang);
  const searchPayload = {
    ch: t.course.factCh,
    courses: ctx.cat.courses.filter(c => c[lang]).map(c => {
      const d = c[lang];
      const a = ctx.areaById[c.area];
      return {
        id: c.id,
        u: R.course(c)[lang],
        t: d.title,
        q: d.question !== d.title ? d.question : d.title,
        a: a ? a.name[lang] : '',
        n: d.chapters.length,
      };
    }),
  };
  const body = `
<section class="page-head"><div class="wrap">
<h1>${k.h1}</h1><p class="lead">${fill(k.lead, v)}</p>
<div class="search" data-search data-found="${esc(k.found)}"><label class="vh" for="q">${k.search}</label><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="6"/><path d="M14 14l4 4"/></svg><input id="q" type="search" placeholder="${esc(k.searchPlaceholder)}" autocomplete="off"><output class="tnum" for="q" data-count></output></div>
</div></section>
<section class="wrap" data-results hidden><div class="cgrid" data-results-grid></div><p class="none" data-none hidden>${k.none}</p></section>
<section class="wrap areas" data-areas>
${ctx.cat.areas.map(a => {
    const list = ctx.byArea[a.id];
    return `<a class="area-tile reveal" href="${R.area(a)[lang]}" style="--g:${a.pair.ground};--p:${a.pair.partner}">
<img class="a-img" src="/assets/cards/areas/${a.id}.webp" width="510" height="510" alt="" loading="lazy" decoding="async">
<span class="a-scrim" aria-hidden="true"></span>
<div class="a-body">
<div class="a-top"><h2>${esc(a.name[lang])}</h2><span class="a-count tnum">${list.length} ${k.courses}</span></div>
<ul>${list.slice(0, 2).map(c => `<li>${esc(c[lang].question)}</li>`).join('')}</ul>
</div></a>`;
  }).join('\n')}
</section>
<script type="application/json" id="catalog-index">${JSON.stringify(searchPayload).replace(/</g, '\\u003c')}</script>
${endBand(lang)}`;
  const items = [[R.home[lang], 'kroki'], [null, k.breadcrumb]];
  return layout(ctx, { lang, path: R.catalog[lang], alt: { [t.other]: R.catalog[t.other] }, title: fill(k.title, v) + ' · kroki', desc: fill(k.desc, v), body, cls: 'page-catalog', scripts: [ctx.assets.catalogJs],
    jsonld: [crumbLd(items)] });
}

export function area(ctx, lang, a) {
  const t = T[lang]; const k = t.catalog;
  const list = ctx.byArea[a.id]; const cats = ctx.cat.categories.filter(c => c.area === a.id);
  const name = a.name[lang];
  const items = [[R.home[lang], 'kroki'], [R.catalog[lang], k.breadcrumb], [null, name]];
  const examples = list.slice(0, 4).map(c => c[lang].title).join(', ');
  const body = `
<section class="area-hero" style="--g:${a.pair.ground};--p:${a.pair.partner}"><div class="wrap area-hero-grid">
<div class="area-hero-main">
${crumbs(lang, items)}
<h1>${esc(name)}</h1>
<p class="area-hero-meta tnum">${fill(k.areaMeta, { topics: cats.length, courses: list.length })}</p>
<nav class="chips" aria-label="${k.topics}">${cats.map(c => `<a href="#${c.id}">${esc(c.name[lang])}</a>`).join('')}</nav>
</div>
<div class="area-hero-art" aria-hidden="true"><img src="/assets/cards/areas/${a.id}.webp" width="510" height="510" alt="" fetchpriority="high" decoding="async"></div>
</div></section>
<div class="wrap cats">
${cats.map(c => `<section class="cat reveal" id="${c.id}"><div class="cat-head"><div class="cat-head-txt"><h2>${esc(c.name[lang])}</h2>${c.line[lang] ? `<p>${esc(c.line[lang])}</p>` : ''}</div>${c.disclaimer && k.disclaimer[c.disclaimer] ? `<p class="disclaimer">${k.disclaimer[c.disclaimer]}</p>` : ''}</div>
<div class="cgrid">${c.courses.map(id => courseCard(ctx, lang, ctx.courseById[id])).join('')}</div></section>`).join('\n')}
</div>
<nav class="wrap other-areas" aria-label="${k.areaAll}"><h2>${k.areaAll}</h2><div class="chips">${ctx.cat.areas.filter(x => x.id !== a.id).map(x => `<a href="${R.area(x)[lang]}">${esc(x.name[lang])}</a>`).join('')}</div></nav>
${endBand(lang)}`;
  return layout(ctx, { lang, path: R.area(a)[lang], alt: { [t.other]: R.area(a)[t.other] }, title: fill(k.areaTitle, { area: name }), desc: fill(k.areaDesc, { area: name, examples }) + '.', body, cls: 'page-area',
    jsonld: [crumbLd(items), { '@context': 'https://schema.org', '@type': 'ItemList', name, itemListElement: list.map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(R.course(c)[lang]), name: c[lang].title })) }] });
}

export function course(ctx, lang, c) {
  const t = T[lang]; const k = t.course; const d = c[lang];
  const a = ctx.areaById[c.area]; const cat = ctx.catById[c.categories[0]];
  const items = [[R.home[lang], 'kroki'], [R.catalog[lang], t.catalog.breadcrumb], [R.area(a)[lang], a.name[lang]], [null, d.title]];
  const hasQ = d.question !== d.title;
  const related = cat.courses.filter(id => id !== c.id).map(id => ctx.courseById[id]).filter(x => x[lang]).slice(0, 3);
  const disc = c.categories.map(id => ctx.catById[id].disclaimer).find(Boolean);
  const discText = disc && t.catalog.disclaimer[disc] ? t.catalog.disclaimer[disc] : '';
  const pos = COVER_POS[c.id] || '50% 54%';
  const body = `
<article>
<section class="course-hero" style="--g:${a.pair.ground};--p:${a.pair.partner}"><div class="wrap ch-grid">
<div class="ch-main">
${crumbs(lang, items)}
<p class="ch-tag"><i aria-hidden="true"></i><span>${esc(a.name[lang])} · ${esc(cat.name[lang])}</span></p>
<h1>${esc(hasQ ? d.question : d.title)}</h1>
${hasQ ? `<p class="course-title">${esc(d.title)}</p>` : ''}
<p class="course-hook">${esc(d.hook)}</p>
<div class="ch-facts tnum"><span><b>${d.chapters.length}</b> ${k.factCh}</span><span><b>${c.sources}</b> ${k.factSrc}</span><span><b>TR / EN</b> ${k.factLang}</span></div>
<div class="ch-actions">${cta(lang)}</div>
</div>
<div class="ch-visual" aria-hidden="true">
<div class="hero-book">
<div class="hero-book-body">
<img src="/assets/cards/square/${c.id}.webp" width="600" height="600" alt="" style="object-position:${pos}" fetchpriority="high" decoding="async">
<span class="hero-book-shade"></span>
<span class="book-linen"></span>
<span class="hero-book-spine"></span>
<span class="hero-book-title">${esc(d.title)}</span>
<span class="hero-book-mark">${ctx.logo}</span>
</div>
<div class="hero-book-pages"></div>
<div class="hero-medallion"><img src="/assets/cards/medallions/${c.id}.webp" width="585" height="585" alt="" loading="lazy" decoding="async"></div>
</div>
</div>
</div></section>
<div class="wrap course-body">
<section class="course-outline">
<h2>${k.chaptersH}</h2>
<p class="lead tnum">${fill(k.chaptersLead, { n: d.chapters.length })}</p>
<ol class="syllabus">${d.chapters.map((ch, idx) => `<li class="reveal"><span class="syl-num tnum">${String(idx + 1).padStart(2, '0')}</span><span class="syl-title">${esc(ch)}</span></li>`).join('')}</ol>
<div class="medallion-row reveal">
<div class="medallion-img"><img src="/assets/cards/medallions/${c.id}.webp" width="585" height="585" alt="" loading="lazy" decoding="async"></div>
<div class="medallion-txt"><h3>${k.medallionH}</h3><p>${k.medallionP}</p></div>
</div>
</section>
<aside class="course-side">
<div class="promise reveal"><h2>${k.promiseH}</h2><p>${esc(d.promise)}</p></div>
<div class="course-cta reveal"><h2>${k.expH}</h2>
<ul class="value-list">${k.expItems.map(([head, text]) => `<li>${checkSvg}<span><strong>${esc(fill(head, { sources: c.sources }))}</strong> ${esc(text)}</span></li>`).join('')}</ul>
${cta(lang)}
<p class="trial-note">${k.trialNote}${discText ? ` ${discText}` : ''}</p>
</div>
</aside>
</div>
${related.length ? `<section class="wrap related"><h2>${k.more}</h2><div class="cgrid">${related.map(x => courseCard(ctx, lang, x)).join('')}</div><a class="more" href="${R.area(a)[lang]}">${fill(k.moreArea, { area: esc(a.name[lang]) })}${arrow}</a></section>` : ''}
</article>`;
  const title = (hasQ ? `${d.question} · ${d.title}` : d.title) + ' · kroki';
  const desc = `${d.promise} ${fill(k.metaTail, { n: d.chapters.length })}`;
  const alt = R.course(c)[t.other];
  return layout(ctx, { lang, path: R.course(c)[lang], alt: alt && c[t.other] ? { [t.other]: alt } : {}, title, desc, body, cls: 'page-course',
    jsonld: [crumbLd(items), { '@context': 'https://schema.org', '@type': 'Course', name: d.title, description: d.promise, inLanguage: lang, url: abs(R.course(c)[lang]), about: a.name[lang], provider: { '@type': 'Organization', name: 'kroki', url: cfg.origin } }] });
}

/* ---------- blog ---------- */
export function blogIndex(ctx, lang) {
  const t = T[lang]; const b = t.blog;
  const body = `<section class="page-head"><div class="wrap"><h1>${b.h1}</h1><p class="lead">${b.lead}</p></div></section>
<div class="wrap posts posts--index">${ctx.posts[lang].map(p => postCard(lang, p)).join('')}</div>${endBand(lang)}`;
  return layout(ctx, { lang, path: R.blog[lang], alt: { [t.other]: R.blog[t.other] }, title: b.title, desc: b.desc, body, cls: 'page-blog',
    jsonld: [{ '@context': 'https://schema.org', '@type': 'Blog', name: `kroki · ${b.h1}`, url: abs(R.blog[lang]), inLanguage: lang }] });
}

export function post(ctx, lang, p) {
  const t = T[lang]; const b = t.blog;
  const list = ctx.posts[lang]; const next = list[(list.indexOf(p) + 1) % list.length];
  const twin = ctx.posts[t.other].find(x => x.key === p.key);
  const relCourse = ctx.courseById[p.course || ({ unutma: 'bellek', mutfak: 'algi', 'gorsel-dusunme': 'cografya-nedir' }[p.key] || 'ogrenme')];
  const body = `<article class="post">
<header class="page-head post-head"><div class="wrap wrap--prose">
<a class="more more--back" href="${R.blog[lang]}">${arrow}${b.back}</a>
<h1>${esc(p.title)}</h1><p class="lead">${esc(p.description)}</p>
<p class="eyebrow"><time datetime="${p.date}">${date(p.date, lang)}</time> · ${fill(b.read, { m: p.minutes })}</p>
</div></header>
<div class="wrap wrap--prose prose">${p.html}</div>
</article>
<aside class="wrap wrap--prose post-end">
<div class="post-cta"><h2>${b.relatedCourse}</h2>
${courseCard(ctx, lang, relCourse)}
${cta(lang)}</div>
${next !== p ? `<a class="post-next" href="${R.post(lang, next.slug)}"><span class="eyebrow">${b.next}</span><b>${esc(next.title)}</b>${arrow}</a>` : ''}
</aside>`;
  return layout(ctx, { lang, path: R.post(lang, p.slug), alt: twin ? { [t.other]: R.post(t.other, twin.slug) } : {}, title: `${p.title} · kroki`, desc: p.description, body, cls: 'page-post', type: 'article',
    og: p.og,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'Article', headline: p.title, description: p.description, datePublished: p.date, dateModified: p.updated || p.date, inLanguage: lang, mainEntityOfPage: abs(R.post(lang, p.slug)), image: abs(p.og || `/assets/og/default-${lang}.jpg`), author: { '@type': 'Organization', name: 'kroki', url: cfg.origin }, publisher: { '@type': 'Organization', name: 'kroki', logo: { '@type': 'ImageObject', url: abs('/assets/icons/icon-512.png') } } }] });
}

/* ---------- düz sayfalar (hakkında, destek, yasal) ---------- */
export function staticPage(ctx, lang, pg) {
  const t = T[lang];
  const body = `<article><header class="page-head"><div class="wrap wrap--prose"><h1>${esc(pg.title)}</h1>${pg.lead ? `<p class="lead">${esc(pg.lead)}</p>` : ''}${pg.updated ? `<p class="eyebrow">${t.updated}: <time datetime="${pg.updated}">${date(pg.updated, lang)}</time></p>` : ''}</div></header>
<div class="wrap wrap--prose prose prose--page">${pg.html}</div></article>${pg.band ? endBand(lang) : ''}`;
  return layout(ctx, { lang, path: pg.path, alt: pg.alt ? { [t.other]: pg.alt } : {}, title: `${pg.title} · kroki`, desc: pg.description, body, cls: `page-static page-${pg.key}`,
    jsonld: pg.faq ? [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: pg.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] : [] });
}

export function notFound(ctx) {
  const blocks = ['tr', 'en'].map(l => { const n = T[l].notFound; return `<div lang="${l}"><h1>${n.h1}</h1><p class="lead">${n.lead}</p><p class="nf-actions"><a class="btn" href="${R.home[l]}">${n.home}</a><a class="btn btn--secondary" href="${R.catalog[l]}">${n.catalog}</a></p></div>`; });
  const body = `<section class="nf"><div class="wrap">${art.whyDraw()}${blocks.join('<hr>')}</div></section>`;
  return layout(ctx, { lang: 'tr', path: '/404.html', title: T.tr.notFound.title, desc: T.tr.notFound.lead, body, cls: 'page-404', noindex: true });
}
