// Texts of the membership, sign-in, welcome and profile pages. System messages are in messages.js.
// "Draft" marks copy that waits for the client.
(function (scope) {
  scope.account = {
    // Other ways in. The pages behind them belong to the services, so they are only announced.
    providers: {
      garanti: {
        name:'Garanti BBVA',
        button:['Garanti BBVA ile devam et','Bilgileriniz bankanızdan gelsin'],
        heading:'Garanti BBVA’ya yönlendirileceksiniz',
        steps:[
          ['Garanti BBVA’da giriş yapın','Müşteri bilgilerinizi yalnızca bankanın kendi sayfasına girersiniz. GarantiKiram şifrenizi görmez.'],
          ['Bilgi paylaşımını onaylayın','Onayı bankanın ekranında verirsiniz.'],
          ['GarantiKiram’a dönün','Yeni üyeyseniz bilgileriniz hazır gelir, üyeyseniz giriş yaparsınız.']
        ],
        preview:'Bu bir önizlemedir. Garanti BBVA’nın giriş sayfası burada açılmaz, banka bilgisi istenmez. Devam ettiğinizde banka girişi tamamlanmış sayılır.',
        received:'Garanti BBVA’dan alınacak bilgiler',
        receivedText:'Üyeliğiniz bu bilgilerle oluşturulur. Kart ve hesap bilgileriniz GarantiKiram’a gelmez.',
        // Draft
        match:'Garanti BBVA’dan gelen bilgiler GarantiKiram’da doğrulanmış bir hesaba ait. Hesapları eşleştirmek için GarantiKiram şifrenizi yazın.',
        matchApproval:'Hesabımın Garanti BBVA ile eşleştirilmesini onaylıyorum. Sonraki girişlerimi Garanti BBVA ile yaparım. Eşleştirmeyi Hesabım’dan kaldırabilirim.'
      },
      google: {
        name:'Google',
        button:['Google ile devam et'],
        heading:'Google’a yönlendirileceksiniz',
        steps:[
          ['Google hesabınızı seçin','Şifrenizi yalnızca Google’ın kendi sayfasına girersiniz. GarantiKiram şifrenizi görmez.'],
          ['GarantiKiram’a dönün','Yeni üyeyseniz adınız ve e-posta adresiniz hazır gelir, üyeyseniz giriş yaparsınız.']
        ],
        preview:'Bu bir önizlemedir. Google’ın giriş sayfası burada açılmaz, hesap bilgisi istenmez. Devam ettiğinizde giriş tamamlanmış sayılır.',
        received:'Google’dan alınan bilgiler',
        receivedText:'E-posta adresiniz Google’da doğrulandığı için kod gönderilmez.',
        match:'Bu Google hesabının e-posta adresi GarantiKiram’da doğrulanmış bir hesaba ait. Hesaplar otomatik birleştirilmez. Eşleştirmek için GarantiKiram şifrenizi yazın.',
        matchApproval:'Google hesabımın GarantiKiram hesabımla eşleştirilmesini onaylıyorum. Bundan sonra Google ile giriş yapabilirim. Bağlantıyı Hesabım’dan kaldırabilirim.'
      },
      apple: {
        name:'Apple',
        button:['Apple ile devam et'],
        heading:'Apple’a yönlendirileceksiniz',
        steps:[
          ['Apple hesabınızla onay verin','Şifrenizi yalnızca Apple’ın kendi ekranına girersiniz. GarantiKiram şifrenizi görmez.'],
          ['GarantiKiram’a dönün','Yeni üyeyseniz adınız ve e-posta adresiniz hazır gelir, üyeyseniz giriş yaparsınız.']
        ],
        preview:'Bu bir önizlemedir. Apple’ın giriş ekranı burada açılmaz, hesap bilgisi istenmez. Devam ettiğinizde giriş tamamlanmış sayılır.',
        received:'Apple’dan alınan bilgiler',
        receivedText:'Apple’da e-postanızı gizlediyseniz yönlendirme adresi gelir. Adres doğrulandığı için kod gönderilmez.',
        match:'Bu Apple hesabının e-posta adresi GarantiKiram’da doğrulanmış bir hesaba ait. Hesaplar otomatik birleştirilmez. Eşleştirmek için GarantiKiram şifrenizi yazın.',
        matchApproval:'Apple hesabımın GarantiKiram hesabımla eşleştirilmesini onaylıyorum. Bundan sonra Apple ile giriş yapabilirim. Bağlantıyı Hesabım’dan kaldırabilirim.'
      }
    },

    // Draft
    cardNote:'Herhangi bir bankanın kredi kartı olabilir. Kart bilgisi istemiyoruz.',
    // Draft
    cardApplied:'Talebiniz Garanti BBVA’ya iletilmek üzere kaydedildi. Banka sizinle ayrıca iletişime geçer. Bu sırada GarantiKiram’ı kullanmaya devam edebilirsiniz.',
    // Draft
    cardOnlyTenant:'Kart yalnızca Kiracının ödemesi için gerekir. Ev Sahibi ve Emlakçı kartla ödeme yapmaz, IBAN verir.',

    // Draft. The pitch of each role is its banner text in roles.js.
    welcome: {
      greeting:'Merhaba',
      otherRoles:'Rolünüz farklı mı?',
      film:'Tanıtım filmi hazırlanıyor.',
      campaign:['Garanti BBVA kampanyaları','Garanti BBVA’nın GarantiKiram üyelerine sunacağı kampanyalar bu alanda yer alacak.'],
      cards:[
        ['page','Adım adım görün','Üyelikten ilk ödemeye kadar beş adım.','{role}/#nasil-calisir'],
        ['hesap','Tutarı hesaplayın','Kirayı yazın, ödemelerin dökümünü görün.','{role}/#ucretler'],
        ['shield','Aklınıza takılanlar','Sözleşme, ödeme ve güvence hakkında yanıtlar.','sss/']
      ],
      complete:'Profilinizi tamamlayın',
      completeText:'Birkaç kısa adım. İstediğiniz yerde bırakıp sonra devam edebilirsiniz.',
      skip:'Şimdilik atla',
      // For a role whose profile is finished: what comes next, the button and its page.
      next:{
        kiraci:['Kiracı profiliniz hazır. Ev Sahibi ya da Emlakçı sizi davet ettiğinde davetiyeniz hesabınızda görünür.','Davetiyelerinizi görün','hesabim/'],
        emlakci:['Emlakçı profiliniz hazır. Artık kira sözleşmesi başlatabilirsiniz.','Kira Sözleşmesi Oluştur','hesabim/'],
        evsahibi:['Ev Sahibi profiliniz hazır. Artık kira sözleşmesi başlatabilirsiniz.','Kira Sözleşmesi Oluştur','hesabim/']
      },
      toAccount:'Hesabıma git',
      // For a role without a profile, when another profile is finished.
      another:['{name} profiliniz henüz yok. İsterseniz onu da ekleyebilirsiniz.','{name} profili oluştur']
    },
    // Draft
    skip: {
      title:'Profilinizi sonra tamamlayabilirsiniz',
      text:'Siteyi gezebilir, ücretleri hesaplayabilirsiniz. Kira sözleşmesi başlatmak için profilinizin tamamlanmış olması gerekir.',
      go:'Atla, sonra tamamlarım',
      stay:'Profilime devam et'
    },

    // Steps of a profile. "Draft" applies to the notes, the fields come from the requirements.
    profile: {
      kiraci:'Davetiyelerinizi yanıtlayın, kiranızı kredi kartıyla ödeyin.',
      emlakci:'Kira sözleşmesi başlatın, portföyünüzü ve komisyonunuzu izleyin.',
      evsahibi:'Mülkünüzü ekleyin, kira sözleşmesi oluşturup Kiracınızı davet edin.',
      done:{
        kiraci:'Ev Sahibi ya da Emlakçı sizi kira sözleşmesine davet ettiğinde davetiyeniz hesabınızda görünür.',
        emlakci:'Artık kira sözleşmesi başlatabilirsiniz.',
        evsahibi:'Artık kira sözleşmesi başlatabilirsiniz.'
      },
      edevlet:{
        title:'e-Devlet’e yönlendirileceksiniz',
        text:'Canlı sistemde bu adımda resmi e-Devlet Kapısı açılır. GarantiKiram e-Devlet şifrenizi görmez.',
        preview:'Bu bir önizlemedir. e-Devlet sayfası açılmaz, kimlik bilgisi istenmez. Devam ettiğinizde doğrulama tamamlanmış sayılır ve örnek bilgiler gelir.',
        go:'Doğrulamayı tamamla',
        back:'Vazgeç'
      },
      declaration:'Portföyümdeki taşınmazlar için Türkiye Borçlar Kanunu m.520’ye uygun şekilde yetki aldığımı beyan ederim. Yetki kontrolüm için gerektiğinde e-Devlet üzerinden kontrol yapılmasına açık rıza veriyorum.'
    },

    // The site was left open. Draft
    session:{
      warning:['Oturumunuz açık kalsın mı?','Bir süredir işlem yapmadınız. Devam etmezseniz {left} saniye sonra şifreniz yeniden istenecek.','Devam et'],
      locked:['Devam etmek için şifrenizi girin','Bir süredir işlem yapmadığınız için ekranı kapattık. Bilgileriniz duruyor, kaldığınız yerden devam edersiniz.','Devam et'],
      // For a member who joined with another account and has no password.
      provider:['Devam etmek için yeniden giriş yapın','{name} ile giriş yapın'],
      leave:'Güvenli çıkış'
    },
    unlink:{
      button:'Bağlantıyı kaldır',
      title:'{name} bağlantısı kaldırılsın mı?',
      text:'Sonraki girişlerinizi cep telefonunuz ya da e-posta adresiniz ve GarantiKiram şifrenizle yaparsınız.',
      setPassword:'Şifre belirle',
      back:'Vazgeç'
    },
    // Until the rental contract steps exist. Draft
    contractSoon:{
      title:'Kira sözleşmesi adımları hazırlanıyor',
      text:'Profiliniz hazır. Kira sözleşmesi oluşturma, davet ve ödeme adımları bir sonraki önizlemede açılıyor.'
    }
  };
})(typeof window !== 'undefined' ? window.GK : module.exports);
