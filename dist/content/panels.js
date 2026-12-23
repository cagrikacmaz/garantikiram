// Information panels opened from the strip, the footer and the role pages. Draft copy.
// {root} is the way back to the site root, {role} the page of the selected role.
(function (scope) {
  scope.panels = {
    contract:['Dijital kira sözleşmesi','<p>Ev Sahibi ya da Emlakçı kira sözleşmesini GarantiKiram’da hazırlar ve tarafları davet eder. Kiracı sözleşmeyi onaylar, reddeder ya da düzeltme ister.</p><h3>Onay nerede verilir?</h3><p>Kira sözleşmesi GarantiKiram’da onaylanır. e-Devlet, profil bilgilerini doğrulamak için kullanılır. İlk ödeme tamamlanınca sözleşmeye barkod numarası verilir.</p><a class="btn" href="{root}{role}/#nasil-calisir">Adımları görün</a>'],
    payment:['Güvenli kira ödemesi','<p>Kiracı depozitoyu, ilk kirayı ve varsa emlakçı komisyonunu Garanti BBVA altyapısıyla kredi kartından öder. Sonraki aylarda kira, sözleşmedeki ödeme gününde karttan otomatik çekilir.</p><h3>Tutarlar nereye aktarılır?</h3><p>Depozito ve ilk kira Ev Sahibinin, komisyon Emlakçının hesabına aktarılır. Depozitonun iadesi Kiracı ile Ev Sahibi arasındadır.</p><a class="btn" href="{root}{role}/#ucretler">Ücretleri görün</a>'],
    cover:['Kira Güvence Sigortası','<p>Ödenmeyen kiraya karşı isteğe bağlı bir sigortadır. Yalnızca Ev Sahibi ve Kiracıya açıktır. Teminat ve başvuru koşulları poliçede yer alır.</p><h3>Pakete dahil sigorta</h3><p>Kira Ödeyen Ferdi Kaza Sigortası, Kiracının maluliyeti ya da vefatı halinde 12 aya kadar kirayı karşılar. Kişiye özeldir, şirketler bu sigortadan yararlanamaz.</p><a class="btn" href="{root}{role}/#guvenceler">Güvenceleri görün</a>'],
    about:['GarantiKiram hakkında','<p>Garanti Kiram Elektronik Ticaret Hizmetleri A.Ş., Ev Sahibi, Kiracı ve Emlakçının aynı dijital kira sözleşmesi üzerinde çalışmasını sağlar.</p><h3>Sözleşme ve ödeme</h3><p>Taraflar kira sözleşmesini GarantiKiram’da inceler ve onaylar. Ödemeler Kiracının kredi kartından Garanti BBVA altyapısıyla tahsil edilir.</p><h3>Sigorta</h3><p>Kira Güvence Sigortası isteğe bağlıdır. Poliçe işlemleri ayrı bir sitede, GarantiKiramsigorta.com.tr’de yapılır.</p><a class="btn" href="{root}nasil-calisir/">Nasıl çalıştığını görün</a>']
  };
  // Shown before the visitor leaves for the insurance site.
  scope.insurancePanel = {
    title:'GarantiKiramsigorta.com.tr’ye yönlendirileceksiniz',
    body:'<p>Teklif ve poliçe işlemleri ayrı bir sitede, GarantiKiramsigorta.com.tr’de yapılır. GarantiKiram sigorta bedeli tahsil etmez.</p>',
    go:'GarantiKiramsigorta.com.tr’ye gidin',
    notReady:'Sigorta sitesi henüz açılmadı. Açıldığında bu pencereden siteye geçebileceksiniz.'
  };
})(typeof window !== 'undefined' ? window.GK : module.exports);
