// Texts of the landing and the role pages, in the order the roles are listed. The wording is the
// client's, only the example cards next to the steps, "card" and the texts for search engines
// (page) are drafts. Values in braces come from config.js and fees.js, "#" leaves out the currency.
// address: the role as visitors see it in a link. The key stays in the code and in the browser only.
(function (scope) {
  scope.roles = {
    kiraci: {
      name:'Kiracı', address:'kiraci', tab:'Kiracıyım', icon:'anahtar',
      // Landing
      title:['Kiranızı kredi kartınızla','ödeyebilirsiniz'],
      story:'Depozito, ilk kira ve aylık kira ödemelerinizi kredi kartınızla tek yerden yapabilirsiniz.',
      about:{
        lead:'Ev kiralarken depozito, ilk kira ve Emlakçı komisyonu genellikle aynı gün ödenir.',
        points:[
          ['card','GarantiKiram ile tümünü <b>kredi kartınızla tek seferde</b> ödeyebilirsiniz.'],
          ['page','Kira sözleşmenizi de <b>kendi ekranınızdan</b> onaylarsınız.'],
          ['takvim','Sonraki aylarda kiranız, <b>sözleşmenizde belirlenen günde</b> kartınızdan çekilir ve Mülk Sahibinizin hesabına aktarılır.']
        ],
        // The example cards: the step before, in one line, and the step with the amounts.
        before:1, step:3
      },
      join:'Hemen Başlayın',
      card:'Depozitoyu, komisyonu ve kirayı kredi kartıyla ödemek isteyenler için.',
      // Role page
      page:{
        title:'Kiracılar için GarantiKiram | Kirayı kredi kartıyla ödeme',
        description:'Depozito, ilk kira, Emlakçı komisyonu ve aylık kira kredi kartıyla nasıl ödenir? Kiracı için adımlar, sık sorulanlar ve ücret hesaplama.',
        heading:'Yeni evinize taşınmanın en zor günü, ödeme günü olmasın',
        intro:'Depozitoyu, ilk kirayı ve Emlakçı komisyonunu kredi kartınızla ödeyebilirsiniz. Sonraki kiralarınız, sözleşmenizde belirlenen günde kartınızdan otomatik olarak çekilir.'
      },
      steps:[
        ['Davetinizi açın.','Sözleşme, Emlakçınız ya da Mülk Sahibiniz tarafından hazırlanır ve davet bağlantısı size iletilir.',
          'anahtar','Gelen davetiye',[['Konut','Kadıköy / İstanbul'],['Süre','12 ay'],['Aylık kira','{rent}']],'Davetiye alındı'],
        ['Koşulları inceleyin','Kira, depozito ve ödeme günü dahil tüm koşullar bilginize sunulur. Uygun bulmadığınız bir koşul varsa düzeltme talep edebilirsiniz.',
          'page','Sözleşme koşulları',[['Depozito','{deposit}'],['Ödeme günü','Her ayın 5’i'],['Hak Ediş','Kiracı öder']],'Koşullar onaylandı'],
        ['Kartınızı ekleyin','Kartınız, GarantiPay\'in güvenli sayfasında tanımlanır ve bilgileriniz bu altyapıda saklanır. Kart numaranız GarantiKiram tarafından görüntülenemez, yalnızca maskelenmiş kart bilgisi gösterilir.',
          'card','Kayıtlı kart',[['Kart','Kira kartım'],['Kart numarası','**** 4242'],['Saklandığı yer','GarantiPay']],'Kart eklendi'],
        ['İlk ödemenizi yapın.','Ödeme tamamlanınca sözleşmeniz yürürlüğe girer. Bir kopyası da size gelir.',
          'card','İlk ödeme',[['Depozito ve ilk kira','{depositAndRent}'],['Emlakçı komisyonu + KDV','{commissionTotal}'],['Hak Ediş + KDV','{service}'],['Toplam','{firstPayment}']],'Ödeme alındı']
      ],
      topics:[
        {title:'Kiramı hangi kartlarla ödeyebilirim?', art:'cards', size:5, dark:true,
          text:['Kiranızı, adınıza düzenlenmiş, Garanti BBVA veya diğer banka kredi kartlarıyla ödeyebilirsiniz. Ödemeler esnasında adınıza düzenlenmiş ek kartınızı da kullanabilirsiniz. Kiracı bir şirketse kartın şirket adına düzenlenmiş olması gerekir.']},
        {title:'Sürpriz yok: Ne ödeyeceğinizi baştan görürsünüz.', art:'lines', size:7,
          text:['Kira, depozito, varsa Emlakçı komisyonu ve GarantiKiram’ın hizmet bedeli (Hak Ediş), ödemeden önce satır satır önünüze gelir. Siz “Ödemeyi Onaylayın” demeden kartınızdan çekim yapılmaz. O ana kadar hiçbir ücret ödemeden vazgeçebilirsiniz.']},
        {id:'sozlesme-tasima', title:'Zaten kirada mı oturuyorsunuz?', art:'handover', size:12,
          text:['Ev değiştirmeniz gerekmez. Mevcut kira sözleşmenizi GarantiKiram’a taşıyabilirsiniz: Siz ya da Mülk Sahibiniz başlatır, diğeriniz onaylar. İlk kiranız onay anında değil, sözleşmenizdeki kira ödeme gününde kartınızdan çekilir. Yeniden depozito ya da Emlakçı komisyonu ödemezsiniz.']}
      ],
      // title, text and after wait for the client. Until then they keep the old way of writing
      // amounts, so these are written out. The table follows the rest of the site.
      example:{
        title:'Peki, ne kadar ödersiniz? Hesaplayalım.',
        text:'Örnek: Yeni sözleşme, aylık kira 30.000,00 TRY, depozito 2 kira, Emlakçı komisyonu 1 kira. GarantiKiram Hak Edişini Kiracı ödüyor.',
        head:['İlk ödeme','Tutar (TL)'],
        rows:[
          ['Depozito','{deposit#}'],
          ['İlk kira','{rent#}'],
          ['Emlakçı komisyonu','{commission#}'],
          ['Emlakçı komisyonu KDV ({kdv})','{commissionVat#}'],
          ['GarantiKiram Hak Edişi ({serviceRate})','{serviceNet#}'],
          ['GarantiKiram Hak Edişi KDV ({kdv})','{serviceVat#}'],
          ['Toplam','{firstPayment#}']
        ],
        sum:true,
        after:['Sonraki aylarda: 30.000,00 kira + 300,00 Hak Ediş + 60,00 KDV = 30.360,00 TRY','Tutarlar örnektir. Size özel tutarı, ödemeyi onaylamadan önce Ödeme Ön Bilgilendirme Formu’nda görürsünüz.']
      }
    },

    emlakci: {
      name:'Emlakçı', address:'emlakci', tab:'Emlakçıyım', icon:'canta',
      // Landing
      title:['Komisyon tahsilatınızı','GarantiKiram ile takip edin'],
      story:'Mülk Sahibi ile Kiracıyı aynı sözleşmede buluşturun, komisyonunuz kartla tahsil edilsin.',
      about:{
        lead:'Sözleşmeyi siz hazırlarsınız, Mülk Sahibi ve Kiracı kendi ekranlarından onaylar.',
        points:[
          ['user','Onayın <b>hangi tarafta beklediğini</b> takip edebilirsiniz.'],
          ['card','Komisyonunuz, Kiracının <b>ilk ödemesiyle birlikte</b> kartından alınır.'],
          ['page','Faturanız onaylandığında komisyonunuz hesabınıza kesintisiz aktarılır. <b>GarantiKiram tarafından komisyonunuzdan pay alınmaz.</b>']
        ],
        before:2, step:3
      },
      join:'Emlakçı Olarak Üye Olun',
      card:'Kira sözleşmesini başlatıp komisyonunu tek panelden izlemek isteyenler için.',
      // Role page
      page:{
        title:'Emlakçılar için GarantiKiram | Dijital kira sözleşmesi ve komisyon takibi',
        description:'Emlakçı kira sözleşmesini nasıl başlatır, tarafları nasıl davet eder, komisyonunu nasıl alır? Emlakçı için adımlar, sık sorulanlar ve komisyon hesaplama.',
        heading:'Sözleşme ve komisyon süreçlerinizi tek yerden yönetin',
        intro:'Portföyünüzü ekleyin, sözleşmeyi hazırlayın, tarafları davet edin. Onay durumlarını tek ekrandan takip edebilirsiniz.'
      },
      steps:[
        ['Profilinizi oluşturun.','İşletme bilgilerinizi, yetki belgesi numaranızı ve komisyonunuzun yatacağı IBAN’ı girin.',
          'user','Emlakçı profili',[['Üyelik','Tamamlandı'],['Yetki belgesi no','Girildi'],['IBAN','Eklendi']],'Profil hazır'],
        ['Portföyünüzü ekleyin.','Mülk Sahibine yetki daveti gönderin. Onayladığı anda o ev için sözleşme başlatabilirsiniz.',
          'ev','Portföy',[['Taşınmaz','Daire'],['Adres','Kadıköy / İstanbul'],['Kiralama yetkisi','Onaylandı']],'Taşınmaz eklendi'],
        ['Sözleşmeyi hazırlayın.','Koşulları girin, Mülk Sahibini ve Kiracıyı davet edin. Onayları tek ekrandan takip edin.',
          'page','Kira sözleşmesi',[['Aylık kira','{rent}'],['Mülk Sahibi','Onayladı'],['Kiracı','Onayladı']],'Taraflar onayladı'],
        ['Komisyonunuzu alın.','Komisyon, ilk ödemede Kiracının kartından tahsil edilir. Faturanızı yüklersiniz, hesabınıza aktarılır.',
          'card','Komisyon',[['Komisyon','{commission}'],['KDV','{commissionVat}'],['Hesabınıza geçen','{commissionTotal}']],'Fatura görüldü']
      ],
      topics:[
        {title:'Komisyonunuz size kesintisiz aktarılır', art:'whole', size:5, dark:true,
          text:['GarantiKiram Hak Edişi, Emlakçı komisyonu üzerinden hesaplanmaz. Komisyonu ödeyen Kiracı, tutarı ödeme öncesinde ayrı bir kalem olarak görebilir.']},
        {title:'Tüm kayıtlarınız tek yerde', art:'places', size:7,
          text:['Portföyünüzü, yetkilerinizi, sözleşmelerinizi ve komisyonlarınızı birlikte takip edebilirsiniz.']}
      ],
      example:{
        title:'Hesabınıza ne kadar komisyon aktarılır?',
        text:'Örnek: Komisyon 1 aylık kira, {commission}.',
        head:['Kalem','Tutar (TL)'],
        rows:[
          ['Emlakçı komisyonu','{commission#}'],
          ['KDV ({kdv})','{commissionVat#}'],
          ['GarantiKiram Hak Edişi kesintisi','{none#}'],
          ['Hesabınıza geçecek tutar','{commissionTotal#}']
        ],
        sum:true,
        after:[]
      }
    },

    evsahibi: {
      name:'Mülk Sahibi', address:'mulksahibi', tab:'Mülk Sahibiyim', icon:'ev',
      // Landing
      title:['Kiranızın hesabınıza geçip geçmediğini','tek ekrandan takip edin'],
      story:'Kira, Kiracınızın kartından çekilsin, hesabınıza geçsin. Siz ekrandan bakın, yeter.',
      about:{
        lead:'GarantiKiram’da kira sözleşmenizi hazırlar, Kiracınızı davet edersiniz; o da kendi ekranından onaylar.',
        points:[
          ['card','Kira her ay Kiracınızın kartından çekilir, <b>Garanti BBVA altyapısıyla IBAN’ınıza</b> aktarılır.'],
          ['bell','Tahsilat yapılamazsa <b>size ve Kiracınıza</b> bilgi verilir. (BEKLEMEDE - Garanti BBVA teyidi gerekiyor)'],
          ['shield','<b>Kira Güvence ve Hukuki Koruma</b> sigortalarınız pakete dahildir.']
        ],
        before:2, step:3
      },
      join:'Evinizi Ekleyin',
      card:'Kirasını her ay banka hesabına almak isteyenler için.',
      // Role page
      page:{
        title:'Mülk sahipleri için GarantiKiram | Kira tahsilatı ve kira sözleşmesi',
        description:'Kira sözleşmesi nasıl hazırlanır, kira her ay hesaba nasıl geçer? Mülk Sahibi için adımlar, sık sorulanlar ve hesaba geçecek tutarı hesaplama.',
        heading:'Kira tahsilatınızı GarantiKiram ile takip edin',
        intro:'Sözleşmeyi hazırlayın, Kiracınızı davet edin. Kiranız, Kiracınızın kartından çekilir ve IBAN\'ınıza aktarılır.'
      },
      steps:[
        ['Evinizi ekleyin.','Adresinizi seçin, kiranın yatacağı IBAN’ı yazın.',
          'ev','Mülk',[['Taşınmaz','Daire'],['Adres','Kadıköy / İstanbul'],['IBAN','Eklendi']],'Mülk eklendi'],
        ['Sözleşmeyi başlatın.','Kirayı, depozitoyu ve ödeme gününü siz belirleyin. Dilerseniz sözleşmenin hazırlanması için Emlakçınıza yetki verebilirsiniz.',
          'page','Kira sözleşmesi',[['Aylık kira','{rent}'],['Depozito','{deposit}'],['Ödeme günü','Her ayın 5’i'],['Hak Ediş','Mülk Sahibi öder']],'Sözleşme hazır'],
        ['Kiracınızı davet edin.','Daveti açar, koşulları kendi ekranından inceler ve onaylar.',
          'user','Davetiye',[['Kiracı','SMS ile gönderildi'],['İnceleme','Tamamlandı'],['Yanıt','Onayladı']],'Kiracı onayladı'],
        ['Ödemelerinizi takip edin','Önce depozito ve ilk kira hesabınıza aktarılır. Sonraki ayları Kira Ödemelerim sayfasında görürsünüz.',
          'card','Aylık kira',[['Kira','{rent}'],['Hak Ediş payınız','{ownerMonthlyService}'],['Hesabınıza geçen','{ownerMonthlyRent}']],'Kira aktarıldı']
      ],
      topics:[
        {id:'kira-guvence', title:'Kira Güvence Sigortası', art:'umbrella', size:5,
          text:['Ödenmeyen kira alacağınız, poliçe koşulları çerçevesinde güvence altına alınır. Poliçe, sigorta şirketi tarafından düzenlenir.']},
        {title:'Kira ödenmezse ne olur?', art:'retries', size:7,
          text:['Tahsilat, 3 gün boyunca günde 2 kez yeniden denenir. Bu süreçte size ve Kiracınıza bilgi verilir. (BEKLEMEDE - Garanti BBVA teyidi gerekiyor)',
            'Kira yine ödenmezse Kiracınıza hatırlatma göndeririz. Bundan sonrası için ihtarı noterden siz gönderirsiniz. Kira Güvence Sigortanız varsa ve ikinci kira da ödenmediyse ikinci ihtarın ardından tahliye davası açar, hasar ihbarını sigorta şirketine yaparsınız. Şirket onay verirse ödenmeyen kiraları poliçe şartlarına göre size öder.']},
        {title:'Tahliye davasının masrafını kim karşılar?', size:12, plain:true,
          text:['İhtar ve dava süreci Mülk Sahibine aittir; masrafları GarantiKiram hizmetine dahil değildir. GarantiKiram ihtar göndermez, davaya taraf olmaz. Hangi ayın ödendiğini, hangisinin geciktiğini ise Kira Ödemelerim sayfasında hazır bulursunuz.']},
        {title:'GarantiKiram Hak Edişini kim öder?', art:'shares', size:7,
          text:['Hak Ediş, GarantiKiram’ın hizmet bedelidir. Siz, Kiracınız ya da yarı yarıya ikiniz ödeyebilirsiniz; sözleşmeyi hazırlarken seçersiniz. Sizin payınız varsa kiradan düşülür, kalanı hesabınıza geçer. Kart eklemeniz gerekmez.']},
        {title:'Depozito hangi hesaba aktarılır?', size:5, dark:true, art:'deposit',
          text:['Depozito, "depozito" açıklamasıyla hesabınıza aktarılır. Kanuna uygun saklanması ve kira bittiğinde iadesi sizin sorumluluğunuzdadır.']},
        {id:'sozlesme-tasima', title:'Kiracınız zaten evde mi?', art:'door', size:12,
          text:['Yeni sözleşme yapmanız gerekmez. Mevcut kira sözleşmenizi GarantiKiram’a siz de Kiracınız da taşıyabilir: Biri başlatır, diğeri bilgileri kontrol eder; onaylar, düzeltme ister ya da reddeder. İlk kira onay anında değil, sözleşmedeki kira ödeme gününde Kiracınızın kartından çekilir. Yeniden depozito ya da Emlakçı komisyonu alınmaz.']}
      ],
      example:{
        title:'Hesabınıza ne kadar kira aktarılır?',
        text:'Örnek: Aylık kira {rent}, depozito 2 kira.',
        head:['Hak Edişi ödeyen','Aylık kesinti (TL)','Aylık net kira (TL)','Yeni sözleşmede ilk ödeme (TL)'],
        rows:[
          ['Kiracı','{cut_kiraci#}','{net_kiraci#}','{first_kiraci#}'],
          ['Yarı yarıya','{cut_yari#}','{net_yari#}','{first_yari#}'],
          ['Mülk Sahibi','{cut_evsahibi#}','{net_evsahibi#}','{first_evsahibi#}']
        ],
        after:['Hak Edişin tamamını siz öderseniz aylık kesinti: {monthlyNet#} Hak Ediş ({serviceRate}) + {monthlyVat#} KDV ({kdv}) = {cut_evsahibi}','Yeni sözleşmede ilk ödeme, depozito ile ilk kiranın toplamıdır. Mevcut sözleşmenizi taşıyorsanız depozito yeniden alınmaz; ilk ödemede hesabınıza yalnızca aylık net kira geçer.']
      }
    }
  };
})(typeof window !== 'undefined' ? window.GK : module.exports);
