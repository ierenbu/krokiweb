---
key: privacy
title: Gizlilik Politikası
description: kroki’de hangi bilgilerin iPhone’unda kaldığını, hangilerinin eşitlendiğini, hesabını nasıl sileceğini ve verilerinle ilgili haklarını öğren.
updated: 2026-12-30
---

**kroki - learn wisely**, Türkiye’deki bağımsız bir geliştiricinin sunduğu bir eğitim uygulamasıdır. Bu politika iPhone uygulamasını ve learnwithkroki.com’u kapsar. Gizlilikle ilgili soruların için [{email}](mailto:{email}) adresine yazabilirsin. Hesabını kapatmak istiyorsan [hesap silme adımlarına](/destek/#hesap-silme) bakabilirsin.

## Giriş yapmadan önce

Uygulama, sunucudan içerik isterken veya satın alma işlemi sırasında Firebase üzerinden bir misafir kimliği oluşturabilir. Adını ve e-posta adresini vermesen de içerik isteklerin, güvenlik kontrolleri ve satın alımların bu kimlikle ilişkilendirilebilir.

Misafirken ilerlemen, derslerde verdiğin yanıtlar, notların, işaretlediğin satırlar, tekrar kayıtların ve listen iPhone’unda kalır. Uygulamayı kaldırırsan veya telefonunu değiştirirsen bu kayıtları kaybedebilirsin.

## Giriş ve eşitleme

- **Hesabın.** Apple ile, bu seçenek sunulduğunda Google ile veya e-postana gelen tek kullanımlık kodla giriş yapabilirsin. Hesap kimliğini, giriş yöntemini, e-posta adresini, varsa adını ve oturum bilgilerini kullanırız. Apple gerçek adresini gizleyen bir e-posta adresi verebilir. Hesabını silerken Apple ile giriş bağlantısını kaldırabilmek için Apple’ın verdiği yetki anahtarını saklayabiliriz.
- **Giriş kodu.** Resend kodu e-posta adresine gönderir. Altı haneli kod 10 dakika geçerlidir. Sunucumuzda kodu doğrulamak için kodun kendisi yerine matematiksel özetini, geçerlilik süresini ve deneme sayılarını tutarız.
- **Öğrenme kayıtların.** Giriş yaptığında kaldığın yer, bölüm tamamlama tarihlerin, derslerde verdiğin yanıtlar, kaydettiğin ekranlar, notların, işaretlerin, tekrar kartlarındaki ilerlemen ve listen hesabınla eşitlenebilir. Böylece aynı hesapla başka bir cihazda devam edebilirsin. Mevcut bir hesaba geçersen o hesaptaki kayıtlar cihazdaki misafir kayıtlarının yerini alabilir. Notlarına hassas bilgiler veya başkasına ait kişisel bilgiler yazmaktan kaçın.
- **Öneriler ve hatırlatmalar.** Uygulama, seçtiğin ve okuduğun kurslara göre önerileri cihazında sıralar. Dil, görünüm ve hatırlatma tercihlerini cihazında kullanır. İzin verirsen günlük hatırlatmaları ve deneme süresiyle ilgili bildirimi iPhone’un gösterir. Bunlar için bir sunucuya bildirim adresi göndermeyiz. Bildirimleri iPhone ayarlarından kapatabilirsin.

## Ödeme ve abonelik

Apple, App Store üzerinden ödemeyi alır. Kart numaranı görmeyiz. Apple’ın StoreKit sistemi, RevenueCat ve Google Firebase aracılığıyla kullanıcı ve işlem kimliklerini, satın alma geçmişini, planını, deneme durumunu, yenileme ve bitiş tarihlerini işleriz. Böylece aboneliğini doğrular, erişimini açar ve satın alımlarını geri yükleriz.

RevenueCat bu verilerle abonelik raporları da oluşturur. İşlemin yapıldığı ülke bilinmiyorsa ülkeyi belirlemek için IP adresini kullanabilir. Misafirken yaptığın satın alma daha sonra giriş yaptığın hesapla eşleşebilir.

## E-posta ve destek

Uygulamada e-postayla kayıt olurken yeni kurslarla ilgili duyuruları almak istersen e-posta adresini, tercihini ve izin verdiğin zamanı kaydederiz. Bu izin isteğe bağlıdır. İstediğin zaman [{email}](mailto:{email}) adresine “Duyurulardan çık” yazabilirsin. Vazgeçmen aboneliğini veya giriş kodlarını etkilemez.

**Profil › Bize yaz** seçeneği, e-posta uygulamanda seçtiğin konuyu, yazdığın mesajı, uygulama ve iOS sürümünü içeren yeni bir ileti açar. Göndermeyi seçersen e-posta sağlayıcımız aracılığıyla aldığımız mesajı, adresini ve eklerini talebini yanıtlamak için kullanırız. Parolanı, doğrulama kodunu veya ödeme bilgilerini gönderme.

## Web sitesi ve kurs görselleri

Cloudflare siteyi ve kurs görsellerini sunarken IP adresini, istenen sayfa veya dosyanın adresini, istek zamanını ve tarayıcı bilgilerini işleyebilir. Site görünüm tercihini tarayıcında saklar. Site verilerini temizlediğinde bu tercih de silinir. Reklam ve analiz çerezleri kullanmayız.

Daha önce siteden uygulama çıktığında e-posta almak istediysen Cloudflare’da adresin, seçtiğin dil ve talep tarihi kayıtlı olabilir. Bu talep yalnızca çıkış duyurusu içindir. Kaydının silinmesini aynı adresten bize yazarak isteyebilirsin.

## Güvenlik ve hata kayıtları

- Google Firebase App Check, isteğin gerçek uygulamadan gelip gelmediğini denetlemek için Apple’ın App Attest veya DeviceCheck hizmetinden doğrulama alır. Cihaz ve uygulama doğrulama bilgileri ile geçici belirteçler bu amaçla kullanılır.
- Google Cloud ve Firebase, içeriği sunmak ve olağan dışı kullanımı saptamak için IP adresi, hesapla ilişkili kimlikler, istenen kurs ve bölüm, dil, zaman ve istek sayıları gibi verileri işler. Bazı sınırları aşan istekler otomatik olarak durdurulabilir. Yanlışlık olduğunu düşünüyorsan bize yazabilirsin.
- Hata bildirimi etkin olan sürümlerde Sentry, çökmeleri ve oturum hatalarını incelemek için kurulum ve oturum kimliklerini, cihaz modelini, iOS ve uygulama sürümünü ve hatanın teknik ayrıntılarını işleyebilir. Hata raporlarına otomatik olarak ekran görüntüsü eklemeyiz.
- iPhone’da öğrenme kayıtlarını ve çevrimdışı ders dosyalarını şifreli saklarız. Anahtarları iOS Anahtar Zinciri’nde tutarız. Cihazını korumak için ekran kilidi kullanmanı öneririz.

## Verilerin nerede işleniyor?

Uygulama, telefonunun saat diline ve gerekirse bölge ayarına göre Frankfurt’taki (Almanya) veya Iowa’daki (ABD) sunucuya bağlanır. Bu seçim için GPS konumunu kullanmaz. Eşitlenen öğrenme kayıtların Frankfurt’taki veritabanında tutulur. Abonelik bilgileri ve duyuru izni iki bölgede de saklanabilir.

[Firebase Authentication](https://firebase.google.com/support/privacy) kimlik doğrulama verilerini ABD’de işler. [Resend](https://resend.com/security) e-posta verilerini ABD’de saklar. Cloudflare’ın dağıtım ağı ve diğer sağlayıcıların hizmetleri başka ülkelerde de işlem yapabilir. Apple ve Google kendi hesap ve mağaza hizmetlerinde kendi gizlilik politikalarını uygular.

Kanun gerektiriyorsa yetkili makamlara gerekli bilgileri veririz. Veri işleme amaçları, hukuki sebepler, alıcılar ve yurt dışına aktarım hakkında [KVKK Aydınlatma Metni](/kvkk/) ayrıntılı bilgi verir.

## Reklam ve izleme

Kişisel verilerini satmayız ve başka şirketlerin site ve uygulamalarındaki davranışlarına göre reklam göstermek için paylaşmayız. Üçüncü tarafların bu amaçla seni farklı sitelerde izlemesine izin vermeyiz. Site böyle bir izleme yapmadığından tarayıcının “Do Not Track” sinyali sitenin işleyişini değiştirmez. Kanunun tanıdığı diğer gizlilik tercihlerin saklıdır.

## Hesabını silince ne olur?

**Profil** sekmesinde **Hesabı sil** veya **Misafir hesabını ve verilerini sil** seçeneğine dokunup işlemi onayla. Sunucuda hesabın varsa silme için internet bağlantısı gerekir. İşlem geri alınamaz. Uygulamaya giremiyorsan [Destek](/destek/#hesap-silme) sayfasında nasıl başvuracağını bulabilirsin.

İşlem başarıyla tamamlandığında ilgili hesabın, iki bölgedeki bağlantılı kullanım ve abonelik kayıtların, eşitlenen öğrenme kayıtların ve bu cihazdaki yerel kayıtların kaldırılır. Varsa RevenueCat’teki abonelik profilinin silinmesi ve saklanan Apple yetkisinin iptali için de istek gönderilir. Apple bağlantısını ayrıca kaldırman gerekirse uygulamadaki yönergeleri izleyebilirsin.

**Hesabını silmek Apple aboneliğini iptal etmez.** Yeni bir ücret alınmasını önlemek için [Apple abonelik ayarlarından](https://apps.apple.com/account/subscriptions) yenilemeyi ayrıca kapat. Apple’ın kendi işlem geçmişi ve ayrı olarak gönderdiğin destek yazışmaları hesap silme işleminden bağımsızdır.

## Saklama süreleri

- Hesap ve eşitleme kayıtlarını hizmeti sunmak için gerektiği sürece saklarız. Yeni Firestore yedeklerinin saklama süresi her iki bölgede 7 gündür. Frankfurt’taki eski haftalık yedeklerde oluşturulma tarihinden itibaren 98 güne kadar kalan kopyalar olabilir.
- [Google’ın açıkladığı sürelere göre](https://firebase.google.com/support/privacy) Firebase Authentication, IP kayıtlarını birkaç hafta tutar. Diğer kimlik doğrulama verilerini silme talimatından itibaren 180 gün içinde aktif sistemlerinden ve yedeklerinden kaldırır.
- Kodun geçerlilik süresi e-postanın saklama süresinden farklıdır. [Resend](https://resend.com/security), Free, Pro ve Scale planlarında e-postaları ve işlem günlüklerini 30 gün sakladığını belirtir.
- Destek ve güvenlik kayıtları, hata raporları ve ileti izinleri için saklama süresini talebin çözümü, güvenlik incelemesi ve yasal ispat ihtiyacı belirler. Yasal yükümlülükler ve uyuşmazlıklar için yalnızca gerekli kayıtlar ilgili süre boyunca tutulur. Türkiye’de silme, yok etme ve anonimleştirme işlemlerini gösteren kayıtların en az üç yıl saklanması gerekir.

## Hakların ve değişiklikler

Verilerin hakkında bilgi ve bir kopya isteyebilir, düzeltilmesini ya da silinmesini talep edebilir ve kanunun tanıdığı durumlarda işlemeye veya talebinle ilgili karara itiraz edebilirsin. [{email}](mailto:{email}) adresine yazabilirsin. Talebini doğrulamak için yalnızca gerekli bilgileri isteriz. Türkiye’deki [başvuru ve şikâyet yollarını](/kvkk/#basvuru-ve-sikayet) ayrıca açıkladık. ABD’de ikamet ettiğin eyalete göre ek hakların olabilir.

kroki 13 yaşından küçüklere yönelik değildir. Bir çocuğun kişisel bilgilerini paylaştığını düşünüyorsan incelememiz için bize yaz.

Değişiklikleri bu sayfada yeni tarihle yayımlarız. Önemli değişiklikleri uygulamada da duyurur, gerekiyorsa yeniden izin isteriz.
