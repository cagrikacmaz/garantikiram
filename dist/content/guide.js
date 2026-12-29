// Articles of the rental guide. Draft copy. Amounts in braces are worked out by fees.js. roles: the
// role pages that list the article. example: the role and the step whose example card stands next to it.
(function (scope) {
  scope.guide = [
    { slug:'kirayi-kartla-odemek', image:'kirayi-kartla-odemek', example:['kiraci',3], type:'Ödeme', roles:['kiraci'],
      title:'Kiranızı kredi kartıyla öderken ilk ay ne ödersiniz?',
      description:'İlk ödemede depozito, ilk kira, komisyon ve ücretler nasıl toplanır? {rent} kira için örnek hesap.',
      link:['Kendi tutarınızla hesaplayın','kiraci/#ucretler'],
      sections:[
        ['İlk ödeme','İlk ödemede depozito, ilk kira ve varsa emlakçı komisyonu birlikte ödenir. GarantiKiram Hak Edişinin size düşen payı da bu tutara eklenir.'],
        ['{rent} kira için örnek','Depozito 2 kira, komisyon bir aylık kira olsun ve hak edişi Kiracı ödesin. Depozito ve ilk kira {depositAndRent}, komisyon KDV ile {commissionTotal}, hak ediş KDV ile {service} olur. İlk ödeme toplam {firstPayment} tutar.'],
        ['İkinci aydan itibaren','Aynı örnekte her ay kartınızdan {monthlyPayment} çekilir. Bu tutar kira ile aylık hak edişten oluşur.']
      ] },
    { slug:'dijital-kira-sozlesmesi', image:'e-kira-sozlesmesi-nedir', example:['evsahibi',1], type:'Sözleşme', roles:['kiraci','evsahibi','emlakci'],
      title:'Dijital kira sözleşmesi nasıl yapılır?',
      description:'GarantiKiram’da kira sözleşmesi nasıl hazırlanır, kim onaylar, barkod numarası ne zaman verilir?',
      link:['Adımları inceleyin','mulksahibi/#nasil-calisir'],
      sections:[
        ['Sözleşmeyi hazırlayın','Sözleşmeyi Mülk Sahibi ya da Emlakçı başlatır. Taşınmaz, taraflar, kira bedeli, depozito, ödeme günü ve süre girilir. GarantiKiram Hak Edişini kimin ödeyeceği de bu aşamada seçilir.'],
        ['Tarafları davet edin','Davetiye SMS, WhatsApp, e-posta ya da Telegram ile gider. Davet edilen kişi sözleşmeyi onaylar, reddeder ya da düzeltme ister. Düzeltmeden sonra sözleşme tüm tarafların onayına yeniden sunulur.'],
        ['Barkodlu sözleşmenizi saklayın','Taraflar onaylayıp ilk ödeme tamamlanınca sözleşmeye GK Sözleşme Barkod Numarası verilir. PDF taraflara gönderilir ve Kira Sözleşmelerim sayfasına kaydedilir.']
      ] },
    { slug:'kira-guvence-sigortasi', image:'kira-alacak-sigortasi-nedir', type:'Sigorta', roles:['evsahibi'],
      title:'Kira Güvence Sigortası nedir?',
      description:'Kira Güvence Sigortası kimin içindir, primini kim öder, pakette başka hangi sigortalar var?',
      link:['Mülk Sahibi sayfasında okuyun','mulksahibi/#kira-guvence'],
      sections:[
        ['Kimin içindir?','Ödenmeyen kiraya karşı Mülk Sahibi için düzenlenir. GarantiKiram üzerinden yapılan her kira sözleşmesinde pakete dahildir.'],
        ['Primini kim öder?','Primini GarantiKiram öder. Mülk Sahibinden ve Kiracıdan bu sigorta için ödeme alınmaz. Poliçeyi sigorta şirketi düzenler.'],
        ['Pakette başka hangi sigortalar var?','Mülk Sahibi için Hukuki Koruma Sigortası, bireysel Kiracı için Kira Ödeyen Ferdi Kaza Sigortası da pakete dahildir. DASK ve Konut sigortası isteğe bağlıdır, GarantiKiramsigorta.com.tr üzerinden alınır.']
      ] },
    { slug:'depozito-nasil-odenir', image:'kira-depozitosu-nasil-korunur', example:['kiraci',1], type:'Depozito', roles:['kiraci','evsahibi'],
      title:'Depozito nereye ödenir, nasıl iade edilir?',
      description:'Depozito en fazla ne kadar olabilir, kimin hesabına aktarılır, sözleşme bitince kim iade eder?',
      link:['Depozitoyla birlikte hesaplayın','kiraci/#ucretler'],
      sections:[
        ['Ne kadar olabilir?','Depozito 1, 2 ya da 3 aylık kira olarak seçilir. Farklı bir tutar da girilebilir, ama 3 aylık kirayı aşamaz. İsterseniz sözleşmeyi depozito almadan da yapabilirsiniz.'],
        ['Kimin hesabına geçer?','Kiracı depozitoyu ilk ödemede kartıyla öder. Tutar, “depozito” açıklamasıyla Mülk Sahibinin kiranın yattığı hesabına aktarılır.'],
        ['Sözleşme sona erdiğinde','İade Kiracı ile Mülk Sahibi arasındadır, GarantiKiram iadeye aracılık etmez. Sözleşmedeki demirbaş listesi, taşınmazın durumunu birlikte kontrol etmenizi kolaylaştırır.']
      ] },
    { slug:'emlakcilar-icin-dijital-kiralama', image:'emlakcilar-icin-dijital-kiralama', example:['emlakci',3], type:'Emlakçı', roles:['emlakci'],
      title:'Emlakçılar için yetkiden komisyona kiralama süreci',
      description:'Emlakçı kiralama yetkisini nasıl alır, sözleşmeyi nasıl başlatır, komisyonu ne zaman hesabına geçer?',
      link:['Komisyonunuzu hesaplayın','emlakci/#ucretler'],
      sections:[
        ['Profil ve yetki','Emlakçı profilinizi şirket bilgileriniz, yetki belgesi numaranız ve IBAN ile oluşturun. Taşınmazı portföyünüze ekleyin ve Mülk Sahibinden kiralama yetkisi isteyin.'],
        ['Tek sözleşmede iki taraf','Kira şartlarını girip Mülk Sahibini ve Kiracıyı aynı sözleşmeye davet edin. Onay durumlarını panelinizden izleyin.'],
        ['Komisyon','Komisyon en fazla bir aylık kira ve KDV’si kadar olabilir, tamamını Kiracı kartıyla öder. Faturanız doğrulanınca hesabınıza aktarılır. GarantiKiram komisyonunuzdan pay almaz.']
      ] }
  ];
})(typeof window !== 'undefined' ? window.GK : module.exports);
