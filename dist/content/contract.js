// Texts of the panel, the rental contract, invitations and payments. System messages are in
// messages.js, texts that are approved in legal.js. Everything here is a draft for the client,
// except the lines marked "From the requirements".
(function (scope) {
  scope.contractTexts = {
    // What the cards show for each status in contract.js, and the colour of the label.
    statuses:{
      draft:['Beklemede','waiting'], ready:['Beklemede','waiting'], sent:['Beklemede','waiting'], correction:['Beklemede','waiting'], payment:['Beklemede','waiting'],
      // ended: the GarantiKiram service is over (HIZMET_IPTAL). The rental contract itself goes on.
      done:['Tamamlandı','done'], cancelled:['İptal','stopped'], expired:['Süresi doldu','stopped'], ended:['Hizmet iptal edildi','closed']
    },
    // For a contract that was already running and is moved to GarantiKiram. While an invitation is
    // open the label says who is expected.
    transferStatuses:{
      draft:['Taslak','waiting'], evsahibi:['Ev Sahibi onayı bekleniyor','waiting'], kiraci:['Kiracı onayı bekleniyor','waiting'], correction:['Düzeltme istendi','waiting'], payment:['İlk ödeme bekleniyor','waiting'],
      done:['Aktif','done'], moveRejected:['Reddedildi','stopped'], moveStopped:['İptal','stopped'], ownerFirst:['Ev Sahibinin talebiyle kapandı','stopped'], replaced:['İptal','stopped'],
      expired:['Yanıtsız','stopped'], ended:['Hizmet iptal edildi','closed']
    },
    // From the requirements
    invitationStates:{none:'Davetiye bekliyor', sent:'Davetiye Gönderildi', correction:'Düzeltme Talep Edildi', approved:'Onayladı', rejected:'Reddetti', notMine:'Bana ait değil'},
    invitationTones:{none:'closed', sent:'waiting', correction:'waiting', approved:'done', rejected:'stopped', notMine:'stopped'},
    // The next step of a party: what it is, the button and its page.
    next:{
      continue:['Sözleşme bilgileri yarım kaldı.','Kaldığınız yerden devam edin','kira-sozlesmesi/?no={id}'],
      invite:['Sözleşme hazır. Sırada davetiyeler var.','Davetiyeleri gönderin','kira-sozlesmesi/?no={id}'],
      waitAnswers:['Davetiyeler gönderildi. Yanıt bekleniyor.','Davetiye durumunu görün','sozlesme-durumu/?no={id}'],
      extension:['Kiracınız yanıt vermek için ek süre istedi.','Talebi yanıtlayın','sozlesme-durumu/?no={id}'],
      answer:['Davetiyeniz yanıtınızı bekliyor.','Davetiyeyi açın','davet/?no={id}&rol={role}'],
      waitOthers:['Onayınız alındı. Diğer tarafın onayı bekleniyor.','Onayları görün','sozlesme-durumu/?no={id}'],
      correct:['Sizden bir düzeltme istendi.','Talebi yanıtlayın','sozlesme-durumu/?no={id}'],
      waitCorrection:['Düzeltme talebinin yanıtı bekleniyor.','Durumu görün','sozlesme-durumu/?no={id}'],
      pay:['Tüm taraflar onayladı. Sıra ilk ödemede.','Ödemeye geçin','odeme/?no={id}'],
      share:['Tüm taraflar onayladı. Hak Ediş payınız için onayınız gerekiyor.','Onay formunu açın','sozlesme-durumu/?no={id}'],
      waitPayment:['Tüm taraflar onayladı. Kiracının ödemesi bekleniyor.','Durumu görün','sozlesme-durumu/?no={id}'],
      document:['','Sözleşmeyi görün','sozlesme-belgesi/?no={id}'],
      reactivate:['Davetiyenin süresi doldu. Sözleşmeyi bir kez yeniden açabilirsiniz.','Yeniden etkinleştir','sozlesme-durumu/?no={id}'],
      closed:['','Ayrıntıları görün','sozlesme-durumu/?no={id}'],
      // A contract that is moved here. "confirm" is from the requirements.
      moveDraft:['Taşıma formu yarım kaldı.','Kaldığınız yerden devam edin','sozlesme-tasima/?no={id}'],
      waitAnswer:['Davetiye gönderildi. {other} onayı bekleniyor.','Durumu görün','sozlesme-durumu/?no={id}'],
      moveCorrect:['{other} düzeltme istedi. Bilgileri düzeltip davetiyeyi yeniden gönderin.','Formu açın','sozlesme-tasima/?no={id}'],
      confirm:['Ev sahibiniz sözleşmenizin GarantiKiram’a taşınmasını onayladı. Kart ve ödeme onaylarınızı tamamlayarak süreci başlatın.','Ödeme onayına geçin','odeme/?no={id}'],
      confirmOwn:['Taşıma talebini onayladınız. Kart ve ödeme onaylarınızı tamamlayarak süreci başlatın.','Ödeme onayına geçin','odeme/?no={id}'],
      waitConfirm:['Taşıma onaylandı. Kiracının kart ve ödeme onayı bekleniyor.','Durumu görün','sozlesme-durumu/?no={id}'],
      active:['','Ayrıntıları görün','sozlesme-durumu/?no={id}']
    },
    payers:{evsahibi:'Ev Sahibi tarafından ödenecek', kiraci:'Kiracı tarafından ödenecek', yari:'%50-%50 ödenecek'},
    purposes:{konut:'Konut', isyeri:'İşyeri'},
    channels:{sms:'SMS', whatsapp:'WhatsApp', telegram:'Telegram', email:'E-posta'},
    // Why a contract was closed.
    closed:{
      rejected:'{name} davetiyeyi reddetti.', notMine:'{name} “Bu davet bana ait değil” yanıtını verdi.', stopped:'{role} kararı ile iptal',
      replaced:'Ev Sahibi aynı taşınmaz için başka bir sözleşmeyle devam ediyor.', expired:'Davetiyeye süresi içinde yanıt verilmedi.',
      moveRejected:'{name} taşıma talebini reddetti. Gerekçe: “{text}” Kira sözleşmeniz geçerliliğini korur, kira doğrudan Ev Sahibine ödenir.',
      moveStopped:'{role} talebi geri çekti. Kira sözleşmeniz geçerliliğini korur, kira doğrudan Ev Sahibine ödenir.',
      moveExpired:'Davetiyeye süresi içinde yanıt verilmedi. Kira sözleşmeniz geçerliliğini korur, kira doğrudan Ev Sahibine ödenir.',
      ownerFirst:'Ev Sahibi bu sözleşme için kendi taşıma talebini açtı. Onun davetiyesiyle devam edersiniz.',
      ended:'GarantiKiram hizmeti iptal edildi. Kira sözleşmeniz geçerliliğini korur, kira doğrudan Ev Sahibine ödenir.'
    },
    history:{
      moveStarted:'Taşıma talebi başlatıldı', moveSent:'Davetiye gönderildi', moveRejected:'Reddedildi', moveStopped:'Talep geri çekildi', moveActive:'Düzenli ödeme onaylandı, sözleşme aktif', ownerFirst:'Ev Sahibinin talebiyle kapandı',
      created:'Sözleşme başlatıldı', completed:'Sözleşme bilgileri tamamlandı', sent:'Davetiyeler gönderildi', opened:'Davetiye açıldı', approved:'Onaylandı',
      allApproved:'Tüm taraflar onayladı', shareApproved:'Hak Ediş payı onaylandı', correctionAsked:'Düzeltme istendi', corrected:'Düzeltme kabul edildi', notCorrected:'Düzeltme kabul edilmedi',
      extensionAsked:'Ek süre istendi', extended:'Ek süre verildi', notExtended:'Ek süre verilmedi', rejected:'Davetiye reddedildi', notMine:'Davetiye bana ait değil denildi',
      stopped:'Süreç iptal edildi', replaced:'Başka bir sözleşmeyle devam edildi', expired:'Davetiyenin süresi doldu', reactivated:'Yeniden etkinleştirildi', paid:'İlk ödeme yapıldı', ended:'GarantiKiram hizmeti iptal edildi'
    },
    fields:{
      rent:'Aylık kira', deposit:'Depozito', commission:'Emlakçı komisyonu', payer:'GarantiKiram Hak Edişini ödeyen',
      property:'Taşınmaz adresi', payday:'Kira ödeme günü', start:'Başlangıç tarihi', months:'Sözleşme dönemi', renewal:'Kira yenileme şekli', renewalDate:'İlk kira yenileme tarihi', file:'Eski sözleşme PDF’i'
    },

    // The first question of an Ev Sahibi and a Kiracı. From the requirements
    startChoices:{
      new:['Yeni kira sözleşmesi','Bilgileri siz girersiniz, diğer taraflar davetiyeyle katılır.'],
      move:['Mevcut kira sözleşmesini GarantiKiram’a taşı','Süren sözleşmenizde yalnızca ödeme GarantiKiram’a geçer.']
    },
    // Mevcut kira sözleşmesini taşıma. The first note, the messages and the choices are from the
    // requirements.
    transfer:{
      info:{
        kiraci:'Mevcut sözleşmenizi taşıdığınızda depozito ve emlakçı komisyonu ödemezsiniz. Ev sahibinizin onayından sonra aylık kiranızı GarantiKiram üzerinden kartla ödemeye başlarsınız.',
        evsahibi:'Mevcut sözleşmenizi taşıdığınızda depozito ve emlakçı komisyonu alınmaz. Kiracınızın onayından sonra aylık kira Kiracınızın kartından çekilir ve hesabınıza aktarılır.'
      },
      steps:['Taşınmaz','Karşı taraf','Kira','Süre ve yenileme','Eski sözleşme','Hak Ediş','Önizleme'],
      terms:{6:'6 ay', 12:'1 yıl', 24:'2 yıl'},
      renewals:{tufe:'TÜFE', oran:'Sabit oran', tutar:'Sabit tutar', diger:'Diğer'},
      invitation:{
        evsahibi:'Kiracınız {name} mevcut kira sözleşmenizi GarantiKiram’a taşımak istiyor. İncelemek ve onaylamak için: {link}',
        kiraci:'Ev Sahibiniz {name} mevcut kira sözleşmenizi GarantiKiram’a taşımak istiyor. İncelemek ve onaylamak için: {link}'
      },
      notice:'Bu taşıma talebi, {name} tarafından kişisel bilgileriniz sisteme girilerek oluşturulmuştur. Daveti açtığınızda taşınacak kira sözleşmesinin bilgilerini ve eski sözleşmeyi görüntüleyebilirsiniz. Davete yanıt vermek için 7 gününüz bulunmaktadır. Bilgileriniz, {kvkk} kapsamında yalnızca bu davetin yürütülmesi amacıyla işlenmekte ve saklanmaktadır.',
      answered:{
        correction:['Düzeltme talebiniz iletildi','Bilgiler düzeltilip gönderildiğinde talep yeniden onayınıza gelir.'],
        rejected:['Taşıma talebini reddettiniz','Gerekçeniz karşı tarafa iletildi. Kira sözleşmeniz geçerliliğini korur, kira doğrudan Ev Sahibine ödenir.'],
        cancelled:['Bu taşıma talebi kapandı','Kira sözleşmeniz geçerliliğini korur. Sorunuz varsa daveti gönderenle görüşün.']
      },
      // The day of the first charge, on both payment forms. From the requirements
      charge:{today:'İlk çekim: bugün, onayla birlikte.', later:'Onay anında karttan çekim yapılmaz. İlk çekim: {date}.'},
      retry:'3 gün boyunca, günde 2 kez yeniden denenir',
      active:'Sözleşmeniz GarantiKiram’da aktif. Kiranız sözleşmenizdeki ödeme gününde kartınızdan çekilir.',
      activeToday:'Sözleşmeniz GarantiKiram’da aktif. İlk kiranız bugün kartınızdan çekildi.',
      oldContract:'Bu bir önizlemedir. Dosya yüklenmediği için yalnızca formdaki bilgiler gösterilir. Canlı sistemde burada eski sözleşmenin tüm sayfaları açılır.'
    },

    // Kira Sözleşmesi Oluştur
    guide:{
      title:'Kira sözleşmenizi adım adım hazırlayalım',
      text:'Her ekranda tek bir konu var. İstediğiniz yerde bırakın, sonra kaldığınız yerden devam edin.',
      skip:'Atla'
    },
    // The eight steps of the progress line and what the guide says about them.
    steps:[
      ['Taşınmaz','Kiraya verilecek taşınmazı seçersiniz.'],
      ['Taraflar','Kiracının ve varsa emlakçının bilgilerini yazarsınız.'],
      ['Sözleşme bilgileri','Başlangıç, süre, kira, ödeme günü ve depozito.'],
      ['Taşınmaz durumu','Eşyalı mı, içinde neler var?'],
      ['Şartlar','Hazır şartlar gelir, isterseniz ekleme yaparsınız.'],
      ['Ödeme rakamları','Kim ne kadar öder, tabloda görürsünüz.'],
      ['Onaylar','Bilgileri kontrol edip onaylarsınız.'],
      ['Davet','Diğer tarafları telefon ya da e-postayla davet edersiniz.']
    ],
    features:{rooms:'Oda sayısı', size:'Brüt alan (m²)', baths:'Banyo sayısı', floor:'Bulunduğu kat', age:'Bina yaşı', heating:'Isıtma', lift:'Asansör', parking:'Otopark'},
    // From the requirements
    roleReminder:'Kira sözleşmesine {role} profili ile giriş yapıyorsunuz.',
    openProcess:{
      evsahibi:'Bu taşınmaz için devam eden bir sözleşme süreciniz var; devam etmeniz halinde önceki sözleşme süreciniz iptal edilecektir. Önceki sözleşme sürecinin iptal edilmesini onaylıyor musunuz?',
      emlakci:'Bu UAVT Adres Kodu için devam eden bir sözleşme süreci var. Devam etmeniz halinde Ev Sahibine bildirim gönderilecektir. Onaylıyor musunuz?'
    },
    checkNote:'Kiracıdan tahsil edilecek ödemelerde ve GarantiKiram tarafından sunulacak diğer tekliflerde, kira sözleşmenizde yukarıda belirttiğiniz bilgiler esas alınacaktır. Onaylamadan önce lütfen bilgilerin doğruluğunu kontrol ediniz.',
    // Ready terms of step 5. The texts wait for the legal team.
    terms:{kullanim:'Kullanım şekli', artis:'Kira artış hükümleri', kiraci:'Kiracının yükümlülükleri', evsahibi:'Ev Sahibinin yükümlülükleri'},
    termPending:'Bu şartın metni Hukuk ekibi tarafından hazırlanacaktır.',
    // From the requirements. The link is written by the real service.
    invitation:{
      kiraci:{
        evsahibi:'Ev Sahibiniz {name} sizi {place} adresindeki {purpose} için kira sözleşmesi imzalamaya davet etmektedir. Devam etmek istiyorsanız lütfen linke tıklayınız: {link}',
        emlakci:'{name}, {place} adresindeki {purpose} için sizi kira sözleşmesi imzalamaya davet etmektedir. Devam etmek istiyorsanız lütfen linke tıklayınız: {link}'
      },
      other:'{name}, {place} adresindeki {purpose} için sizi {role} olarak kira sözleşmesine davet etmektedir. Kiracı: {tenant}. Aylık kira: {rent}.{commission} Sözleşme no: {id}. Devam etmek istiyorsanız lütfen linke tıklayınız: {link}',
      commission:' Komisyon: {commission} + KDV, Kiracı öder.',
      link:'[kısa link]'
    },

    // The invitation page. From the requirements
    notice:'Bu kira sözleşmesi daveti, {name} tarafından kişisel bilgileriniz sisteme girilerek oluşturulmuştur. Daveti açtığınızda sözleşmenin taraflarını, kiraya verilen taşınmazın bilgilerini ve mali koşulları görüntüleyebilirsiniz. Davete yanıt vermek için 7 gününüz bulunmaktadır. Bu süreyi ek süre talebinde bulunarak en fazla 21 güne kadar uzatabilirsiniz. 21 gün içinde yanıt verilmemesi hâlinde bilgileriniz sistemden otomatik olarak silinecektir. Bilgileriniz, {kvkk} kapsamında yalnızca bu davetin yürütülmesi amacıyla işlenmekte ve saklanmaktadır.',
    // The part of the Ev Sahibi, as the approval of it says it.
    shares:{evsahibi:'tamamını', yari:'%50’sini'},
    refuse:{
      rejected:['Davetiyeyi reddetmek istiyor musunuz?','Sözleşme süreci kapanır ve daveti gönderen bilgilendirilir. Bu işlem geri alınamaz.','Reddet'],
      notMine:['Bu davet size ait değil mi?','Davetiye kapanır ve daveti gönderen bilgilendirilir. İletişim bilginiz 7 gün içinde silinir.','Bana ait değil']
    },
    answered:{
      rejected:['Davetiyeyi reddettiniz','Sözleşme süreci kapandı. Daveti gönderen bilgilendirildi.'],
      notMine:['Yanıtınız alındı','Davetiye kapandı. İletişim bilginiz 7 gün içinde silinir.'],
      correction:['Düzeltme talebiniz iletildi','Yanıt geldiğinde size bildirim gönderilir. Kabul edilirse sözleşme yeniden onayınıza gelir.'],
      approved:['Onayınız alındı','Bu davetiyeyi onayladınız. Süreci hesabınızdan izleyebilirsiniz.'],
      cancelled:['Bu davetiye kapandı','Sözleşme süreci sona erdi. Sorunuz varsa daveti gönderenle görüşün.'],
      gone:['Davetiye bulunamadı','Bağlantıyı mesajdaki haliyle açtığınızdan emin olun.']
    },

    insuranceBanner:'Size özel GarantiKiram Sigorta teklifleri',
    ownerPays:'Ev Sahibi kartla ödeme yapmaz. Tutarlar IBAN’ınıza aktarılır.',

    // Hesabım
    menu:{
      '':['Genel Bakış','ev'],
      sozlesmeler:['Kira Sözleşmelerim','page'],
      odemeler:['Kira Ödemelerim','hesap'],
      kartlar:['Ödeme Yöntemlerim','card'],
      mulkler:['Mülklerim','anahtar'],
      portfoy:['Portföyüm','anahtar'],
      komisyonlar:['Komisyonlarım','hesap'],
      bildirimler:['Bildirimlerim','bell'],
      bilgiler:['Hesap Bilgilerim','user'],
      policeler:['Poliçelerim','shield'],
      izinler:['İletişim İzinlerim','tick'],
      onaylar:['GarantiKiram Sözleşmelerim','page']
    },
    // The sections of each profile. The first ones are always on screen, the others open below.
    menus:{
      kiraci:[['','sozlesmeler','odemeler','bildirimler'],['kartlar','bilgiler','policeler','izinler','onaylar']],
      evsahibi:[['','sozlesmeler','odemeler','mulkler'],['bildirimler','bilgiler','policeler','izinler','onaylar']],
      emlakci:[['','sozlesmeler','portfoy','komisyonlar'],['bildirimler','kartlar','bilgiler','izinler','onaylar']],
      // Before the first profile is finished.
      none:[['','bilgiler','bildirimler'],['izinler','onaylar']]
    },
    companyDetails:'Şirket Bilgilerim',
    start:{
      button:'Kira Sözleşmesi Oluştur',
      evsahibi:['Kira sözleşmesi','Yeni bir sözleşme hazırlayın ya da mevcut sözleşmenizi GarantiKiram’a taşıyın.'],
      emlakci:['Yeni kira sözleşmesi','Bilgileri siz girersiniz, diğer taraflar davetiyeyle katılır.'],
      kiraci:['Kirada mı oturuyorsunuz?','Mevcut kira sözleşmenizi GarantiKiram’a taşıyın, kiranızı kartla ödeyin.'],
      none:['Kira sözleşmesi','']
    },
    transfers:{open:'Taşıma talepleri', contracts:'Kira sözleşmeleri'},
    empty:{
      contracts:{
        kiraci:['Henüz kira sözleşmeniz yok','Ev Sahibi ya da Emlakçı sizi davet ettiğinde davetiyeniz burada görünür. Mevcut sözleşmenizi siz de taşıyabilirsiniz.'],
        evsahibi:['Henüz kira sözleşmeniz yok','İlk sözleşmenizi birkaç adımda oluşturabilirsiniz.'],
        emlakci:['Henüz kira sözleşmeniz yok','Yetkili olduğunuz bir taşınmaz için sözleşme başlatabilirsiniz.'],
        none:['Henüz kira sözleşmeniz yok','Profilinizi tamamladığınızda sözleşmeleriniz burada görünür.']
      },
      payments:['Henüz ödeme yok','İlk ödeme yapıldığında kayıtlar burada görünür.'],
      cards:['Kayıtlı kartınız yok','Kartınızı şimdi ya da ilk ödeme sırasında ekleyebilirsiniz.'],
      properties:['Kayıtlı mülkünüz yok','Kira sözleşmesi oluşturmak için önce mülkünüzü ekleyin.'],
      portfolio:['Portföyünüz boş','Taşınmazı ekleyin, Ev Sahibinden yetki isteyelim.'],
      commissions:['Henüz komisyon kaydı yok','Taraf olduğunuz sözleşmenin ilk ödemesi yapıldığında komisyonunuz burada görünür.'],
      invitations:['Bekleyen davetiyeniz yok','Biri sizi bir kira sözleşmesine davet ettiğinde davetiyeniz burada görünür.'],
      notices:['Bildiriminiz yok','Sözleşmelerinizle ilgili gelişmeler burada görünür.'],
      policies:['Kayıtlı poliçeniz yok','GarantiKiram’da tamamlanan bir kira sözleşmeniz olduğunda poliçeleriniz burada görünür.']
    },
    // What comes with a contract, by role, and what is bought from the insurance company. Cover
    // limits and claim rules are not settled yet, so nothing is said about them.
    insurance:{
      included:{
        evsahibi:[
          ['Kira Güvence Sigortası','GarantiKiram’da yapılan her kira sözleşmesinde Ev Sahibi için düzenlenir.'],
          ['Hukuki Koruma Sigortası','GarantiKiram’da yapılan her kira sözleşmesinde Ev Sahibi için düzenlenir.']
        ],
        kiraci:[['Kira Ödeyen Ferdi Kaza Sigortası','Bireysel Kiracı için düzenlenir ve kişiye özeldir.']]
      },
      optional:[['DASK','Zorunlu deprem sigortası'],['Konut Sigortası','Ev Sahibi için konut, Kiracı için eşya']],
      // The optional step before the payment is approved. What is included has no price there.
      step:['Kira Güvence Sigortası ve Hukuki Koruma Sigortası (Ev Sahibi)','Kira Ödeyen Ferdi Kaza Sigortası (bireysel Kiracı)'],
      includedTitle:'Pakete dahil', optionalTitle:'İsteğe bağlı',
      paid:'Primlerini GarantiKiram öder, sizden ödeme alınmaz.',
      own:'Bedelini sigorta şirketinin kendi sayfasında ödersiniz. GarantiKiram ödemelerinize eklenmez.',
      // From the requirements
      company:'Kira Ödeyen Ferdi Kaza Sigortası kişiye özeldir; şirketler bu sigortadan yararlanamaz.'
    },
    // From the requirements
    cardsText:'Buradaki kart bilgileriniz kira sözleşmesi kapsamında yapılması gereken ödemeler (depozito, ilk kira, aylık kira ve seçildiyse GarantiKiram Hak Edişi) için kullanılacaktır.',
    cardsTextAgent:'Buradaki kartlarınız GarantiKiram’a yapılacak ödemeler için kullanılır.',
    marketing:{
      text:'Kampanya ve tanıtım mesajları için izinlerinizi buradan açıp kapatabilirsiniz.',
      note:'Sözleşme, davetiye ve ödeme bildirimleri işlem mesajıdır. İzinleriniz kapalı olsa da gelmeye devam eder.',
      phone:['Cep telefonu','SMS ve arama'], email:['E-posta','E-posta mesajları']
    },
    notices:{
      invited:['invitation','{name} sizi kira sözleşmesine davet etti.'],
      moveInvited:['invitation','{name} mevcut kira sözleşmenizi GarantiKiram’a taşımak istiyor.'],
      // From the requirements
      moveOwnerApproved:['message','Ev sahibiniz sözleşmenizin GarantiKiram’a taşınmasını onayladı. Kart ve ödeme onaylarınızı tamamlayarak süreci başlatın.'],
      moveTenantApproved:['message','Kiracınız taşıma talebini onayladı. Kart ve ödeme onayları bekleniyor.'],
      moveCorrection:['alert','{name} taşıma talebinde düzeltme istedi.'],
      moveRejected:['alert','{name} taşıma talebini reddetti. Gerekçe: {text}'],
      moveStopped:['alert','{name} taşıma talebini geri çekti. Kira sözleşmeniz geçerliliğini korur.'],
      moveExpired:['alert','Taşıma talebiniz yanıtsız kaldı. Kira sözleşmeniz geçerliliğini korur.'],
      moveActive:['message','Düzenli ödeme onaylandı. Taşınan kira sözleşmesi aktif.'],
      ownerFirst:['alert','Taşıma talebiniz Ev Sahibinin talebiyle kapandı.'],
      approved:['message','{name} sözleşmeyi onayladı.'],
      allApproved:['message','Tüm taraflar sözleşmeyi onayladı. Sıra ilk ödemede.'],
      paid:['message','İlk ödeme yapıldı. Kira sözleşmeniz hazır.'],
      rejected:['alert','{name} davetiyeyi reddetti. Süreç kapandı.'],
      notMine:['alert','{name} davetiyenin kendisine ait olmadığını bildirdi. Süreç kapandı.'],
      correctionAsked:['alert','{name} düzeltme istedi: {field}.'],
      corrected:['alert','Düzeltme kabul edildi: {field}. Sözleşme yeniden onay bekliyor.'],
      notCorrected:['alert','Düzeltme kabul edilmedi: {field}. Gönderilen bilgiler geçerli.'],
      extensionAsked:['alert','{name} yanıt için ek süre istedi.'],
      extended:['message','Ek süre talebiniz kabul edildi.'],
      notExtended:['alert','Ek süre talebiniz kabul edilmedi.'],
      expired:['alert','Davetiyenin süresi doldu.'],
      stopped:['alert','{name} sözleşme sürecini iptal etti.'],
      replaced:['alert','Ev Sahibi aynı taşınmaz için başka bir sözleşmeyle devam ediyor. Süreç kapandı.'],
      authorised:['message','Ev Sahibi kiralama yetkisi verdi.'],
      notAuthorised:['alert','Kiralama yetkiniz kapatıldı.']
    },
    noticeGroups:{invitation:'Davetiyeler', alert:'Uyarılar', message:'Mesajlar'},
    authority:{authorised:['Yetki var','done'], asked:['Yetki bekleniyor','waiting'], refused:['Yetki yok','stopped']},

    // The printed contract
    document:{
      sample:'Bu belge örnektir, hukuki geçerliliği yoktur.',
      title:'Kira Sözleşmesi',
      barcode:'GK Sözleşme Barkod Numarası',
      // From the requirements
      noDeposit:'Depozito alınmamıştır.',
      footer:'Bu belge GarantiKiram önizlemesinde örnek bilgilerle hazırlanmıştır.'
    }
  };
})(typeof window !== 'undefined' ? window.GK : module.exports);
