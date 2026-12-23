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

Madde madde liste: [DEGISIKLIKLER.md](DEGISIKLIKLER.md)

## Aşamalar

| Aşama | Kapsam | Durum | Etiket |
|---|---|---|---|
| Faz 1 | Tanıtım sitesi: ana sayfa, rol sayfaları, ücret hesaplama, rehber, SSS, hukuki sayfalar | Tamamlandı | `v2-faz1` |
| Faz 2 | Üyelik, giriş, karşılama, profil | Tamamlandı | `v2-faz2` |
| Faz 3 | Panel, kira sözleşmesi, davet, ödeme, PDF | Başlamadı | |

## Yerelde açma

```
node tools/serve.cjs
```

Site http://localhost:4173/ ve http://localhost:4173/garantikiram/ adreslerinde açılır. İki adres, sitenin hem alan adının kökünde hem alt dizinde çalıştığını görmek içindir. `dist/index.html` dosyasını diskten açmak artık desteklenmez, sayfalar arası bağlantılar sunucu ister.

## Sayfalar

| Adres | İçerik |
|---|---|
| `/` | Ana sayfa: rol sekmeleri, üç maddelik şerit, "GarantiKiram nedir?" |
| `/nasil-calisir/` | Rol seçimi. `?bolum=guvenceler` ve `?bolum=ucretler` istenen bölümü rol sayfasına taşır |
| `/kiraci/`, `/emlakci/`, `/evsahibi/` | Adımlar, faydalar, güvenceler, ücret hesaplama, sorular |
| `/rehber/` ve altındaki yazılar | Kira rehberi |
| `/sss/` | Sıkça sorulan sorular |
| `/kvkk/`, `/kullanici-sozlesmesi/`, `/cerez-politikasi/` | Hukuki sayfalar, örnek metin |
| `/uye-ol/`, `/giris/`, `/sifremi-unuttum/` | Üyelik, iki adımlı giriş, yeni şifre belirleme |
| `/devam-et/?ile=garanti` | Garanti BBVA, `google` ve `apple` ile devam etme |
| `/kredi-karti/` | İlk girişten sonraki kredi kartı sorusu |
| `/hosgeldin/` | Karşılama: rol, tanıtım filmi, sonraki adım |
| `/profil/?tur=kiraci` | Hesabımı Tamamla adımları. `tur` değeri `kiraci`, `emlakci` ya da `evsahibi` olur |
| `/hesabim/` | Profiller, hesap bilgileri, bağlı hesaplar |

`/kredi-karti/`, `/hosgeldin/`, `/profil/` ve `/hesabim/` yalnızca giriş yapan üyeye açılır, ziyaretçiler Giriş sayfasına yönlenir. Kira sözleşmesi, davet ve ödeme ekranları henüz yoktur. "Kira Sözleşmesi Oluştur" düğmesi bunu söyleyen bir pencere açar.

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

- `dist/config.js`: oranlar, özellik anahtarları, rol görselleri ve filmleri, Danışma Hattı numarası, sigorta sitesi adresi. Görsel değiştirmek tek satırdır.
- `dist/content/`: metinler. Taslak olanlar dosya içinde "Draft" notuyla işaretlidir.
- `dist/fees.js`: ücret hesabı. Arayüzden bağımsızdır, tarayıcıda ve Node'da çalışır.
- `dist/rules.js`: telefon, e-posta, şifre, T.C. kimlik numarası, IBAN ve tarih kuralları.
- `dist/services/mock.js`: sunucunun yerini tutan sahte servisler. Aşağıda anlatılıyor.
- `dist/account.js`, `dist/membership.js`, `dist/profile.js`: üyelik ve profil ekranlarının davranışı. Ekranların alanları `tools/account-pages.cjs` içinde tanımlıdır.
- `dist/site.js`, `dist/style.css`: davranış ve görünüm.

## Sahte servisler: neler gerçek değil

Sayfalar yalnızca `GK.services` işlevlerini çağırır: üyelik ve kod, Garanti BBVA, Google ve Apple girişi, e-Devlet, UAVT adresi, IBAN kontrolü, profil kaydı. Gerçek sisteme geçişte bu tek dosya değişir. Her işlev bir söz (promise) döndürür. Hata, `dist/content/messages.js` içindeki mesajın adını taşır.

Gerçek olanlar: alan kuralları, kodun 180 saniyelik süresi, 60 saniyelik yeni kod beklemesi, 3 deneme hakkı, saatte 5 kod sınırı, 5 hatalı şifreden sonraki 15 dakikalık kilit. Sahte olanlar: SMS ve e-posta gönderilmez, banka ve e-Devlet sayfaları açılmaz, vekaletname dosyası yüklenmez. 6 haneli her kod geçer.

## Sunum araçları

`dist/config.js` içinde `demoHelpers` açıkken üyelik ve profil sayfalarının üstünde kesik çizgili sarı bir şerit çıkar:

- Üç örnek hesap arasında geçiş: Elif Kaya (Kiracı), Hikmet Aydın (Ev Sahibi), Derya Şahin (Emlakçı). Giriş sayfasındaki "Formu doldur" düğmesi giriş bilgilerini yazar, "Kodsuz gir" doğrudan hesabı açar.
- "Bu ekranı örnek bilgiyle doldur".
- "Demo verisini sıfırla": üyelikleri ve yarım kalan formları siler.
- **Hata gösterme:** "Doğrulamalar hata versin" anahtarı açıkken bütün sahte kontroller hata verir: kod, şifre, Garanti BBVA, Google, Apple, e-Devlet, UAVT adresi, IBAN ve profilin son onayı. Anahtar kapatılınca aynı işlem geçer. Hata göstermenin tek yolu budur.

`demoHelpers` değeri `false` yapılıp sayfalar yeniden üretilince şerit, örnek hesaplar ve notlar HTML'den tamamen çıkar. `garantiLogin` ve `socialLogin` anahtarları diğer giriş yollarını aynı biçimde kapatır.

## Testler

```
node tests/fees.test.cjs
node tests/services.test.cjs
node tools/build-pages.cjs --check
node tests/links.test.cjs
node tests/terms.test.cjs
```

Sırasıyla ücret hesabını, üyelik ve profil kurallarını, sayfaların kaynaklarıyla aynı olduğunu, site içi bağlantıları ve kullanılmaması gereken terimleri denetler.

## Tarayıcıda saklananlar

Hiçbir bilgi sunucuya gönderilmez ve çerez yerleştirilmez. Tarayıcının yerel deposunda üç kayıt tutulur:

- `gk-cerez`: çerez tercihi, politika sürümü ve tarih. `cookiePolicyVersion` değişince tercih yeniden sorulur.
- `gk-gelis`: `channel_source`, `referral_id`, `campaign_id` ve seçilen rol. 15 dakika geçerlidir. `campaign_id` değeri `kiraci`, `emlakci` veya `ev_sahibi` olduğunda ana sayfa o rolle açılır.
- `gk-demo`: sahte servislerin üyeleri, profilleri ve oturumu. T.C. kimlik numarası yalnızca maskeli saklanır, şifrenin kendisi saklanmaz.

Sekme açık kaldığı sürece iki kayıt daha durur: `gk-uyelik` (yarım kalan üyelik formu, şifresiz) ve `gk-giris` (Giriş sayfasına taşınan telefon ya da e-posta).

## Önizlemeyi yayınlama

Yayını yalnızca `main` dalındaki iş akışı yapar. İki dalın da testlerini çalıştırır, `main` dalının `dist` dizinini kök adrese, `v2` dalınınkini `/v2/` altına tek pakette yükler. Testlerden biri kalırsa yayın değişmez.

`v2` dalına gönderim yapmak önizlemeyi kendiliğinden yenilemez, yalnızca testleri çalıştırır. Yenilemek için GitHub'da Actions, "Deploy to GitHub Pages", "Run workflow" yolu izlenir ve dal olarak `main` seçilir. Komut satırından:

```
gh workflow run deploy.yml --ref main
```

`v2` dalındaki `deploy.yml` yalnızca test çalıştırır, yayın yetkisi yoktur.

## Yayın öncesi

- `v2`, `main` dalına alınırken `deploy.yml` tek sürüm yayınlayacak biçimde yeniden düzenlenmeli.
- `demoHelpers` kapatılmalı, `dist/services/mock.js` gerçek servislerle değiştirilmeli.
- Google ve Apple düğmeleri, şirketlerin güncel marka kurallarıyla karşılaştırılmalı.
- `templates/layout.html` içindeki `noindex,nofollow` satırı kaldırılmalı. Bağlantı testi bu satırı zorunlu tutar, o kontrol de silinmeli.
- Hukuki metinler ve taslak metinler onaylı sürümleriyle değiştirilmeli.
- Garanti BBVA POS işlem komisyonu oranı ve Danışma Hattı numarası kesinleşmeli.
- Sigorta sitesi açıldığında `insuranceSiteLive` değeri `true` yapılmalı.
- Logo, iletilen düşük çözünürlüklü referans üzerinden tipografik olarak dizildi. Nihai vektör logo ile değiştirilebilir.

Tipografi Inter Variable, SIL OFL 1.1. Lisans dosyası `dist/assets/OFL.txt` içinde. Giriş görseli bu proje için hazırlandı. Konut ve rehber fotoğrafları, sağlanan site arşivinden alındı.
