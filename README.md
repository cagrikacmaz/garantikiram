# GarantiKiram

Mobil ve masaüstü için Türkçe ön yüz prototipi. Statik içerik `dist` dizininde. `dist/index.html` doğrudan tarayıcıda açılabilir. Kurulum ve derleme gerektirmez.

Canlı önizleme: https://cagrikacmaz.github.io/garantikiram/

`main` dalına yapılan her gönderimde GitHub Actions ücret testlerini çalıştırır, testler geçerse `dist` dizinini GitHub Pages'e yükler.

## Önizleme kapsamı

Giriş alanında iki sabit mesaj yer alır: kiracı için "Kiranı kredi kartınla öde!", ev sahibi için "Kiranı kredi kartıyla tahsil et!". Her mesaj ilgili rolü seçip ücret hesaplamaya götürür, Emlakçıyım bağlantısı emlakçı adımlarını açar. Seçilen rol örnek adımları, ücret hesabını ve örnek akışları değiştirir, giriş alanındaki mesajları değiştirmez. Hemen Başla, rol seçilmişse o role göre örnek sözleşme veya davet açar, seçilmemişse önce örnek profil sorar. Taslak tutarları hesaplama alanına aktarılabilir. Giriş Yap örnek hesapla paneli açar. Kimlik doğrulama, bildirim, e-Devlet, banka ve poliçe işlemleri simülasyondur. Herhangi bir kullanıcı verisi gönderilmez. Yenilemeden sonra örnek değerler geri gelir.

## Ücretler

Hesaplama işlevi `dist/fees.js` içinde yer alır. Testleri proje kökünden `node tests/fees.test.cjs` komutuyla çalıştırın. Hesap, kiralama dosyasındaki örnek tarife üzerinden yapılır. Hizmet bedeli, KDV, sigorta primi, komisyon ve panel tarifesi canlıya geçiş öncesinde kontrol edilmeli. Tam tarife açıklamaları `dist/site.js` ve `dist/index.html` içinde de kullanılır.

## Yayın öncesi

Bu sürüm tasarım değerlendirmesi içindir. Kurum adları, ödeme altyapısı ve poliçe şartları ürün sahibi tarafından teyit edildikten sonra gerçek servis bağlantıları, aydınlatma ve sözleşme metinleri ile güncel iletişim kanalları eklenebilir. Logo, iletilen düşük çözünürlüklü referans üzerinden tipografik olarak dizildi. Nihai vektör logo ile değiştirilebilir.

Tipografi Inter Variable, SIL OFL 1.1. Lisans dosyası `dist/assets/OFL.txt` içinde. Giriş görseli proje için üretildi. Konut ve rehber fotoğrafları, sağlanan site arşivinden alındı.
