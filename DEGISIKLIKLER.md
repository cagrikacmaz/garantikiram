# Değişiklikler: v1'den v2'ye

v1, `v1-canli` etiketindeki sürümdür. v2, `v2` dalında aşama aşama ilerler ve her aşamanın sonunda bu liste güncellenir.

Parantez içindeki A, D, K ve Y kodları kapsam listesinin maddeleridir. PRD ile başlayanlar ürün gereksinim dokümanının bölümleridir. Kodu olmayan iki tür satır var: "toplantı", müşteri toplantısında kararlaştırılan işler, "teknik", sitenin yapısıyla ilgili işler.

## Faz 1: Tanıtım sitesi

Durum: tamamlandı. Etiket: `v2-faz1`.

### Ana sayfa

- Rol sekmelerinin sırası Kiracıyım, Emlakçıyım, Ev Sahibiyim oldu. Sayfa yine Kiracı ile açılıyor. (A-01)
- Her rolün kendi arka plan görseli var, görsel yumuşak geçişle değişiyor. (A-02)
- "Hemen Başla" pencere açmıyor, doğrudan Üye Ol sayfasına gidiyor. (A-03)
- İkinci düğme "Ücret Hesapla" yerine "Nasıl Çalışır?" oldu ve seçili rolün sayfasını açıyor. (A-04, K-02)
- Üç maddelik şeridin metinleri düzeltildi: sözleşme GarantiKiram'da onaylanıyor, e-Devlet yalnızca bilgileri doğruluyor. (A-05, D-11)
- "GarantiKiram nedir?" bölümü eklendi. Seçili role göre dört satır gösteriyor. (A-06, A-07)
- Bu bölümde düğme yok, bloğun tamamı tıklanınca rol sayfası açılıyor. (A-08)
- Güvenceler, ücret hesaplama, Kira Rehberi ve SSS ana sayfadan çıktı, kendi sayfalarına taşındı. (A-09, A-10, A-11)
- Menüdeki Nasıl Çalışır?, Güvenceler ve Ücretler role göre doğru sayfaya ve bölüme gidiyor. Menüye yeni başlık eklenmedi. (A-12, K-04)
- Çerez bandı eklendi: üç eşit düğme, dört kategori, sonradan değiştirilebilen tercih. (A-13)
- Bağlantıyla gelen kanal ve kampanya bilgisi 15 dakika saklanıyor, kampanyaya göre doğru rol açılıyor. (PRD §2)

### Yeni sayfalar

- "Nasıl Çalışır?" ara sayfası: üç rol kartı, her biri kendi sayfasına gidiyor. (Y-01, K-05)
- Kiracı, Emlakçı ve Ev Sahibi sayfaları: beş adım, faydalar, güvenceler, ücret hesaplama, sorular. (Y-02, Y-03, Y-04)
- Kira Rehberi ve her yazı için ayrı adres. Yazılar güncel kurallara göre yenilendi. (Y-05, K-03)
- Sıkça Sorulan Sorular sayfası. Yanıtlar güncel kurallara göre yenilendi. (Y-06)
- KVKK, Kullanıcı Sözleşmesi ve Çerez Politikası sayfaları, örnek metinle. (Y-07)

### Ücretler

Bu bölüm D-01, D-02, D-03, D-04, D-05, D-06 ve D-12 maddelerini birlikte karşılıyor.

- GarantiKiram Hakedişi %1 + KDV yerine %1,2 + KDV oldu. (PRD §8.4)
- Hakedişi kimin ödeyeceği zorunlu seçim: Ev Sahibi, Kiracı ya da %50 - %50. Paylaşım tam kuruşla yapılıyor. (PRD §8.4)
- Garanti BBVA POS komisyonu Kiracının ödemesinde ayrı satır olarak görünüyor. (PRD §8.4)
- Depozito 1, 2, 3 kira ya da elle yazılan tutar olabiliyor, üst sınır 3 aylık kira. (PRD §8.4)
- Depozito artık "blokeli" değil, ödeme sonrası Ev Sahibinin hesabına aktarılıyor. (D-04, PRD §11.2)
- Emlakçı komisyonunun üst sınırı bir aylık kira + KDV. Komisyonu Kiracı ödüyor, Emlakçıdan Hakediş alınmıyor. (PRD §8.4)
- Emlakçı panelinin yıllık ücreti kalktı, panel ücretsiz. (PRD §6.5)
- Hesaplamadan sigorta primi çıkarıldı. (D-08, D-09)
- Tutarlar "30.000,00 TRY" biçiminde yazılıyor. (PRD §8.4)

### Güvenceler ve metinler

- Kira Güvence Sigortası isteğe bağlı olarak, fiyat yazmadan anlatılıyor. (D-08, D-09)
- Kira Ödeyen Ferdi Kaza Sigortası pakete dahil güvence olarak eklendi. (D-10)
- Sigorta şirketi adları siteden kaldırıldı. (K-06)
- Sigorta işlemleri için yalnızca yönlendirme gösteriliyor. (PRD §18.1)

### Yapı

- Site tek sayfadan 17 sayfaya çıktı. Sayfalar şablon ve içerik dosyalarından üretiliyor. (teknik)
- Oranlar, görseller ve özellik anahtarları tek ayar dosyasında toplandı. (teknik)
- v1'deki pencere içinde ilerleyen deneme akışı kaldırıldı. (teknik)
- Bağlantı ve terim testleri ile yerel sunucu eklendi. (teknik)

## Faz 2: Üyelik, giriş, karşılama, profil

Durum: tamamlandı. Etiket: `v2-faz2`.

### Üyelik

- Üye Ol sayfası: ad, soyad, cep telefonu ya da e-posta, şifre. T.C. kimlik numarası ve rol sorulmuyor. (PRD §3.1)
- Hukuki metinler pencerede açılıyor, sonuna kadar kaydırılmadan onaylanamıyor. Ticari ileti onayı isteğe bağlı. (PRD §3.1)
- 6 haneli doğrulama kodu: 180 saniye geçerli, 3 deneme hakkı, 60 saniye sonra yeni kod. (PRD §3.1)
- Garanti BBVA ile devam etme: bilgiler hazır geliyor, varsa mevcut hesapla eşleştiriliyor. (PRD §3.2)
- Google ve Apple ile devam etme. Ayar dosyasından kapatılabiliyor. (K-01, PRD §25.3)

### Giriş

- Şifre ve ardından doğrulama koduyla iki adımlı giriş. (PRD §4)
- 5 hatalı şifreden sonra 15 dakikalık kilit. (PRD §4)
- Şifremi unuttum, hesap olsa da olmasa da aynı yanıtı veriyor. (PRD §4)
- İlk girişten sonra kredi kartı sorusu ve "Hayır" yanıtının devamı. (PRD §5)

### Karşılama ve Hesabım

- Karşılama ekranı: role göre kısa anlatım, tanıtım filmi alanı, banka kampanyası alanı, rehber kartları. (toplantı)
- Hesabım sayfası: profiller, tamamlanma yüzdesi, iletişim bilgileri, güvenli çıkış. (PRD §13.1, K-10)
- Bağlı Garanti BBVA, Google ya da Apple hesabı Hesabım'dan kaldırılabiliyor. (PRD §25.3)

### Profil

- Hesabımı Tamamla: ekran başına bir konu. Daha önce verilen bilgiler yeniden sorulmuyor. (PRD §6.1, §6.2)
- e-Devlet ile bilgileri doldurma ve adresi UAVT listesinden seçme. (PRD §6.2)
- Kiracı profili: Bireysel ya da Kurumsal Kiralama. (PRD §6.3)
- Ev Sahibi profili: mülk, tapu ya da vekalet beyanı, IBAN kontrolü. (PRD §6.4)
- Emlakçı profili: şirket ve vergi bilgileri, 7 haneli yetki belgesi numarası, IBAN, onaylar. (PRD §6.5)
- Profil atlanabiliyor ve kaldığı yerden devam ediyor. Yalnızca kira sözleşmesi başlatmak için tamamlanması gerekiyor. (toplantı)

### Yapı

- Sistem mesajları tek dosyada, dokümandaki sözleriyle. Her alanda tek mesaj gösteriliyor. (PRD §23)
- Bütün dış servislerin yerini tek bir sahte servis dosyası tutuyor. (teknik)
- Sunum araçları: üç örnek hesap, örnek bilgiyle doldurma, hata gösterme, sıfırlama. (teknik)
- Site 23 sayfaya çıktı. Üyelik ve profil kurallarının testi eklendi. (teknik)
- Çerez tercihleri penceresinde düğmenin üstündeki boşluk düzeltildi. (A-13)

## Faz 3: Panel, kira sözleşmesi, davet, ödeme, PDF

Durum: başlamadı. Tamamlandığında `v2-faz3` etiketi konacak.
