// Legal pages. The final texts come from the client's legal team, so everything marked
// sample is a placeholder and must say so on screen.
(function (scope) {
  const pending = 'Bu bölümün metni Hukuk ekibi tarafından hazırlanacaktır.';
  const sampleNote = 'Bu metin örnektir ve hukuki geçerliliği yoktur. Canlı sistemde Hukuk tarafından onaylanan güncel sürüm gösterilir.';
  const sample = headings => headings.map(heading => [heading, pending]);
  scope.legal = {
    kvkk: {
      title:'KVKK Aydınlatma Metni',
      description:'GarantiKiram KVKK Aydınlatma Metni. Önizleme için örnek metin.',
      note:sampleNote,
      intro:'GarantiKiram bünyesinde taraflardan talep edilen tüm bilgiler, Kişisel Verilerin Korunması Kanunu’na uygun şekilde toplanmakta ve işlenmektedir.',
      sections:sample(['Veri sorumlusu','Tanımlar','İşlenen kişisel veriler','Kişisel verilerin işlenme amaçları','Kişisel verilerin toplanma yöntemi','Kişisel verilerin aktarılması','Saklama süresi','Haklarınız','Başvuru yolları','Değişiklikler'])
    },
    'kullanici-sozlesmesi': {
      title:'GarantiKiram Kullanıcı Sözleşmesi',
      description:'GarantiKiram Kullanıcı Sözleşmesi. Önizleme için örnek metin.',
      note:sampleNote,
      sections:sample(['Taraflar ve konu','Tanımlar','Hizmetin kapsamı','Kişisel verilerin işlenmesi','Tarafların hak ve yükümlülükleri','Ücretler ve ödeme','Süre ve fesih','Bildirimler','Delil sözleşmesi','Uyuşmazlıkların çözümü'])
    },
    'cerez-politikasi': {
      title:'Çerez Politikası',
      description:'GarantiKiram’da hangi çerez kategorileri kullanılır, tercihler nereden değiştirilir?',
      note:'Çerez listesi ve metnin son hali Hukuk ekibi tarafından hazırlanacaktır. Aşağıda çerez tercihinin nasıl çalıştığı anlatılır.',
      sections:[
        ['Çerez kategorileri','Çerezler dört kategoriye ayrılır: Zorunlu, İşlevsel, Performans ve analitik, Pazarlama ve hedefleme. Zorunlu çerezler sitenin çalışması için gereklidir ve kapatılamaz. Diğer kategoriler varsayılan olarak kapalıdır.'],
        ['Onayınız','Siz seçim yapana kadar zorunlu çerezler dışında çerez yüklenmez. Reklam ve analitik etiketleri tercihinize göre çalışır.'],
        ['Tercihinizi değiştirme','Tercihinizi her sayfanın altındaki Çerez Tercihleri bağlantısından istediğiniz zaman değiştirebilirsiniz. Çerez Politikası değişirse tercihiniz yeniden sorulur.'],
        ['Bu önizlemede','Bu önizleme çerez yerleştirmez. Çerez tercihiniz tarayıcınızda saklanır. Siteye geldiğiniz kanal ve seçtiğiniz rol da 15 dakika boyunca tarayıcınızda tutulur. Bu bilgiler hiçbir sunucuya gönderilmez. Önizlemeyi barındıran platform kendi erişim çerezlerini kullanabilir.'],
        ['Çerez listesi',pending]
      ]
    }
  };

  // Under every list of approvals and every form where a member types in facts. From the
  // requirements (GK-SRM), to be confirmed by the legal team. Information, not an approval.
  scope.disclaimer = 'GarantiKiram’da kullanıcıların girdiği tüm bilgi, beyan ve belgelerin (mülk, taraf, kira ve ödeme bilgileri, yüklenen belgeler) doğru, eksiksiz ve güncel olmasından ve bunlarla ilgili yasal yükümlülüklerden bilgiyi giren kullanıcı sorumludur. Bu bilgi, beyan ve belgelerin yanlışlığından, eksikliğinden veya mevzuata aykırılığından GarantiKiram sorumlu değildir. Sorularınız için ilgili tarafla (Kiracı, Emlakçı ya da Mülk Sahibi) iletişime geçebilirsiniz.';

  // Texts that are approved on the forms. Every one is read to its end in a pop-up before its box
  // is ticked. "label" is what the approval says after the name of the text, "version" is stored
  // with the approval and "step" says where it was given. "ref" is the number in the list of
  // permissions: for the records only, never on screen. Words in braces are filled in by the page.
  const agreement = ['Taraflar ve konu','Tanımlar','Hizmetin kapsamı','Tarafların hak ve yükümlülükleri','Ücretler ve ödeme','Cayma hakkı','Süre ve fesih','Bildirimler','Uyuşmazlıkların çözümü'];
  scope.approvals = {
    kvkk: {...scope.legal.kvkk, label:'’ni okudum, onayladım.', version:'örnek', ref:'ONY-02.15', step:'Üyelik'},
    'kullanici-sozlesmesi': {...scope.legal['kullanici-sozlesmesi'], label:'’ni okudum, onayladım.', version:'örnek', ref:'ONY-02.17', step:'Üyelik'},
    // From the product requirements, to be confirmed by the legal team.
    'ileti-onayi': {
      title:'İletişim ve Ticari Elektronik İleti Onayı',
      version:'örnek',
      ref:'ONY-02.06', step:'Üyelik',
      sections:[['','Kişisel verilerimin, yürürlükteki mevzuat kapsamında işlenmesini ve tarafıma ürün, hizmet, kampanya, indirim, tanıtım ve bilgilendirme içerikli ticari elektronik iletiler gönderilmesini kabul ediyorum. İletişim tercihlerimi aşağıda belirttiğim kanallar üzerinden onaylıyorum. Vermiş olduğum onayı dilediğim zaman geri alabileceğimi biliyorum.']]
    },
    'saglayici-eki': {
      title:'Google / Apple’dan Alınan Bilgiler Aydınlatma Eki',
      label:'’ni okudum.',
      version:'örnek',
      ref:'ONY-02.13', step:'Üyelik',
      note:sampleNote,
      sections:sample(['Alınan bilgiler','Kullanım amacı','Aktarım','Saklama süresi','Haklarınız','Başvuru yolları'])
    },
    'emlakci-sozlesmesi': {
      title:'Emlakçı Uzak Mesafe Hizmet Sözleşmesi',
      label:'’ni okudum, onaylıyorum.',
      version:'örnek',
      ref:'ONY-04.14', step:'Emlakçı profili',
      note:sampleNote,
      sections:sample(agreement)
    },
    // The text is filled in by the page, it names the account.
    eslestirme: {
      title:'Hesap Eşleştirme Onayı',
      label:'’nı okudum, onaylıyorum.',
      version:'v1',
      step:'Hesap eşleştirme',
      sections:[['','{match}']]
    },
    // The texts from here to the deposit are from the product requirements.
    'yetki-beyani': {
      title:'Yetki Beyanı',
      label:'’nı okudum, onaylıyorum.',
      version:'v2',
      step:'Emlakçı profili',
      sections:[['','Portföyümdeki taşınmazlar için Türkiye Borçlar Kanunu m.520’ye uygun şekilde yetki aldığımı beyan ederim.']]
    },
    'mulk-beyani': {
      title:'Kiraya Verme Yetkisi Beyanı',
      label:'’nı okudum, onaylıyorum.',
      version:'v1',
      step:'Davet',
      sections:[['','Bu taşınmazın bana ait olduğunu ya da kiraya verme yetkim bulunduğunu onaylıyorum.']]
    },
    cekilme: {
      title:'Çekilme Kısıtı Onayı',
      label:'’nı okudum, onaylıyorum.',
      version:'örnek',
      ref:'ONY-06.06', step:'Kira sözleşmesi',
      sections:[['','GarantiKiram Hak Ediş bedelinin “Mülk Sahibi öder” veya “%50 - %50” seçeneğiyle ödenmesi taraflarca onaylanıp ödemeler başladıktan sonra, Kiracının onayı olmadan süreçten çekilemeyeceğimi okudum, anladım ve kabul ediyorum.']]
    },
    // To be confirmed by the legal team.
    depozito: {
      title:'Depozito Onay Metni',
      label:'’ni okudum ve kabul ediyorum.',
      version:'v1',
      ref:'ONY-06.07', step:'Kira sözleşmesi',
      note:'Metin Hukuk ekibi tarafından teyit edilecektir.',
      sections:[['','Kiracı tarafından ödenen depozito (güvence bedeli), GarantiKiram platformu üzerinden tahsil edilerek tarafıma aktarılır. GarantiKiram’ın bu süreçteki rolünün yalnızca ödemeye platform üzerinden aracılık etmekle sınırlı olduğunu; GarantiKiram’ın depozitonun saklanması, iadesi veya depozito ile ilgili kiracı ve kiraya veren arasında doğabilecek uyuşmazlıklardan herhangi bir sorumluluğu bulunmadığını kabul ederim. Depozitoyu 6098 sayılı Türk Borçlar Kanunu’nun 342. maddesi ve ilgili mevzuat hükümlerine uygun şekilde muhafaza etmenin ve kira sözleşmesi sona erdiğinde, kanuni olarak mahsup edilebilecek alacaklarım saklı kalmak kaydıyla kiracıya iade etmenin tamamen benim sorumluluğumda olduğunu kabul ve beyan ederim.']]
    },
    'on-bilgilendirme': {title:'Ön Bilgilendirme Formu', version:'örnek', ref:'ONY-08.01', step:'Ödeme onayı', note:sampleNote, sections:sample(['Hizmet sağlayıcı','Hizmetin temel nitelikleri','Toplam tutar ve ödeme','Cayma hakkı','Şikâyet ve başvuru'])},
    'mesafeli-hizmet': {title:'Mesafeli Hizmet Sözleşmesi', version:'örnek', ref:'ONY-08.11', step:'Ödeme onayı', note:sampleNote, sections:sample(agreement)},
    garantipay: {title:'GarantiPay Kullanım Koşulları', label:'’nı okudum, kabul ediyorum.', version:'örnek', ref:'ONY-09.01', step:'Kart ekleme', note:'Bu metin örnektir. Canlı sistemde bankanın güncel metni gösterilir.', sections:sample(['Kapsam','Kartın saklanması','Güvenlik','Kullanımın sona ermesi'])},
    // The approvals of a Mülk Sahibi who pays all or half of the Hak Ediş.
    'hak-edis-payi': {
      title:'Çekilme Kısıtı Bilgilendirmesi',
      label:'’ni okudum, onaylıyorum.',
      version:'örnek',
      ref:'ONY-08.08', step:'Hak Ediş onayı',
      sections:[
        ['','Bu kira sürecinde GarantiKiram Hak Ediş Bedelinin {share} sizin ödemeniz şeklinde giriş yapılıp taraflarca onaylandığı için Kiracının onayı olmadan süreçten çekilemezsiniz. GarantiKiram Hak Edişi ödemesinden çekilmek istemeniz durumunda talebiniz Kiracıya iletilir ve Kiracı onaylarsa süreç sona erer. Kiracının ödemesi tamamlandıktan sonra süreçten çekilemezsiniz. Bu aşamadan sonraki hak ve yükümlülükleriniz kira sözleşmesine ve 6098 sayılı Türk Borçlar Kanunu hükümlerine tabidir.'],
        ['','Sözleşmeyi ve Hak Ediş paylaşımını onayladıktan sonra Kiracının onayı olmadan süreçten çekilemeyeceğimi okudum, anladım ve kabul ediyorum.']
      ]
    },
    'cayma-evsahibi': {
      title:'Cayma Hakkı Bilgilendirmesi',
      label:'’ni okudum, onaylıyorum.',
      version:'örnek',
      ref:'ONY-08.06', step:'Hak Ediş onayı',
      sections:[['','Ödemeyi onayladıktan sonra GarantiKiram aracılık hizmeti için cayma hakkımı kullanamayacağımı kabul ediyorum.']]
    },
    // The approvals of the payment.
    'duzenli-odeme': {
      title:'Düzenli Ödeme Talimatı',
      label:'’nı okudum, onaylıyorum.',
      version:'örnek',
      ref:'ONY-08.05', step:'Ödeme onayı',
      sections:[['','Düzenli Ödeme Talimatı: {start} - {end} tarihleri arasında aylık kira bedeli ödemelerimin ve GarantiKiram Hak Ediş bedelinin her ayın {day} kayıtlı kartlarımdan çekilmesine onay veriyorum.']]
    },
    // The requirements name the fee differently here. The site uses one name for it everywhere.
    cayma: {
      title:'Cayma Hakkı Bilgilendirmesi',
      label:'’ni okudum, onaylıyorum.',
      version:'örnek',
      ref:'ONY-08.06', step:'Ödeme onayı',
      sections:[
        ['','Ödemeyi onaylayana kadar, herhangi bir gerekçe göstermeden ve hiçbir bedel ödemeden kira sözleşmesi sürecinden çekilebilirsiniz. “Ödemeyi Onaylayın” butonuna bastığınızda GarantiKiram’ın aracılık hizmeti, onayınızla birlikte cayma süresi dolmadan ifa edilmiş olur. Bu nedenle depozito, ilk kira, varsa Emlakçı komisyonu ve GarantiKiram Hak Edişi ödemeleriniz tamamlandıktan sonra aracılık hizmetine ilişkin cayma hakkınızı kullanamazsınız. GarantiKiram kira sözleşmesinin tarafı değildir. Kira sözleşmesinin sona ermesi ve depozitonun iadesi, kira sözleşmesi ve 6098 sayılı Türk Borçlar Kanunu hükümlerine tabidir. Ödeme sonrasında taşınmazın teslim edilmemesi hâlinde iade koşulları İptal ve İade Koşulları sayfasında yer almaktadır. Süreçte satın aldığınız sigorta ürünleri, sigorta şirketinin poliçe koşullarına ve ilgili mevzuattaki cayma hükümlerine tabidir.'],
        ['','GarantiKiram aracılık hizmetinin onayımla cayma süresi dolmadan ifa edileceğini ve ödemelerin tamamlanmasıyla bu hizmete ilişkin cayma hakkımı kaybedeceğimi okudum, anladım ve kabul ediyorum.']
      ]
    },
    // The approvals of a contract that is moved to GarantiKiram. From the product requirements.
    'tasima-beyani-kiraci': {
      title:'Taşıma Beyanı',
      label:'’nı okudum, onaylıyorum.',
      version:'v1',
      ref:'ONY-07.08', step:'Sözleşme taşıma',
      sections:[['','Girdiğim bilgilerin doğru ve eski kira sözleşmesinin aslına uygun olduğunu beyan ederim.']]
    },
    'tasima-beyani-evsahibi': {
      title:'Taşıma Beyanı',
      label:'’nı okudum, onaylıyorum.',
      version:'v1',
      ref:'ONY-07.10', step:'Sözleşme taşıma',
      sections:[['','Girdiğim bilgilerin doğru ve eski kira sözleşmesinin aslına uygun olduğunu beyan ederim.']]
    },
    // The text of "cayma" with the two changes the requirements make for a moved contract.
    'cayma-tasima': {
      title:'Cayma Hakkı Bilgilendirmesi',
      label:'’ni okudum, onaylıyorum.',
      version:'örnek',
      ref:'ONY-08.06', step:'Ödeme onayı',
      sections:[
        ['','Ödemeyi onaylayana kadar, herhangi bir gerekçe göstermeden ve hiçbir bedel ödemeden kira sözleşmesi sürecinden çekilebilirsiniz. “Düzenli Ödemeyi Onayla” butonuna bastığınızda GarantiKiram’ın aracılık hizmeti, onayınızla birlikte cayma süresi dolmadan ifa edilmiş olur. Bu nedenle depozito, ilk kira, varsa Emlakçı komisyonu ve GarantiKiram Hak Edişi ödemeleriniz tamamlandıktan sonra aracılık hizmetine ilişkin cayma hakkınızı kullanamazsınız. GarantiKiram kira sözleşmesinin tarafı değildir. Kira sözleşmesinin sona ermesi ve depozitonun iadesi, kira sözleşmesi ve 6098 sayılı Türk Borçlar Kanunu hükümlerine tabidir. Ödeme sonrasında taşınmazın teslim edilmemesi hâlinde iade koşulları İptal ve İade Koşulları sayfasında yer almaktadır. Süreçte satın aldığınız sigorta ürünleri, sigorta şirketinin poliçe koşullarına ve ilgili mevzuattaki cayma hükümlerine tabidir.'],
        ['','GarantiKiram aracılık hizmetinin onayımla cayma süresi dolmadan ifa edileceğini ve ilk çekimle bu hizmete ilişkin cayma hakkımı kaybedeceğimi okudum, anladım ve kabul ediyorum.']
      ]
    },
    // Before someone goes on to the site of the insurance company.
    'sigorta-paylasim': {
      title:'Sigorta Veri Paylaşım Onayı',
      label:'’nı okudum, onaylıyorum.',
      version:'örnek',
      ref:'ONY-12.02', step:'Sigorta',
      note:sampleNote,
      sections:[
        ['','Size özel tekliflerin hesaplanması için kira sözleşmesi bilgileriniz ve GarantiKiram hesap bilgileriniz GarantiKiram Sigorta ile paylaşılacaktır.'],
        ['Paylaşılan bilgiler','Ad soyad, T.C. kimlik no, doğum tarihi, e-posta adresi, cep telefonu, kira bilgisi, UAVT adresi, UAVT Adres Kodu.'],
        ['','Bilgilerimin paylaşılmasına açık rızam ile onay veriyorum.'],
        ...sample(['Saklama süresi','Haklarınız'])
      ]
    },
    // Given with the button under the text or the facts it is about, there is no box for these.
    'tasima-onayi-evsahibi': {title:'Sözleşme Taşıma Onayı', version:'v1', ref:'ONY-07.09', step:'Sözleşme taşıma'},
    'tasima-onayi-kiraci': {title:'Sözleşme Taşıma Onayı', version:'v1', ref:'ONY-07.11', step:'Sözleşme taşıma'},
    'davet-aydinlatma': {title:'Davet Bilgilendirmesi', version:'örnek', ref:'ONY-07.01', step:'Davet'},
    'davet-onayi': {title:'Kira Sözleşmesi Bilgilerinin Onayı', version:'örnek', ref:'ONY-07.04', step:'Davet'}
  };
})(typeof window !== 'undefined' ? window.GK : module.exports);
