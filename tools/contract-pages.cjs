'use strict';
// The pages of a rental contract: the form, the form for a contract that is moved here, the status,
// the invitation, the payment, a new card, a new property and the printed contract. Used by
// account-pages.cjs, which hands over the form parts.
const {config}=require('../dist/config.js');
const {approvals}=require('../dist/content/legal.js');
const {contractTexts}=require('../dist/content/contract.js');

module.exports=({page,step,input,number,picked,select,selectField,textArea,approval,address,phoneInput,emailInput,code,errorLine,describedBy,note,duty,icon,presenter})=>{
  const {demoHelpers}=config.flags;
  const {guide,steps:names,features,terms,termPending,checkNote,insuranceBanner,insurance,transfer:transferTexts}=contractTexts;
  const block=(name,content)=>'    <div data-step="'+name+'" hidden>\n'+content+'    </div>\n';
  const head=(title,text='')=>'      <div class="step-head"><h1 tabindex="-1">'+title+'</h1>'+(text?'<p class="entry-lead">'+text+'</p>':'')+'</div>\n';
  const moneyInput=(id,label,text='')=>'          <div class="field" id="'+id+'-field"><label for="'+id+'">'+label+'</label><div class="money"><input type="text" inputmode="numeric" id="'+id+'" maxlength="11" autocomplete="off"'+describedBy(id,text)+'><span>TRY</span></div>'+note(id,text)+errorLine(id)+'</div>\n';
  // One box for two texts, both read in the panel.
  const readBoth=id=>{
    const [first,second]=['on-bilgilendirme','mesafeli-hizmet'];
    const open=(name,suffix)=>'<button type="button" class="text-link" data-read="'+id+'" data-text="'+name+'">'+approvals[name].title+'</button>'+suffix;
    return '            <div><div class="approval"><input type="checkbox" id="'+id+'" data-approve="'+first+' '+second+'" aria-label="'+approvals[first].title+'’nu ve '+approvals[second].title+'’ni okudum ve kabul ediyorum." aria-describedby="'+id+'-error"><p>'+open(first,'’nu ve ')+open(second,'’ni ')+'<label for="'+id+'">okudum ve kabul ediyorum.</label></p></div>'+errorLine(id)+'</div>\n';
  };
  const depositChoices=(id,label)=>picked(id,label,[['0','Depozito yok'],['1','1 kira'],['2','2 kira'],['3','3 kira'],['other','Diğer']]);
  const payerChoices=(id,label)=>picked(id,label,Object.entries(contractTexts.payers));
  // The approvals of a Mülk Sahibi who pays all or half of the Hak Ediş.
  const share='          <div class="share" id="share">\n            <h2>Sözleşme ve Hak Ediş Onay Formu</h2>\n            <div class="approvals">\n'+
    approval('share-withdrawal','hak-edis-payi')+approval('share-right','cayma-evsahibi')+readBoth('share-texts')+'            </div>\n          </div>\n';
  const ibanInput=(label,text='')=>input('iban',label,{attributes:'autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="32" placeholder="TR00 0000 0000 0000 0000 0000 00"',text});
  const records=items=>'<ul class="record-list">'+items.map(([title,text])=>'<li><strong>'+title+'</strong>'+(text?'<span>'+text+'</span>':'')+'</li>').join('')+'</ul>';

  // Presenter tools of a contract: the other people in it. presenter.js writes the buttons.
  const others=presenter('    <div data-demo-others hidden></div>\n');

  const form=
    block('blocked',head('Kira sözleşmesi')+'      <p class="notice" id="blocked-text"></p>\n      <a class="btn" id="blocked-link"></a>\n')+
    step('start',contractTexts.start.button,'Yeni bir sözleşme mi hazırlayacaksınız, süren sözleşmenizi mi taşıyacaksınız?','          <p class="notice" id="open-transfer" hidden></p>\n          <div class="field" role="radiogroup" id="start-kind" aria-label="Sözleşme türü" aria-describedby="start-kind-error"><div class="options" id="start-options"></div>'+errorLine('start-kind')+'</div>\n',{back:'<a class="text-link" id="start-leave">Vazgeç</a>'})+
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
      '          <div id="iban-field" hidden>\n'+ibanInput('IBAN','Hesap kendi adınıza olmalıdır.')+'          </div>\n')+
    step('deposit','Depozito ne kadar?','',depositChoices('deposit','Depozito')+moneyInput('deposit-amount','Depozito tutarı','En fazla 3 aylık kira.')+moneyInput('commission','Emlakçı komisyonu, KDV hariç','En fazla 1 aylık kira. Tamamını Kiracı öder.'))+
    step('condition','Taşınmaz eşyalı mı?','',picked('furnished','Taşınmazın durumu',[['no','Eşyasız'],['yes','Eşyalı']])+
      '          <div id="items-field" hidden>\n'+textArea('items','Demirbaş listesi (isteğe bağlı)',{length:600,text:'Her satıra bir eşya yazın. Örnek: Buzdolabı'})+'          </div>\n'+
      '          <details class="more"><summary>Taşınmazın diğer bilgileri (isteğe bağlı)</summary><div class="inputs">\n'+
      Object.entries(features).map(([id,label])=>['lift','parking'].includes(id)?'          '+select('feature-'+id,label,[['Var','Var'],['Yok','Yok']])+'\n':input('feature-'+id,label)).join('')+'          </div></details>\n')+
    step('terms','Sözleşme şartları','Hazır şartlar seçili gelir. İstemediğinizin işaretini kaldırabilirsiniz.',
      '          <fieldset class="terms"><legend class="visually-hidden">Hazır şartlar</legend>'+Object.entries(terms).map(([id,title])=>'<label class="checkline"><span>'+title+'<small>'+termPending+'</small></span><input type="checkbox" name="terms" value="'+id+'"></label>').join('')+'</fieldset>\n'+
      '          <details class="more"><summary>Kendi şartınızı ekleyin (isteğe bağlı)</summary>\n'+textArea('own-term','Eklemek istediğiniz şart',{length:600})+'          </details>\n')+
    step('payer','GarantiKiram Hak Edişini kim ödeyecek?','GarantiKiram Hak Edişi sözleşmenin parçası değildir. Seçiminiz ilk ödeme ve aylık kiralar için geçerlidir.',
      '          <div id="payer-table"></div>\n'+payerChoices('payer','Ödeyen taraf')+'          <div class="specs" id="payer-result" role="status" hidden></div>\n')+
    step('check','Bilgileri kontrol edin','','          <div class="summary" id="check"></div>\n          <p class="notice">'+checkNote+'</p>\n')+
    step('approvals','Onaylarınız','','          <div class="approvals">\n'+approval('approve-deposit','depozito')+approval('approve-withdrawal','cekilme',{hidden:true})+'          </div>\n',{button:'Sözleşmeyi oluştur'})+
    step('invite','Davetiyeleri gönderin','Davetiyenin nereye gideceğini seçin.','          <div class="fields" id="invite-list"></div>\n          <div class="field" role="group" id="invite" aria-label="Gönderim yolları" aria-describedby="invite-error">'+errorLine('invite')+'</div>\n          <p class="notice">Bu bir önizlemedir, mesaj gönderilmez.</p>\n',{button:'Davetiyeleri gönder',back:'<a class="text-link" data-later-link>Sonra gönder</a>'});

  // Mevcut kira sözleşmesini taşıma. A Mülk Sahibi picks one of the own properties, a Kiracı the address.
  const transfer=
    step('property','Hangi evin sözleşmesini taşıyorsunuz?','<span id="property-lead"></span>','          <p class="notice" id="transfer-info"></p>\n'+
      '          <div id="property-own" hidden><div class="field" role="radiogroup" id="property" aria-label="Taşınmaz" aria-describedby="property-error"><div class="options" id="property-list"></div>'+errorLine('property')+'</div>\n          <p><a class="text-link" id="add-property"></a></p></div>\n'+
      '          <div id="property-typed" hidden>\n'+address('property-address')+'          </div>\n')+
    step('party','<span id="party-title"></span>','Davetiye hem SMS hem e-posta ile gider.',input('party-name','Ad soyad')+phoneInput('party-phone','','off')+emailInput('party-email','','off'))+
    step('rent','Kiranız ne kadar, hangi gün ödeniyor?','',moneyInput('rent','Aylık kira','Son artıştan sonraki güncel tutar.')+
      selectField('payday','Kira ödeme günü',Array.from({length:31},(_,i)=>[i+1,'Her ayın '+(i+1)+'. günü'])).replace('</select>','</select><small>Eski sözleşmenizdeki gün. İlk çekim bu günde yapılır.</small>')+
      '          <div id="iban-field" hidden>\n'+ibanInput('Kiranın yatacağı IBAN','Hesap kendi adınıza olmalıdır.')+'          </div>\n')+
    step('term','Sözleşme ne zaman başladı?','Bilgileri eski sözleşmenizdeki gibi yazın.',
      input('start-date','Başlangıç tarihi',{type:'date'})+
      picked('months','Sözleşme dönemi',[...Object.entries(transferTexts.terms),['other','Diğer']])+
      '          <div id="months-field" hidden>\n'+input('months-other','Dönem kaç ay?',{attributes:number(3)})+'          </div>\n'+
      picked('renewal','Kira yenileme şekli',Object.entries(transferTexts.renewals))+
      input('renewal-date','İlk kira yenileme tarihi',{type:'date',text:'Başlangıç tarihi ve döneme göre hesaplanır. İsterseniz değiştirin.'}))+
    step('file','Eski sözleşmenizi ekleyin','Tüm sayfalar tek bir PDF dosyasında olmalı.','          <div class="field"><label for="old-contract">Eski kira sözleşmesi (PDF)</label><input class="input file" type="file" id="old-contract" accept=".pdf,application/pdf" aria-describedby="old-contract-note old-contract-error"><small id="old-contract-note">Önizlemede dosya yüklenmez, yalnızca adı saklanır.</small>'+errorLine('old-contract')+'</div>\n          <p class="notice" id="old-contract-name" role="status" hidden></p>\n')+
    step('payer','GarantiKiram Hak Edişini kim ödeyecek?','<span id="payer-lead"></span>',payerChoices('payer','Ödeyen taraf')+'          <div class="specs" id="payer-result" role="status" hidden></div>\n')+
    step('check','Taşıma talebini kontrol edin','','          <div class="notice warning" id="correction" hidden></div>\n          <div class="summary" id="check"></div>\n          <div><h2 class="sub">Tahmini ödemeler</h2><div class="specs" id="estimate"></div><p class="fine" id="estimate-note"></p></div>\n'+
      '          <details class="more"><summary>Davetiye mesajını görün</summary><p class="message" id="invite-text"></p></details>\n          <div class="approvals">\n'+approval('approve-owner','tasima-beyani-evsahibi',{hidden:true})+approval('approve-tenant','tasima-beyani-kiraci',{hidden:true})+'          </div>\n'+share+'          <p class="notice">Bu bir önizlemedir, mesaj gönderilmez.</p>\n',{button:'<span id="send-text"></span>'});

  const invitation=
    block('message','      <span class="done-mark" id="message-mark">'+icon('page')+'</span>\n'+head('<span id="message-title"></span>','<span id="message-text"></span>')+'      <div class="actions"><a class="btn" id="message-link"></a></div>\n')+
    step('notice','Kira sözleşmesi davetiniz var','','          <p class="notice" id="notice-text"></p>\n',{button:'Daveti açın',back:''})+
    // Two answers for a contract that is moved here: what is wrong in it, or why it is refused.
    step('mark','Düzeltme isteyin','Yanlış olan bilgileri işaretleyin. Form düzeltilmesi için geri gönderilir.','          <div class="field terms" role="group" id="mark-fields" aria-label="Düzeltilecek bilgiler" aria-describedby="mark-fields-error"><div id="mark-list"></div>'+errorLine('mark-fields')+'</div>\n'+textArea('mark-note','Neyi düzeltmeli?',{length:300}),{button:'Talebi gönder'})+
    step('reason','Talebi neden reddediyorsunuz?','Gerekçeniz karşı tarafa iletilir. Kira sözleşmeniz geçerliliğini korur.',textArea('refuse-reason','Gerekçeniz',{length:300}),{button:'Reddet'})+
    block('code',head('Kodu yazın')+code)+
    step('details','<span id="details-title">Kira sözleşmesi daveti</span>','<span id="details-lead"></span>','          <div class="summary" id="details"></div>\n          <div><h2 class="sub">Ödeme rakamları</h2><div id="details-fees"></div></div>\n          <p class="fine" id="deadline"></p>\n',{button:'Onaylıyorum',back:'',after:'          <details class="more"><summary>Başka bir yanıt verin</summary><div class="options" id="other-answers"></div></details>\n'})+
    step('correct','Düzeltme isteyin','<span id="correct-left"></span>',
      '          <div class="field" role="radiogroup" id="correct-field" aria-labelledby="correct-field-label" aria-describedby="correct-field-error"><p class="label" id="correct-field-label">Neyi değiştirmek istersiniz?</p><div class="options"></div>'+errorLine('correct-field')+'</div>\n'+
      moneyInput('correct-amount','Önerdiğiniz tutar')+'          <div id="correct-deposit-choice" hidden>\n'+depositChoices('correct-deposit','Önerdiğiniz depozito')+'          </div>\n          <div id="correct-payer-choice" hidden>\n'+payerChoices('correct-payer','Hak Edişi kim ödesin?')+'          </div>\n'+
      textArea('correct-note','Notunuz (isteğe bağlı)',{length:300}),{button:'Talebi gönder'})+
    step('owner','Mülk Sahibi onayları','<span id="owner-lead"></span>','          <div id="iban-field" hidden>\n'+ibanInput('Kiranın yatacağı IBAN','Hesap kendi adınıza olmalıdır.')+'          </div>\n          <div class="approvals">\n'+approval('owner-property','mulk-beyani')+approval('approve-deposit','depozito')+'          </div>\n'+share,{button:'Onaylıyorum'})+
    block('account',head('<span id="account-title"></span>','<span id="account-text"></span>')+'      <div class="actions"><a class="btn" id="account-go"></a><a class="btn outline" id="account-other"></a></div>\n      <p class="fine"><button type="button" class="text-link" data-back>Davetiyeye dön</button></p>\n');

  const payment=
    step('info','Ödeme ön bilgilendirme formu','<span id="info-lead"></span>','          <div id="info-table"></div>\n          <p class="notice" id="info-monthly"></p>\n')+
    step('insurance','Sigorta seçenekleri','Bu adım isteğe bağlıdır. Seçim yapmadan devam edebilirsiniz.','          <div><h2 class="sub">'+insurance.includedTitle+'</h2>'+records(insurance.step.map(name=>[name]))+'<p class="fine">'+insurance.paid+'</p><p class="fine" id="insurance-company" hidden>'+insurance.company+'</p></div>\n'+
      '          <div><h2 class="sub">'+insurance.optionalTitle+'</h2>'+records(insurance.optional)+'<p class="fine">'+insurance.own+'</p></div>\n          <div class="approvals">\n'+approval('insurance-share','sigorta-paylasim')+'          </div>\n          <p><button type="button" class="btn outline" id="insurance-go">Sigorta sitesine geçin</button></p>\n')+
    step('approve','Ödeme onay formu','','          <div class="specs" id="approve-total"></div>\n          <p class="notice" id="approve-note" hidden></p>\n          <div class="approvals">\n'+approval('approve-order','duzenli-odeme')+approval('approve-right','cayma')+readBoth('approve-texts')+'          </div>\n',{button:'<span id="approve-button">Ödemeyi Onaylayın</span>',after:duty})+
    step('card','Hangi kartla ödeyeceksiniz?','<span id="card-lead"></span>','          <div class="field" role="radiogroup" id="pay-card" aria-label="Kart" aria-describedby="pay-card-error"><div class="options" id="card-list"></div>'+errorLine('pay-card')+'</div>\n          <p><a class="text-link" id="card-add">Kart ekle</a></p>\n',{button:'<span id="card-button">Bankaya geçin</span>'})+
    step('pos','Garanti BBVA ödeme sayfası','','          <p class="notice"><strong>Bu bir önizlemedir.</strong> Bankanın sayfası burada açılmaz, karttan para çekilmez.</p>\n          <div class="specs" id="pos-rows"></div>\n'+
      '          <div class="field"><label for="pos-code">Bankanızdan gelen 6 haneli kod</label><input class="input code" type="text" id="pos-code" inputmode="numeric" maxlength="6" autocomplete="off" aria-describedby="pos-code-note pos-code-error"><small id="pos-code-note">Önizlemede 6 haneli her kod geçer.</small>'+errorLine('pos-code')+'</div>\n',{button:'Ödemeyi tamamla',back:'<button type="button" class="text-link" data-back>Vazgeç</button>'})+
    block('done','      <span class="done-mark">'+icon('tick')+'</span>\n'+head('<span id="paid-title">Ödeme başarılı</span>','<span id="paid-text"></span>')+'      <div class="actions"><a class="btn" id="paid-document">Sözleşmeyi görün</a><a class="btn outline" id="paid-account">Hesabıma git</a></div>\n      <h2 class="sub" id="paid-heading">Ödediğiniz tutarlar</h2>\n      <div id="paid-table"></div>\n      <div class="specs" id="paid-card"></div>\n'+
      '      <button type="button" class="insurance-banner" data-insurance>'+icon('shield')+'<span><strong>'+insuranceBanner+'</strong><small>garantikiramsigorta.com</small></span>'+icon('ileri')+'</button>\n');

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
      '          <div class="fields" id="agent-only" hidden>\n            <h2 class="sub">Mülk Sahibi</h2>\n            <p>Kiralama yetkisi için Mülk Sahibine davetiye göndereceğiz.</p>\n'+input('owner-name','Ad soyad')+phoneInput('owner-phone','Telefon ya da e-postadan biri yeterlidir.','off')+emailInput('owner-email','','off')+'          </div>\n',{button:'Taşınmazı ekle',back:'<a class="text-link" data-return>Geri</a>'})+
    block('done','      <span class="done-mark">'+icon('tick')+'</span>\n'+head('Yetki talebiniz iletildi','Mülk Sahibi onay verdiğinde bu taşınmaz için kira sözleşmesi başlatabilirsiniz.')+'      <div class="actions"><a class="btn" data-return>Portföyüme dön</a></div>\n');

  const vars=(steps,extra={})=>()=>({steps,presenter:others,...extra});
  return [
    page('kira-sozlesmesi','contract-form','Kira Sözleşmesi Oluştur','Kira sözleşmenizi adım adım hazırlayın, Kiracınızı ve varsa emlakçınızı davet edin.',['contract-parts.js','contract-form.js'],vars(form,{duty})),
    page('sozlesme-tasima','transfer-form','Mevcut kira sözleşmesini taşıma','Mevcut kira sözleşmenizi GarantiKiram’a taşıyın, kira kartla ödensin.',['contract-parts.js','transfer-form.js'],vars(transfer,{duty,last:transferTexts.steps.length})),
    page('sozlesme-durumu','contract-status','Sözleşme durumu','Kira sözleşmenizin davetiyeleri, onayları ve ödeme bilgileri.',['contract-parts.js','contract-status.js'],vars('',{share,duty,deposit:approval('approve-deposit','depozito')})),
    page('davet','invitation','Kira sözleşmesi daveti','GarantiKiram kira sözleşmesi davetinizi açın ve yanıtlayın.',['contract-parts.js','invitation.js'],vars(invitation,{duty})),
    page('odeme','payment','Ödeme','Kira sözleşmenizin ilk ödemesi: ön bilgilendirme, onay ve kart.',['contract-parts.js','payment.js'],vars(payment)),
    page('kart-ekle','card-form','Kart ekle','Kira ödemeleriniz için kredi kartınızı tanımlayın.',['contract-parts.js','card.js'],vars(card)),
    page('mulk-ekle','property-form','Taşınmaz ekle','Kiraya verilecek taşınmazı adresiyle ekleyin.',['contract-parts.js','property.js'],vars(property,{duty})),
    page('sozlesme-belgesi','document','Kira sözleşmesi belgesi','Tamamlanan kira sözleşmenizin yazdırılabilir hali.',['contract-parts.js','barcode.js','document.js'],vars(''))
  ];
};
