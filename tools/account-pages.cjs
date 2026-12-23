'use strict';
// The membership, sign-in, welcome and profile pages. Used by build-pages.cjs.
const {config}=require('../dist/config.js');
const {account}=require('../dist/content/account.js');
const {approvals}=require('../dist/content/legal.js');
const {messages}=require('../dist/content/messages.js');
const {contact:contactTexts}=require('../dist/content/contact.js');
const {demoData}=require('../dist/services/demo-data.js');
const contractPages=require('./contract-pages.cjs');

module.exports=({roles,roleIds,icon,attr})=>{
  const {demoHelpers,garantiLogin,socialLogin}=config.flags;
  const noscript='<noscript><p class="notice">Bu sayfa JavaScript ile çalışır. Tarayıcınızda JavaScript’i açıp sayfayı yenileyin.</p></noscript>';

  // Form parts. Each has one line for its error, which fieldError() in site.js fills.
  const errorLine=id=>'<p class="field-error" id="'+id+'-error" hidden></p>';
  const note=(id,text)=>text?'<small id="'+id+'-note">'+text+'</small>':'';
  const describedBy=(id,text)=>' aria-describedby="'+(text?id+'-note ':'')+id+'-error"';
  const input=(id,label,{type='text',attributes='autocomplete="off"',text=''}={})=>
    '          <div class="field"><label for="'+id+'">'+label+'</label><input class="input" type="'+type+'" id="'+id+'" '+attributes+describedBy(id,text)+'>'+note(id,text)+errorLine(id)+'</div>\n';
  const number=(length,extra='')=>'inputmode="numeric" maxlength="'+length+'" autocomplete="off"'+extra;
  const passwordInput=(id,label,autocomplete,text='')=>
    '          <div class="field"><label for="'+id+'">'+label+'</label><div class="input with-button"><input type="password" id="'+id+'" autocomplete="'+autocomplete+'"'+describedBy(id,text)+'><button type="button" data-show="'+id+'" aria-label="'+label+': göster">Göster</button></div>'+note(id,text)+errorLine(id)+'</div>\n';
  const picked=(id,label,options)=>
    '          <div class="field" role="radiogroup" id="'+id+'" aria-labelledby="'+id+'-label" aria-describedby="'+id+'-error"><p class="label" id="'+id+'-label">'+label+'</p><div class="options">'+options.map(([value,text,small])=>'<label class="choice"><input type="radio" name="'+id+'" value="'+value+'"><span>'+text+(small?'<small>'+small+'</small>':'')+'</span></label>').join('')+'</div>'+errorLine(id)+'</div>\n';
  const select=(id,label,options=[],empty='Seçin')=>'<div class="field"><label for="'+id+'">'+label+'</label><select id="'+id+'"><option value="">'+empty+'</option>'+options.map(([value,text])=>'<option value="'+value+'">'+text+'</option>').join('')+'</select></div>';
  const selectField=(id,label,options)=>'          '+select(id,label,options).replace('<select id="'+id+'"','$&'+describedBy(id)).replace(/<\/div>$/,errorLine(id)+'</div>\n');
  const textArea=(id,label,{length,text=''})=>'          <div class="field"><label for="'+id+'">'+label+'</label><textarea class="input" id="'+id+'" rows="5" maxlength="'+length+'"'+describedBy(id,text)+'></textarea>'+note(id,text)+errorLine(id)+'</div>\n';
  // The name opens the text, the box ticks itself when the text is approved.
  const approval=(id,name,{label=approvals[name].label,hidden=false}={})=>{
    const suffix=label.match(/^\S*/)[0];
    return '            <div'+(hidden?' hidden':'')+'><div class="approval"><input type="checkbox" id="'+id+'" data-approve="'+name+'" aria-label="'+attr(approvals[name].title+label)+'" aria-describedby="'+id+'-error"><p><button type="button" class="text-link" data-read="'+id+'">'+approvals[name].title+suffix+'</button><label for="'+id+'">'+label.slice(suffix.length)+'</label></p></div>'+errorLine(id)+'</div>\n';
  };
  const address=id=>
    '          <div class="address" role="group" id="'+id+'" aria-label="Adres" aria-describedby="'+id+'-error">'+
    ['İl','İlçe','Mahalle','Cadde / sokak','Bina (dış kapı no)','Bağımsız bölüm (iç kapı no)'].map((label,i)=>select(id+'-'+i,label)).join('')+
    errorLine(id)+'<p class="verified" id="'+id+'-found" role="status" hidden></p></div>\n';

  const names=input('first-name','Ad',{attributes:'autocomplete="given-name"'})+input('last-name','Soyad',{attributes:'autocomplete="family-name"'});
  const phoneInput=(id,text,fill='tel')=>input(id,'Cep telefonu',{attributes:'inputmode="tel" autocomplete="'+fill+'" maxlength="17" placeholder="05XX XXX XX XX" data-phone',text});
  const emailInput=(id,text,fill='email')=>input(id,'E-posta',{attributes:'inputmode="email" autocomplete="'+fill+'" autocapitalize="none" spellcheck="false" placeholder="ornek@eposta.com"',text});
  const contact=input('contact','Cep telefonu ya da e-posta',{attributes:'autocomplete="username" autocapitalize="none" spellcheck="false"'});
  const newPassword=passwordInput('password','Şifre','new-password','En az 8 karakter. En az 1 büyük harf, 1 küçük harf ve 1 rakam.')+passwordInput('password-repeat','Şifre tekrarı','new-password');
  const joinApprovals=approval('approve-kvkk','kvkk')+approval('approve-terms','kullanici-sozlesmesi');
  const marketing=approval('marketing-phone','ileti-onayi',{label:' (SMS, isteğe bağlı)'})+approval('marketing-email','ileti-onayi',{label:' (e-posta, isteğe bağlı)',hidden:true});

  const code='        <p class="entry-lead" id="code-sent"></p>\n'+
    (demoHelpers?'        <p class="demo-note">Önizlemede mesaj gönderilmez, 6 haneli her kod geçer. <button type="button" class="text-link" data-demo-code>Kodu doldur</button></p>\n':'')+
    '        <form id="code-form" novalidate>\n          <div class="field"><label for="code">6 haneli kod</label><input class="input code" type="text" id="code" inputmode="numeric" maxlength="6" autocomplete="one-time-code" aria-describedby="code-time code-error"><small id="code-time"></small>'+errorLine('code')+'</div>\n'+
    '          <p class="form-error" role="alert" hidden></p>\n          <button class="btn">Doğrula</button>\n          <p class="fine"><button type="button" class="text-link" id="resend" disabled>Yeni kod gönder</button></p>\n          <p class="fine"><button type="button" class="text-link" data-back>Geri</button></p>\n        </form>\n';

  // Google and Apple marks, in the form their sign-in rules ask for.
  const marks={
    google:'<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#ea4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285f4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#fbbc05" d="M10.53 28.59a14.5 14.5 0 0 1 0-9.18l-7.98-6.19a24 24 0 0 0 0 21.56l7.98-6.19z"/><path fill="#34a853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>',
    apple:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>'
  };
  const providers=root=>{
    const link=(name,style,content)=>'<a class="'+style+'" href="'+root+'devam-et/?ile='+name+'">'+content+'</a>';
    const [title,small]=account.providers.garanti.button;
    const bank=garantiLogin?'          '+link('garanti','bank',icon('card')+'<span><strong>'+title+'</strong><small>'+small+'</small></span>'+icon('ileri'))+'\n':'';
    const social=socialLogin?'          <div class="social">'+['google','apple'].map(name=>link(name,'btn outline',marks[name]+account.providers[name].button[0])).join('')+'</div>\n':'';
    return bank||social?'        <div class="providers">\n'+bank+social+'        </div>\n        <p class="or">ya da cep telefonu veya e-posta ile</p>\n':'';
  };
  // The picture of the role the visitor arrived with. account.js changes it.
  const photo=root=>'    <div class="building entry-photo"><img src="'+root+config.roles[roleIds[0]].banner+'" alt=""></div>\n';

  // Presenter tools: not part of the product, gone when demoHelpers is off.
  const people=demoData.members.map(({id,firstName,lastName,role})=>({id,name:firstName+' '+lastName,role:roles[role].name}));
  const presenter=(extra='')=>demoHelpers?'<details class="presenter">\n  <summary><span>Sunum araçları<small>Canlı sitede görünmez</small></span></summary>\n  <div class="presenter-body">\n'+
    '    <div><p>Hesap değiştir</p>'+people.map(({id,name,role})=>'<button type="button" data-demo-enter="'+id+'">'+name+'<small>'+role+'</small></button>').join('')+'</div>\n'+extra+
    '    <div><button type="button" data-demo-fill hidden>Bu ekranı örnek bilgiyle doldur</button><label><input type="checkbox" role="switch" data-demo-failing>Doğrulamalar hata versin</label><button type="button" data-demo-reset>Demo verisini sıfırla</button></div>\n  </div>\n</details>\n':'';
  const seededAccounts=demoHelpers?'        <aside class="demo-accounts" aria-labelledby="demo-accounts-title"><p id="demo-accounts-title"><strong>Örnek hesaplar</strong><small>Canlı sitede görünmez</small></p><ul>'+
    people.map(({id,name,role})=>'<li><span>'+name+'<small>'+role+'</small></span><button type="button" data-demo-credentials="'+id+'">Formu doldur</button><button type="button" data-demo-enter="'+id+'">Kodsuz gir</button></li>').join('')+'</ul></aside>\n':'';

  // Pages that say something to a visitor who is not a member. The rest is kept out of search.
  const open=['bize-ulasin','uye-ol','giris'];
  const page=(folder,name,title,description,scripts,vars=()=>({}))=>[folder,root=>({
    content:'pages/'+name,
    unlisted:!open.includes(folder),
    page:name,
    title:title+' | GarantiKiram',
    description,
    scripts:['content/messages.js','content/legal.js','content/account.js','content/contract.js','fees.js','contract.js'],
    services:['services/contracts.js'],
    pageScripts:['account.js',...scripts,...(demoHelpers?['presenter.js']:[])],
    presenter:presenter(),
    noscript,
    photo:photo(root),
    ...vars(root)
  })];

  // One subject per screen. The order and what is asked again is decided in profile.js.
  const next='Devam et';
  const step=(name,title,text,fields,{button=next,extra='',after='',back='<button type="button" class="text-link" data-back>Geri</button>'}={})=>
    '    <form data-step="'+name+'" novalidate hidden>\n          <div class="step-head"><h1 tabindex="-1">'+title+'</h1>'+(text?'<p class="entry-lead">'+text+'</p>':'')+'</div>\n'+fields+
    '          <p class="form-error" role="alert" hidden></p>\n          <div class="step-actions"><button class="btn">'+button+'</button>'+extra+back+'</div>\n'+after+'    </form>\n';
  const months=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
  const yesNo=[['yes','Evet'],['no','Hayır']];
  const later=(name,text)=>'<button type="button" class="text-link" data-later="'+name+'">'+text+'</button>';
  const steps=
    '    <div data-step="type" hidden>\n      <div class="step-head"><h1 tabindex="-1">Hangi profili oluşturmak istersiniz?</h1><p class="entry-lead">Her türden bir profil oluşturabilirsiniz. Diğerlerini sonra da ekleyebilirsiniz.</p></div>\n      <div class="options">'+
    roleIds.map(id=>'<button type="button" class="choice" data-type="'+id+'">'+icon(roles[id].icon)+'<span>'+roles[id].name+'<small>'+account.profile[id]+'</small></span></button>').join('')+'</div>\n      <p class="form-error" role="alert" hidden></p>\n    </div>\n'+
    step('kind','Kiralama türünüz hangisi?','',picked('tenant-kind','Kiracı türü',[['bireysel','Bireysel Kiralama','Evi kendi adınıza kiralıyorsunuz.'],['kurumsal','Kurumsal Kiralama','Sözleşme şirket adına yapılacak.']]))+
    step('identity','Kimlik bilgileriniz','e-Devlet ile doldurabilir ya da kendiniz yazabilirsiniz.',
      '          <div class="known" id="identity-known" hidden><div class="specs"></div><button type="button" class="text-link" id="identity-change">Bilgileri değiştir</button></div>\n'+
      '          <div class="fields" id="identity-typed">\n          <button type="button" class="bank" id="edevlet">'+icon('shield')+'<span><strong>e-Devlet ile giriş</strong><small>Bilgileriniz otomatik dolar</small></span>'+icon('ileri')+'</button>\n          <p class="or">ya da kendiniz yazın</p>\n'+
      input('national-id','T.C. kimlik numarası',{attributes:number(11)})+
      '          <div class="field" role="group" id="birth" aria-labelledby="birth-label" aria-describedby="birth-error"><p class="label" id="birth-label">Doğum tarihi</p><div class="date">'+select('birth-day','Gün',Array.from({length:31},(_,i)=>[i+1,i+1]),'--')+select('birth-month','Ay',months.map((name,i)=>[String(i+1),name]),'--')+select('birth-year','Yıl',[],'--')+'</div>'+errorLine('birth')+'</div>\n          </div>\n'+
      picked('gender','Cinsiyet',[['Kadın','Kadın'],['Erkek','Erkek']]))+
    step('contacts','İletişim bilgileriniz','','          <div class="specs" id="contacts-known"></div>\n'+phoneInput('add-phone','Bu numaraya doğrulama kodu göndereceğiz.')+emailInput('add-email','Bu adrese doğrulama kodu göndereceğiz.'),{button:'Kod gönder',extra:later('contacts','Sonra ekle')})+
    '    <div data-step="code" hidden>\n        <div class="step-head"><h1 tabindex="-1">Kodu yazın</h1></div>\n'+code+'    </div>\n'+
    step('home','Adresiniz','Yaşadığınız adresi sırayla seçin.',address('home-address'))+
    step('property','Kiraya vereceğiniz mülk','Mülkün adresini sırayla seçin.',address('property-address')+
      picked('authority','Yukarıda bilgilerini girdiğim mülkün',[['tapu','Tapu/hisse sahibiyim.'],['vekalet','Kiralanması için vekaletnamem var.']])+
      '          <div class="field" id="document-field" hidden><label for="document">Vekaletname (PDF ya da fotoğraf)</label><input class="input file" type="file" id="document" accept=".pdf,image/*" aria-describedby="document-note document-error"><small id="document-note">Önizlemede dosya yüklenmez, yalnızca adı saklanır.</small>'+errorLine('document')+'</div>\n',{extra:later('property','Mülkü sonra ekle')})+
    step('company','Şirketiniz','',picked('company-type','Şirket türü',[['sahis','Şahıs şirketi'],['tuzel','Tüzel şirket']])+input('company-name','Şirket unvanı / işletme adı',{attributes:'autocomplete="organization"'})+
      '          <div id="licence-field">\n'+input('licence','Yetki belgesi no',{attributes:number(7),text:'Taşınmaz ticareti yetki belgenizdeki 7 haneli numara.'})+'          </div>\n')+
    step('tax','Vergi bilgileri','',input('tax-office','Vergi dairesi')+input('tax-number','Vergi no',{attributes:number(10)})+
      '          <div id="mersis-field">\n'+input('mersis','MERSİS no',{attributes:number(16)})+'          </div>\n'+input('accounting-email','Muhasebe e-postası (isteğe bağlı)',{attributes:'inputmode="email" autocomplete="off" autocapitalize="none" spellcheck="false"'}))+
    step('office','İşletme adresi','Adresi sırayla seçin.',address('office-address'))+
    step('iban','<span id="iban-title"></span>','<span id="iban-text"></span>',input('iban','IBAN',{attributes:'autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="32" placeholder="TR00 0000 0000 0000 0000 0000 00"'})+'          <p class="verified" id="iban-verified" role="status" hidden></p>\n',{button:'IBAN’ı doğrula'})+
    step('declarations','Onaylarınız','','          <div class="approvals">\n'+approval('approve-agency','emlakci-sozlesmesi')+'          </div>\n          <p class="notice">'+account.profile.declaration+'</p>\n'+picked('declaration','Bu beyanı onaylıyor musunuz?',[['yes','Onaylıyorum'],['no','Kabul etmiyorum']]))+
    step('bank','Banka bilgileriniz','',picked('customer','Garanti BBVA müşterisi misiniz?',yesNo)+picked('has-card','Kredi kartı kullanıyor musunuz?',yesNo))+
    step('summary','Bilgilerinizi kontrol edin','Beyanınız esastır ve e-Devlet ile doğrulanır.','          <div class="summary" id="summary"></div>\n',{button:'Profili oluştur'})+
    '    <div data-step="done" hidden>\n      <span class="done-mark">'+icon('tick')+'</span>\n      <div class="step-head"><h1 tabindex="-1" id="done-title"></h1><p class="entry-lead" id="done-text"></p></div>\n      <div class="actions"><a class="btn" data-account-link>Hesabıma git</a><button type="button" class="btn outline" id="another">Başka profil ekle</button></div>\n    </div>\n';

  // Ways to reach us that are filled in config.js.
  const {supportPhone,supportEmail,companyAddress}=config;
  const details=[
    supportPhone && ['Danışma Hattı','<a class="text-link" href="tel:'+supportPhone.replace(/[^\d+]/g,'')+'">'+supportPhone+'</a>'],
    supportEmail && ['E-posta','<a class="text-link" href="mailto:'+supportEmail+'">'+supportEmail+'</a>'],
    companyAddress && ['Adres',companyAddress]
  ].filter(Boolean);

  return [
    page('bize-ulasin','contact',contactTexts.title,contactTexts.description,['contact.js'],()=>({
      heading:contactTexts.title, lead:contactTexts.lead, questions:contactTexts.questions[0], questionsLink:contactTexts.questions[1], preview:contactTexts.preview,
      details:details.length?'        <div class="specs">'+details.map(([label,value])=>'<div class="spec"><span>'+label+'</span><b>'+value+'</b></div>').join('')+'</div>\n':'',
      fields:input('contact-name','Ad soyad',{attributes:'autocomplete="name"'})+phoneInput('contact-phone',contactTexts.reach)+emailInput('contact-email')+
        '          <div class="inputs">\n'+selectField('contact-role','Rolünüz',contactTexts.roles)+selectField('contact-topic','Konu',contactTexts.topics)+'          </div>\n'+
        textArea('contact-message','Mesajınız',{length:1000,text:'En fazla 1.000 karakter.'}),
      approvals:approval('approve-kvkk','kvkk'),
      sentTitle:contactTexts.sent[0], sentText:contactTexts.sent[1], sentNote:contactTexts.sent[2]
    })),
    page('uye-ol','sign-up','Üye Ol','GarantiKiram’a cep telefonunuz ya da e-posta adresinizle üye olun. Üyelikte T.C. kimlik numarası istenmez.',['membership.js'],root=>({
      providers:providers(root), names, code,
      phone:phoneInput('phone','Doğrulama kodu bu numaraya SMS ile gelir.'),
      email:emailInput('email','Doğrulama kodu bu adrese gelir.').replace('class="field"','class="field" hidden'),
      password:newPassword, repeat:'', approvals:joinApprovals+marketing
    })),
    page('giris','sign-in','Giriş Yap','GarantiKiram hesabınıza doğruladığınız cep telefonu ya da e-posta adresi ve şifrenizle giriş yapın.',['membership.js'],root=>({
      providers:providers(root), contact, code, accounts:seededAccounts,
      password:passwordInput('password','Şifre','current-password')
    })),
    page('sifremi-unuttum','reset','Şifremi unuttum','GarantiKiram şifrenizi yenileyin. Doğruladığınız cep telefonuna ya da e-posta adresine bağlantı gönderilir.',['membership.js'],()=>({
      contact, password:newPassword, repeat:'',
      message:demoHelpers?'        <p id="reset-message" class="demo-note" hidden></p>\n':''
    })),
    page('devam-et','provider','Başka bir hesapla devam et','GarantiKiram’a Garanti BBVA, Google ya da Apple hesabınızla üye olun veya giriş yapın.',['membership.js'],()=>({
      names, password:passwordInput('password','GarantiKiram şifreniz','current-password'),
      approvals:joinApprovals+approval('approve-provider','saglayici-eki')+marketing,
      presenter:presenter('    <div><p>Dönen hesap</p><label><input type="radio" name="demo-account" value="new" checked>Yeni kişi</label><label><input type="radio" name="demo-account" value="known">Örnek hesaplardan biri</label></div>\n')
    })),
    page('kredi-karti','card','Kredi kartı','GarantiKiram üyeliğinizde kredi kartı sorusu.',['membership.js'],()=>({
      question:messages.cardQuestion, offer:messages.cardOffer, cardNote:account.cardNote, cardOnlyTenant:account.cardOnlyTenant
    })),
    page('hosgeldin','welcome','Hoş geldiniz','GarantiKiram üyeliğinizin ilk ekranı: rolünüz, tanıtım filmi ve sonraki adım.',['profile.js'],()=>({
      otherRoles:account.welcome.otherRoles,
      roleButtons:roleIds.map(id=>'          <button type="button" data-welcome-role="'+id+'">'+icon(roles[id].icon)+roles[id].tab+'</button>\n').join(''),
      campaignTitle:account.welcome.campaign[0], campaignText:account.welcome.campaign[1]
    })),
    page('profil','profile','Hesabımı Tamamla','Kiracı, Ev Sahibi ya da Emlakçı profilinizi adım adım oluşturun.',['profile.js'],()=>({steps})),
    page('hesabim','account','Hesabım','GarantiKiram hesabınız: kira sözleşmeleriniz, ödemeleriniz ve hesap bilgileriniz.',['contract-parts.js','profile.js','panel.js']),
    ...contractPages({page,step,input,number,picked,select,selectField,textArea,approval,address,phoneInput,emailInput,code,errorLine,describedBy,note,icon,presenter})
  ];
};
