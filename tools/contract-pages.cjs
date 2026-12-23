'use strict';
// The pages of a rental contract: the form, its status, the invitation, the payment, a new card, a
// new property and the printed contract. Used by account-pages.cjs, which hands over the form parts.
const {config}=require('../dist/config.js');
const {approvals}=require('../dist/content/legal.js');
const {contractTexts}=require('../dist/content/contract.js');

module.exports=({page,step,input,number,picked,select,selectField,textArea,approval,address,phoneInput,emailInput,code,errorLine,describedBy,note,icon,presenter})=>{
  const {demoHelpers}=config.flags;
  const {guide,steps:names,features,terms,termPending,checkNote,withdrawal,shareBoxes,standingOrder,withdrawalRight,withdrawalRightBox,insuranceBanner}=contractTexts;
  const block=(name,content)=>'    <div data-step="'+name+'" hidden>\n'+content+'    </div>\n';
  const head=(title,text='')=>'      <div class="step-head"><h1 tabindex="-1">'+title+'</h1>'+(text?'<p class="entry-lead">'+text+'</p>':'')+'</div>\n';
  const moneyInput=(id,label,text='')=>'          <div class="field" id="'+id+'-field"><label for="'+id+'">'+label+'</label><div class="money"><input type="text" inputmode="numeric" id="'+id+'" maxlength="11" autocomplete="off"'+describedBy(id,text)+'><span>TRY</span></div>'+note(id,text)+errorLine(id)+'</div>\n';
  // A box whose text stands next to it.
  const tick=(id,text,hidden=false)=>'            <div'+(hidden?' hidden':'')+'><div class="approval"><input type="checkbox" id="'+id+'" aria-describedby="'+id+'-error"><p><label for="'+id+'">'+text+'</label></p></div>'+errorLine(id)+'</div>\n';
  // One box for two texts, both read in the panel.
  const readBoth=id=>{
    const [first,second]=['on-bilgilendirme','mesafeli-hizmet'];
    const open=(name,suffix)=>'<button type="button" class="text-link" data-read="'+id+'" data-text="'+name+'">'+approvals[name].title+'</button>'+suffix;
    return '            <div><div class="approval"><input type="checkbox" id="'+id+'" data-approve="'+first+' '+second+'" aria-label="'+approvals[first].title+'’nu ve '+approvals[second].title+'’ni okudum ve kabul ediyorum." aria-describedby="'+id+'-error"><p>'+open(first,'’nu ve ')+open(second,'’ni ')+'<label for="'+id+'">okudum ve kabul ediyorum.</label></p></div>'+errorLine(id)+'</div>\n';
  };
  const depositChoices=(id,label)=>picked(id,label,[['1','1 kira'],['2','2 kira'],['3','3 kira'],['other','Diğer']]);
  const payerChoices=(id,label)=>picked(id,label,Object.entries(contractTexts.payers));
  // The approvals of an Ev Sahibi who pays all or half of the Hakediş.
  const share='          <div class="share" id="share">\n            <h2>Sözleşme ve Hakediş Onay Formu</h2>\n            <p class="notice"><strong>Çekilme Kısıtı Bilgilendirmesi</strong><br><span id="share-text"></span></p>\n            <div class="approvals">\n'+
    tick('share-withdrawal',shareBoxes[0])+tick('share-right',shareBoxes[1])+readBoth('share-texts')+'            </div>\n          </div>\n';
  // Presenter tools of a contract: the other people in it. presenter.js writes the buttons.
  const others=presenter('    <div data-demo-others hidden></div>\n');

  const form=
    block('blocked',head('Kira sözleşmesi')+'      <p class="notice" id="blocked-text"></p>\n      <a class="btn" id="blocked-link"></a>\n')+
    block('guide',head(guide.title,guide.text)+'      <p class="notice" id="open-draft" hidden></p>\n      <ol class="guide-steps">'+names.map(([title,text])=>'<li><strong>'+title+'</strong><span>'+text+'</span></li>').join('')+'</ol>\n      <p class="form-error" role="alert" hidden></p>\n      <div class="step-actions"><button type="button" class="btn" id="start-contract">'+contractTexts.start.button+'</button><a class="text-link" id="guide-skip">'+guide.skip+'</a></div>\n')+
    step('property','Hangi taşınmaz kiraya verilecek?','','          <div class="field" role="radiogroup" id="property" aria-label="Taşınmaz" aria-describedby="property-error"><div class="options" id="property-list"></div>'+errorLine('property')+'</div>\n          <p><a class="text-link" id="add-property"></a></p>\n')+
    step('tenant','Kiracınız kim?','Davetiyeyi bu bilgilere göndereceğiz.',
      picked('party-kind','Kiracı türü',[['bireysel','Bireysel'],['kurumsal','Şirket']])+
      input('party-name','Ad soyad')+phoneInput('party-phone','Telefon ya da e-postadan biri yeterlidir.','off')+emailInput('party-email','','off'))+
    step('agent','Sözleşmede emlakçı var mı?','',
      picked('agent-has','Emlakçı',[['no','Hayır, emlakçı yok'],['yes','Evet, emlakçı var']])+
      '          <div class="fields" id="agent-fields" hidden>\n            <div class="notice" id="agent-chosen" hidden></div>\n            <div id="agent-picker"></div>\n            <div class="fields" id="agent-new" hidden>\n'+
      input('agent-name','Emlakçının adı ya da unvanı')+phoneInput('agent-phone','Telefon ya da e-postadan biri yeterlidir.','off')+emailInput('agent-email','','off')+'            </div>\n            <button type="button" class="text-link" id="agent-other"></button>\n          </div>\n')+
    step('term','Kira ne zaman başlıyor?','',
      picked('purpose','Kullanım amacı',Object.entries(contractTexts.purposes))+
      input('start-date','Başlangıç tarihi',{type:'date'})+
      picked('months','Süre',[['12','1 yıl'],['24','2 yıl'],['36','3 yıl']])+'          <p class="fine" id="end-date" role="status"></p>\n')+
    step('rent','Kira tutarı ve ödeme günü','',
      moneyInput('rent','Aylık kira')+
      selectField('payday','Ödeme günü',Array.from({length:28},(_,i)=>[i+1,'Her ayın '+(i+1)+'. günü']))+
      '          <div class="known"><p class="label" id="iban-label"></p><p id="iban-known"></p><button type="button" class="text-link" id="iban-change">Başka hesap yaz</button></div>\n'+
      '          <div id="iban-field" hidden>\n'+input('iban','IBAN',{attributes:'autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="32" placeholder="TR00 0000 0000 0000 0000 0000 00"',text:'Hesap kendi adınıza olmalıdır.'})+'          </div>\n')+
    step('deposit','Depozito ne kadar?','',depositChoices('deposit','Depozito')+moneyInput('deposit-amount','Depozito tutarı','En fazla 3 aylık kira.')+moneyInput('commission','Emlakçı komisyonu, KDV hariç','En fazla 1 aylık kira. Tamamını Kiracı öder.'))+
    step('condition','Taşınmaz eşyalı mı?','',picked('furnished','Taşınmazın durumu',[['no','Eşyasız'],['yes','Eşyalı']])+
      '          <div id="items-field" hidden>\n'+textArea('items','Demirbaş listesi (isteğe bağlı)',{length:600,text:'Her satıra bir eşya yazın. Örnek: Buzdolabı'})+'          </div>\n'+
      '          <details class="more"><summary>Taşınmazın diğer bilgileri (isteğe bağlı)</summary><div class="inputs">\n'+
      Object.entries(features).map(([id,label])=>['lift','parking'].includes(id)?'          '+select('feature-'+id,label,[['Var','Var'],['Yok','Yok']])+'\n':input('feature-'+id,label)).join('')+'          </div></details>\n')+
    step('terms','Sözleşme şartları','Hazır şartlar seçili gelir. İstemediğinizin işaretini kaldırabilirsiniz.',
      '          <fieldset class="terms"><legend class="visually-hidden">Hazır şartlar</legend>'+Object.entries(terms).map(([id,title])=>'<label class="checkline"><span>'+title+'<small>'+termPending+'</small></span><input type="checkbox" name="terms" value="'+id+'"></label>').join('')+'</fieldset>\n'+
      '          <details class="more"><summary>Kendi şartınızı ekleyin (isteğe bağlı)</summary>\n'+textArea('own-term','Eklemek istediğiniz şart',{length:600})+'          </details>\n')+
    step('payer','GarantiKiram Hakedişini kim ödeyecek?','GarantiKiram Hakedişi sözleşmenin parçası değildir. Seçiminiz ilk ödeme ve aylık kiralar için geçerlidir.',
      '          <div id="payer-table"></div>\n'+payerChoices('payer','Ödeyen taraf')+'          <div class="specs" id="payer-result" role="status" hidden></div>\n')+
    step('check','Bilgileri kontrol edin','','          <div class="summary" id="check"></div>\n          <p class="notice">'+checkNote+'</p>\n')+
    step('approvals','Onaylarınız','','          <div class="approvals">\n'+approval('approve-deposit','depozito')+tick('approve-withdrawal',withdrawal,true)+'          </div>\n',{button:'Sözleşmeyi oluştur'})+
    step('invite','Davetiyeleri gönderin','Davetiyenin nereye gideceğini seçin.','          <div class="fields" id="invite-list"></div>\n          <div class="field" role="group" id="invite" aria-label="Gönderim yolları" aria-describedby="invite-error">'+errorLine('invite')+'</div>\n          <p class="notice">Bu bir önizlemedir, mesaj gönderilmez.</p>\n',{button:'Davetiyeleri gönder',back:'<a class="text-link" data-later-link>Sonra gönder</a>'});

  const invitation=
    block('message','      <span class="done-mark" id="message-mark">'+icon('page')+'</span>\n'+head('<span id="message-title"></span>','<span id="message-text"></span>')+'      <div class="actions"><a class="btn" id="message-link"></a></div>\n')+
    step('notice','Kira sözleşmesi davetiniz var','','          <p class="notice" id="notice-text"></p>\n',{button:'Daveti açın',back:''})+
    block('code',head('Kodu yazın')+code)+
    step('details','Kira sözleşmesi daveti','<span id="details-lead"></span>','          <div class="summary" id="details"></div>\n          <div><h2 class="sub">Ödeme rakamları</h2><div id="details-fees"></div></div>\n          <p class="fine" id="deadline"></p>\n',{button:'Onaylıyorum',back:'',after:'          <details class="more"><summary>Başka bir yanıt verin</summary><div class="options" id="other-answers"></div></details>\n'})+
    step('correct','Düzeltme isteyin','<span id="correct-left"></span>',
      '          <div class="field" role="radiogroup" id="correct-field" aria-labelledby="correct-field-label" aria-describedby="correct-field-error"><p class="label" id="correct-field-label">Neyi değiştirmek istersiniz?</p><div class="options"></div>'+errorLine('correct-field')+'</div>\n'+
      moneyInput('correct-amount','Önerdiğiniz tutar')+'          <div id="correct-deposit-choice" hidden>\n'+depositChoices('correct-deposit','Önerdiğiniz depozito')+'          </div>\n          <div id="correct-payer-choice" hidden>\n'+payerChoices('correct-payer','Hakedişi kim ödesin?')+'          </div>\n'+
      textArea('correct-note','Notunuz (isteğe bağlı)',{length:300}),{button:'Talebi gönder'})+
    step('owner','Ev Sahibi onayları','<span id="owner-lead"></span>','          <div class="approvals">\n'+tick('owner-property','Bu taşınmazın bana ait olduğunu ya da kiraya verme yetkim bulunduğunu onaylıyorum.')+approval('approve-deposit','depozito')+'          </div>\n'+share,{button:'Onaylıyorum'})+
    block('account',head('<span id="account-title"></span>','<span id="account-text"></span>')+'      <div class="actions"><a class="btn" id="account-go"></a><a class="btn outline" id="account-other"></a></div>\n      <p class="fine"><button type="button" class="text-link" data-back>Davetiyeye dön</button></p>\n');

  const payment=
    step('info','Ödeme ön bilgilendirme formu','<span id="info-lead"></span>','          <div id="info-table"></div>\n          <p class="notice" id="info-monthly"></p>\n',{button:'Devam et',back:'<a class="text-link" data-status-link>Geri</a>'})+
    step('approve','Ödeme onay formu','','          <div class="specs" id="approve-total"></div>\n          <div class="approvals">\n'+tick('approve-order','<span id="order-text"></span>')+'          </div>\n'+
      '          <details class="more" open><summary>Cayma Hakkı Bilgilendirmesi</summary><p>'+withdrawalRight+'</p></details>\n          <div class="approvals">\n'+tick('approve-right',withdrawalRightBox)+readBoth('approve-texts')+'          </div>\n',{button:'Ödemeyi Onayla'})+
    step('card','Hangi kartla ödeyeceksiniz?','<span id="card-lead"></span>','          <div class="field" role="radiogroup" id="pay-card" aria-label="Kart" aria-describedby="pay-card-error"><div class="options" id="card-list"></div>'+errorLine('pay-card')+'</div>\n          <p><a class="text-link" id="card-add">Kart ekle</a></p>\n',{button:'Bankaya geçin'})+
    step('pos','Garanti BBVA ödeme sayfası','','          <p class="notice"><strong>Bu bir önizlemedir.</strong> Bankanın sayfası burada açılmaz, karttan para çekilmez.</p>\n          <div class="specs" id="pos-rows"></div>\n'+
      '          <div class="field"><label for="pos-code">Bankanızdan gelen 6 haneli kod</label><input class="input code" type="text" id="pos-code" inputmode="numeric" maxlength="6" autocomplete="off" aria-describedby="pos-code-note pos-code-error"><small id="pos-code-note">Önizlemede 6 haneli her kod geçer.</small>'+errorLine('pos-code')+'</div>\n',{button:'Ödemeyi tamamla',back:'<button type="button" class="text-link" data-back>Vazgeç</button>'})+
    block('done','      <span class="done-mark">'+icon('tick')+'</span>\n'+head('Ödeme başarılı','<span id="paid-text"></span>')+'      <div class="actions"><a class="btn" id="paid-document">Sözleşmeyi görün</a><a class="btn outline" id="paid-account">Hesabıma git</a></div>\n      <h2 class="sub">Ödediğiniz tutarlar</h2>\n      <div id="paid-table"></div>\n      <div class="specs" id="paid-card"></div>\n'+
      '      <button type="button" class="insurance-banner" data-insurance>'+icon('shield')+'<span><strong>'+insuranceBanner+'</strong><small>GarantiKiramsigorta.com.tr</small></span>'+icon('ileri')+'</button>\n');

  const card=
    step('form','Kartınızı ekleyin','GarantiPay güvenli kart sayfası','          <p class="notice"><strong>Bu bir önizlemedir.</strong> Gerçek kart bilginizi yazmayın. Yazdıklarınız saklanmaz ve hiçbir yere gönderilmez.'+(demoHelpers?' <button type="button" class="text-link" id="sample-card">Örnek kartı kullan</button>':'')+'</p>\n'+
      input('card-holder','Kartın üzerindeki ad soyad')+input('card-number','Kart numarası',{attributes:'inputmode="numeric" maxlength="19" autocomplete="off" placeholder="0000 0000 0000 0000"'})+
      '          <div class="inputs">\n'+input('card-until','Son kullanma (AA/YY)',{attributes:'inputmode="numeric" maxlength="5" autocomplete="off" placeholder="AA/YY"'})+input('card-code','Güvenlik kodu (CVV)',{attributes:number(3)})+'          </div>\n'+
      input('card-name','Karta bir ad verin (isteğe bağlı)',{attributes:'maxlength="24" autocomplete="off"',text:'Örnek: Kira kartım. Kartınızı bu adla görürsünüz.'})+
      '          <div class="approvals">\n'+approval('approve-pay','garantipay')+'          </div>\n',{button:'Kartı ekle',back:'<a class="text-link" data-return>Geri</a>'})+
    block('done','      <span class="done-mark">'+icon('tick')+'</span>\n'+head('<span id="card-added"></span>','<span id="card-shown"></span>')+'      <div class="actions"><a class="btn" data-return id="card-next"></a></div>\n');

  const property=
    step('form','<span id="property-title"></span>','Adresi sırayla seçin.',address('property-address')+
      '          <div class="fields" id="owner-only" hidden>\n'+picked('authority','Yukarıda bilgilerini girdiğim mülkün',[['tapu','Tapu/hisse sahibiyim.'],['vekalet','Kiralanması için vekaletnamem var.']])+
      '          <div class="field" id="document-field" hidden><label for="document">Vekaletname (PDF ya da fotoğraf)</label><input class="input file" type="file" id="document" accept=".pdf,image/*" aria-describedby="document-note document-error"><small id="document-note">Önizlemede dosya yüklenmez, yalnızca adı saklanır.</small>'+errorLine('document')+'</div>\n          </div>\n'+
      '          <div class="fields" id="agent-only" hidden>\n            <h2 class="sub">Ev Sahibi</h2>\n            <p>Kiralama yetkisi için Ev Sahibine davetiye göndereceğiz.</p>\n'+input('owner-name','Ad soyad')+phoneInput('owner-phone','Telefon ya da e-postadan biri yeterlidir.','off')+emailInput('owner-email','','off')+'          </div>\n',{button:'Taşınmazı ekle',back:'<a class="text-link" data-return>Geri</a>'})+
    block('done','      <span class="done-mark">'+icon('tick')+'</span>\n'+head('Yetki talebiniz iletildi','Ev Sahibi onay verdiğinde bu taşınmaz için kira sözleşmesi başlatabilirsiniz.')+'      <div class="actions"><a class="btn" data-return>Portföyüme dön</a></div>\n');

  const vars=(steps,extra={})=>()=>({steps,presenter:others,...extra});
  return [
    page('kira-sozlesmesi','contract-form','Kira Sözleşmesi Oluştur','Kira sözleşmenizi adım adım hazırlayın, Kiracınızı ve varsa emlakçınızı davet edin.',['contract-parts.js','contract-form.js'],vars(form)),
    page('sozlesme-durumu','contract-status','Sözleşme durumu','Kira sözleşmenizin davetiyeleri, onayları ve ödeme bilgileri.',['contract-parts.js','contract-status.js'],vars('',{share})),
    page('davet','invitation','Kira sözleşmesi daveti','GarantiKiram kira sözleşmesi davetinizi açın ve yanıtlayın.',['contract-parts.js','invitation.js'],vars(invitation)),
    page('odeme','payment','Ödeme','Kira sözleşmenizin ilk ödemesi: ön bilgilendirme, onay ve kart.',['contract-parts.js','payment.js'],vars(payment)),
    page('kart-ekle','card-form','Kart ekle','Kira ödemeleriniz için kredi kartınızı tanımlayın.',['contract-parts.js','card.js'],vars(card)),
    page('mulk-ekle','property-form','Taşınmaz ekle','Kiraya verilecek taşınmazı adresiyle ekleyin.',['contract-parts.js','property.js'],vars(property)),
    page('sozlesme-belgesi','document','Kira sözleşmesi belgesi','Tamamlanan kira sözleşmenizin yazdırılabilir hali.',['contract-parts.js','barcode.js','document.js'],vars(''))
  ];
};
