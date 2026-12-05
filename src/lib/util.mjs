export const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
/** a rengini b'ye doğru t kadar karıştırır (0..1) */
export const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
// brand/README "Cards": açık zemin = renk %74 #F5F4EF'e, koyu zemin = renk %60 #141518'e doğru
export const cardLight = c => mix(c, '#F5F4EF', .74);
export const cardDark = c => mix(c, '#141518', .60);
// kart üstündeki küçük işaret: açıkta rengin kendisi, koyuda %30 beyaza doğru
export const markDark = c => mix(c, '#FFFFFF', .30);
export const hash = s => { let h = 2166136261; for (const ch of s) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
export const rng = seed => () => ((seed = Math.imul(seed ^ (seed >>> 15), 2246822507) ^ Math.imul(seed ^ (seed >>> 13), 3266489909)) >>> 0) / 4294967296;
export const num = (n, lang) => new Intl.NumberFormat(lang === 'tr' ? 'tr-TR' : 'en-GB').format(n);
export const date = (iso, lang) => new Intl.DateTimeFormat(lang === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso));
export const words = s => s.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
// Arama sonucu açıklaması: en çok n karakter; mümkünse cümle sonunda, değilse kelime arasında keser
export const clip = (s, n = 165) => {
  s = String(s || '').replace(/\s+/g, ' ').trim(); if (s.length <= n) return s;
  const cut = s.slice(0, n), end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '), cut.lastIndexOf('! '));
  return end > 70 ? cut.slice(0, end + 1) : cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:]$/, '') + '…';
};
