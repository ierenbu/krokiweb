#!/usr/bin/env node
// Yerel önizleme: derler, dist/ klasörünü http://localhost:8788 adresinde sunar, /api/notify'ı bellekteki bir KV ile çalıştırır.
// src/, content/ ya da data/ değişince yeniden derler. Kullanım: node scripts/dev.mjs [port]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { watch } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, extname, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { onRequestPost } from '../functions/api/notify.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..'), DIST = join(ROOT, 'dist'), PORT = +process.argv[2] || 8788;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json' };
const build = () => { try { console.log(execFileSync('node', [join(ROOT, 'build.mjs')]).toString().trim()); } catch (e) { console.error(e.stderr?.toString() || e.message); } };
build();
let timer; for (const d of ['src', 'content', 'data']) watch(join(ROOT, d), { recursive: true }, () => { clearTimeout(timer); timer = setTimeout(build, 120); });
const kv = new Map(); const NOTIFY = process.env.NO_KV ? undefined : { put: async (k, v) => { kv.set(k, v); console.log('NOTIFY.put', k, v); } };

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/notify') {
    const chunks = []; for await (const c of req) chunks.push(c);
    const r = req.method === 'POST' ? await onRequestPost({ request: new Request('http://x/api/notify', { method: 'POST', headers: req.headers, body: Buffer.concat(chunks) }), env: { NOTIFY } }) : new Response('{}', { status: 405 });
    res.writeHead(r.status, Object.fromEntries(r.headers)); return res.end(await r.text());
  }
  let p = join(DIST, decodeURIComponent(url.pathname));
  if (!p.startsWith(DIST)) { res.writeHead(403); return res.end(); }
  try { if ((await stat(p)).isDirectory()) { if (!url.pathname.endsWith('/')) { res.writeHead(308, { Location: url.pathname + '/' }); return res.end(); } p = join(p, 'index.html'); } } catch {}
  try { const body = await readFile(p); res.writeHead(200, { 'Content-Type': TYPES[extname(p)] || 'application/octet-stream' }); res.end(body); }
  catch { res.writeHead(404, { 'Content-Type': TYPES['.html'] }); res.end(await readFile(join(DIST, '404.html')).catch(() => 'Not found')); }
}).listen(PORT, () => console.log(`http://localhost:${PORT}`));
