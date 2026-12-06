// Cloudflare Worker: sitenin tek sunucu parçası.
// dist/ içindeki hazır sayfaları Cloudflare kendisi sunar; buraya yalnızca dosyası olmayan adresler gelir.
// /api/notify formu kaydeder, geri kalan her şey 404 sayfasına gider (ASSETS bunu kendisi yapar).
import { notify } from './notify.js';

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/notify') return notify(request, env);
    return env.ASSETS.fetch(request);
  },
};
