// Information panels opened from the strip, the footer and the role pages. Draft copy.
// {root} is the way back to the site root, {role} the address of the selected role.
(function (scope) {
  scope.panels = {
    contract:['Dijital kira sözleşmesi','<p>Mülk Sahibi ya da Emlakçı kira sözleşmesini GarantiKiram’da hazırlar ve tarafları davet eder. Kiracı sözleşmeyi onaylar, reddeder ya da düzeltme ister.</p><h3>Onay nerede verilir?</h3><p>Kira sözleşmesi GarantiKiram’da onaylanır. İlk ödeme tamamlanınca sözleşmeye barkod numarası verilir.</p><a class="btn" href="{root}{role}/#nasil-calisir">Adımları görün</a>'],
    payment:['Kartla kira ödemesi','<p>Kiracı depozitoyu, ilk kirayı ve varsa emlakçı komisyonunu Garanti BBVA altyapısıyla kredi kartından öder. Sonraki aylarda kira, sözleşmedeki ödeme gününde karttan otomatik çekilir.</p><h3>Tutarlar nereye aktarılır?</h3><p>Depozito ve ilk kira Mülk Sahibinin, komisyon Emlakçının hesabına aktarılır. Depozitonun iadesi Kiracı ile Mülk Sahibi arasındadır.</p><a class="btn" href="{root}{role}/#ucretler">Ücretleri görün</a>'],
    cover:['Kira Güvence Sigortası','<p>Kira Güvence Sigortası ve Hukuki Koruma Sigortası, GarantiKiram üzerinden yapılan kira sözleşmelerinde her Mülk Sahibi için pakete dahildir. Primlerini GarantiKiram öder.</p><h3>Kiracı için</h3><p>Bireysel Kiracıların Kira Ödeyen Ferdi Kaza Sigortası da pakete dahildir. Kişiye özeldir, şirketler bu sigortadan yararlanamaz.</p><h3>İsteğe bağlı sigortalar</h3><p>DASK ve Konut sigortasını isterseniz GarantiKiramsigorta.com.tr’den alırsınız.</p><a class="btn" href="{root}mulksahibi/#kira-guvence">Mülk Sahibi sayfasında okuyun</a>'],
    about:['GarantiKiram hakkında','<p>Garanti Kiram Elektronik Ticaret Hizmetleri A.Ş., Kiracı, Emlakçı ve Mülk Sahibinin aynı dijital kira sözleşmesi üzerinde çalışmasını sağlar.</p><h3>Sözleşme ve ödeme</h3><p>Taraflar kira sözleşmesini GarantiKiram’da inceler ve onaylar. Ödemeler Kiracının kredi kartından Garanti BBVA altyapısıyla tahsil edilir.</p><h3>Sigorta</h3><p>Kira Güvence, Hukuki Koruma ve Kira Ödeyen Ferdi Kaza sigortaları pakete dahildir. DASK ve Konut sigortası ayrı bir sitede, GarantiKiramsigorta.com.tr’de alınır.</p><a class="btn" href="{root}nasil-calisir/">Nasıl çalıştığını görün</a>']
  };
  // Shown before the visitor leaves for the insurance site.
  scope.insurancePanel = {
    title:'GarantiKiramsigorta.com.tr’ye yönlendirileceksiniz',
    body:'<p>DASK ve Konut sigortası teklifleri ayrı bir sitede, GarantiKiramsigorta.com.tr’de verilir. Bedelini sigorta şirketinin kendi ödeme sayfasında ödersiniz. Pakete dahil sigortalar için ödeme yapmazsınız.</p>',
    go:'GarantiKiramsigorta.com.tr’ye gidin',
    notReady:'Sigorta sitesi henüz açılmadı. Açıldığında bu pencereden siteye geçebileceksiniz.'
  };
})(typeof window !== 'undefined' ? window.GK : module.exports);
