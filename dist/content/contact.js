// Bize Ulaşın. Draft copy, the page is built from it.
(function (scope) {
  scope.contact = {
    title:'Bize Ulaşın',
    description:'GarantiKiram’a soru, öneri ve şikâyetinizi yazın. Üyelik, kira sözleşmesi, ödeme ve sigorta konularında size dönelim.',
    lead:'Sorunuzu yazın, size bıraktığınız telefon ya da e-postadan dönelim.',
    questions:['Yanıtı hemen görmek ister misiniz?','Sıkça sorulan sorulara bakın'],
    // Shown while the message goes nowhere.
    preview:'Bu bir önizlemedir. Mesajınız kimseye gönderilmez, yalnızca bu tarayıcıda saklanır.',
    reach:'Cep telefonu ya da e-postadan en az birini yazın.',
    roles:[['kiraci','Kiracı'],['emlakci','Emlakçı'],['evsahibi','Mülk Sahibi'],['diger','Diğer']],
    topics:[
      ['uyelik','Üyelik ve giriş'],
      ['sozlesme','Kira sözleşmesi'],
      ['odeme','Ödeme ve ücretler'],
      ['sigorta','Sigorta'],
      ['oneri','Öneri ya da şikâyet'],
      ['diger','Diğer']
    ],
    sent:['Mesajınızı aldık','Başvuru numaranız:','Bize yeniden yazarsanız bu numarayı belirtin.']
  };
})(typeof window !== 'undefined' ? window.GK : module.exports);
