// Cookie band and preferences.
(function (scope) {
  scope.cookies = {
    text:'Size daha iyi bir deneyim sunmak için çerezler kullanıyoruz. Zorunlu çerezler sitenin çalışması için gereklidir; diğer çerezleri onayınızla kullanırız. Ayrıntılı bilgi için <a href="{root}cerez-politikasi/">Çerez Politikası</a>’nı inceleyebilirsiniz.',
    accept:'Tümünü kabul et',
    reject:'Tümünü reddet',
    manage:'Tercihleri yönet',
    save:'Seçimlerimi kaydet',
    title:'Çerez Tercihleri',
    // The descriptions are drafts.
    categories:[
      ['zorunlu','Zorunlu','Sitenin çalışması için gereklidir. Her zaman açıktır, kapatılamaz.'],
      ['islevsel','İşlevsel','Seçimlerinizin hatırlanmasını sağlar.'],
      ['analitik','Performans ve analitik','Sitenin nasıl kullanıldığını ölçer.'],
      ['pazarlama','Pazarlama ve hedefleme','İlginizi çekebilecek tanıtımların gösterilmesini sağlar.']
    ]
  };
})(typeof window !== 'undefined' ? window.GK : module.exports);
