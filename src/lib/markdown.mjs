// Küçük Markdown çevirici: başlık (## ###), paragraf, liste (- ve 1.), alıntı (>), yatay çizgi (---), **kalın**, *italik*,
// `kod`, [bağlantı](url), ham HTML bloğu (satır < ile başlar) ve [[figure ad | alt yazı]] kısa kodu.
import { esc } from './util.mjs';

export function frontMatter(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return { meta: {}, body: src };
  const meta = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':'); if (i < 0) continue;
    meta[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^"(.*)"$/, '$1');
  }
  return { meta, body: src.slice(m[0].length) };
}

const inline = s => esc(s)
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  .replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u}"${/^https?:/.test(u) ? ' rel="noopener"' : ''}>${t}</a>`);

const slug = s => s.toLowerCase().replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** figure(name, caption) -> html; verilmezse kısa kod olduğu gibi kalır */
export function markdown(src, { figure } = {}) {
  const out = []; const lines = src.replace(/\r/g, '').split('\n');
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = l.match(/^\[\[figure\s+([\w-]+)\s*(?:\|\s*(.*?))?\]\]\s*$/))) { out.push(figure ? figure(m[1], m[2] ? inline(m[2]) : '') : ''); i++; continue; }
    if ((m = l.match(/^(#{2,4})\s+(.*)$/))) { const n = m[1].length; out.push(`<h${n} id="${slug(m[2])}">${inline(m[2])}</h${n}>`); i++; continue; }
    if (/^---+\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
    if (/^</.test(l)) { const b = []; while (i < lines.length && lines[i].trim()) b.push(lines[i++]); out.push(b.join('\n')); continue; }
    if (/^>\s?/.test(l)) { const b = []; while (i < lines.length && /^>\s?/.test(lines[i])) b.push(lines[i++].replace(/^>\s?/, '')); out.push(`<blockquote><p>${inline(b.join(' '))}</p></blockquote>`); continue; }
    if (/^(-|\d+\.)\s+/.test(l)) {
      const ol = /^\d+\./.test(l); const items = [];
      while (i < lines.length && /^(-|\d+\.)\s+/.test(lines[i])) {
        let t = lines[i++].replace(/^(-|\d+\.)\s+/, '');
        while (i < lines.length && /^\s{2,}\S/.test(lines[i])) t += ' ' + lines[i++].trim();
        items.push(`<li>${inline(t)}</li>`);
      }
      out.push(`<${ol ? 'ol' : 'ul'}>${items.join('')}</${ol ? 'ol' : 'ul'}>`); continue;
    }
    const p = []; while (i < lines.length && lines[i].trim() && !/^(#{2,4}\s|>|---+\s*$|<|\[\[figure|(-|\d+\.)\s)/.test(lines[i])) p.push(lines[i++]);
    out.push(`<p>${inline(p.join(' '))}</p>`);
  }
  return out.join('\n');
}
