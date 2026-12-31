# Değişiklikler: v1'den v2'ye

v1, `v1-canli` etiketindeki sürümdür. v2, `v2` dalında aşama aşama ilerler ve her aşamanın sonunda bu liste güncellenir.

"23.12.2026 güncellemesi" bölümü, yeni gereksinimlerle değişen kuralları anlatır. Önceki aşamalarda yazan bir kural onunla çelişiyorsa o bölüm geçerlidir. En sondaki tasarım turu yalnızca görünümü değiştirir, kurallara dokunmaz.

Parantez içindeki A, D, K ve Y kodları kapsam listesinin, R, T ve P kodları 23.12.2026 güncellemesinin, F kodları son tasarım turunun maddeleridir. PRD ile başlayanlar ürün gereksinim dokümanının bölümleridir. Kodu olmayan iki tür satır var: "toplantı", müşteri toplantısında kararlaştırılan işler, "teknik", sitenin yapısıyla ilgili işler.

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

- GarantiKiram Hak Edişi %1 + KDV yerine %1,2 + KDV oldu. (PRD §8.4)
- Hak Edişi kimin ödeyeceği zorunlu seçim: Ev Sahibi, Kiracı ya da %50 - %50. Paylaşım tam kuruşla yapılıyor. (PRD §8.4)
- Garanti BBVA POS komisyonu Kiracının ödemesinde ayrı satır olarak görünüyor. (PRD §8.4)
- Depozito 1, 2, 3 kira ya da elle yazılan tutar olabiliyor, üst sınır 3 aylık kira. (PRD §8.4)
- Depozito artık "blokeli" değil, ödeme sonrası Ev Sahibinin hesabına aktarılıyor. (D-04, PRD §11.2)
- Emlakçı komisyonunun üst sınırı bir aylık kira + KDV. Komisyonu Kiracı ödüyor, Emlakçıdan Hak Ediş alınmıyor. (PRD §8.4)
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

Durum: tamamlandı. Etiket: `v2-faz3`.

### Önceki sayfalarda

- Bütün site "siz" diliyle konuşuyor: rol sayfaları, adımlar, düğmeler. Sistem mesajları ve hukuki metinler aynı kaldı. (toplantı)
- Karşılama ekranı, profili hazır olan üyeye "Profilinizi tamamlayın" yerine sıradaki adımı gösteriyor. Profil tamamlanınca üst başlık da sayfa yenilenmeden güncelleniyor. (toplantı)
- Oturum 300 saniye boşta kalınca şifre yeniden isteniyor, son 60 saniyede uyarı çıkıyor. Ayar dosyasından kapatılabiliyor, sunum araçları açıkken çalışmıyor. (PRD §4)
- Bize Ulaşın sayfası ve formu eklendi. Alt bilgiden ve panelden açılıyor. (PRD §13)
- SSS sayfasına arama ve konu süzgeci eklendi. (Y-06)
- Sayfa adresleri, paylaşım görseli, arama motorları için yapılandırılmış veri ve site haritası eklendi. Site hâlâ aramalara kapalı. (teknik)

### Girişten sonra

- Üye kaldığı yere yönleniyor: tamamlanmış sözleşme varsa panel, yarım kalan sözleşme varsa o adım, profil yoksa karşılama, davet bekleyen Kiracı için gelen davetiyeler. (toplantı)
- Her rehber ekranında "Atla" var ve panele götürüyor. (toplantı)

### Hesabım paneli

- Kira sözleşmeleri kart olarak duruyor: rol, adres, aylık kira, durum, diğer tarafların davetiye durumu, sıradaki adım. (toplantı, PRD §13.1)
- Beş durum var: Beklemede, Tamamlandı, İptal, Süresi doldu, Sona erdi. (PRD §13)
- Menü role göre değişiyor. İlk dört başlık açık, diğerleri "Diğer başlıklar" altında. (PRD §13.2, §13.3, §13.4)
- Ödeme Yöntemlerim: kart ekleme, adını değiştirme, varsayılan yapma, silme. (PRD §16.1, §16.2, §16.3)
- Mülklerim ve Portföyüm: taşınmaz ekleme, emlakçıya yetki verme, yetki talebini yanıtlama. (PRD §7.1, §7.2)
- Kira Ödemelerim, Komisyonlarım, Bildirimlerim, Poliçelerim, İletişim İzinlerim ve onaylanan metinlerin listesi. (PRD §13)
- Birden çok profili olan üye her sayfanın üstünden diğer profiline geçebiliyor. (PRD §13.1)

### Kira sözleşmesi oluşturma

- Sözleşmeyi yalnızca Ev Sahibi ya da Emlakçı başlatabiliyor. Kiracıda düğme kapalı, nedeni altında yazıyor. (PRD §8.1)
- Sekiz adım, her ekranda tek konu. İlerleme görünüyor, geri dönülebiliyor, yarım kalan sözleşme kaldığı yerden açılıyor. (toplantı)
- Taşınmaz, UAVT adresi doğrulanmış mülklerden ya da yetkili portföyden seçiliyor. (PRD §8.3)
- Aynı taşınmazda devam eden süreç varsa önce soruluyor, onaylanırsa eskisi iptal oluyor. (PRD §8.2)
- Hak Edişi ödeyecek taraf seçili gelmiyor, seçilmeden devam edilemiyor. (D-02, PRD §8.4)
- Depozito Onay Metni ve çekilme kısıtı ayrı ayrı onaylanıyor. (PRD §8.5)

### Davet ve onay

- Davetiye SMS, WhatsApp, Telegram ve e-posta için hazırlanıyor, mesaj önizleniyor. (PRD §9.1)
- Davet edilen kişi önce bilgilendirmeyi görüyor, telefonuna ya da e-postasına gelen kodla giriyor. Onaydan önce adlar ve iletişim bilgileri maskeli. (PRD §9.2)
- Dört yanıt var: Onay, Ret, Düzeltme talebi, "Bu davet bana ait değil". (PRD §9.3)
- Düzeltmede kira, depozito, komisyon ya da Hak Edişi ödeyen değiştirilebiliyor. En fazla üç talep, günde bir. (PRD §9.4)
- Davetiyeyi açmak için 7 gün, yanıt için 7 gün, bir kez ek süre. Süresi dolan sözleşme bir kez yeniden açılabiliyor. (PRD §9.5)
- Üye olmayan davetli üyelik ve profilden sonra davetiyesine dönüyor. (PRD §9.3)

### Ödeme

- Ödeme ön bilgilendirme formu ve ödeme onay formu, tutarlar kalem kalem. (PRD §10)
- GarantiPay ile kart ekleme ve Garanti BBVA ödeme sayfası, örnek ekran olarak. Kart bilgisi saklanmıyor, yalnızca örnek kartlar kabul ediliyor. (PRD §11.1, §16.2)
- Ödeme alınamazsa kart seçimine dönülüyor, sözleşme bozulmuyor. (PRD §11.2)
- Ödeme başarılı ekranında tutarlar, kullanılan kart ve sigorta yönlendirmesi var. (PRD §11.3)
- Ev Sahibi, hesabına geçecek tutarı ve Hak Ediş kesintisini ayrı ekranda görüyor. (PRD §10, §11.2)

### Kira sözleşmesi belgesi

- İlk ödemeden sonra oluşuyor, Kira Sözleşmelerim'den açılıyor, tek sayfa A4 olarak PDF kaydedilebiliyor. (PRD §11.3)
- GK Sözleşme Barkod Numarası yazıyla ve barkod olarak yer alıyor. (PRD §11.3)
- GarantiKiram Hak Edişi belgede yer almıyor. (D-01)
- Belgede tek logo var, ikinci logonun yeri ayar dosyasında kapalı duruyor. (toplantı)

### Yapı

- Sözleşme, davet, kart, ödeme, mülk ve bildirim servisleri sahte servis katmanına eklendi. (teknik)
- Örnek hesaplara her durumdan bir sözleşme kondu. Sunum araçları sözleşmedeki diğer kişiye tek dokunuşla geçiyor. (teknik)
- Site 31 sayfaya çıktı. Sözleşme ve ödeme kurallarının testi eklendi. (teknik)

## 23.12.2026 güncellemesi

Durum: tamamlandı. Etiket: `v2-prd23`.

### Değişen kurallar

- GarantiKiram Hak Edişi %1,2 yerine %1 + KDV oldu. Oran yalnızca ayar dosyasında duruyor. (R-01)
- Banka POS komisyonu tamamen kalktı: hesaplama, rol sayfaları, formlar, belge ve mesajlarda yer almıyor. (R-02)
- "Hakediş" yazımı her yerde "Hak Ediş" oldu. (R-03)
- e-Devlet çıkarıldı. Profildeki bilgiler üyenin kendi beyanı, değiştirirken bunun kira sözleşmesine etkisi hatırlatılıyor. (R-04)
- "Depozito yok" seçeneği hesaplamada, sözleşme formunda ve düzeltme talebinde ilk sırada. Seçilince Hak Ediş yalnızca ilk kiradan hesaplanıyor, Depozito Onay Metni gösterilmiyor, belgede "Depozito alınmamıştır." yazıyor. (R-05)
- Kira Güvence ve Hukuki Koruma sigortaları her Ev Sahibi için pakete dahil. İsteğe bağlı olanlar yalnızca DASK ve Konut. (R-06)
- "Sona erdi" durumunun adı "Hizmet iptal edildi" oldu. Kira sözleşmesinin kendisi geçerli kalıyor. (R-07)
- Hiçbir onay kutusu doğrudan işaretlenemiyor. Kutuya ya da bağlantıya dokununca metin açılıyor, sonuna gelince onaylanıyor. (R-08)
- Onay kayıtlarının yeni numaraları kullanılıyor, ekranda görünmüyor. (R-09)
- Girilen bilgilerin sorumluluğunu anlatan metin sözleşme, taşınmaz, davet, onay ve taşıma ekranlarının altında. (R-10)

### Ana sayfa ve rol sayfaları

- Ana sayfanın ve üç rol sayfasının metinleri yenilendi: başlıklar, dört adım, konu blokları, örnek tablolar, sorular, düğmeler. (T-01)
- Ana sayfanın sırası: rol başlığı, düğmeler, rolün tanıtım paragrafı. "GarantiKiram nedir?" sorusu gösterilmiyor. (T-02)
- Güvenceler bölümü, menüdeki ve alt bilgideki bağlantılarıyla birlikte kalktı. (T-03)
- Ücret hesaplama, "Aklınıza takılanlar" ve rehber yazıları rol sayfalarında. SSS ve Kira Rehberi sayfaları duruyor. (T-04)
- Hesaplamada sigorta seçeneği yok. Depozito: yok, 1, 2, 3 kira ya da elle yazılan tutar. (T-05)
- Metinlerdeki eski oran, komisyon, sigorta, taşıma ve ayrılma cümleleri yeni kurallara göre düzeltildi. (T-06)

### Sözleşme başlatma ve mevcut sözleşmeyi taşıma

- "Kira Sözleşmesi Oluştur" üç profilde de aynı düğme ve Kiracıda da etkin. (P-01)
- Ev Sahibi ve Kiracı önce seçim yapıyor: yeni sözleşme ya da mevcut sözleşmeyi taşıma. Yeni sözleşme Kiracıya kapalı, nedeni yanında yazıyor. Emlakçı bu soruyu görmüyor. (P-01, PRD §8.1)
- Taşımayı Ev Sahibi de Kiracı da başlatabiliyor: altı adımlı form, önizleme ve beyan, davetiye. Depozito ve Emlakçı alanı yok. Yarım kalan form saklanıyor. (P-02, PRD §25.5)
- İlk kira yenileme tarihi, başlangıç tarihi ve döneme göre hesaplanıyor, elle değiştirilebiliyor. (PRD §25.5)
- Karşı taraf onaylıyor, yanlış bilgileri işaretleyip düzeltme istiyor ya da gerekçesini yazarak reddediyor. (P-02)
- Talepler Kira Sözleşmelerim'de "Taşıma talepleri" başlığında, durumuyla duruyor. (P-02)
- Aynı taşınmazda iki taraf da talep açarsa Ev Sahibinin talebi geçerli oluyor, Kiracınınki kapanıyor. (P-02)
- Eski sözleşmenin PDF'i yüklenmiyor, yalnızca dosya adı tarayıcıda kalıyor. (P-02)
- Taşımada onay anında çekim yok. Form düzenli ödemeyi gösteriyor, düğme "Düzenli Ödemeyi Onayla". Onay kira ödeme gününe denk gelirse ilk kira o gün çekiliyor ve formda yazıyor. (P-03)
- Ödemeden önce isteğe bağlı sigorta adımı eklendi. Pakete dahil sigortalar fiyatsız bilgi olarak duruyor, seçilebilenler DASK ve Konut. Adım ödemeyi bekletmiyor. (P-04, PRD §10, §18.2)
- Kapora, tadilat ve mahsup, yenileme ve dönem ortasında ayrılma bu kapsamda çalışan akış olarak yok. (P-05)

### Yapı

- Ücret testi yeni oranlarla, sözleşme testi depozitosuz sözleşme ve iki yönlü taşımayla genişletildi. Terim testi eski oran, komisyon ve yazımı yakalıyor. (teknik)
- Site 32 sayfaya çıktı. (teknik)

## 24.12.2026: Son tasarım turu

Durum: tamamlandı. Etiket: `v2-final`.

Metinler, kurallar ve tutarlar aynı kaldı. Yeni görünen sözler yalnızca "Bu yazıda", "Bu metinde" ve çizimlerin içindeki kısa etiketler.

### Ana sayfa ve rol sayfaları

- Ana başlık v1'deki büyüklüğüne yaklaştı. Adım, konu, yazı ve hesaplama başlıkları aynı ölçüye oturdu. Yazı tipi ve kalınlıklar v1'deki gibi. (F-01)
- Her rolün kendi fotoğrafı var: Kiracıda kapı, Emlakçıda anahtarlık, Ev Sahibinde anahtar teslimi. Apartman fotoğrafı kalktı. Bilgisayarda ve tablette üst görselin yüksekliği üç rolde eşit, rol değişince sayfa zıplamıyor. (F-02)
- Rolün tanıtım paragrafı aynı cümlelerle yeniden dizildi: ilk cümle başlık, diğerleri simgeli üç satır. Yanındaki örnek kartın satırları rol seçilince sırayla geliyor. (F-03)
- "Nasıl çalışır?" bölümünde her adım kendi örnek kartının yanında duruyor. Sayfa kaydıkça kartlar kağıt destesi gibi üst üste biniyor, ekrandaki adımın numarası yeşile dönüyor. Telefonda her kart kendi adımının altında. (F-04)
- Konu blokları farklı boylarda, çizimli ve fotoğraflı kutulara yerleşti. Çizimlerdeki tutarlar ücret hesabından geliyor, ekran okuyucu çizimleri atlıyor. (F-05)
- Örnek hesapta metin solda, tablo sağda bir kağıt gibi duruyor. Ev Sahibinin dört sütunlu tablosu tam genişlikte. Sayfanın sonundaki çağrı koyu yeşil bir bant oldu. (F-06)

### Diğer sayfalar

- Kira Rehberi'nin beş kapak fotoğrafı yenilendi. İlk yazı büyük, diğerleri ikişerli. Yazıların başında fotoğraf, yanında bölüm listesi ve uygun olanlarda örnek kart var. (F-07)
- Nasıl çalışır?, Kira rehberi, SSS ve hukuki sayfalar krem bir bantla açılıyor. Üç rol kartında rollerin fotoğrafları, hukuki metinlerde bölüm listesi var. (F-08)
- Panelde sıradaki ödeme koyu yeşil, kayıtlı kart gerçek bir kart gibi görünüyor, ödeme tablosunun sütunları ferahladı. (F-09)
- Başarı ekranlarındaki işaret bir kez çizilerek geliyor. Cihazında hareketi azaltan kullanıcıya hiçbir hareket gösterilmiyor. (F-10)

### Son denetimde düzeltilenler

- Telefonda ödeme tablosu ekranın dışına taşmıyor, tutarlar iki satıra bölünmüyor. (F-09)
- Emlakçı görselinin üstündeki başlık her genişlikte okunaklı. (F-02)
- Seçili olmayan rollerin görselleri ekran okuyucuya okunmuyor, süs olarak yinelenen fotoğrafların açıklaması boş. (F-02, F-06, F-08)
- Örnek kartların boyu eşitlendi, deste ekrandan tek parça çıkıyor. (F-04)
- Üye Ol sayfasında Emlakçı fotoğrafının anahtarları kesilmiyor. (F-02)
- Davetiye mesajı ekranındaki sayfa simgesi kesik çizgili görünmüyor, çizilme hareketi yalnızca başarı işaretinde. (F-10)
- Artık kullanılmayan görünüm kuralları silindi. (teknik)

## 25.12.2026: Telefon düzeni

Durum: tamamlandı. Commit: `d52e895`.

Yalnızca telefon genişliğinde (760 piksele kadar) geçerli. Tablet ve bilgisayar görünümü, metinler ve kurallar aynı.

- Ana sayfa, Nasıl çalışır?, üç rol sayfası, Kira Rehberi, rehber yazıları ve SSS'de üyelik butonu ekranın altında sabit duruyor. Ekranda başka bir üyelik butonu, çerez bandı, açık menü ya da klavye varken çekiliyor. Profilini tamamlayan üye çubuğu görmüyor. (M-01)
- Rol sayfalarında çubukta "Hesapla" da var, doğrudan ücret hesaplamaya iniyor. (M-01, M-04)
- "Nasıl çalışır?" adımları yan yana kart oldu, parmakla kaydırılıyor. (M-02)
- 300 karakterden uzun konu metinleri "Devamını okuyun", örnek hesap tablosu "Örnek hesabı görün" ile açılıyor. Hiçbir metin silinmedi. (M-03)
- "Ücretinizi hesaplayın" her genişlikte ücret hesaplama başlığına götürüyor. (M-04)
- Ev Sahibi sayfası telefonda 12,9 ekrandan 9,9 ekrana, Kiracı 11,6'dan 9,3'e, Emlakçı 9,2'den 7,2'ye indi. (M-02, M-03)
- Bağlantı testi üyelik çubuğunun doğru sayfalarda ve doğru yazıyla durduğunu da denetliyor. (teknik)

## 26.12.2026: İlk geri bildirim düzeltmeleri

Durum: tamamlandı.

- Profilini tamamlayan üye ana sayfada rol sekmesini değiştirince alttaki tanıtım da değişiyor. Önceden Kiracıda kalıyordu. (G-01)
- Danışma Hattı alt bilgide ve Bize Ulaşın sayfasında, destek e-postası Bize Ulaşın sayfasında görünüyor. (G-02)
- Giriş yapmış ve profilini tamamlamış üyede ana sayfa kendi rolüyle açılıyor, üyelik butonunun yerinde "Hesabıma git" duruyor. Diğer rollerin sekmeleri yine geziliyor. (G-03)
- Emlakçının panelinde Ödeme Yöntemlerim bölümü yok. Kart yalnızca Kiracının ödemeleri için ekleniyor. (G-04, PRD §16.1 ve U-63 için karar bekliyor)

## 29.12.2026: Mülk Sahibi ve rol soruları

Durum: tamamlandı. Etiket: `v2-mulksahibi`.

Yalnızca sözler değişti. Akışlar, kurallar, tutarlar ve görünüm aynı. Bu bölümdeki G kodları bu turun maddeleridir, 26.12.2026 bölümündekilerden ayrıdır. Önceki bölümler yazıldıkları gibi duruyor, orada geçen Ev Sahibi bugünkü Mülk Sahibidir.

- Üçüncü rolün adı her ekle Mülk Sahibi oldu: başlıklar, düğmeler, sekmeler, formlar, mesajlar, bildirimler, örnek hukuki metinler, sözleşme belgesi, sayfa başlıkları ve açıklamaları. Oturulan yer anlamındaki "ev" değişmedi. (G-01)
- Üç rol her yerde Kiracı, Emlakçı, Mülk Sahibi sırasıyla geçiyor. Sözleşmenin taraf listeleri, durum sayfası, örnek hesaplar ve Bize Ulaşın formundaki liste de bu sırada. (G-02)
- Mülk Sahibi sayfasının adresi `/mulksahibi/` oldu. `/evsahibi/` ziyaretçiyi aynı bölüme götürüyor ve site haritasında yok. Profil ve davet bağlantıları yeni değeri yazıyor, eski bağlantılar ve tarayıcıda önceden saklanan örnek veriler çalışmaya devam ediyor. (G-03)
- Terim testi tersine döndü: rolün eski adı artık yasak, yenisi serbest. Testin kendi örneklerinde iki yön de var. (G-04)
- Kiracı için 10, Emlakçı için 8, Mülk Sahibi için 10 soru ve yanıt iletildiği gibi eklendi. (G-05)
- Ana sayfaya seçili rolün sorularını gösteren "Aklınıza takılanlar" bölümü geldi, rol sekmesiyle birlikte değişiyor. Rol sayfaları aynı soruları aynı sırayla gösteriyor. SSS'de 28 yeni soru var, aynı şeyi soran 12 eski soru kalktı, kalan 14 soru duruyor. (G-06)
- Onay bekleyen altı yanıt veride işaretli: Kiracı 2 ve 9, Mülk Sahibi 3, 4 ve 5, Emlakçı 4. İşaret sitede görünmüyor. (G-07)
- Kiracının onuncu yanıtındaki "bu linkten" şimdilik düz yazı. Adres `config.js` içine yazılınca bağlantı oluyor. (G-08)
- Yeni yanıtların anlattığı ama ekranlarda henüz olmayan kurallar (ikincil kart, kısmi ödeme, fatura süresi gibi) için akışlara dokunulmadı. (G-09)
- Telefonda klavyeyle gezerken seçili satır, alttaki sabit düğmenin altında kalmıyor. (teknik)
- Bağlantı testi rol sorularının üç yerde aynı olduğunu ve eski adresin yenisine gittiğini de denetliyor. (teknik)

## 30.12.2026: Site metinleri

Durum: tamamlandı.

Liste 45 maddeydi. 38 madde iletildiği gibi işlendi, 7 madde yanıt beklediği için olduğu gibi duruyor. Akışlar, kurallar ve hesaplar aynı. Bu bölümdeki M kodları listenin madde numaralarıdır.

- Ana sayfada üç rolün başlığı ve tanıtım maddeleri yenilendi. Aynı başlıklar rol sayfalarının sonundaki çağrıda da kullanılıyor. (M-09 - M-15, M-24, M-34)
- Kiracı sayfasının başlığı, adımları ve kart bloğu yenilendi. (M-02, M-03, M-05, M-16 - M-18)
- Emlakçı sayfasının başlığı, konu blokları ve hesaplama başlığı yenilendi. (M-19 - M-23)
- Mülk Sahibi sayfasının başlığı, adımları, konu blokları ve hesaplama başlığı yenilendi. (M-25 - M-31, M-33)
- Ana sayfadaki ve Mülk Sahibi sayfasındaki tahsilat metinlerinde, banka teyidi beklendiğini söyleyen not istendiği gibi görünür duruyor. (M-15, M-30)
- Soru bölümünün adı ana sayfada, üç rol sayfasında ve karşılama ekranındaki kartta "Merak Ettikleriniz" oldu. (M-08)
- SSS'de altı soru ya da yanıt ile sayfanın sonundaki iletişim çağrısı yenilendi. (M-36 - M-39, M-41 - M-43)
- Sigorta sitesinin adresi her yerde `garantikiramsigorta.com`. SSS'de yeni sekmede açılan bir bağlantı. (M-37)
- Düğmeler siz diliyle konuşuyor: Hemen Başlayın, Üye Olun, Giriş Yapın, Gönderin, Doğrulayın, Ödemeyi Onaylayın. Düğmenin adını anan cümleler de yeni adı söylüyor. (M-44)
- Tutarlar "30.000 TL" biçiminde, kuruş yalnızca sıfırdan farklıysa yazılıyor. Hak Ediş ve Emlakçı her yerde büyük harfle başlıyor. 23.12.2026 bölümündeki tutar biçiminin yerini bu aldı. (M-45)
- Yanıt bekleyen maddeler: M-01, M-04, M-06, M-07, M-32, M-35, M-40. M-01 içinde yalnızca düğmenin adı değişti. M-07 içinde yalnızca tutarların biçimi değişti: Kiracı sayfasındaki örnek hesap da TL ile yazıyor, sözleri aynı.
- Telefonda "Emlakçı Olarak Üye Olun" yazısı düğmesinden taşmıyor. (teknik)
- Terim testi eski düğme adlarını ve eski tutar biçimini de arıyor. (teknik)
