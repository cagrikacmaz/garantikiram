# GarantiKiram

Mobil ve masaüstü için Türkçe ön yüz prototipi. Statik içerik `dist` dizininde. `dist/index.html` doğrudan tarayıcıda açılabilir. Kurulum ve derleme gerektirmez.

Canlı önizleme: https://cagrikacmaz.github.io/garantikiram/

`main` dalına yapılan her gönderimde GitHub Actions ücret testlerini çalıştırır, testler geçerse `dist` dizinini GitHub Pages'e yükler.

## Önizleme kapsamı

Ana sayfa kiracı rolüyle açılır. Giriş alanındaki Kiracıyım, Ev Sahibiyim ve Emlakçıyım sekmeleri anlatımı, örnek adımları ve ücret hesabını değiştirir. Hemen Başla, seçili role göre örnek sözleşme veya davet açar. Taslak tutarları hesaplama alanına aktarılabilir. Giriş Yap ve Üye Ol, Garanti BBVA ile devam etme adımını veya örnek profili sunar. Garanti BBVA adımı bankanın resmi sitesini yeni sekmede açar, bu sayfada banka bilgisi istenmez ve banka bağlantısı henüz kurulmamıştır. Kimlik doğrulama, bildirim, e-Devlet, banka ve poliçe işlemleri simülasyondur. Herhangi bir kullanıcı verisi gönderilmez. Yenilemeden sonra örnek değerler geri gelir.

## Ücretler

Hesaplama işlevi `dist/fees.js` içinde yer alır. Testleri proje kökünden `node tests/fees.test.cjs` komutuyla çalıştırın. Hesap, kiralama dosyasındaki örnek tarife üzerinden yapılır. Hizmet bedeli, KDV, sigorta primi, komisyon ve panel tarifesi canlıya geçiş öncesinde kontrol edilmeli. Tam tarife açıklamaları `dist/site.js` ve `dist/index.html` içinde de kullanılır.

## Yayın öncesi

Bu sürüm tasarım değerlendirmesi içindir. Kurum adları, ödeme altyapısı ve poliçe şartları ürün sahibi tarafından teyit edildikten sonra gerçek servis bağlantıları, aydınlatma ve sözleşme metinleri ile güncel iletişim kanalları eklenebilir. Logo, iletilen düşük çözünürlüklü referans üzerinden tipografik olarak dizildi. Nihai vektör logo ile değiştirilebilir.

Tipografi Inter Variable, SIL OFL 1.1. Lisans dosyası `dist/assets/OFL.txt` içinde. Giriş görseli proje için üretildi. Konut ve rehber fotoğrafları, sağlanan site arşivinden alındı.
