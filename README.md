# GarantiKiram

Mobil ve masaüstü için Türkçe ön yüz prototipi. Yayınlanan dosyaların tamamı `dist` dizinindedir. Çatı, paket veya dış kaynak kullanılmaz.

Canlı önizleme: https://cagrikacmaz.github.io/garantikiram/

`main` dalına yapılan her gönderimde GitHub Actions testleri çalıştırır, testler geçerse `dist` dizinini GitHub Pages'e yükler.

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
| `/uye-ol/`, `/giris/` | Geçici sayfa. Ekranlar sonraki aşamada eklenecek |

## Değişiklik yapma

HTML dosyaları elle düzenlenmez, `templates` ve `dist/content` içeriğinden üretilir. Metin, ayar veya şablon değişikliğinden sonra:

```
node tools/build-pages.cjs
```

- `dist/config.js`: oranlar, özellik anahtarları, rol görselleri ve filmleri, Danışma Hattı numarası, sigorta sitesi adresi. Görsel değiştirmek tek satırdır.
- `dist/content/`: metinler. Taslak olanlar dosya içinde "Draft" notuyla işaretlidir.
- `dist/fees.js`: ücret hesabı. Arayüzden bağımsızdır, tarayıcıda ve Node'da çalışır.
- `dist/site.js`, `dist/style.css`: davranış ve görünüm.

## Testler

```
node tests/fees.test.cjs
node tools/build-pages.cjs --check
node tests/links.test.cjs
node tests/terms.test.cjs
```

Sırasıyla ücret hesabını, sayfaların kaynaklarıyla aynı olduğunu, site içi bağlantıları ve kullanılmaması gereken terimleri denetler.

## Tarayıcıda saklananlar

Hiçbir bilgi sunucuya gönderilmez ve çerez yerleştirilmez. Tarayıcının yerel deposunda iki kayıt tutulur:

- `gk-cerez`: çerez tercihi, politika sürümü ve tarih. `cookiePolicyVersion` değişince tercih yeniden sorulur.
- `gk-gelis`: `channel_source`, `referral_id`, `campaign_id` ve seçilen rol. 15 dakika geçerlidir. `campaign_id` değeri `kiraci`, `emlakci` veya `ev_sahibi` olduğunda ana sayfa o rolle açılır.

## Yayın öncesi

- `templates/layout.html` içindeki `noindex,nofollow` satırı kaldırılmalı. Bağlantı testi bu satırı zorunlu tutar, o kontrol de silinmeli.
- Hukuki metinler ve taslak metinler onaylı sürümleriyle değiştirilmeli.
- Garanti BBVA POS işlem komisyonu oranı ve Danışma Hattı numarası kesinleşmeli.
- Sigorta sitesi açıldığında `insuranceSiteLive` değeri `true` yapılmalı.
- Logo, iletilen düşük çözünürlüklü referans üzerinden tipografik olarak dizildi. Nihai vektör logo ile değiştirilebilir.

Tipografi Inter Variable, SIL OFL 1.1. Lisans dosyası `dist/assets/OFL.txt` içinde. Giriş görseli proje için üretildi. Konut ve rehber fotoğrafları, sağlanan site arşivinden alındı.
