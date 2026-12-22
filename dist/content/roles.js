// Texts of the landing and the role pages, in the order the roles are listed.
// "Draft" marks copy that waits for the client. Values in braces come from config.js and fees.js.
(function (scope) {
  scope.roles = {
    kiraci: {
      name:'Kiracı', tab:'Kiracıyım', icon:'anahtar',
      title:['Kiranızı kredi','kartınızla ödeyin.'],
      story:'Sözleşmenizi dijitalde onaylayın. Depozitonuzu ve ilk kiranızı kartınızla ödeyin, kiranız her ay kredi kartınızdan rahatça ödensin.',
      // Draft
      about:[
        'Depozitonu, ilk kiranı ve emlakçı komisyonunu kredi kartınla ödediğin kiralama platformu.',
        'Kira sözleşmesini telefonundan inceler, onaylar ya da düzeltme istersin.',
        'Aylık kiran, sözleşmedeki ödeme gününde kartından otomatik çekilir.'
      ],
      // Draft
      guarantee:'Pakete dahil Kira Ödeyen Ferdi Kaza Sigortası, maluliyet ya da vefat halinde 12 aya kadar kirayı karşılar.',
      more:'Kiracı için nasıl çalıştığını gör',
      // Draft
      card:'Depozitoyu, komisyonu ve kirayı kredi kartıyla ödemek isteyenler için.',
      // Draft
      page:{
        title:'Kiracılar için GarantiKiram | Kirayı kredi kartıyla ödeme',
        description:'Depozito, ilk kira, emlakçı komisyonu ve aylık kira kredi kartıyla nasıl ödenir? Kiracı için adımlar, güvenceler ve ücret hesaplama.',
        heading:'Kiracılar için GarantiKiram',
        intro:'Depozitonu, ilk kiranı ve emlakçı komisyonunu kartınla öde. Kira sözleşmeni GarantiKiram’da onayla, aylık kiran kartından otomatik çekilsin.'
      },
      steps:[
        ['Üye ol, Kiracı profilini oluştur; bilgilerin e-Devlet ile doğrulansın',
          'user','Kiracı profili',[['Üyelik','Tamamlandı'],['Kiracı tipi','Bireysel'],['e-Devlet','Doğrulandı']],'Profil hazır'],
        ['Ev sahibinden ya da emlakçından gelen davetiyeyi incele',
          'anahtar','Gelen davetiye',[['Konut','Kadıköy / İstanbul'],['Süre','12 ay'],['Aylık kira','{rent}']],'Davetiye alındı'],
        ['Koşulları onayla ya da düzeltme iste',
          'page','Sözleşme koşulları',[['Depozito','{deposit}'],['Ödeme günü','Her ayın 5’i'],['Hakediş','Kiracı öder']],'Koşullar onaylandı'],
        ['Depozito, ilk kira ve komisyonu kredi kartınla öde',
          'card','İlk ödeme',[['Depozito ve ilk kira','{depositAndRent}'],['Emlakçı komisyonu + KDV','{commissionTotal}'],['Hakediş ve POS komisyonu','{serviceAndPos}'],['Toplam','{firstPayment}']],'Ödeme alındı'],
        ['Aylık kiran her ay kartından otomatik çekilsin',
          'card','Aylık ödeme',[['Kira','{rent}'],['Hakediş ve POS komisyonu','{monthlyExtra}'],['Kartınızdan çekilen','{monthlyPayment}']],'Otomatik ödeme açık']
      ],
      benefits:[
        'Depozito, ilk kira ve komisyonu tek yerden kredi kartıyla ödeyin',
        'Aylık kiranız her ay kartınızdan otomatik çekilsin',
        'Her ödeme Garanti BBVA altyapısıyla, makbuz derdi yok',
        'Kart bilgileriniz GarantiPay altyapısında saklanır'
      ],
      // Draft
      guarantees:[
        ['Depozito iadesinde','Depozito, ödeme sonrası “depozito” açıklamasıyla Ev Sahibinin kiranın yattığı hesabına aktarılır. İadesi Kiracı ile Ev Sahibi arasındadır, GarantiKiram iadeye aracılık etmez.'],
        ['Maluliyet ya da vefat halinde','Pakete dahil Kira Ödeyen Ferdi Kaza Sigortası, Kiracının maluliyeti ya da vefatı halinde 12 aya kadar kirayı karşılar. Kişiye özeldir, şirketler bu sigortadan yararlanamaz.'],
        ['Kira ödenmezse','Kira Güvence Sigortası isteğe bağlıdır, yalnızca Ev Sahibi ve Kiracıya açıktır. Teminat ve başvuru koşulları poliçede yer alır.'],
        ['Kart bilgilerinde','Kart GarantiPay altyapısında saklanır. GarantiKiram kart numarasını görmez, yalnızca maskeli kart bilgisi gösterilir.']
      ],
      fee:{
        figure:'{hakedis} + KDV',
        lines:['Seçime göre hakedişin tamamı, yarısı ya da hiçbiri','Kiracı payı kartınızdan tahsil edilir','Emlakçı komisyonu en fazla 1 aylık kira + KDV']
      },
      // Draft
      join:['Kiracı profilini oluştur','Üye olurken yalnızca ad, soyad, cep telefonu ya da e-posta ve şifre istenir.']
    },

    emlakci: {
      name:'Emlakçı', tab:'Emlakçıyım', icon:'canta',
      title:['Kiralama süreci','tek panelde.'],
      story:'Kira sözleşmesini hazırlayın, tarafları davet edin ve onayları takip edin. GarantiKiram, emlakçı komisyonunuzdan pay almaz.',
      // Draft
      about:[
        'Ev Sahibinden aldığın yetkiyle kira sözleşmesini başlattığın kiralama platformu.',
        'Ev Sahibini ve Kiracıyı aynı sözleşmeye davet eder, onayları takip edersin.',
        'Portföyünü, sözleşmelerini ve komisyonlarını tek panelden izlersin. Panel kullanımı ücretsizdir.'
      ],
      // Draft
      guarantee:'Komisyonun Kiracının kartından tahsil edilir, üzerinden GarantiKiram Hakedişi alınmaz.',
      more:'Emlakçı için nasıl çalıştığını gör',
      // Draft
      card:'Kira sözleşmesini başlatıp komisyonunu tek panelden izlemek isteyenler için.',
      // Draft
      page:{
        title:'Emlakçılar için GarantiKiram | Dijital kira sözleşmesi ve komisyon takibi',
        description:'Emlakçı kira sözleşmesini nasıl başlatır, tarafları nasıl davet eder, komisyonunu nasıl alır? Emlakçı için adımlar, güvenceler ve komisyon hesaplama.',
        heading:'Emlakçılar için GarantiKiram',
        intro:'Taşınmazlarını portföyüne ekle, kira sözleşmesini başlat, iki tarafı da davet et. Komisyonun Kiracının kartından tahsil edilsin.'
      },
      steps:[
        ['Üye ol, Emlakçı profilini oluştur; bilgilerin e-Devlet ile doğrulansın',
          'user','Emlakçı profili',[['Üyelik','Tamamlandı'],['Yetki belgesi no','Girildi'],['e-Devlet','Doğrulandı']],'Profil hazır'],
        ['Portföyüne taşınmazlarını ekle, Ev Sahibinden kiralama yetkisi al',
          'ev','Portföy',[['Taşınmaz','Daire'],['Adres','Kadıköy / İstanbul'],['Kiralama yetkisi','Onaylandı']],'Taşınmaz eklendi'],
        ['Kira sözleşmesini başlat, Ev Sahibini ve Kiracıyı davet et',
          'page','Kira sözleşmesi',[['Aylık kira','{rent}'],['Ev Sahibi','Onayladı'],['Kiracı','Onayladı']],'Taraflar onayladı'],
        ['Komisyonun Kiracının kartından tahsil edilsin, faturan doğrulanınca hesabına geçsin',
          'card','Komisyon',[['Komisyon','{commission}'],['KDV','{commissionVat}'],['Hesabınıza geçen','{commissionTotal}']],'Fatura doğrulandı'],
        ['Portföy, sözleşme ve komisyonlarını tek panelden izle',
          'canta','Emlakçı paneli',[['Aktif kira','27'],['Bekleyen komisyon','4'],['Panel kullanımı','Ücretsiz']],'Panel güncel']
      ],
      benefits:[
        'Yeni kayıt dakikalar içinde, kağıt işi yok',
        'Bilgileriniz e-Devlet ile doğrulanır',
        'Komisyonunuz Kiracının kartından tahsil edilir',
        'Portföy ve komisyon takibiniz tek ekranda'
      ],
      // Draft
      guarantees:[
        ['Komisyon tahsilatında','Komisyon Kiracının kartından tahsil edilir ve üzerinden GarantiKiram Hakedişi alınmaz. Emlakçının faturası doğrulanınca hesabına aktarılır.'],
        ['Kiralama yetkisinde','Ev Sahibinin verdiği yetki taşınmaz bazında, tarih ve saatiyle kaydedilir. Komisyon yalnızca sözleşmede taraf olan yetkili Emlakçıya ödenir.'],
        ['Depozito iadesinde','Depozito Ev Sahibinin hesabına aktarılır. İadesi Kiracı ile Ev Sahibi arasındadır, GarantiKiram iadeye aracılık etmez.'],
        ['Sigortada','Kira Güvence Sigortası isteğe bağlıdır, yalnızca Ev Sahibi ve Kiracıya açıktır. Kira Ödeyen Ferdi Kaza Sigortası pakete dahildir ve Kiracı içindir.']
      ],
      fee:{
        figure:'Komisyondan kesinti yok',
        lines:['Emlakçı komisyonu üzerinden hakediş alınmaz','Panel kullanımı ücretsiz']
      },
      // Draft
      join:['Emlakçı profilini oluştur','Üye olurken yalnızca ad, soyad, cep telefonu ya da e-posta ve şifre istenir.']
    },

    evsahibi: {
      name:'Ev Sahibi', tab:'Ev Sahibiyim', icon:'ev',
      title:['Kira gelirinizi','güvenceye alın.'],
      story:'Sözleşmenizi dijitalde hazırlayın. Kiracınız kredi kartıyla ödesin, kiranız her ay hesabınıza geçsin. Dilerseniz kira alacağınızı sigortalayın.',
      // Draft
      about:[
        'Kira sözleşmesini dijital ortamda hazırladığın, kiracını ve emlakçını davet ettiğin kiralama platformu.',
        'Kiracın kredi kartıyla öder, kiran her ay banka hesabına geçer.',
        'Mülklerini, sözleşmelerini ve kira ödemelerini tek panelden izlersin.'
      ],
      // Draft
      guarantee:'Dilersen Kira Güvence Sigortası ile ödenmeyen kiraya karşı güvence alırsın.',
      more:'Ev Sahibi için nasıl çalıştığını gör',
      // Draft
      card:'Kirasını her ay banka hesabına almak isteyenler için.',
      // Draft
      page:{
        title:'Ev sahipleri için GarantiKiram | Kira tahsilatı ve kira sözleşmesi',
        description:'Kira sözleşmesi nasıl hazırlanır, kira her ay hesaba nasıl geçer? Ev Sahibi için adımlar, güvenceler ve hesaba geçecek tutarı hesaplama.',
        heading:'Ev sahipleri için GarantiKiram',
        intro:'Kira sözleşmesini dijital ortamda hazırla, kiracını davet et. Kiracın kartıyla ödesin, kiran her ay banka hesabına geçsin.'
      },
      steps:[
        ['Üye ol, Ev Sahibi profilini oluştur; bilgilerin e-Devlet ile doğrulansın',
          'user','Ev Sahibi profili',[['Üyelik','Tamamlandı'],['Banka hesabı','Eklendi'],['e-Devlet','Doğrulandı']],'Profil hazır'],
        ['Mülkünü UAVT adresiyle ekle; istersen emlakçına kiralama yetkisi ver',
          'ev','Mülk',[['Taşınmaz','Daire'],['Adres','Kadıköy / İstanbul'],['Emlakçı yetkisi','Verildi']],'Mülk eklendi'],
        ['Kira sözleşmesini oluştur: kira, depozito, ödeme günü ve GarantiKiram Hakedişini kimin ödeyeceği',
          'page','Kira sözleşmesi',[['Aylık kira','{rent}'],['Depozito','{deposit}'],['Ödeme günü','Her ayın 5’i'],['Hakediş','Ev Sahibi öder']],'Sözleşme hazır'],
        ['Kiracını ve varsa emlakçını SMS, WhatsApp, e-posta ya da Telegram ile davet et',
          'user','Davetiyeler',[['Kiracı','SMS ile gönderildi'],['Emlakçı','WhatsApp ile gönderildi']],'Davetiyeler gönderildi'],
        ['Kiracın onaylayıp kartıyla ödesin; kiran her ay hesabına aktarılsın',
          'card','Aylık kira',[['Kira','{rent}'],['Hakediş payınız','{ownerMonthlyService}'],['Hesabınıza geçen','{ownerMonthlyRent}']],'Kira aktarıldı']
      ],
      benefits:[
        'Kira her ay aynı gün hesabınızda',
        'Dijital kira sözleşmesi, evrak işine son',
        'Depozito ve ilk kira ödeme sonrası hesabınıza aktarılır',
        'Tüm mülkleriniz tek panelde, tek bakışta'
      ],
      // Draft
      guarantees:[
        ['Kira ödenmezse','İsteğe bağlı Kira Güvence Sigortası, ödenmeyen kiraya karşı poliçe koşullarına göre güvence sağlar. Yalnızca Ev Sahibi ve Kiracıya açıktır, hasar başvurusu sigorta şirketine yapılır.'],
        ['Kart çekilemezse','Kayıtlı kartlar 3 gün üst üste, günde 2 kez yeniden denenir. Kiracı ve Ev Sahibi aynı anda bilgilendirilir.'],
        ['Kiracının maluliyeti ya da vefatında','Pakete dahil Kira Ödeyen Ferdi Kaza Sigortası 12 aya kadar kirayı karşılar. Kişiye özeldir, kiracı bir şirketse geçerli değildir.'],
        ['Depozito iadesinde','Depozito, ödeme sonrası Ev Sahibinin hesabına aktarılır. Saklanması ve sözleşme sona erdiğinde iadesi Ev Sahibinin sorumluluğundadır, GarantiKiram iadeye aracılık etmez.']
      ],
      fee:{
        figure:'{hakedis} + KDV',
        lines:['Depozito, ilk kira ve her aylık kira üzerinden','Ev Sahibi, Kiracı ya da %50 - %50 ödenebilir','Ev Sahibi payı kendisine ödenecek tutardan düşülür']
      },
      // Draft
      join:['Ev Sahibi profilini oluştur','Üye olurken yalnızca ad, soyad, cep telefonu ya da e-posta ve şifre istenir.']
    }
  };
})(typeof window !== 'undefined' ? window.GK : module.exports);
