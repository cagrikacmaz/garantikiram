// Frequently asked questions. A question is also listed on the pages of the roles it names.
// The answers are drafts, except the ones marked "client", which are the client's own wording.
(function (scope) {
  scope.faq = [
    ['Kira sözleşmesi',[
      // client
      { q:'Kira sözleşmem nasıl oluşturulur?', roles:['evsahibi'],
        a:'Sözleşmeyi Ev Sahibi ya da Emlakçı GarantiKiram’da oluşturur; tüm taraflar onaylayıp ilk ödeme tamamlanınca GK Sözleşme Barkod Numaralı sözleşme PDF’i taraflara gönderilir.' },
      { q:'Kira sözleşmesini kim başlatabilir?', roles:['kiraci','emlakci'],
        a:'Yalnızca Ev Sahibi ya da Emlakçı başlatabilir. Kiracı gelen daveti inceler; onaylar, reddeder ya da düzeltme ister.' },
      { q:'Sözleşmeyi e-Devlet’te mi onaylıyoruz?', roles:['kiraci'],
        a:'Hayır. Kira sözleşmesi GarantiKiram’da onaylanır. e-Devlet, profil bilgilerinizi doğrulamak için kullanılır.' },
      { q:'Davetiye nasıl gönderilir?', roles:['evsahibi','emlakci'],
        a:'SMS, WhatsApp, e-posta ya da Telegram ile gönderebilirsiniz. Göndermeden önce mesajın önizlemesini görürsünüz.' }
    ]],
    ['Ödeme ve ücretler',[
      { q:'Her ay yeniden ödeme yapmam gerekir mi?', roles:['kiraci'],
        a:'Hayır. İlk ödemeden sonra aylık kiranız, sözleşmedeki ödeme gününde kayıtlı kredi kartınızdan otomatik çekilir.' },
      { q:'Kredi kartım yoksa GarantiKiram’ı kullanabilir miyim?', roles:['kiraci'],
        a:'Kredi kartı yalnızca Kiracı için zorunludur ve herhangi bir bankanın kartı olabilir. Ev Sahibi ve Emlakçı kartla ödeme yapmaz, IBAN verir.' },
      // client
      { q:'GarantiKiram Hakedişini kim öder?', roles:['kiraci','evsahibi'],
        a:'Sözleşmeyi oluşturan; Ev Sahibi, Kiracı ya da %50 - %50 seçeneklerinden birini seçer. Seçim depozitoya ve tüm kira ödemelerine uygulanır.' },
      { q:'Garanti BBVA POS işlem komisyonu hesaba dahil mi?', roles:['kiraci'],
        a:'Evet. Kiracının ödediği tutarın sonuna {pos} olarak eklenir ve ayrı satırda gösterilir. Kesin tutarı ödeme ön bilgilendirme formunda görürsünüz.' },
      { q:'Kira ödeme gününde çekilemezse ne olur?', roles:['evsahibi'],
        a:'Kayıtlı kartlar 3 gün üst üste, günde 2 kez yeniden denenir. Kiracı ve Ev Sahibi aynı anda bilgilendirilir. 3 günün sonunda ödeme alınamazsa sözleşme temerrüde düşer ve otomatik tahsilat durur.' }
    ]],
    ['Depozito ve güvence',[
      // client
      { q:'Depozitom nereye ödenir?', roles:['kiraci'],
        a:'Depozito ödeme sonrası “depozito” açıklamasıyla Ev Sahibinin kiranın yattığı hesabına aktarılır.' },
      { q:'Depozitoyu kim iade eder?', roles:['evsahibi'],
        a:'İade Kiracı ile Ev Sahibi arasındadır. Depozito Ev Sahibinin hesabında durur, GarantiKiram iadeye aracılık etmez.' },
      { q:'Sigorta yaptırmak zorunda mıyım?', roles:['evsahibi'],
        a:'Hayır. Kira Güvence Sigortası isteğe bağlıdır, yalnızca Ev Sahibi ve Kiracıya açıktır. Kira Ödeyen Ferdi Kaza Sigortası pakete dahildir. Poliçe işlemleri GarantiKiramsigorta.com.tr’de yapılır.' },
      // client
      { q:'Kart bilgilerim nerede saklanır?', roles:[],
        a:'Kartınız GarantiPay altyapısında saklanır. GarantiKiram kart numaranızı görmez; yalnızca maskeli kart bilgisi gösterilir.' },
      // client
      { q:'GarantiKiram’dan nasıl çekilirim?', roles:[],
        a:'Kiracı istediği zaman GarantiKiram hizmetinden çekilebilir; Ev Sahibine bildirim gider. Çekilme kira sözleşmesini geçersiz kılmaz, yalnızca GarantiKiram hizmet sözleşmesi sona erer.' }
    ]],
    ['Emlakçılar için',[
      { q:'Emlakçı komisyonundan kesinti yapılır mı?', roles:['emlakci'],
        a:'Hayır. Emlakçı komisyonundan GarantiKiram Hakedişi alınmaz, panel kullanımı da ücretsizdir. Faturanız doğrulanınca komisyonunuz KDV dahil hesabınıza aktarılır.' },
      { q:'Komisyon en fazla ne kadar olabilir?', roles:['emlakci'],
        a:'En fazla bir aylık kira ve KDV’si kadar olabilir. Tamamını Kiracı öder.' },
      { q:'Kiralama yetkisini nasıl alırım?', roles:['emlakci'],
        a:'Taşınmazı portföyünüze ekleyip Ev Sahibine yetki talebi gönderirsiniz. Ev Sahibi onaylayınca yetki o taşınmaz için tanımlanır ve sözleşmeyi başlatabilirsiniz.' }
    ]]
  ];
})(typeof window !== 'undefined' ? window.GK : module.exports);
