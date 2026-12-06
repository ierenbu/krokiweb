# krokiweb

`learnwithkroki.com`: Kroki'nin ürün sitesi, kurs kataloğu ve blogu. Türkçe kökte (`/`), İngilizce `/en/` altında.

Bağımlılığı olmayan küçük bir Node betiği (`build.mjs`) bütün sayfaları düz HTML olarak `dist/` klasörüne yazar. Çatı (framework) yok, `npm install` gerekmez.

```bash
node build.mjs
```

```bash
node scripts/check.mjs
```

```bash
node scripts/dev.mjs
```

Üçüncüsü siteyi `http://localhost:8788` adresinde açar, dosya değişince yeniden derler ve "haber ver" formunu bellekteki sahte bir kayıtla çalıştırır.

## Cloudflare Pages ayarı

Proje: **Workers & Pages › Create › Pages › Connect to Git** › `ierenbu/krokiweb`.

| Ayar | Değer |
|---|---|
| Production branch | `main` |
| Framework preset | None |
| Build command | `node build.mjs` |
| Build output directory | `dist` |
| Root directory | boş (deponun kökü) |
| Node sürümü | depodaki `.node-version` dosyasından okunur (22). Okunmazsa ortam değişkeni: `NODE_VERSION=22` |

Derleme şunları da üretir, ayrıca ayar gerekmez: `_headers` (güvenlik başlıkları, uzun önbellek), `_redirects` (kısa adresler), `sitemap.xml`, `robots.txt`, `404.html`, iki dilde `rss.xml`.

**Alan adı:** Pages projesi › Custom domains › `learnwithkroki.com` (ve istenirse `www`).

### "Çıkınca haber ver" formu (bir kez yapılır)

Form adresleri `functions/api/notify.js` üzerinden bir Cloudflare KV alanına yazar. Bu bağ kurulmazsa site yine çalışır; form ziyaretçiye "şu an kaydedemedik" der ve `info@learnwithkroki.com` adresini gösterir.

1. **Storage & Databases › KV › Create namespace**: adı örneğin `kroki-notify`.
2. Pages projesi › **Settings › Bindings › Add › KV namespace**: Variable name **`NOTIFY`**, namespace `kroki-notify`. Production ve Preview için ayrı ayrı eklenir.
3. Yeniden yayınla (Deployments › Retry deployment).

Toplanan adresleri görmek için: KV alanının sayfasında anahtarlar adreslerdir, değer dil ve tarihtir (`{"lang":"tr","at":"…"}`). Komut satırından:

```bash
npx wrangler kv key list --namespace-id <KV_ID>
```

### Uygulama App Store'a çıkınca

Pages projesi › Settings › Variables and Secrets › `APP_STORE_URL` = mağaza bağlantısı (ya da `src/site.config.mjs` içindeki `appStoreUrl`). Yeniden yayınlanınca bütün "Haber ver" formları kalkar, düğmeler "App Store'dan indir" olur, "Yakında" etiketi değişir. Düz sayfalardaki `<!-- soon -->…<!-- /soon -->` blokları kaybolur, `<!-- live -->…<!-- /live -->` blokları görünür.

## Klasörler

| Yol | İçinde ne var |
|---|---|
| `build.mjs` | Derleyici. Girdi: `data/`, `content/`, `src/`. Çıktı: `dist/` (depoya girmez). |
| `src/site.config.mjs` | Site adresi, mağaza bağlantısı, iletişim adresi. |
| `src/i18n.mjs` | Arayüzdeki bütün Türkçe ve İngilizce cümleler. |
| `src/templates.mjs` | Sayfa şablonları (ana sayfa, katalog, alan, kurs, blog, yazı, düz sayfa, 404). |
| `src/demos.mjs`, `src/art.mjs` | Ana sayfadaki iki canlı dersin metni ve çizimleri. |
| `src/assets/` | Stil, betik, yazı tipleri, logo, simgeler, paylaşım görselleri. |
| `content/blog/tr`, `content/blog/en` | Yazılar (Markdown). `content/blog/figures/` yazıların çizimleri. |
| `content/pages/tr`, `content/pages/en` | Hakkında, Destek, Gizlilik, Koşullar, Aydınlatma Metni. |
| `data/catalog.json` | Kataloğun anlık kopyası (aşağıya bak). |
| `functions/api/notify.js` | Formun sunucu tarafı (Cloudflare Pages Function). |
| `scripts/` | `sync-catalog` (katalog), `og` (paylaşım görselleri), `check` (denetim), `dev` (yerel önizleme). |
| `static/` | Varsa içindekiler `dist/` köküne olduğu gibi kopyalanır (ör. doğrulama dosyaları). |

## Kataloğu güncellemek

Sitedeki alan, konu ve kurs bilgileri uydurma değildir; `ierenbu/kroki` deposundan okunur ve `data/catalog.json` dosyasına yazılır. Cloudflare derlemesi `kroki` deposuna erişmez, bu dosyayı kullanır. Yeni kurs yayına girince:

```bash
node scripts/sync-catalog.mjs ../kroki
```

Sonra `data/catalog.json` işlenir (commit). Betik `kroki` deposuna yazmaz, yalnızca okur:

- `courses/_categories.json`: alanlar, konular, sıra
- `app/native/content/live.json`: yayındaki kursların listesi
- `app/native/content/en.json`: İngilizce alan ve konu adları
- `courses/<id>/course.tr.json`, `course.en.json`: başlık, kart sorusu, giriş cümlesi, vaat, bölüm başlıkları, kaynak sayısı
- `brand/pairs.json`: alanların renk çiftleri
- `app/native/scripts/minutes.mjs`: süre, uygulamanın saydığı yöntemle

Ders metni, sorular, kaynak listeleri ve çizimler siteye **alınmaz**. İstisna, ana sayfadaki iki canlı ders: `src/demos.mjs` içinde elle yazılıdır (Algı kursu 1. bölüm, İstatistik kursu 6. bölüm).

Ana sayfadaki sayılar (alan, kurs, bölüm, kaynak) bu dosyadan hesaplanır; elle yazılmaz.

## Yeni yazı eklemek

1. `content/blog/_sablon.md` dosyasını `content/blog/tr/<adres>.md` olarak kopyala. Dosya adı sayfanın adresi olur: `/blog/<adres>/`.
2. Baştaki alanları doldur:

   | Alan | Ne işe yarar |
   |---|---|
   | `key` | Yazının iki dildeki sürümünü eşler. İngilizcesi `content/blog/en/` altında aynı `key` ile durur; dil düğmesi ona gider. |
   | `title`, `description` | Başlık ve arama/paylaşım açıklaması. |
   | `date` | `YYYY-AA-GG`. Liste yeniden eskiye sıralanır; aynı günün yazılarında `order` küçük olan önce gelir. |
   | `thumb` | Listede görünecek çizim: `content/blog/figures/` içindeki dosyanın adı (isteğe bağlı). |
   | `updated` | Sonradan değiştiyse tarih (isteğe bağlı). |

3. Metin Markdown'dır: `##` ve `###` başlık, paragraf, `-` ve `1.` liste, `>` alıntı, `**kalın**`, `*italik*`, bağlantı. Çizim koymak için: `[[figure dosya-adi | Alt yazı]]`. Çizimler `content/blog/figures/*.svg` içindedir; iki dilin etiketleri aynı dosyada `class="l-tr"` ve `class="l-en"` ile durur.
4. Paylaşım görseli için (isteğe bağlı; yoksa sitenin genel görseli kullanılır):

   ```bash
   node scripts/og.mjs
   ```

   Bu betik Playwright ister (`npm i -D playwright && npx playwright install chromium`); çıktısı `src/assets/og/` altına yazılır ve depoya işlenir.
5. `node build.mjs && node scripts/check.mjs` ile denetle, işle, gönder. Yazı listeye, RSS'e ve site haritasına kendiliğinden girer.

Düz sayfalar (`content/pages/`) aynı biçimdedir. Metinde `{courses}`, `{areas}`, `{email}` gibi yer tutucular derlemede gerçek değerle dolar.

## Marka

Görsel dil `ierenbu/kroki/brand/` paketinden ve `docs/departments/BRAND.md` dosyasından gelir (tasarım dili B): taş kağıt `#EEEEE8`, mürekkep `#17181C`, beyaz kartlar, nötr koyu mod `#141518`, tek vurgu marker sarısı `#F2C230`, Red Hat Display ve Red Hat Text. Eski mavi (`#2347B5`), mavi logo ve kareli Defter zemini kaldırıldı; `scripts/check.mjs` çıktıda izlerini arar.

Oradan kopyalananlar:

| Buradaki dosya | Kaynağı (`ierenbu/kroki`) |
|---|---|
| `src/assets/css/site.css` içindeki renk, yarıçap ve hareket değerleri | `brand/tokens.css` |
| `src/assets/logo/kroki-wordmark-*.svg` | `brand/logo/` |
| `src/assets/icons/app-icon-ios.svg` (site simgeleri bundan üretilir) | `brand/icons/` |
| `src/assets/fonts/*.woff2`, `OFL-RedHat.txt` | `brand/fonts/` (TTF'ler küçültülüp WOFF2 yapıldı; Türkçe harfler ve ₺ duruyor) |
| Alan renk çiftleri (`data/catalog.json` içinde) | `brand/pairs.json` |

Alan renkleri yalnızca içerik kartlarında kullanılır; sitenin kabuğu (logo, menü, düğmeler, bağlantılar) hep mürekkep rengidir. Marka paketini yalnızca sahibi değiştirir; burada değer uydurulmaz, değişiklik olursa oradan yeniden kopyalanır.

## Notlar

- İzleme betiği, reklam ya da analiz çerezi yok. Tarayıcıda yalnızca tema ve dil tercihi saklanır (`localStorage`).
- Betik kapalıyken de site okunur: dersin ekranları alt alta görünür, form düz gönderimle çalışır.
- Koyu mod cihaz ayarını izler; alt bilgideki düğmeyle değiştirilebilir.
- Yasal sayfaların kısa adresleri App Store Connect için hazır: `/gizlilik/`, `/kosullar/`, `/destek/` ve İngilizceleri `/en/privacy/`, `/en/terms/`, `/en/support/` (`/privacy`, `/terms`, `/support` de oraya yönlenir).
