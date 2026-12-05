// Sitenin tek ayar dosyası. Değiştirdikten sonra: node build.mjs
export default {
  origin: 'https://learnwithkroki.com',
  // Uygulama App Store'a çıkınca buraya mağaza bağlantısını yaz (https://apps.apple.com/app/id…).
  // Boşken bütün indirme düğmeleri "Çıkınca haber ver" formuna döner; doluyken form kalkar, düğmeler mağazaya gider.
  // Cloudflare Pages'te APP_STORE_URL ortam değişkeniyle de verilebilir (kod değiştirmeden).
  appStoreUrl: process.env.APP_STORE_URL || '',
  contactEmail: 'info@learnwithkroki.com',
  notifyEndpoint: '/api/notify', // functions/api/notify.js (Cloudflare Pages Function, KV: NOTIFY)
  // Ana sayfa girişinde adı geçen kurslar ("Enflasyondan kara deliklere"). Biri katalogdan çıkarsa derleme durur; o zaman cümleyi de değiştir.
  heroExamples: ['enflasyon', 'karadelik'],
};
