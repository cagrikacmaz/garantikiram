# GarantiKiram

Mobil ve masaüstü için Türkçe ön yüz prototipi. Yayınlanan dosyaların tamamı `dist` dizinindedir. Çatı, paket veya dış kaynak kullanılmaz.

| Sürüm | Adres | Kaynak |
|---|---|---|
| v1, canlı | https://cagrikacmaz.github.io/garantikiram/ | `main` dalı |
| v2, önizleme | https://cagrikacmaz.github.io/garantikiram/v2/ | `v2` dalı |

## v1 ve v2

- **v1** `main` dalındadır. Yayındaki hâli `v1-canli` etiketiyle işaretlidir.
- **v2** `v2` dalında, aynı dosya yolları üzerinde gelişir. Depoda ayrı bir v2 klasörü yoktur, adresteki `/v2/` yalnızca yayın sırasında oluşur.
- İki sürüm arasındaki bütün farklar: https://github.com/cagrikacmaz/garantikiram/compare/v1-canli...v2

Kısaca değişenler:

- Tek sayfalık site, her rol, rehber yazısı ve hukuki metin için ayrı adresi olan sayfalara ayrıldı. Ana sayfa sadeleşti.
- Ücret hesabı yeni oranlara geçti ve tam kuruşla çalışıyor.
- Üyelik, iki adımlı giriş, karşılama ve üç rol için profil ekranları eklendi.
- Hesabım paneli, adım adım kira sözleşmesi, davet, ödeme ve yazdırılabilir sözleşme belgesi eklendi.
- Süren bir kira sözleşmesi GarantiKiram'a taşınabiliyor. Kurallar 23.12.2026 tarihli gereksinimlere göre güncel.
- Son tasarım turunda her rol kendi fotoğrafını aldı; rol sayfaları, rehber, iç sayfalar ve panelin görünümü yenilendi.
- Telefonda üyelik butonu bilgi sayfalarında hep elin altında, rol sayfaları daha kısa.
- Üçüncü rolün adı Mülk Sahibi. Roller her yerde Kiracı, Emlakçı, Mülk Sahibi sırasıyla geçiyor, her rolün kendi soruları ana sayfada da var.
- Site metinleri 30.12.2026 listesine göre yenilendi. Düğmeler siz diliyle konuşuyor, tutarlar "30.000 TL" biçiminde yazılıyor, kuruş yalnızca varsa görünüyor.

Madde madde liste: [DEGISIKLIKLER.md](DEGISIKLIKLER.md)

## Aşamalar

| Aşama | Kapsam | Durum | Etiket |
|---|---|---|---|
| Faz 1 | Tanıtım sitesi: ana sayfa, rol sayfaları, ücret hesaplama, rehber, SSS, hukuki sayfalar | Tamamlandı | `v2-faz1` |
| Faz 2 | Üyelik, giriş, karşılama, profil | Tamamlandı | `v2-faz2` |
| Faz 3 | Panel, kira sözleşmesi, davet, ödeme, PDF | Tamamlandı | `v2-faz3` |
| 23.12.2026 güncellemesi | Yeni oran ve kurallar, yeni site metinleri, mevcut sözleşmeyi taşıma | Tamamlandı | `v2-prd23` |
| 24.12.2026 son tasarım turu | Başlık ölçüleri, rol fotoğrafları, adım kartları, konu blokları, rehber, iç sayfalar, panel | Tamamlandı | `v2-final` |
| 25.12.2026 telefon düzeni | Sabit üyelik çubuğu, yana kayan adımlar, kısalan rol sayfaları | Tamamlandı | `d52e895` |
| 29.12.2026 Mülk Sahibi ve rol soruları | Rolün yeni adı, sırası ve adresi, üç rol için 28 soru | Tamamlandı | `v2-mulksahibi` |
| 30.12.2026 site metinleri | 45 maddelik listenin 38 maddesi. 7 madde yanıt bekliyor | Tamamlandı | `3605c75` |

## Yerelde açma

```
node tools/serve.cjs
```

Site http://localhost:4173/ ve http://localhost:4173/garantikiram/ adreslerinde açılır. İki adres, sitenin hem alan adının kökünde hem alt dizinde çalıştığını görmek içindir. `dist/index.html` dosyasını diskten açmak artık desteklenmez, sayfalar arası bağlantılar sunucu ister.

## Sayfalar

| Adres | İçerik |
|---|---|
| `/` | Ana sayfa: rol sekmeleri ve rolün fotoğrafı, üç maddelik şerit, rolün tanıtımı ve örnek kartları, rolün soruları |
| `/nasil-calisir/` | Fotoğraflı üç kartla rol seçimi. `?bolum=ucretler` istenen bölümü rol sayfasına taşır |
| `/kiraci/`, `/emlakci/`, `/mulksahibi/` | Dört adım ve yanlarında üst üste binen örnek kartlar, çizimli konu blokları, örnek tablo, ücret hesaplama, sorular, rehber yazıları, son çağrı |
| `/evsahibi/` | Mülk Sahibi sayfasının eski adresi. Ziyaretçiyi `/mulksahibi/` adresine götürür, site haritasında yoktur |
| `/rehber/` ve altındaki yazılar | Kira rehberi: bir büyük, dört küçük yazı kartı. Yazılarda kapak fotoğrafı, bölüm listesi, uygun olanlarda örnek kart |
| `/sss/` | Sıkça sorulan sorular, arama ve konu süzgeci |
| `/bize-ulasin/` | İletişim formu. Telefon, e-posta ve adres `config.js` içinde boşken gizlidir |
| `/kvkk/`, `/kullanici-sozlesmesi/`, `/cerez-politikasi/` | Hukuki sayfalar, bölüm listesi, örnek metin |
| `/uye-ol/`, `/giris/`, `/sifremi-unuttum/` | Üyelik, iki adımlı giriş, yeni şifre belirleme |
| `/devam-et/?ile=garanti` | Garanti BBVA, `google` ve `apple` ile devam etme |
| `/kredi-karti/` | İlk girişten sonraki kredi kartı sorusu |
| `/hosgeldin/` | Karşılama: rol, tanıtım filmi, sonraki adım |
| `/profil/?tur=kiraci` | Hesabımı Tamamla adımları. `tur` değeri `kiraci`, `emlakci` ya da `mulksahibi` olur. Eski `evsahibi` değeri de kabul edilir |
| `/hesabim/` | Panel. `?bolum=` ile bölümler: `sozlesmeler`, `odemeler`, `kartlar`, `mulkler`, `portfoy`, `komisyonlar`, `bildirimler`, `bilgiler` ve diğerleri |
| `/kira-sozlesmesi/` | Yeni sözleşme ya da taşıma seçimi, sözleşme rehberi ve sekiz adım. `?no=` yarım kalan sözleşmeyi açar |
| `/sozlesme-tasima/?no=` | Mevcut kira sözleşmesini taşıma formu ve önizlemesi |
| `/sozlesme-durumu/?no=` | Davetiyeler, onaylar, düzeltme talebi, hesaba geçecek tutarlar |
| `/davet/?no=&rol=` | Davet edilen kişinin sayfası. Üye olmayana da açılır. `rol`, `tur` ile aynı değerleri alır |
| `/odeme/?no=` | Ön bilgilendirme, isteğe bağlı sigorta, ödeme onayı, kart, banka sayfası, sonuç. Taşımada önce kart seçilir ve düzenli ödeme onaylanır |
| `/kart-ekle/`, `/mulk-ekle/` | Kart ve taşınmaz ekleme |
| `/sozlesme-belgesi/?no=` | Kira sözleşmesi belgesi, A4 |

Hesap sayfaları yalnızca giriş yapan üyeye açılır, ziyaretçiler Giriş sayfasına yönlenir. Tek istisna `/davet/` sayfasıdır. Yeni kira sözleşmesini yalnızca Mülk Sahibi ya da Emlakçı başlatabilir. Mevcut sözleşmeyi Mülk Sahibi de Kiracı da taşıyabilir.

Girişten sonra açılan sayfa: tamamlanmış sözleşme varsa panel, yarım kalan sözleşme varsa kalınan adım, profil yoksa karşılama. Profili hazır, sözleşmesi olmayan Kiracı gelen davetiyelere, Emlakçı sözleşme rehberine, Mülk Sahibi sözleşme seçimine gider.

## Klasörler

```
dist/                 Yayınlanan site. HTML dosyaları üretilir, elle düzenlenmez
  assets/             Görseller, yazı tipi, ikon
  content/            Metinler: roller, rehber, sorular, üyelik, mesajlar, hukuki metinler
  services/           Sunucunun yerini tutan sahte servisler ve örnek hesaplar
  *.js, style.css     Ayarlar, kurallar, ücret hesabı, davranış, görünüm
templates/            Sayfa şablonları ve ortak parçalar
tools/                Sayfa üretimi ve yerel sunucu
tests/                Testler
.github/workflows/    GitHub Actions iş akışı
DEGISIKLIKLER.md      v1'den v2'ye değişiklik listesi
BENI-OKU.txt          Siteyi açmak için kısa anlatım
```

## Değişiklik yapma

HTML dosyaları elle düzenlenmez, `templates` ve `dist/content` içeriğinden üretilir. Metin, ayar veya şablon değişikliğinden sonra:

```
node tools/build-pages.cjs
```

- `dist/config.js`: oranlar, özellik anahtarları, rol görselleri ve filmleri, Danışma Hattı numarası, iletişim bilgileri, sigorta sitesi adresi, kredi kartı başvuru adresi, sitenin kendi adresi. Görsel değiştirmek tek satırdır.
- `dist/content/`: metinler. Taslak olanlar dosya içinde "Draft" notuyla işaretlidir.
  - `roles.js` içindeki `about` ana sayfadaki tanıtımdır: `lead` başlık, `points` simgeli üç satır, `before` ve `step` yanında duran örnek kartların adım sırası (0'dan başlar).
  - `roles.js` içindeki `topics` konu bloklarıdır: `size` on iki sütundan kaçını kapladığı, `art` çizimi, `dark` koyu zemin, `plain` zeminsiz satır. Çizimler `tools/build-pages.cjs` içindeki `arts` altında tanımlıdır, tutarları `fees.js` hesaplar.
  - `faq.js` içindeki `roleQuestions` rollerin sorularıdır. Ana sayfa, rol sayfaları ve SSS aynı listeyi okur. `topic` sorunun SSS'deki konusu, `pending` onay bekleyen yanıtın işaretidir (sitede görünmez), `link` yanıttaki sözcükleri `config.js` içindeki bir adrese bağlar.
  - `roles.js` içindeki `address`, rolün adreslerde geçen adıdır. Kodda ve tarayıcıda saklanan kayıtlarda Mülk Sahibinin anahtarı `evsahibi` olarak kaldı.
  - `guide.js` içindeki `example`, yazının yanında duran örnek kartın rolü ve adım sırasıdır. Boş bırakılabilir.
- `dist/fees.js`: ücret hesabı. Arayüzden bağımsızdır, tarayıcıda ve Node'da çalışır.
- `dist/rules.js`: telefon, e-posta, şifre, T.C. kimlik numarası, IBAN ve tarih kuralları.
- `dist/contract.js`: sözleşme kuralları. Durumlar, süreler, sıradaki adım, düzeltme hakları, taşınan sözleşmenin yenileme ve çekim tarihleri.
- `dist/services/mock.js`, `dist/services/contracts.js`, `dist/services/transfers.js`: sunucunun yerini tutan sahte servisler. Aşağıda anlatılıyor.
- `dist/account.js`, `dist/membership.js`, `dist/profile.js`, `dist/panel.js`: üyelik, profil ve panel. Ekranların alanları `tools/account-pages.cjs` içinde tanımlıdır.
- `dist/contract-form.js`, `dist/transfer-form.js`, `dist/contract-status.js`, `dist/invitation.js`, `dist/payment.js`, `dist/card.js`, `dist/property.js`, `dist/document.js`: sözleşme, taşıma, davet, ödeme ve belge. Alanlar `tools/contract-pages.cjs` içindedir, ortak parçalar `dist/contract-parts.js` içinde.
- `dist/content/contract.js`: panelin ve sözleşmenin metinleri, durum adları, davet mesajları.
- `dist/session.js`: boşta kalan oturum. Anahtarı `sessionTimeout`, süreleri `sessionTime`. `demoHelpers` açıkken çalışmaz.
- `dist/site.js`, `dist/style.css`: davranış ve görünüm.

## Sahte servisler: neler gerçek değil

Sayfalar yalnızca `GK.services` işlevlerini çağırır. `mock.js` içinde üyelik ve kod, Garanti BBVA, Google ve Apple girişi, UAVT adresi, IBAN kontrolü, profil ve iletişim formu; `contracts.js` içinde sözleşme, davet, kart, ödeme, belge, mülk ve bildirim; `transfers.js` içinde mevcut sözleşmeyi taşıma bulunur. Gerçek sisteme geçişte yalnızca bu üç dosya değişir. Her işlev bir söz (promise) döndürür. Hata, `dist/content/messages.js` içindeki mesajın adını taşır.

Gerçek olanlar: alan kuralları, kodun 180 saniyelik süresi, 60 saniyelik yeni kod beklemesi, 3 deneme hakkı, saatte 5 kod sınırı, 5 hatalı şifreden sonraki 15 dakikalık kilit, davet süreleri, düzeltme sınırları, depozito ve komisyon üst sınırı, ödeme tutarları, taşınan sözleşmenin ilk çekim tarihi, iki taşıma talebi arasındaki öncelik.

Sahte olanlar: SMS, WhatsApp, Telegram ve e-posta gönderilmez, banka, GarantiPay ve sigorta sayfaları açılmaz, karttan para çekilmez, vekaletname ve eski sözleşme dosyası yüklenmez, form mesajı kimseye ulaşmaz. 6 haneli her kod geçer. "PDF indir" tarayıcının yazdırma penceresini açar.

Kart ekleme ekranı yalnızca üç örnek numarayı tanır, başka numara kabul edilmez: `4111 1111 1111 1111` ve `5555 5555 5555 4444` eklenir, `4000 0000 0000 0002` reddedilir. Son kullanma tarihi ve güvenlik kodu hiçbir yere yazılmaz.

## Sunum araçları

`dist/config.js` içinde `demoHelpers` açıkken üyelik ve profil sayfalarının üstünde kesik çizgili sarı bir şerit çıkar:

- Üç örnek hesap arasında geçiş: Elif Kaya (Kiracı), Derya Şahin (Emlakçı), Hikmet Aydın (Mülk Sahibi). Giriş sayfasındaki "Formu doldur" düğmesi giriş bilgilerini yazar, "Kodsuz gir" doğrudan hesabı açar.
- Sözleşme, davet ve ödeme sayfalarında "[ad] olarak devam et" düğmeleri: sözleşmedeki diğer kişiye ve onu bekleyen ekrana tek dokunuşla geçer.
- "Bu ekranı örnek bilgiyle doldur".
- "Demo verisini sıfırla": üyelikleri ve yarım kalan formları siler.
- **Hata gösterme:** "Doğrulamalar hata versin" anahtarı açıkken bütün sahte kontroller hata verir: kod, şifre, Garanti BBVA, Google, Apple, UAVT adresi, IBAN, kart, ödeme ve profilin son onayı. Anahtar kapatılınca aynı işlem geçer. Hata göstermenin tek yolu budur.

Bütün zinciri tek tarayıcıda göstermek için: Hikmet Aydın ile girin, "Kira Sözleşmesi Oluştur" düğmesine basıp yeni sözleşmeyi seçin, sekiz adımı örnek bilgiyle doldurup davetiyeyi gönderin. "Elif Kaya olarak devam et" ile daveti onaylayıp ödeyin. Sonra "Hikmet Aydın olarak devam et" ile Mülk Sahibinin ekranına dönün.

Taşımayı göstermek için aynı düğmeden "Mevcut kira sözleşmesini GarantiKiram'a taşı" seçilir. Hikmet Aydın ile de Elif Kaya ile de başlatılabilir. Kira ödeme günü olarak bugünün günü seçilirse ilk kira onayla birlikte çekilir, başka bir gün seçilirse onayda çekim yapılmaz.

Hikmet Aydın'ın panelinde her durumdan bir sözleşme durur. Onun Kiracı profili ve Derya Şahin'in paneli boş ekranları gösterir.

`demoHelpers` değeri `false` yapılıp sayfalar yeniden üretilince şerit, örnek hesaplar ve notlar HTML'den tamamen çıkar. `garantiLogin` ve `socialLogin` anahtarları diğer giriş yollarını aynı biçimde kapatır.

## Testler

```
node tests/fees.test.cjs
node tests/services.test.cjs
node tests/contracts.test.cjs
node tools/build-pages.cjs --check
node tests/links.test.cjs
node tests/terms.test.cjs
```

Sırasıyla ücret hesabını, üyelik ve profil kurallarını, sözleşme, taşıma ve ödeme kurallarını, sayfaların kaynaklarıyla aynı olduğunu, site içi bağlantıları ve kullanılmaması gereken terimleri denetler. Bağlantı testi rol sorularının üç yerde aynı olduğuna ve eski adresin yenisine gittiğine, terim testi rolün eski adının, eski düğme adlarının ve eski tutar biçiminin kalmadığına da bakar. Yanıt bekleyen bir maddenin iki eski tutarı testte istisna olarak yazılıdır.

## Tarayıcıda saklananlar

Hiçbir bilgi sunucuya gönderilmez ve çerez yerleştirilmez. Tarayıcının yerel deposunda dört kayıt tutulur:

- `gk-cerez`: çerez tercihi, politika sürümü ve tarih. `cookiePolicyVersion` değişince tercih yeniden sorulur.
- `gk-gelis`: `channel_source`, `referral_id`, `campaign_id` ve seçilen rol. 15 dakika geçerlidir. `campaign_id` değeri `kiraci`, `emlakci` veya `ev_sahibi` olduğunda ana sayfa o rolle açılır.
- `gk-demo`: sahte servislerin üyeleri, profilleri, sözleşmeleri ve oturumu. T.C. kimlik numarası yalnızca maskeli, kart yalnızca son dört hanesiyle saklanır. Şifrenin kendisi saklanmaz.
- `gk-etkinlik`: son hareketin zamanı. Yalnızca oturum süresi çalışırken yazılır.

Sekme açık kaldığı sürece dört kayıt daha durabilir: `gk-uyelik` (yarım kalan üyelik formu, şifresiz), `gk-giris` (Giriş sayfasına taşınan telefon ya da e-posta), `gk-donus` (oturum kapandığında kalınan sayfa) ve `gk-davet` (girişten önce açılan davet).

## Önizlemeyi yayınlama

Yayını yalnızca `main` dalındaki iş akışı yapar. İki dalın da testlerini çalıştırır, `main` dalının `dist` dizinini kök adrese, `v2` dalınınkini `/v2/` altına tek pakette yükler. Testlerden biri kalırsa yayın değişmez.

`v2` dalına gönderim yapmak önizlemeyi kendiliğinden yenilemez, yalnızca testleri çalıştırır. Yenilemek için GitHub'da Actions, "Deploy to GitHub Pages", "Run workflow" yolu izlenir ve dal olarak `main` seçilir. Komut satırından:

```
gh workflow run deploy.yml --ref main
```

`v2` dalındaki `deploy.yml` yalnızca test çalıştırır, yayın yetkisi yoktur.

## Yayın öncesi

- `v2`, `main` dalına alınırken `deploy.yml` tek sürüm yayınlayacak biçimde yeniden düzenlenmeli.
- `demoHelpers` kapatılmalı, `dist/services` içindeki sahte servisler gerçekleriyle değiştirilmeli.
- `siteUrl` değeri sitenin kendi adresi yapılmalı. Paylaşım etiketleri ve `dist/sitemap.xml` bu adresle üretilir.
- Google ve Apple düğmeleri, şirketlerin güncel marka kurallarıyla karşılaştırılmalı.
- `searchEngines` değeri `true` yapılmalı. O zamana kadar her sayfa aramalara kapalıdır, bağlantı testi de bunu denetler.
- Hukuki metinler ve taslak metinler onaylı sürümleriyle değiştirilmeli.
- `dist/content/faq.js` içinde `pending:true` yazan altı yanıt onaylı sözleriyle değiştirilmeli, işaret silinmeli.
- `cardApplication` değerine kredi kartı başvurusunun adresi yazılmalı. Boşken Kiracının onuncu yanıtındaki "bu linkten" düz yazı olarak durur.
- Sigorta sitesinin adresi `insuranceSite` değerinde, `garantikiramsigorta.com`. SSS'deki bağlantı bu adrese gider ama site henüz açılmıyor. Açıldığında `insuranceSiteLive` değeri `true` yapılmalı.
- Ana sayfadaki ve Mülk Sahibi sayfasındaki "BEKLEMEDE" notları, banka teyidi gelince kaldırılmalı.
- Logo, iletilen düşük çözünürlüklü referans üzerinden tipografik olarak dizildi. Nihai vektör logo ile değiştirilebilir.

Tipografi Inter Variable, SIL OFL 1.1. Lisans dosyası `dist/assets/OFL.txt` içinde. Üç rolün fotoğrafı `dist/assets` içinde `kapi.webp`, `anahtarlik.webp` ve `anahtar-teslim.webp` adıyla durur. Rehber kapakları son tasarım turunda yenilendi, dosya adları aynı kaldı.
