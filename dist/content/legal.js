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

  // Texts that are approved on the forms, most of them in a pop-up. "label" is what the approval
  // says after the name of the text, "version" is stored with the approval. "ref" and "step" are
  // shown with the approvals a member gave: the number in the list of permissions and where it was.
  const agreement = ['Taraflar ve konu','Tanımlar','Hizmetin kapsamı','Tarafların hak ve yükümlülükleri','Ücretler ve ödeme','Cayma hakkı','Süre ve fesih','Bildirimler','Uyuşmazlıkların çözümü'];
  scope.approvals = {
    kvkk: {...scope.legal.kvkk, label:'’ni okudum, onayladım.', version:'örnek', ref:'ONY-02.01', step:'Üyelik'},
    'kullanici-sozlesmesi': {...scope.legal['kullanici-sozlesmesi'], label:'’ni okudum, onayladım.', version:'örnek', ref:'ONY-02.02', step:'Üyelik'},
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
      ref:'ONY-04.06', step:'Emlakçı profili',
      note:sampleNote,
      sections:sample(agreement)
    },
    // From the product requirements, to be confirmed by the legal team.
    depozito: {
      title:'Depozito Onay Metni',
      label:'’ni okudum ve kabul ediyorum.',
      version:'v1',
      ref:'ONY-06.07', step:'Kira sözleşmesi',
      note:'Metin Hukuk ekibi tarafından teyit edilecektir.',
      sections:[['','Kiracı tarafından ödenen depozito (güvence bedeli), GarantiKiram platformu üzerinden tahsil edilerek tarafıma aktarılır. GarantiKiram’ın bu süreçteki rolünün yalnızca ödemeye platform üzerinden aracılık etmekle sınırlı olduğunu; GarantiKiram’ın depozitonun saklanması, iadesi veya depozito ile ilgili kiracı ve kiraya veren arasında doğabilecek uyuşmazlıklardan herhangi bir sorumluluğu bulunmadığını kabul ederim. Depozitoyu 6098 sayılı Türk Borçlar Kanunu’nun 342. maddesi ve ilgili mevzuat hükümlerine uygun şekilde muhafaza etmenin ve kira sözleşmesi sona erdiğinde, kanuni olarak mahsup edilebilecek alacaklarım saklı kalmak kaydıyla kiracıya iade etmenin tamamen benim sorumluluğumda olduğunu kabul ve beyan ederim.']]
    },
    'on-bilgilendirme': {title:'Ön Bilgilendirme Formu', version:'örnek', ref:'ONY-08.01', step:'Ödeme onayı', note:sampleNote, sections:sample(['Hizmet sağlayıcı','Hizmetin temel nitelikleri','Toplam tutar ve ödeme','Cayma hakkı','Şikâyet ve başvuru'])},
    'mesafeli-hizmet': {title:'Mesafeli Hizmet Sözleşmesi', version:'örnek', ref:'ONY-08.02', step:'Ödeme onayı', note:sampleNote, sections:sample(agreement)},
    garantipay: {title:'GarantiPay Kullanım Koşulları', label:'’nı okudum, kabul ediyorum.', version:'örnek', ref:'ONY-09.01', step:'Kart ekleme', note:'Bu metin örnektir. Canlı sistemde bankanın güncel metni gösterilir.', sections:sample(['Kapsam','Kartın saklanması','Güvenlik','Kullanımın sona ermesi'])},
    // Approved with a box whose text stands on the form itself.
    cekilme: {title:'Çekilme Kısıtı Onayı', version:'örnek', ref:'ONY-06.06', step:'Kira sözleşmesi'},
    'davet-aydinlatma': {title:'Davet Bilgilendirmesi', version:'örnek', ref:'ONY-07.01', step:'Davet'},
    'davet-onayi': {title:'Kira Sözleşmesi Bilgilerinin Onayı', version:'örnek', ref:'ONY-07.04', step:'Davet'},
    'hakedis-payi': {title:'Sözleşme ve Hakediş Onay Formu', version:'örnek', ref:'ONY-08.08', step:'Hakediş onayı'},
    'cayma-evsahibi': {title:'Cayma Hakkı Bilgilendirmesi', version:'örnek', ref:'ONY-08.06', step:'Hakediş onayı'},
    'duzenli-odeme': {title:'Düzenli Ödeme Talimatı', version:'örnek', ref:'ONY-08.05', step:'Ödeme onayı'},
    cayma: {title:'Cayma Hakkı Bilgilendirmesi', version:'örnek', ref:'ONY-08.06', step:'Ödeme onayı'}
  };
})(typeof window !== 'undefined' ? window.GK : module.exports);
