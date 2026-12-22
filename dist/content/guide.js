// Articles of the rental guide. Draft copy. Amounts in braces are worked out by fees.js.
(function (scope) {
  scope.guide = [
    { slug:'kirayi-kartla-odemek', image:'kirayi-kartla-odemek', type:'Ödeme',
      title:'Kiranızı kredi kartıyla öderken ilk ay ne ödersiniz?',
      description:'İlk ödemede depozito, ilk kira, komisyon ve ücretler nasıl toplanır? {rent} kira için örnek hesap.',
      link:['Kendi tutarınızla hesaplayın','kiraci/#ucretler'],
      sections:[
        ['İlk ödeme','İlk ödemede depozito, ilk kira ve varsa emlakçı komisyonu birlikte ödenir. GarantiKiram Hakedişinin size düşen payı ve {pos} Garanti BBVA POS işlem komisyonu da bu tutara eklenir.'],
        ['{rent} kira için örnek','Depozito 3 kira, komisyon bir aylık kira olsun ve hakedişi Kiracı ödesin. Depozito ve ilk kira {depositAndRent}, komisyon KDV ile {commissionTotal}, hakediş KDV ile {service} olur. POS işlem komisyonu {posAmount} eklenince ilk ödeme {firstPayment} tutar.'],
        ['İkinci aydan itibaren','Aynı örnekte her ay kartınızdan {monthlyPayment} çekilir. Bu tutarda kira, aylık hakediş ve POS işlem komisyonu vardır.']
      ] },
    { slug:'dijital-kira-sozlesmesi', image:'e-kira-sozlesmesi-nedir', type:'Sözleşme',
      title:'Dijital kira sözleşmesi nasıl yapılır?',
      description:'GarantiKiram’da kira sözleşmesi nasıl hazırlanır, kim onaylar, barkod numarası ne zaman verilir?',
      link:['Adımları inceleyin','evsahibi/#nasil-calisir'],
      sections:[
        ['Sözleşmeyi hazırlayın','Sözleşmeyi Ev Sahibi ya da Emlakçı başlatır. Taşınmaz, taraflar, kira bedeli, depozito, ödeme günü ve süre girilir. GarantiKiram Hakedişini kimin ödeyeceği de bu aşamada seçilir.'],
        ['Tarafları davet edin','Davetiye SMS, WhatsApp, e-posta ya da Telegram ile gider. Davet edilen kişi sözleşmeyi onaylar, reddeder ya da düzeltme ister. Düzeltmeden sonra sözleşme tüm tarafların onayına yeniden sunulur.'],
        ['Barkodlu sözleşmenizi saklayın','Taraflar onaylayıp ilk ödeme tamamlanınca sözleşmeye GK Sözleşme Barkod Numarası verilir. PDF taraflara gönderilir ve Kira Sözleşmelerim sayfasına kaydedilir.']
      ] },
    { slug:'kira-guvence-sigortasi', image:'kira-alacak-sigortasi-nedir', type:'Sigorta',
      title:'Kira Güvence Sigortası nedir?',
      description:'Kira Güvence Sigortasını kimler yaptırabilir, ne zaman yaptırılır, pakete dahil sigortadan farkı nedir?',
      link:['Güvenceleri inceleyin','evsahibi/#guvenceler'],
      sections:[
        ['Kimler yaptırabilir?','Ödenmeyen kiraya karşı isteğe bağlı bir sigortadır. GarantiKiram’da kira sözleşmesi olan Ev Sahibi ya da Kiracı yaptırabilir. Aynı sözleşme için tek poliçe düzenlenir.'],
        ['Ne zaman ve nerede yapılır?','Sözleşme tamamlandıktan sonraki 30 gün içinde yaptırılır. Teklif ve poliçe işlemleri GarantiKiramsigorta.com.tr’dedir. Hasar başvurusu da sigorta şirketine yapılır.'],
        ['Pakete dahil sigortadan farkı','Kira Ödeyen Ferdi Kaza Sigortası pakete dahildir ve başka bir riski kapsar: Kiracının maluliyeti ya da vefatı halinde 12 aya kadar kirayı karşılar.']
      ] },
    { slug:'depozito-nasil-odenir', image:'kira-depozitosu-nasil-korunur', type:'Depozito',
      title:'Depozito nereye ödenir, nasıl iade edilir?',
      description:'Depozito en fazla ne kadar olabilir, kimin hesabına aktarılır, sözleşme bitince kim iade eder?',
      link:['Depozitoyla birlikte hesaplayın','kiraci/#ucretler'],
      sections:[
        ['Ne kadar olabilir?','Depozito 1, 2 ya da 3 aylık kira olarak seçilir. Farklı bir tutar da girilebilir, ama 3 aylık kirayı aşamaz.'],
        ['Kimin hesabına geçer?','Kiracı depozitoyu ilk ödemede kartıyla öder. Tutar, “depozito” açıklamasıyla Ev Sahibinin kiranın yattığı hesabına aktarılır.'],
        ['Sözleşme sona erdiğinde','İade Kiracı ile Ev Sahibi arasındadır, GarantiKiram iadeye aracılık etmez. Sözleşmedeki demirbaş listesi, taşınmazın durumunu birlikte kontrol etmenizi kolaylaştırır.']
      ] },
    { slug:'emlakcilar-icin-dijital-kiralama', image:'emlakcilar-icin-dijital-kiralama', type:'Emlakçı',
      title:'Emlakçılar için yetkiden komisyona kiralama süreci',
      description:'Emlakçı kiralama yetkisini nasıl alır, sözleşmeyi nasıl başlatır, komisyonu ne zaman hesabına geçer?',
      link:['Komisyonunuzu hesaplayın','emlakci/#ucretler'],
      sections:[
        ['Profil ve yetki','Emlakçı profilinizi şirket bilgileriniz, yetki belgesi numaranız ve IBAN ile oluşturun. Taşınmazı portföyünüze ekleyin ve Ev Sahibinden kiralama yetkisi isteyin.'],
        ['Tek sözleşmede iki taraf','Kira şartlarını girip Ev Sahibini ve Kiracıyı aynı sözleşmeye davet edin. Onay durumlarını panelinizden izleyin.'],
        ['Komisyon','Komisyon en fazla bir aylık kira ve KDV’si kadar olabilir, tamamını Kiracı kartıyla öder. Faturanız doğrulanınca hesabınıza aktarılır. GarantiKiram komisyonunuzdan pay almaz.']
      ] }
  ];
})(typeof window !== 'undefined' ? window.GK : module.exports);
