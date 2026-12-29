// Frequently asked questions, by topic. "role" and "place": also on the page of that role, under
// "Aklınıza takılanlar", in that order. Those are the client's wording, as are the ones marked
// "client". The other answers are drafts. Values in braces come from config.js and fees.js.
(function (scope) {
  scope.faq = [
    ['Kira sözleşmesi',[
      // client
      { q:'Kira sözleşmem nasıl oluşturulur?',
        a:'Sözleşmeyi Mülk Sahibi ya da Emlakçı GarantiKiram’da oluşturur; tüm taraflar onaylayıp ilk ödeme tamamlanınca GK Sözleşme Barkod Numaralı sözleşme PDF’i taraflara gönderilir.' },
      { q:'Sözleşmeyi ben başlatabilir miyim?', role:'kiraci', place:1,
        a:'Yeni bir ev tutuyorsanız sözleşmeyi Mülk Sahibiniz ya da Emlakçınız başlatır. Oturduğunuz evin sözleşmesini taşımak istiyorsanız siz de Mülk Sahibiniz de başlatabilir.' },
      { q:'Sözleşmeyi e-Devlet’te mi onaylıyoruz?',
        a:'Hayır. Kira sözleşmesi GarantiKiram’da onaylanır.' },
      { q:'Davetiye nasıl gönderilir?',
        a:'SMS, WhatsApp, e-posta ya da Telegram ile gönderebilirsiniz. Göndermeden önce mesajın önizlemesini görürsünüz.' },
      { q:'Emlakçıyla çalışmak zorunda mıyım?', role:'evsahibi', place:2,
        a:'Hayır. Sözleşmeyi kendiniz hazırlayabilir ya da bir Emlakçıya yetki verebilirsiniz.' },
      { q:'Emlakçıya verdiğim yetkiyi geri alabilir miyim?', role:'evsahibi', place:3,
        a:'Evet, istediğiniz an. Mülklerim sayfasından geri alırsınız.' }
    ]],
    ['Ödeme ve ücretler',[
      { q:'Her ay yeniden ödeme yapmam gerekir mi?',
        a:'Hayır. İlk ödemeden sonra aylık kiranız, sözleşmedeki ödeme gününde kayıtlı kredi kartınızdan otomatik çekilir.' },
      { q:'Kredi kartım yoksa GarantiKiram’ı kullanabilir miyim?',
        a:'Kredi kartı yalnızca Kiracı için zorunludur ve herhangi bir bankanın kartı olabilir. Mülk Sahibi ve Emlakçı kartla ödeme yapmaz, IBAN verir.' },
      { q:'GarantiKiram Hak Edişi ne demek?', role:'kiraci', place:3,
        a:'Bizim hizmet bedelimiz. Depozitonun ve kiranın {serviceRate}’i + KDV’dir; Emlakçı komisyonundan alınmaz. Siz, Mülk Sahibiniz ya da yarı yarıya ikiniz ödeyebilirsiniz.' },
      // client
      { q:'GarantiKiram Hak Edişini kim öder?',
        a:'Sözleşmeyi oluşturan; Mülk Sahibi, Kiracı ya da %50 - %50 seçeneklerinden birini seçer. Seçim depozitoya ve tüm kira ödemelerine uygulanır.' },
      { q:'Kartımdan çekim yapılamazsa ne olur?', role:'kiraci', place:4,
        a:'Hemen telaşlanmayın. 3 gün boyunca, günde 2 kez yeniden deneriz; size de Mülk Sahibinize de haber veririz. Yine olmazsa kiranız gecikmiş sayılır ve otomatik çekim durur.' },
      { q:'Garanti BBVA’da hesabım olması şart mı?', role:'evsahibi', place:1,
        a:'Hayır. Adınıza kayıtlı bir IBAN yeterli, bankası fark etmez.' },
      // client
      { q:'Kart bilgilerim nerede saklanır?',
        a:'Kartınız GarantiPay altyapısında saklanır. GarantiKiram kart numaranızı görmez; yalnızca maskeli kart bilgisi gösterilir.' }
    ]],
    ['Depozito ve sigorta',[
      { q:'Depozitom kime gidiyor?', role:'kiraci', place:2,
        a:'Doğrudan Mülk Sahibinizin hesabına, “depozito” açıklamasıyla. Evden çıkarken iadesini de Mülk Sahibinizden istersiniz.' },
      { q:'Depozitoyu kim iade eder?',
        a:'İade Kiracı ile Mülk Sahibi arasındadır. Depozito Mülk Sahibinin hesabında durur, GarantiKiram iadeye aracılık etmez.' },
      { q:'Sigorta yaptırmak zorunda mıyım?',
        a:'Hayır. Kira Güvence ve Hukuki Koruma sigortaları Mülk Sahibi için pakete dahildir, primlerini GarantiKiram öder. Yalnızca DASK ve Konut sigortası isteğe bağlıdır; isterseniz GarantiKiramsigorta.com.tr’de alırsınız.' }
    ]],
    ['Yenileme ve ayrılma',[
      { q:'Hizmetim nasıl yenilenir?', role:'kiraci', place:5,
        a:'Kendiliğinden yenilenmez, önce size sorarız. Süreniz dolmadan 45 gün önce devam etmek isteyip istemediğinizi sorarız. “Hayır” derseniz ya da yanıt vermezseniz hizmet, süre sonunda biter. Kira sözleşmeniz devam eder; kiranızı Mülk Sahibinize doğrudan ödersiniz.' },
      { q:'İstediğim zaman ayrılabilir miyim?', role:'kiraci', place:6,
        a:'Evet. Talebiniz alındığı anda işleme konulur, kartınızdan kira çekimi hemen durur. GarantiKiram üzerinden yapılan Kira Güvence ve Kira Ödeyen Ferdi Kaza sigortaları da o tarihte sona erer. Kira sözleşmeniz devam eder; sonraki kiralarınızı Mülk Sahibinize doğrudan ödersiniz.' },
      { q:'Vazgeçersem ne olur?', role:'evsahibi', place:4,
        a:'Hak Edişin tamamını Kiracınız ödüyorsa, o ilk ödemeyi yapana kadar vazgeçebilirsiniz. Hak Edişte sizin de payınız varsa sözleşmeyi onayladıktan sonra Kiracınızın onayı gerekir. İlk ödemeden sonra tek başınıza çekilemezsiniz. Payınız varsa süre dolmadan 45 gün önce devam etmek isteyip istemediğinizi sorarız.' },
      { q:'Kiracım GarantiKiram’dan ayrılırsa ne olur?', role:'evsahibi', place:5,
        a:'Size hemen haber veririz. Kartla tahsilat hemen durur, Kira Güvence Sigortanız da sona erer. Kira sözleşmeniz devam eder; Kiracınız kirayı size doğrudan öder.' }
    ]],
    ['Emlakçılar için',[
      { q:'Komisyon faturasını kime keserim?', role:'emlakci', place:1,
        a:'Kiracıya. Faturayı siz keser, GarantiKiram’a yüklersiniz. Komisyonunuz, fatura görüldükten sonra aktarılır.' },
      { q:'Komisyonun üst sınırı var mı?', role:'emlakci', place:2,
        a:'Evet, en fazla bir aylık kira + KDV. Daha düşük bir tutar da girebilirsiniz.' },
      { q:'Mülk Sahibi henüz üye değilse?', role:'emlakci', place:3,
        a:'Sorun değil. Davetinizi açar, üye olur, profilini oluşturur ve yetkiyi onaylar.' },
      { q:'Mülk Sahibi başka Emlakçılara da yetki verebilir mi?', role:'emlakci', place:4,
        a:'Evet. Ama komisyon yalnızca sözleşmede adı geçen Emlakçıya ödenir.' },
      { q:'Emlakçı komisyonundan kesinti yapılır mı?',
        a:'Hayır. Emlakçı komisyonundan GarantiKiram Hak Edişi alınmaz, panel kullanımı da ücretsizdir. Faturanız doğrulanınca komisyonunuz KDV dahil hesabınıza aktarılır.' },
      { q:'Kiralama yetkisini nasıl alırım?',
        a:'Taşınmazı portföyünüze ekleyip Mülk Sahibine yetki talebi gönderirsiniz. Mülk Sahibi onaylayınca yetki o taşınmaz için tanımlanır ve sözleşmeyi başlatabilirsiniz.' }
    ]]
  ];
})(typeof window !== 'undefined' ? window.GK : module.exports);
