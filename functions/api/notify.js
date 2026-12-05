// Cloudflare Pages Function: POST /api/notify
// "Çıkınca haber ver" formundaki e-posta adresini NOTIFY adlı KV alanına yazar (anahtar: adres, değer: dil ve tarih).
// KV bağlanmamışsa 503 döner; sayfa o zaman ziyaretçiye e-posta adresimizi gösterir. Kurulum: README.md.
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Betik çalışmayan tarayıcıda form düz POST ile gelir; o zaman JSON yerine küçük bir sayfa döneriz.
const TEXT = {
  tr: { ok: 'Tamam. Kroki çıktığı gün sana yazacağız.', invalid_email: 'Bu adres eksik görünüyor. Geri dönüp bir daha bakar mısın?', not_configured: 'Şu an kaydedemedik. Bize info@learnwithkroki.com adresinden yazabilirsin.', back: 'Siteye dön', home: '/' },
  en: { ok: 'Done. We’ll email you the day Kroki is out.', invalid_email: 'That address looks incomplete. Could you go back and check it?', not_configured: 'We couldn’t save that right now. You can write to us at info@learnwithkroki.com.', back: 'Back to the site', home: '/en/' },
};
const page = (lang, key, status) => { const t = TEXT[lang]; return new Response(`<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Kroki</title>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#EEEEE8;color:#17181C;font:18px/1.5 system-ui,sans-serif"><main style="max-width:28em;padding:32px"><p style="font-size:24px;font-weight:700;line-height:1.25">${t[key] || t.not_configured}</p><p><a style="color:inherit" href="${t.home}">${t.back}</a></p></main></body></html>`,
  { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } }); };

export async function onRequestPost({ request, env }) {
  let data, form = false;
  try {
    const type = request.headers.get('Content-Type') || '';
    form = !type.includes('application/json');
    data = form ? Object.fromEntries(await request.formData()) : await request.json();
  } catch { return json({ ok: false, error: 'bad_request' }, 400); }
  const lang = data.lang === 'en' ? 'en' : 'tr';
  const reply = (ok, error, status) => form ? page(lang, ok ? 'ok' : error, status) : json(ok ? { ok } : { ok, error }, status);
  if (data.website) return reply(true, '', 200); // bal küpü alanı dolu: bot; sessizce geç
  const email = String(data.email || '').trim().toLowerCase();
  if (email.length > 254 || !EMAIL.test(email)) return reply(false, 'invalid_email', 400);
  if (!env.NOTIFY) return reply(false, 'not_configured', 503);
  await env.NOTIFY.put(email, JSON.stringify({ lang, at: new Date().toISOString() }));
  return reply(true, '', 200);
}
export const onRequest = () => json({ ok: false, error: 'method_not_allowed' }, 405);
