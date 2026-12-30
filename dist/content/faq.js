// Frequently asked questions. roleQuestions has the questions of each role in the client's order and
// wording. They are on the landing, on the page of the role and in the full list, always from here.
// topic: where a question stands in the full list. pending: the answer waits for a confirmation and
// may still change, nothing on the site shows it. link: these words become a link when the named
// value in config.js is filled. Values in braces come from config.js and fees.js.
(function (scope) {
  scope.roleQuestions = {
    kiraci:[
      { q:'Kiramı hangi kartlarla ödeyebilirim?', topic:'odeme',
        a:'Kiranızı, adınıza düzenlenmiş, Garanti BBVA veya diğer banka kredi kartlarıyla ödeyebilirsiniz. Ödemeler esnasında adınıza düzenlenmiş ek kartınızı da kullanabilirsiniz. Kiracı bir şirketse kartın şirket adına düzenlenmiş olması gerekir. Banka kartınızı ise yalnızca kredi kartlarınızdan sonra kullanılacak ikincil kart olarak ekleyebilirsiniz.' },
      { q:'Kiramı başkasının kartıyla ödeyebilir miyim?', topic:'odeme', pending:true,
        a:'Kiranızı yalnızca adınıza düzenlenmiş bir kartla ödeyebilirsiniz; eşinizin ya da bir yakınınızın kartı kullanılamaz. Bu kural, izinsiz kart kullanımını önler, sizi ve kart sahibini olası itirazlardan korur. Bir yakınınızın hesabından adınıza düzenlenmiş ek kartınız varsa bu kartı kullanabilirsiniz. Kiracı bir şirketse kartın şirket adına düzenlenmiş olması gerekir.' },
      { q:'GarantiKiram kart bilgilerimi görebilir mi, bilgilerim nerede saklanır?', topic:'odeme',
        a:'Kart numaranız GarantiKiram tarafından görüntülenemez, yalnızca maskelenmiş kart bilgisi gösterilir. Kartınız, GarantiPay’in güvenli sayfasında tanımlanır ve bilgileriniz bu altyapıda saklanır.' },
      { q:'Kart limitimden yıllık kiranın tamamı mı bloke edilir?', topic:'odeme',
        a:'Kart limitinizden yalnızca o ay ödeyeceğiniz tutar kullanılır; gelecek ayların kiraları için bloke konulmaz.' },
      { q:'İlk ödemede hangi tutarları öderim?', topic:'odeme',
        a:'İlk ödemenizde ilk ay kirası ile GarantiKiram Hak Edişinden size düşen pay tahsil edilir. Varsa depozito ve Emlakçı komisyonu (+ KDV) da bu ödemeye eklenir. Ödemeyi onaylamadan önce tüm tutarları, ödeme ön bilgilendirme formunda ayrı kalemler şeklinde görebilirsiniz.' },
      { q:'Mevcut kira sözleşmemi GarantiKiram’a taşıyabilir miyim?', topic:'sozlesme',
        a:'Evet, taşıyabilirsiniz. Taşımayı siz ya da Mülk Sahibiniz başlatabilir. Taşımanın geçerli olabilmesi için iki tarafın da GarantiKiram Kullanıcısı olması ve onay vermesi gerekir. Yeniden depozito ya da Emlakçı komisyonu ödemezsiniz. İlk kiranız, sözleşmenizdeki kira ödeme gününde kartınızdan çekilir.' },
      { q:'Dükkan ya da ofis kiramı GarantiKiram ile ödeyebilir miyim?', topic:'odeme',
        a:'Evet, dükkan, ofis ve diğer iş yeri kiralarınızı GarantiKiram ile ödeyebilirsiniz. Kiracı, gerçek kişi ya da şirket olabilir; şirketse kartın şirket adına düzenlenmiş olması gerekir.' },
      { q:'Kiram her ay otomatik mi çekilir?', topic:'odeme',
        a:'Evet, kiranız sözleşmenizde belirlenen günde kayıtlı kartınızdan otomatik olarak çekilir. Bunun için düzenli ödeme talimatı vermeniz yeterlidir. Ödemelerinizi “Kira Ödemelerim” sayfasından takip edebilirsiniz.' },
      { q:'Kartımın limiti yetersizse ne olur?', topic:'odeme', pending:true,
        a:'Kiranız önce birincil kartınızdan çekilir. Limitiniz yetersizse bu karttan kısmi ödeme alınır. Kalan tutar, belirlediğiniz sırayla ikincil kartlarınızdan otomatik olarak tamamlanır. Dilerseniz her karttan çekilecek tutarı kendiniz belirleyebilirsiniz. Ödeme yine tamamlanamazsa tahsilat, 3 gün boyunca günde 2 kez yeniden denenir. Bu süreçte size ve Mülk Sahibinize bilgi verilir. Sürenin sonunda ödeme alınamamışsa kiranız gecikmiş sayılır ve otomatik tahsilat durdurulur.' },
      { q:'Kredi kartım yoksa ne yapabilirim?', topic:'odeme', link:['bu linkten','cardApplication'],
        a:'Üye olup Kiracı profilinizi oluşturabilirsiniz; ancak ödeme adımında adınıza düzenlenmiş bir kredi kartı gerekir. Dilerseniz bu linkten Garanti BBVA kredi kartı başvurusunda bulunabilirsiniz. Başvurunuz Banka tarafından değerlendirilecektir.' }
    ],
    emlakci:[
      { q:'GarantiKiram’ı kullanmak için ücret öder miyim?', topic:'emlakci',
        a:'Emlakçılardan üyelik ya da kullanım ücreti alınmaz.' },
      { q:'Komisyonumdan kesinti yapılır mı?', topic:'emlakci',
        a:'Komisyonunuz size kesintisiz aktarılır. GarantiKiram Hak Edişi, Emlakçı komisyonu üzerinden hesaplanmaz.' },
      { q:'Komisyonumu kim öder, üst sınırı nedir?', topic:'emlakci',
        a:'Komisyonunuzun tamamını Kiracı öder ve tutar, ilk ödemeyle birlikte kredi kartından tahsil edilir. Üst sınır, bir aylık kira + KDV’dir; dilerseniz daha düşük bir tutar belirleyebilirsiniz.' },
      { q:'Komisyon faturasını kime ve ne zaman kesmeliyim?', topic:'emlakci', pending:true,
        a:'Faturanızı Kiracı adına kesip ödeme tamamlandıktan sonra 7 gün içinde GarantiKiram’a yüklemeniz gerekir. Faturanızı ne kadar erken yüklerseniz komisyonunuzu o kadar erken alırsınız.' },
      { q:'Komisyonum hesabıma ne zaman geçer?', topic:'emlakci',
        a:'Komisyonunuz, faturanız onaylandığı anda hesabınıza aktarılır.' },
      { q:'Kiracı kirasını ödemezse sorumluluğum doğar mı?', topic:'emlakci',
        a:'Kirayı ödeme yükümlülüğü Kiracıya aittir; ödenmeyen kiradan siz sorumlu olmazsınız.' },
      { q:'Emlakçı olarak nasıl kayıt olurum, hangi bilgiler istenir?', topic:'emlakci',
        a:'Üye olduktan sonra Emlakçı profilinizi oluşturabilirsiniz. Kayıt sırasında şirket türünüz, unvanınız ve 7 haneli yetki belgesi numaranız istenir. Ardından vergi bilgilerinizi, işletme adresinizi ve şirketinize ait IBAN’ı girersiniz. Şirketiniz tüzel kişiyse MERSİS numaranızı da eklemeniz gerekir.' },
      { q:'Mülk Sahibinden kiralama yetkisini nasıl alırım?', topic:'emlakci',
        a:'Taşınmazı “Portföyüm” sayfasına ekleyip Mülk Sahibine yetki daveti gönderebilirsiniz. Mülk Sahibi daveti onayladığında yetkiniz tanımlanır. Mülk Sahibi dilerse sizi kendi “Mülklerim” sayfasından da yetkilendirebilir.' }
    ],
    evsahibi:[
      { q:'Kiram hesabıma ne zaman geçer?', topic:'odeme',
        a:'Kiranız, hafta sonu dahil, Kiracınızın kartından çekildiği günün ertesinde saat 00.01’de hesabınıza geçer.' },
      { q:'Kiram Garanti BBVA dışındaki bir hesaba yatabilir mi?', topic:'odeme',
        a:'Evet, adınıza kayıtlı olması koşuluyla farklı bir bankadaki hesabınızı da kullanabilirsiniz.' },
      { q:'Kiracım kirayı ödemezse ne olur?', topic:'odeme', pending:true,
        a:'Kiracınızın kayıtlı kartlarından tahsilat, 3 gün boyunca günde 2 kez yeniden denenir. Bu süreçte size ve Kiracınıza bilgi verilir. Ödeme hala alınamazsa kira gecikmiş sayılır. Bu durumda Kira Güvence Sigortanız kapsamında, poliçe koşulları çerçevesinde sigorta şirketine başvurabilirsiniz.' },
      { q:'GarantiKiram kiramı garanti ediyor mu?', topic:'guvence', pending:true,
        a:'Kiranızın düzenli tahsil edilmesini sağlayan süreç GarantiKiram tarafından yönetilir. Ödenmeyen kira ise GarantiKiram tarafından karşılanmaz. Bunun güvencesi, Kira Güvence Sigortası kapsamında, poliçe koşulları çerçevesinde sigorta şirketi tarafından sağlanır.' },
      { q:'Kira Güvence ve Hukuki Koruma sigortaları nedir?', topic:'guvence', pending:true,
        a:'Kira Güvence Sigortası, ödenmeyen kira alacağınızı güvence altına alır. Hukuki Koruma Sigortası ise tahliye davası gibi hukuki süreçlerin masrafları için güvence sağlar. Hukuki Koruma Sigortasının primi GarantiKiram tarafından ödenir. Her iki sigortanın kapsamı ve limitleri poliçenizde belirtilir.' },
      { q:'Mülkümü kiraya verirken kefil gerekir mi?', topic:'sozlesme',
        a:'GarantiKiram’da kefil aranmaz; kiranız, her ay Kiracınızın kredi kartından otomatik olarak çekilir.' },
      { q:'GarantiKiram Hak Edişi nedir ve kim öder?', topic:'odeme',
        a:'GarantiKiram Hak Edişi, sunulan hizmetin bedelidir. Depozito ve kira ödemeleri üzerinden {serviceRate} + KDV olarak hesaplanır. Bu bedeli Kiracı ya da Mülk Sahibi ödeyebilir; taraflar dilerse yarı yarıya paylaşabilir. Size düşen pay varsa hesabınıza aktarılan tutardan düşülür, ayrıca ödeme yapmanız gerekmez.' },
      { q:'GarantiKiram’ı kullanmak için kredi kartım olmalı mı?', topic:'odeme',
        a:'Kredi kartı yalnızca Kiracıdan istenir; sizin için adınıza kayıtlı bir IBAN yeterlidir.' },
      { q:'Mevcut Kiracımın sözleşmesini GarantiKiram’a taşıyabilir miyim?', topic:'sozlesme',
        a:'Evet, taşıyabilirsiniz. Taşımayı Kiracınız ya da siz başlatabilirsiniz. Taşımanın geçerli olabilmesi için iki tarafın da GarantiKiram Kullanıcısı olması ve onay vermesi gerekir. Mevcut sözleşmenizin PDF’ini yüklemeniz istenir. Yeniden depozito alınmaz. İlk kira, sözleşmenizdeki kira ödeme gününde Kiracınızın kartından çekilir.' },
      { q:'Emlakçıma nasıl yetki veririm?', topic:'sozlesme',
        a:'“Mülklerim” sayfasında mülkünüzün yanındaki “Emlakçıya Yetki Verin” butonuna basın. Ardından Emlakçınızı listeden seçebilir ya da davet gönderebilirsiniz. Aynı mülk için birden fazla Emlakçıya yetki verebilir, yetkiyi istediğiniz zaman geri alabilirsiniz.' }
    ]
  };

  // The rest of the full list. The questions of the roles stand after the first list of their topic
  // and before the second one. role: who the question is for. The answers are the client's where a
  // role is named or "client" is written above, the others are drafts.
  const topics = [
    ['sozlesme','Kira sözleşmesi',[
      // client
      { q:'Kira sözleşmem nasıl oluşturulur?',
        a:'Sözleşmeyi Mülk Sahibi ya da Emlakçı GarantiKiram’da oluşturur; tüm taraflar onaylayıp ilk ödeme tamamlanınca GK Sözleşme Barkod Numaralı sözleşme PDF’i taraflara gönderilir.' },
      { q:'Sözleşmeyi ben başlatabilir miyim?', role:'kiraci',
        a:'Yeni bir ev tutuyorsanız sözleşmeyi Mülk Sahibiniz ya da Emlakçınız başlatır. Oturduğunuz evin sözleşmesini taşımak istiyorsanız siz de Mülk Sahibiniz de başlatabilir.' },
      { q:'Sözleşmeyi e-Devlet’te mi onaylıyoruz?',
        a:'Hayır. Kira sözleşmesi GarantiKiram’da onaylanır.' },
      { q:'Davetiye nasıl gönderilir?',
        a:'SMS, WhatsApp, e-posta ya da Telegram ile gönderebilirsiniz. Göndermeden önce mesajın önizlemesini görürsünüz.' },
      { q:'Emlakçıyla çalışmak zorunda mıyım?', role:'evsahibi',
        a:'Sözleşmeyi kendiniz hazırlayabilir ya da bir Emlakçıya yetki verebilirsiniz.' }
    ]],
    ['odeme','Ödeme ve ücretler',[]],
    ['guvence','Depozito ve sigorta',[
      { q:'Depozitom kimin hesabına aktarılır?', role:'kiraci',
        a:'Depozitonuz, "depozito" açıklamasıyla doğrudan Mülk Sahibinizin hesabına aktarılır. Evden ayrılırken iadesini Mülk Sahibinizden talep edebilirsiniz.' },
      { q:'Depozitoyu kim iade eder?',
        a:'İade Kiracı ile Mülk Sahibi arasındadır. Depozito Mülk Sahibinin hesabında durur, GarantiKiram iadeye aracılık etmez.' },
      { q:'Sigorta yaptırmak zorunda mıyım?', link:['garantikiramsigorta.com','insuranceSite'],
        a:'Kira Güvence ve Hukuki Koruma sigortaları Mülk Sahibi adına düzenlenir. DASK ve Konut sigortalarınızı garantikiramsigorta.com üzerinden yaptırabilirsiniz.' }
    ]],
    ['yenileme','Yenileme ve ayrılma',[
      { q:'Hizmetim nasıl yenilenir?', role:'kiraci',
        a:'Hizmetiniz otomatik olarak yenilenmez. Süreniz dolmadan 45 gün önce devam etmek isteyip istemediğiniz sorulur. Onayınız olmadan hizmetiniz uzatılmaz ve süre bitiminde sona erer. Kira sözleşmeniz devam eder; kiranızı doğrudan Mülk Sahibinize ödersiniz.' },
      { q:'İstediğim zaman ayrılabilir miyim?', role:'kiraci',
        a:'Evet. Talebiniz alındığı anda işleme konulur, kartınızdan kira çekimi hemen durur. GarantiKiram üzerinden yapılan Kira Güvence ve Kira Ödeyen Ferdi Kaza sigortaları da o tarihte sona erer. Kira sözleşmeniz devam eder; sonraki kiralarınızı Mülk Sahibinize doğrudan ödersiniz.' },
      { q:'Vazgeçersem ne olur?', role:'evsahibi',
        a:'Hak Edişin tamamını Kiracınız ödüyorsa, o ilk ödemeyi yapana kadar vazgeçebilirsiniz. Hak Edişte sizin de payınız varsa sözleşmeyi onayladıktan sonra Kiracınızın onayı gerekir. İlk ödemeden sonra tek başınıza çekilemezsiniz. Payınız varsa süre dolmadan 45 gün önce devam etmek isteyip istemediğinizi sorarız.' },
      { q:'Kiracım GarantiKiram’dan ayrılırsa ne olur?', role:'evsahibi',
        a:'Size hemen haber veririz. Kartla tahsilat hemen durur, Kira Güvence Sigortanız da sona erer. Kira sözleşmeniz devam eder; Kiracınız kirayı size doğrudan öder.' }
    ]],
    ['emlakci','Emlakçılar için',[],[
      { q:'Mülk Sahibi henüz Üye değilse yetki alabilir miyim?', role:'emlakci',
        a:'Evet, Mülk Sahibi davetinizi açıp üye olduktan sonra profilini oluşturur ve yetkiyi onaylar.' },
      { q:'Mülk Sahibi başka Emlakçılara da yetki verebilir mi?', role:'emlakci',
        a:'Evet, ancak komisyon yalnızca sözleşmede adı geçen Emlakçıya ödenir.' }
    ]]
  ];
  const ofTopic = topic => Object.entries(scope.roleQuestions).flatMap(([role,items]) => items.filter(item => item.topic === topic).map(item => ({...item,role})));
  scope.faq = topics.map(([id,title,first,last = []]) => [title,[...first,...ofTopic(id),...last]]);
})(typeof window !== 'undefined' ? window.GK : module.exports);
