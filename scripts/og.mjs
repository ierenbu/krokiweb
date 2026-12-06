#!/usr/bin/env node
// Paylaşım görsellerini (1200×630) ve site simgelerini üretir: src/assets/og/*.png, src/assets/icons/*.png
// Çıktılar depoya işlenir; Cloudflare derlemesi bu betiği çalıştırmaz. Yeni yazı ekleyince bir kez çalıştır:
//   node scripts/og.mjs        (Playwright ister: npm i -D playwright && npx playwright install chromium)
import { readFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { frontMatter } from '../src/lib/markdown.mjs';
import { T } from '../src/i18n.mjs';
import { esc } from '../src/lib/util.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(import.meta.url)('playwright');
const b64 = p => readFileSync(join(ROOT, p)).toString('base64');
const logo = readFileSync(join(ROOT, 'src/assets/logo/kroki-wordmark-ink.svg'), 'utf8');
const wave = '<svg viewBox="0 0 200 12" preserveAspectRatio="none"><path d="M2,7 Q14,1 26,7 T50,7 T74,7 T98,7 T122,7 T146,7 T170,7 T198,7" fill="none" stroke="#F2C230" stroke-width="5" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';

const card = ({ lang, eyebrow, title, lead, big }) => `<!doctype html><html lang="${lang}"><meta charset="utf-8"><style>
@font-face { font-family: D; src: url(data:font/woff2;base64,${b64('src/assets/fonts/RedHatDisplay.woff2')}); font-weight: 300 900; }
@font-face { font-family: X; src: url(data:font/woff2;base64,${b64('src/assets/fonts/RedHatText.woff2')}); font-weight: 300 700; }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; background: #EEEEE8; color: #17181C; padding: 64px 72px; display: flex; flex-direction: column; font-family: X; }
.logo svg { height: 46px; width: auto; display: block; }
.eyebrow { margin-top: auto; font: 600 20px/1 X; letter-spacing: .12em; text-transform: uppercase; color: #5C5E66; }
h1 { font: 800 ${big ? 104 : 72}px/1.02 D; letter-spacing: -.035em; margin-top: ${eyebrow ? 22 : 'auto'}${eyebrow ? 'px' : ''}; max-width: 1000px; text-wrap: balance; }
.m { position: relative; white-space: nowrap; } .m svg { position: absolute; left: -2%; width: 104%; bottom: .01em; height: .17em; overflow: visible; }
p { font: 400 30px/1.35 X; color: #5C5E66; margin-top: 40px; max-width: 900px; }
.foot { margin-top: 44px; padding-top: 22px; border-top: 2px solid #DEDED6; font: 600 22px/1 X; color: #17181C; }
</style><body><div class="logo">${logo}</div>${eyebrow ? `<div class="eyebrow">${esc(eyebrow)}</div>` : ''}<h1>${title}</h1>${lead ? `<p>${esc(lead)}</p>` : ''}<div class="foot">learnwithkroki.com</div></body></html>`;

const jobs = [];
for (const lang of ['tr', 'en']) {
  const h = T[lang].home;
  jobs.push({ file: `default-${lang}.png`, html: card({ lang, big: true, title: `${esc(h.h1a)}<br><span class="m">${esc(h.h1mark)}${wave}</span>${h.h1b.startsWith('.') ? '' : ' '}${esc(h.h1b)}`, lead: T[lang].tagline }) });
  for (const f of readdirSync(join(ROOT, 'content/blog', lang)).filter(f => f.endsWith('.md') && !f.startsWith('_'))) {
    const { meta } = frontMatter(readFileSync(join(ROOT, 'content/blog', lang, f), 'utf8'));
    jobs.push({ file: `${meta.key}-${lang}.png`, html: card({ lang, eyebrow: T[lang].nav.blog, title: esc(meta.title) }) });
  }
}

mkdirSync(join(ROOT, 'src/assets/og'), { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const j of jobs) { await page.setContent(j.html); await page.evaluate(() => document.fonts.ready); await page.screenshot({ path: join(ROOT, 'src/assets/og', j.file) }); }
// simgeler: marka paketindeki uygulama simgesinden
const icon = readFileSync(join(ROOT, 'src/assets/icons/app-icon-ios.svg'), 'utf8');
for (const [name, size] of [['icon-48.png', 48], ['apple-touch-icon.png', 180], ['icon-512.png', 512]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<body style="margin:0"><div style="width:${size}px;height:${size}px">${icon.replace('<svg', '<svg width="100%" height="100%"')}</div>`);
  await page.screenshot({ path: join(ROOT, 'src/assets/icons', name) });
}
await browser.close();
console.log(`${jobs.length} paylaşım görseli ve 3 simge üretildi.`);
