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

  // Texts that are approved in a pop-up on the forms. "label" is what the approval says after the
  // name of the text, "version" is stored with the approval.
  const agreement = ['Taraflar ve konu','Tanımlar','Hizmetin kapsamı','Tarafların hak ve yükümlülükleri','Ücretler ve ödeme','Cayma hakkı','Süre ve fesih','Bildirimler','Uyuşmazlıkların çözümü'];
  scope.approvals = {
    kvkk: {...scope.legal.kvkk, label:'’ni okudum, onayladım.', version:'örnek'},
    'kullanici-sozlesmesi': {...scope.legal['kullanici-sozlesmesi'], label:'’ni okudum, onayladım.', version:'örnek'},
    // From the product requirements, to be confirmed by the legal team.
    'ileti-onayi': {
      title:'İletişim ve Ticari Elektronik İleti Onayı',
      version:'örnek',
      sections:[['','Kişisel verilerimin, yürürlükteki mevzuat kapsamında işlenmesini ve tarafıma ürün, hizmet, kampanya, indirim, tanıtım ve bilgilendirme içerikli ticari elektronik iletiler gönderilmesini kabul ediyorum. İletişim tercihlerimi aşağıda belirttiğim kanallar üzerinden onaylıyorum. Vermiş olduğum onayı dilediğim zaman geri alabileceğimi biliyorum.']]
    },
    'saglayici-eki': {
      title:'Google / Apple’dan Alınan Bilgiler Aydınlatma Eki',
      label:'’ni okudum.',
      version:'örnek',
      note:sampleNote,
      sections:sample(['Alınan bilgiler','Kullanım amacı','Aktarım','Saklama süresi','Haklarınız','Başvuru yolları'])
    },
    'emlakci-sozlesmesi': {
      title:'Emlakçı Uzak Mesafe Hizmet Sözleşmesi',
      label:'’ni okudum, onaylıyorum.',
      version:'örnek',
      note:sampleNote,
      sections:sample(agreement)
    }
  };
})(typeof window !== 'undefined' ? window.GK : module.exports);
