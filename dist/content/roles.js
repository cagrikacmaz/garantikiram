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
        'Depozitonuzu, ilk kiranızı ve emlakçı komisyonunu kredi kartınızla ödediğiniz kiralama platformu.',
        'Kira sözleşmesini telefonunuzdan inceler, onaylar ya da düzeltme istersiniz.',
        'Aylık kiranız, sözleşmedeki ödeme gününde kartınızdan otomatik çekilir.'
      ],
      // Draft
      guarantee:'Bireysel Kiracılar için Kira Ödeyen Ferdi Kaza Sigortası pakete dahildir. Primini GarantiKiram öder.',
      more:'Kiracı için nasıl çalıştığını görün',
      // Draft
      card:'Depozitoyu, komisyonu ve kirayı kredi kartıyla ödemek isteyenler için.',
      // Draft
      page:{
        title:'Kiracılar için GarantiKiram | Kirayı kredi kartıyla ödeme',
        description:'Depozito, ilk kira, emlakçı komisyonu ve aylık kira kredi kartıyla nasıl ödenir? Kiracı için adımlar, güvenceler ve ücret hesaplama.',
        heading:'Kiracılar için GarantiKiram',
        intro:'Depozitonuzu, ilk kiranızı ve emlakçı komisyonunu kartınızla ödeyin. Kira sözleşmenizi GarantiKiram’da onaylayın, aylık kiranız kartınızdan otomatik çekilsin.'
      },
      steps:[
        ['Üye olun, Kiracı profilinizi oluşturun',
          'user','Kiracı profili',[['Üyelik','Tamamlandı'],['Kiracı tipi','Bireysel'],['Kredi kartı','Var']],'Profil hazır'],
        ['Ev Sahibinizden ya da Emlakçınızdan gelen davetiyeyi inceleyin',
          'anahtar','Gelen davetiye',[['Konut','Kadıköy / İstanbul'],['Süre','12 ay'],['Aylık kira','{rent}']],'Davetiye alındı'],
        ['Koşulları onaylayın ya da düzeltme isteyin',
          'page','Sözleşme koşulları',[['Depozito','{deposit}'],['Ödeme günü','Her ayın 5’i'],['Hak Ediş','Kiracı öder']],'Koşullar onaylandı'],
        ['Depozito, ilk kira ve komisyonu kredi kartınızla ödeyin',
          'card','İlk ödeme',[['Depozito ve ilk kira','{depositAndRent}'],['Emlakçı komisyonu + KDV','{commissionTotal}'],['Hak Ediş + KDV','{service}'],['Toplam','{firstPayment}']],'Ödeme alındı'],
        ['Aylık kiranız her ay kartınızdan otomatik çekilsin',
          'card','Aylık ödeme',[['Kira','{rent}'],['Hak Ediş + KDV','{monthlyExtra}'],['Kartınızdan çekilen','{monthlyPayment}']],'Otomatik ödeme açık']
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
        ['Maluliyet ya da vefat halinde','Kira Ödeyen Ferdi Kaza Sigortası pakete dahildir, primini GarantiKiram öder. Kişiye özeldir, şirketler bu sigortadan yararlanamaz.'],
        ['Kart bilgilerinde','Kart GarantiPay altyapısında saklanır. GarantiKiram kart numarasını görmez, yalnızca maskeli kart bilgisi gösterilir.']
      ],
      fee:{
        figure:'{serviceRate} + KDV',
        lines:['Seçime göre hak edişin tamamı, yarısı ya da hiçbiri','Kiracı payı kartınızdan tahsil edilir','Emlakçı komisyonu en fazla 1 aylık kira + KDV']
      },
      // Draft
      join:['Kiracı profilinizi oluşturun','Üye olurken yalnızca ad, soyad, cep telefonu ya da e-posta ve şifre istenir.']
    },

    emlakci: {
      name:'Emlakçı', tab:'Emlakçıyım', icon:'canta',
      title:['Kiralama süreci','tek panelde.'],
      story:'Kira sözleşmesini hazırlayın, tarafları davet edin ve onayları takip edin. GarantiKiram, emlakçı komisyonunuzdan pay almaz.',
      // Draft
      about:[
        'Ev Sahibinden aldığınız yetkiyle kira sözleşmesini başlattığınız kiralama platformu.',
        'Ev Sahibini ve Kiracıyı aynı sözleşmeye davet eder, onayları takip edersiniz.',
        'Portföyünüzü, sözleşmelerinizi ve komisyonlarınızı tek panelden izlersiniz. Panel kullanımı ücretsizdir.'
      ],
      // Draft
      guarantee:'Komisyonunuz Kiracının kartından tahsil edilir, üzerinden GarantiKiram Hak Edişi alınmaz.',
      more:'Emlakçı için nasıl çalıştığını görün',
      // Draft
      card:'Kira sözleşmesini başlatıp komisyonunu tek panelden izlemek isteyenler için.',
      // Draft
      page:{
        title:'Emlakçılar için GarantiKiram | Dijital kira sözleşmesi ve komisyon takibi',
        description:'Emlakçı kira sözleşmesini nasıl başlatır, tarafları nasıl davet eder, komisyonunu nasıl alır? Emlakçı için adımlar, güvenceler ve komisyon hesaplama.',
        heading:'Emlakçılar için GarantiKiram',
        intro:'Taşınmazlarınızı portföyünüze ekleyin, kira sözleşmesini başlatın, iki tarafı da davet edin. Komisyonunuz Kiracının kartından tahsil edilsin.'
      },
      steps:[
        ['Üye olun, Emlakçı profilinizi oluşturun',
          'user','Emlakçı profili',[['Üyelik','Tamamlandı'],['Yetki belgesi no','Girildi'],['IBAN','Eklendi']],'Profil hazır'],
        ['Portföyünüze taşınmazlarınızı ekleyin, Ev Sahibinden kiralama yetkisi alın',
          'ev','Portföy',[['Taşınmaz','Daire'],['Adres','Kadıköy / İstanbul'],['Kiralama yetkisi','Onaylandı']],'Taşınmaz eklendi'],
        ['Kira sözleşmesini başlatın, Ev Sahibini ve Kiracıyı davet edin',
          'page','Kira sözleşmesi',[['Aylık kira','{rent}'],['Ev Sahibi','Onayladı'],['Kiracı','Onayladı']],'Taraflar onayladı'],
        ['Komisyonunuz Kiracının kartından tahsil edilsin, faturanız doğrulanınca hesabınıza geçsin',
          'card','Komisyon',[['Komisyon','{commission}'],['KDV','{commissionVat}'],['Hesabınıza geçen','{commissionTotal}']],'Fatura doğrulandı'],
        ['Portföy, sözleşme ve komisyonlarınızı tek panelden izleyin',
          'canta','Emlakçı paneli',[['Aktif kira','27'],['Bekleyen komisyon','4'],['Panel kullanımı','Ücretsiz']],'Panel güncel']
      ],
      benefits:[
        'Yeni kayıt dakikalar içinde, kağıt işi yok',
        'Onayların kimde beklediğini görürsünüz',
        'Komisyonunuz Kiracının kartından tahsil edilir',
        'Portföy ve komisyon takibiniz tek ekranda'
      ],
      // Draft
      guarantees:[
        ['Komisyon tahsilatında','Komisyon Kiracının kartından tahsil edilir ve üzerinden GarantiKiram Hak Edişi alınmaz. Emlakçının faturası doğrulanınca hesabına aktarılır.'],
        ['Kiralama yetkisinde','Ev Sahibinin verdiği yetki taşınmaz bazında, tarih ve saatiyle kaydedilir. Komisyon yalnızca sözleşmede taraf olan yetkili Emlakçıya ödenir.'],
        ['Depozito iadesinde','Depozito Ev Sahibinin hesabına aktarılır. İadesi Kiracı ile Ev Sahibi arasındadır, GarantiKiram iadeye aracılık etmez.'],
        ['Sigortada','Kira Güvence ve Hukuki Koruma sigortaları Ev Sahibi için, Kira Ödeyen Ferdi Kaza Sigortası bireysel Kiracı için pakete dahildir. Primlerini GarantiKiram öder.']
      ],
      fee:{
        figure:'Komisyondan kesinti yok',
        lines:['Emlakçı komisyonu üzerinden hak ediş alınmaz','Panel kullanımı ücretsiz']
      },
      // Draft
      join:['Emlakçı profilinizi oluşturun','Üye olurken yalnızca ad, soyad, cep telefonu ya da e-posta ve şifre istenir.']
    },

    evsahibi: {
      name:'Ev Sahibi', tab:'Ev Sahibiyim', icon:'ev',
      title:['Kira gelirinizi','güvenceye alın.'],
      story:'Sözleşmenizi dijitalde hazırlayın. Kiracınız kredi kartıyla ödesin, kiranız her ay hesabınıza geçsin. Kira Güvence Sigortanız pakete dahil.',
      // Draft
      about:[
        'Kira sözleşmesini dijital ortamda hazırladığınız, Kiracınızı ve Emlakçınızı davet ettiğiniz kiralama platformu.',
        'Kiracınız kredi kartıyla öder, kiranız her ay banka hesabınıza geçer.',
        'Mülklerinizi, sözleşmelerinizi ve kira ödemelerinizi tek panelden izlersiniz.'
      ],
      // Draft
      guarantee:'Kira Güvence ve Hukuki Koruma sigortalarınız pakete dahildir. Primlerini GarantiKiram öder.',
      more:'Ev Sahibi için nasıl çalıştığını görün',
      // Draft
      card:'Kirasını her ay banka hesabına almak isteyenler için.',
      // Draft
      page:{
        title:'Ev sahipleri için GarantiKiram | Kira tahsilatı ve kira sözleşmesi',
        description:'Kira sözleşmesi nasıl hazırlanır, kira her ay hesaba nasıl geçer? Ev Sahibi için adımlar, güvenceler ve hesaba geçecek tutarı hesaplama.',
        heading:'Ev sahipleri için GarantiKiram',
        intro:'Kira sözleşmesini dijital ortamda hazırlayın, Kiracınızı davet edin. Kiracınız kartıyla ödesin, kiranız her ay banka hesabınıza geçsin.'
      },
      steps:[
        ['Üye olun, Ev Sahibi profilinizi oluşturun',
          'user','Ev Sahibi profili',[['Üyelik','Tamamlandı'],['Mülk','Eklendi'],['Banka hesabı','Eklendi']],'Profil hazır'],
        ['Mülkünüzü UAVT adresiyle ekleyin; isterseniz Emlakçınıza kiralama yetkisi verin',
          'ev','Mülk',[['Taşınmaz','Daire'],['Adres','Kadıköy / İstanbul'],['Emlakçı yetkisi','Verildi']],'Mülk eklendi'],
        ['Kira sözleşmesini oluşturun: kira, depozito, ödeme günü ve GarantiKiram Hak Edişini kimin ödeyeceği',
          'page','Kira sözleşmesi',[['Aylık kira','{rent}'],['Depozito','{deposit}'],['Ödeme günü','Her ayın 5’i'],['Hak Ediş','Ev Sahibi öder']],'Sözleşme hazır'],
        ['Kiracınızı ve varsa Emlakçınızı SMS, WhatsApp, e-posta ya da Telegram ile davet edin',
          'user','Davetiyeler',[['Kiracı','SMS ile gönderildi'],['Emlakçı','WhatsApp ile gönderildi']],'Davetiyeler gönderildi'],
        ['Kiracınız onaylayıp kartıyla ödesin; kiranız her ay hesabınıza aktarılsın',
          'card','Aylık kira',[['Kira','{rent}'],['Hak Ediş payınız','{ownerMonthlyService}'],['Hesabınıza geçen','{ownerMonthlyRent}']],'Kira aktarıldı']
      ],
      benefits:[
        'Kira her ay aynı gün hesabınızda',
        'Dijital kira sözleşmesi, evrak işine son',
        'Depozito ve ilk kira ödeme sonrası hesabınıza aktarılır',
        'Tüm mülkleriniz tek panelde, tek bakışta'
      ],
      // Draft
      guarantees:[
        ['Kira ödenmezse','Kira Güvence ve Hukuki Koruma sigortaları her Ev Sahibi için pakete dahildir. Primlerini GarantiKiram öder, poliçeyi sigorta şirketi düzenler.'],
        ['Kart çekilemezse','Kayıtlı kartlar 3 gün üst üste, günde 2 kez yeniden denenir. Kiracı ve Ev Sahibi aynı anda bilgilendirilir.'],
        ['Kiracının maluliyeti ya da vefatında','Kira Ödeyen Ferdi Kaza Sigortası bireysel Kiracı için pakete dahildir. Kişiye özeldir, kiracı bir şirketse geçerli değildir.'],
        ['Depozito iadesinde','Depozito, ödeme sonrası Ev Sahibinin hesabına aktarılır. Saklanması ve sözleşme sona erdiğinde iadesi Ev Sahibinin sorumluluğundadır, GarantiKiram iadeye aracılık etmez.']
      ],
      fee:{
        figure:'{serviceRate} + KDV',
        lines:['Depozito, ilk kira ve her aylık kira üzerinden','Ev Sahibi, Kiracı ya da %50 - %50 ödenebilir','Ev Sahibi payı kendisine ödenecek tutardan düşülür']
      },
      // Draft
      join:['Ev Sahibi profilinizi oluşturun','Üye olurken yalnızca ad, soyad, cep telefonu ya da e-posta ve şifre istenir.']
    }
  };
})(typeof window !== 'undefined' ? window.GK : module.exports);
