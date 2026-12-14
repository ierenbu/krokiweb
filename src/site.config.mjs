// Sitenin tek ayar dosyası. Değiştirdikten sonra: node build.mjs
export default {
  origin: 'https://learnwithkroki.com',
  // Mağaza bağlantıları yayında buradan ya da Cloudflare derleme değişkenlerinden verilir.
  // Boşken her iki düğme de erişilebilir “Yakında” / “Coming soon” mesajı gösterir.
  appStoreUrl: process.env.APP_STORE_URL || '',
  playStoreUrl: process.env.PLAY_STORE_URL || '',
  contactEmail: 'info@learnwithkroki.com',
  // Ana sahnedeki üç soru ve seçkideki kitapların bağlı olduğu kurslar katalogda olmalı.
  heroExamples: ['kemer-kubbe', 'gunes-sistemi', 'film-dili'],
};
