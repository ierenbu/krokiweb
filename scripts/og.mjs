#!/usr/bin/env node
// Paylaşım görsellerini (1200×630 JPG) üretir: src/assets/og/*.jpg
// (`--icons` verilirse src/assets/icons/*.png simgelerini de yeniden üretir; varsayılan çalışmada tekil k simgelerine dokunmaz.)
// Çıktılar depoya işlenir; Cloudflare derlemesi bu betiği çalıştırmaz. Yeni yazı ekleyince veya kelime logosu güncellenince çalıştır:
//   node scripts/og.mjs
import { readFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { frontMatter } from '../src/lib/markdown.mjs';
import { T } from '../src/i18n.mjs';
import { esc } from '../src/lib/util.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = join(ROOT, 'src/assets');
const req = createRequire(import.meta.url);
function loadChromium() {
  const dirs = [import.meta.url, ...(process.env.NODE_PATH || '').split(process.platform === 'win32' ? ';' : ':').filter(Boolean).map(d => join(d, '_'))];
  for (const base of dirs) {
    const r = base === import.meta.url ? req : createRequire(base);
    for (const pkg of ['playwright', 'playwright-core']) { try { return r(pkg).chromium; } catch {} }
  }
  return req('playwright').chromium;
}
const chromium = loadChromium();

const b64 = p => readFileSync(join(ASSETS, p)).toString('base64');
const fontUri = `data:font/woff2;base64,${b64('fonts/RedHatDisplay.woff2')}`;
const arcUri = `data:image/webp;base64,${b64('photos/arc.webp')}`;
const logo = readFileSync(join(ASSETS, 'logo/kroki-wordmark-current.svg'), 'utf8').trim();
const withIcons = process.argv.includes('--icons');

const formatHomeH1 = (h1) => {
  const safe = esc(String(h1 || '').trim());
  if (!safe) throw new Error('i18n home.h1 boş');
  return safe.replace(/^(Zor konuları|Hard topics,)\s+/, '$1<br>');
};

const card = ({ lang, headline, isDefault }) => `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
<style>
  @font-face { font-family: Display; src: url(${fontUri}) format("woff2"); font-weight: 300 900; }
  body { box-sizing: border-box; height: 100vh; background: #17181c url(${arcUri}) center/cover no-repeat; margin: 0; color: #eeeee8; padding: 70px; }
  svg { width: 138px; height: auto; }
  h1 { width: 490px; position: absolute; top: 48%; transform: translateY(-50%); margin: 0; font: 680 ${isDefault ? 70 : 52}px/1.06 Display; letter-spacing: -.035em; text-wrap: balance; }
  p { position: absolute; bottom: 45px; font: 550 22px Display; }
</style></head><body>${logo}
<h1>${headline}</h1><p>learnwithkroki.com</p></body></html>`;

const jobs = [];
for (const lang of ['tr', 'en']) {
  jobs.push({
    file: `default-${lang}.jpg`,
    html: card({ lang, headline: formatHomeH1(T[lang].home.h1), isDefault: true }),
  });
  for (const f of readdirSync(join(ROOT, 'content/blog', lang)).filter(f => f.endsWith('.md') && !f.startsWith('_')).sort()) {
    const { meta } = frontMatter(readFileSync(join(ROOT, 'content/blog', lang, f), 'utf8'));
    if (!meta.key || !meta.title) throw new Error(`content/blog/${lang}/${f}: key veya title eksik`);
    jobs.push({
      file: `${meta.key}-${lang}.jpg`,
      html: card({ lang, headline: esc(meta.title), isDefault: false }),
    });
  }
}

mkdirSync(join(ASSETS, 'og'), { recursive: true });
let browser;
try { browser = await chromium.launch({ headless: true }); } catch { browser = await chromium.launch({ channel: 'chrome', headless: true }); }
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
for (const j of jobs) {
  await page.setContent(j.html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(ASSETS, 'og', j.file), type: 'jpeg', quality: 87 });
}
if (withIcons) {
  const icon = readFileSync(join(ASSETS, 'icons/app-icon-ios.svg'), 'utf8');
  for (const [name, size] of [['icon-48.png', 48], ['apple-touch-icon.png', 180], ['icon-512.png', 512]]) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<body style="margin:0"><div style="width:${size}px;height:${size}px">${icon.replace('<svg', '<svg width="100%" height="100%"')}</div>`);
    await page.screenshot({ path: join(ASSETS, 'icons', name), type: 'png' });
  }
}
await browser.close();
console.log(`${jobs.length} paylaşım görseli (JPG)${withIcons ? ' ve 3 simge' : ''} üretildi.`);
