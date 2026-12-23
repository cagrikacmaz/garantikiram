'use strict';
// Hoş geldiniz, Hesabımı Tamamla and Hesabım. All three are for members.
const welcomeTexts=account.welcome;

// Leaving the profile for later is always possible, with a short note.
function askSkip(){
  const {title,text,go:leave,stay}=account.skip;
  openPanel('Profil',title,'<p>'+text+'</p><button class="btn" id="skip-stay">'+stay+'</button><button class="text-link" id="skip-go">'+leave+'</button>');
  $('#skip-stay').onclick=()=>{
    closePanel();
    if(document.body.dataset.page==='welcome')$('#next-step').click();
  };
  $('#skip-go').onclick=()=>go('hesabim/');
}
$$('[data-skip]').forEach(button=>button.onclick=askSkip);

function welcome(member){
  $('#greeting').textContent=welcomeTexts.greeting+' '+member.firstName;
  progressBar($('#welcome-progress'),member);
  function setWelcomeRole(id){
    const data=roles[id], {banner,film}=config.roles[id];
    $('#role-icon').setAttribute('href','#'+data.icon);
    $('#role-name').textContent=data.name;
    $('#role-pitch').textContent=data.story;
    $$('[data-welcome-role]').forEach(button=>button.hidden=button.dataset.welcomeRole===id);
    setNextStep(id);
    // No film address yet: the poster stands alone, without a player.
    $('#film').innerHTML=film
      ? '<video controls playsinline preload="none" poster="'+root+banner+'" src="'+film+'" aria-label="'+data.name+' tanıtım filmi"></video>'
      : '<img src="'+root+banner+'" alt=""><p>'+welcomeTexts.film+'</p>';
    $('#guides').innerHTML=welcomeTexts.cards.map(([symbol,title,text,link])=>'<a class="role-card" href="'+root+link.replace('{role}',id)+'">'+icon(symbol)+'<strong>'+title+'</strong><span>'+text+'</span>'+icon('ileri')+'</a>').join('');
  }
  // A finished profile is not asked for again: the button leads to what comes after it.
  function setNextStep(id){
    const ready=hasProfile(member), {next,another,complete,completeText,toAccount,skip}=welcomeTexts;
    const [text,button,page]=member.profiles[id]?.complete?next[id]
      :[...(ready?another.map(line=>line.replace('{name}',roles[id].name)):[completeText,complete]),'profil/?tur='+id];
    $('#next-text').textContent=text;
    $('#next-step').textContent=button;
    $('#next-step').href=root+page;
    const leave=$('.welcome [data-skip]');
    leave.textContent=ready?toAccount:skip;
    leave.onclick=ready?()=>go('hesabim/'):askSkip;
    leave.hidden=page==='hesabim/';
  }
  $$('[data-welcome-role]').forEach(button=>button.onclick=()=>{
    setWelcomeRole(button.dataset.welcomeRole);
    arrival.setRole(button.dataset.welcomeRole);
    reveal($('.welcome-role'));
  });
  setWelcomeRole(arrival.campaignRole||member.role);
}

// A member who joined with another account sets a password before the link is removed.
function askUnlink(name,member){
  const {button,title,text,setPassword,back}=account.unlink, ready=member.hasPassword;
  openPanel('Bağlı hesap',title.replace('{name}',account.providers[name].name),'<p>'+(ready?text:messages.passwordFirst)+'</p><p class="form-error" role="alert" hidden></p><button class="btn" id="unlink-go">'+(ready?button:setPassword)+'</button><button class="text-link" id="unlink-back">'+back+'</button>');
  $('#unlink-back').onclick=closePanel;
  $('#unlink-go').onclick=()=>{
    if(ready)return submitting(dialog,async()=>{myAccount(await services.provider.disconnect(name));closePanel()});
    draft.write('gk-giris',member.phone?.verified?show.phone(member.phone.value):member.email.value);
    go('sifremi-unuttum/');
  };
}

function myAccount(member){
  $('#greeting').textContent=welcomeTexts.greeting+' '+member.firstName;
  progressBar($('#account-progress'),member);
  const done=hasProfile(member), all=Object.keys(roles);
  const started=all.find(type=>member.profiles[type] && !member.profiles[type].complete);
  const missing=all.some(type=>!member.profiles[type]?.complete);
  $('#next-text').textContent=done?'Profiliniz hazır. İlk ödemeyle birlikte %100 olur.':'Kira sözleşmesi başlatmak için profilinizi tamamlayın.';
  $('#next-link').hidden=done;
  $('#next-link').textContent=started?'Kaldığınız yerden devam edin':welcomeTexts.complete;
  if(started)$('#next-link').href=root+'profil/?tur='+started;

  $('#profile-list').innerHTML=all.map(type=>{
    const own=member.profiles[type], name=roles[type].name;
    const head=icon(roles[type].icon)+'<h3>'+name+'</h3>';
    if(own?.complete)return '<div class="profile-card">'+head+'<p class="state done">Hazır</p><details><summary>Bilgileri görün</summary><div class="specs">'+specs(profileDetails(type,member))+'</div></details></div>';
    return '<div class="profile-card">'+head+'<p class="state">'+(own?'Yarım kaldı':'Henüz oluşturulmadı')+'</p><p>'+account.profile[type]+'</p><a class="text-link" href="'+root+'profil/?tur='+type+'">'+(own?'Devam et':'Profil Oluştur')+'</a></div>';
  }).join('');

  $('#account-details').innerHTML=specs([
    ['Ad soyad',escaped(member.firstName+' '+member.lastName)],
    ['Cep telefonu',contactState(member,'phone')],
    ['E-posta',contactState(member,'email')],
    ['Kredi kartı',{yes:'Var',applied:'Garanti BBVA’dan teklif istendi',waiting:'Henüz yok'}[member.card]||'Yanıtlanmadı'],
    ...Object.keys(member.links).map(name=>['Bağlı hesap',account.providers[name].name+' <button class="text-link" data-unlink="'+name+'">'+account.unlink.button+'</button>'])
  ]);
  $$('[data-unlink]').forEach(button=>button.onclick=()=>askUnlink(button.dataset.unlink,member));

  // Only an owner or an agent starts a rental contract, and only with a finished profile.
  $('#start-contract').onclick=()=>{
    const {title,text}=account.contractSoon;
    if(member.profiles.evsahibi?.complete || member.profiles.emlakci?.complete)openPanel('Kira sözleşmesi',title,'<p>'+text+'</p>');
    else if(member.profiles.kiraci?.complete)openPanel('Kira sözleşmesi','Kiracı kira sözleşmesi başlatamaz','<p>'+messages.tenantCannotStart+'</p>');
    else openPanel('Kira sözleşmesi','Önce profilinizi tamamlayın','<p>'+messages.profileNeeded+'</p><a class="btn" href="'+root+'profil/">'+welcomeTexts.complete+'</a>');
  };
}

// Rows about a member, for the summary and for Hesabım.
const contactState=(member,channel)=>{
  const contact=member[channel];
  if(!contact)return '<em class="missing">Eksik, tamamlanması gerekiyor</em>';
  return escaped(channel==='phone'?show.phone(contact.value):contact.value)+' '+(contact.verified?'<em>Doğrulandı</em>':'<em class="missing">Doğrulama gerekli</em>');
};
const addressText=path=>path?escaped(services.addressOf(path).text):'<em class="missing">Eksik</em>';
const addressRows=path=>[['Adres',addressText(path)],...(path?[['UAVT Adres Kodu',services.addressOf(path).code]]:[])];
const kindNames={bireysel:'Bireysel Kiralama',kurumsal:'Kurumsal Kiralama'};
const companyTypes={sahis:'Şahıs şirketi',tuzel:'Tüzel şirket'};
const authorities={tapu:'Tapu/hisse sahibiyim.',vekalet:'Kiralanması için vekaletnamem var.'};
const yesNo=value=>value?'Evet':'Hayır';
const profileDetails=(type,member)=>stepsOf(type,member).flatMap(name=>['contacts','declarations'].includes(name)?[]:steps[name].rows(member.profiles[type],member));

// The steps of each profile. What the member answered before for another profile is not asked again.
function stepsOf(type,member){
  const own=member.profiles[type], company=['company','tax','office'];
  return {
    kiraci:['kind','identity','contacts','home',...(own.kind==='kurumsal'?company:[]),'bank'],
    evsahibi:['identity','contacts','home','property','iban','bank'],
    emlakci:['identity','contacts',...company,'iban','declarations','bank']
  }[type];
}

let member, type;
const own=()=>member.profiles[type];
const picker={};

// answered: whether the step can be passed. fill: shows what is saved. read: checks the fields and
// returns what to save, or nothing. rows: the summary. sample: typed by the presenter tools.
const samples=window.GK.demoData.samples;
const steps={
  kind:{
    title:'Kiralama türü',
    answered:profile=>profile.kind,
    fill:()=>pick('tenant-kind',own().kind),
    read(){
      const kind=pickedValue('tenant-kind');
      return valid([['tenant-kind',kind?'':messages.choose]]) && {kind};
    },
    rows:profile=>[['Kiralama türü',kindNames[profile.kind]]],
    sample:()=>pick('tenant-kind','bireysel')
  },
  identity:{
    title:'Kimlik bilgileri',
    answered:(profile,{identity})=>identity?.nationalId && identity.gender,
    fill(){
      const {identity}=member;
      $('#identity-known').hidden=!identity;
      $('#identity-typed').hidden=Boolean(identity);
      if(identity)$('.specs',$('#identity-known')).innerHTML=specs(steps.identity.rows(own(),member).filter(([,value])=>value));
      $('#gender').hidden=Boolean(identity?.gender);
      pick('gender',identity?.gender);
      $('.entry-lead',screenOf('identity')).hidden=Boolean(identity);
    },
    read(){
      const gender=['gender',pickedValue('gender')?'':messages.choose];
      if(member.identity)return valid([gender]) && {identity:{...member.identity,gender:pickedValue('gender')}};
      const nationalId=$('#national-id').value, date=rules.birthDate($('#birth-day').value,$('#birth-month').value,$('#birth-year').value);
      if(!valid([['national-id',rules.nationalId(nationalId)?'':messages.nationalId],['birth',date?'':messages.birthDate],gender]))return;
      return {identity:{nationalId:show.maskedNationalId(nationalId),birthDate:date,gender:pickedValue('gender'),source:'typed'}};
    },
    rows:(profile,{identity})=>[
      ['T.C. kimlik no',identity.nationalId],
      ['Doğum tarihi',show.date(identity.birthDate)],
      ['Cinsiyet',identity.gender],
      ['Kaynak',{edevlet:'<em>e-Devlet ile doğrulandı</em>',garanti:'Garanti BBVA',typed:'Beyan'}[identity.source]]
    ],
    sample(){
      if(!member.identity){
        $('#national-id').value=samples.nationalId;
        samples.birthDate.forEach((value,i)=>$('#birth-'+['day','month','year'][i]).value=value);
      }
      pick('gender',samples.gender);
    }
  },
  contacts:{
    title:'İletişim bilgileri',
    answered:(profile,{phone,email})=>phone?.verified && email?.verified || profile.contactLater,
    fill(){
      $('#contacts-known').innerHTML=specs(steps.contacts.rows(own(),member));
      const missing=steps.contacts.missing();
      for(const channel of ['phone','email'])$('#add-'+channel).closest('.field').hidden=channel!==missing;
      if(missing){
        const known=member[missing]?.value||'';
        $('#add-'+missing).value=missing==='phone'?show.phone(known):known;
      }
      $('[data-later=contacts]').hidden=!missing;
      $('.btn',screenOf('contacts')).textContent=missing?'Kod gönder':'Devam et';
    },
    missing:()=>['phone','email'].find(channel=>!member[channel]?.verified),
    async read(){
      const channel=steps.contacts.missing();
      if(!channel)return {};
      const value=rules[channel]($('#add-'+channel).value);
      if(!valid([['add-'+channel,value?'':messages[channel]]]))return;
      const sent=await services.member.addContact({channel,value});
      const {edit}=history.state;
      showScreen('code',{state:{edit}});
      showProgress('contacts');
      askCode(sent,{confirm:services.member.confirmContact,done:async updated=>{member=updated;await afterStep('contacts',edit,true)}});
    },
    rows:(profile,current)=>[['Ad soyad',escaped(current.firstName+' '+current.lastName)],['Cep telefonu',contactState(current,'phone')],['E-posta',contactState(current,'email')]],
    later:{contactLater:true},
    sample(){
      const missing=steps.contacts.missing();
      if(missing)$('#add-'+missing).value=missing==='phone'?show.phone(samples.signUp.phone):samples.signUp.email;
    }
  },
  home:addressStep('home-address','Adres',()=>member.address,path=>({address:path}),(profile,current)=>current.address,'address'),
  property:{
    title:'Mülk',
    answered:profile=>profile.properties?.length || profile.propertyLater,
    fill(){
      const saved=own().properties?.[0];
      picker['property-address'].set(saved?.address);
      pick('authority',saved?.authority);
      $('#document-field').hidden=saved?.authority!=='vekalet';
    },
    async read(){
      const authority=pickedValue('authority'), file=$('#document').files[0]?.name||(own().properties?.[0]?.document??'');
      const path=await picker['property-address'].value();
      if(!valid([['property-address',path.message],['authority',authority?'':messages.choose],['document',authority==='vekalet' && !file?messages.document:'']]))return;
      return {properties:[{address:path.value,authority,...(authority==='vekalet'?{document:file}:{}),at:new Date().toISOString()}],propertyLater:false};
    },
    rows(profile){
      const saved=profile.properties?.[0];
      return saved?[...addressRows(saved.address),['Kiralama yetkisi',authorities[saved.authority]],...(saved.document?[['Vekaletname',escaped(saved.document)]]:[])]:[['Mülk','Sonra eklenecek']];
    },
    later:{propertyLater:true},
    async sample(){
      await picker['property-address'].set(samples.property);
      pick('authority','tapu');
      $('#document-field').hidden=true;
    }
  },
  company:{
    title:'Şirket',
    answered:(profile)=>profile.companyName && (type!=='emlakci' || profile.licence),
    fill(){
      pick('company-type',own().companyType);
      $('#company-name').value=own().companyName||'';
      $('#licence').value=own().licence||'';
      // Only an agent has the authorisation document.
      $('#licence-field').hidden=type!=='emlakci';
    },
    read(){
      const companyType=pickedValue('company-type'), companyName=$('#company-name').value.trim(), licence=$('#licence').value;
      if(!valid([['company-type',companyType?'':messages.choose],['company-name',companyName?'':messages.companyName],['licence',type!=='emlakci' || licence.length===7?'':messages.licence]]))return;
      return {companyType,companyName,...(type==='emlakci'?{licence}:{})};
    },
    rows:profile=>[['Şirket türü',companyTypes[profile.companyType]],['Unvan / işletme adı',escaped(profile.companyName)],...(profile.licence?[['Yetki belgesi no',profile.licence]]:[])],
    sample(){
      pick('company-type','sahis');
      $('#company-name').value=samples.companyName;
      $('#licence').value=samples.licence;
    }
  },
  tax:{
    title:'Vergi bilgileri',
    answered:profile=>profile.taxNumber && (profile.companyType!=='tuzel' || profile.mersis),
    fill(){
      for(const [id,name] of [['tax-office','taxOffice'],['tax-number','taxNumber'],['mersis','mersis'],['accounting-email','accountingEmail']])$('#'+id).value=own()[name]||'';
      $('#mersis-field').hidden=own().companyType!=='tuzel';
    },
    read(){
      const legal=own().companyType==='tuzel', taxOffice=$('#tax-office').value.trim(), taxNumber=$('#tax-number').value, mersis=legal?$('#mersis').value:'';
      const typed=$('#accounting-email').value.trim(), accountingEmail=typed && rules.email(typed);
      if(!valid([['tax-office',taxOffice?'':messages.taxOffice],['tax-number',taxNumber.length===10?'':messages.taxNumber],['mersis',!legal || mersis.length===16?'':messages.mersis],['accounting-email',accountingEmail===null?messages.email:'']]))return;
      return {taxOffice,taxNumber,mersis,accountingEmail};
    },
    rows:profile=>[['Vergi dairesi',escaped(profile.taxOffice)],['Vergi no',profile.taxNumber],...(profile.mersis?[['MERSİS no',profile.mersis]]:[]),...(profile.accountingEmail?[['Muhasebe e-postası',escaped(profile.accountingEmail)]]:[])],
    sample(){
      $('#tax-office').value=samples.taxOffice;
      $('#tax-number').value=samples.taxNumber;
      $('#mersis').value=samples.mersis;
      $('#accounting-email').value=samples.accountingEmail;
    }
  },
  office:addressStep('office-address','İşletme adresi',()=>own().companyAddress,path=>({companyAddress:path}),profile=>profile.companyAddress,'companyAddress'),
  iban:{
    title:'Banka hesabı',
    answered:profile=>profile.iban,
    fill(){
      const agent=type==='emlakci';
      $('#iban-title').textContent=agent?'Komisyonunuzun yatacağı hesap':'Kiranın yatacağı hesap';
      $('#iban-text').textContent=(agent?'Hesap şirket unvanınıza ait olmalıdır.':'Hesap kendi adınıza olmalıdır.')+' Farklı bankaların IBAN’ı da geçerlidir.';
      $('#iban').value=show.iban(own().iban||'');
      steps.iban.verified(own().iban);
    },
    verified(code){
      steps.iban.checked=code;
      $('#iban-verified').hidden=!code;
      $('#iban-verified').textContent=code?messages.ibanVerified:'';
      $('.btn',screenOf('iban')).textContent=code?'Devam Et':'IBAN’ı doğrula';
    },
    async read(){
      const code=rules.iban($('#iban').value), button=$('.btn',screenOf('iban'));
      if(code && code===steps.iban.checked)return {iban:code};
      try{
        await services.bank.checkIban($('#iban').value);
        steps.iban.verified(code);
      }catch(error){
        if(!error.code?.startsWith('iban'))throw error;
        valid([['iban',messages[error.code]]]);
        button.textContent=error.code==='ibanInvalid'?'Düzenle':'Tekrar Dene';
      }
    },
    rows:profile=>[['IBAN',show.iban(profile.iban)]],
    sample(){$('#iban').value=show.iban(samples.iban);steps.iban.verified()}
  },
  declarations:{
    title:'Onaylar',
    answered:profile=>profile.declaration,
    fill(){
      $('#approve-agency').checked=Boolean(own().declaration);
      pick('declaration',own().declaration?'yes':'');
    },
    read(){
      const choice=pickedValue('declaration');
      return valid([approvalField('approve-agency'),['declaration',choice==='yes'?'':choice?messages.declaration:messages.choose]]) && {declaration:true};
    },
    rows:()=>[[approvals['emlakci-sozlesmesi'].title,'Onaylandı'],['Yetki beyanı','Onaylandı']],
    sample(){$('#approve-agency').checked=true;pick('declaration','yes')}
  },
  bank:{
    title:'Banka bilgileri',
    answered:(profile,{customer,card})=>customer!==null && card!==null,
    fill(){
      pick('customer',member.customer===null?'':member.customer?'yes':'no');
      pick('has-card',member.card===null?'':member.card==='yes'?'yes':'no');
    },
    read(){
      const customer=pickedValue('customer'), hasCard=pickedValue('has-card');
      if(!valid([['customer',customer?'':messages.choose],['has-card',hasCard?'':messages.choose]]))return;
      return {customer:customer==='yes',card:hasCard==='yes'?'yes':member.card==='applied'?'applied':'waiting'};
    },
    rows:(profile,{customer,card})=>[['Garanti BBVA müşterisi',yesNo(customer)],['Kredi kartı',yesNo(card==='yes')]],
    sample(){pick('customer','yes');pick('has-card','yes')}
  }
};
function addressStep(id,title,saved,result,read,key){
  return {
    title,
    answered:(profile,current)=>read(profile,current),
    fill:()=>picker[id].set(saved()),
    async read(){
      const path=await picker[id].value();
      return valid([[id,path.message]]) && result(path.value);
    },
    rows:(profile,current)=>addressRows(read(profile,current)),
    sample:()=>picker[id].set(samples[key])
  };
}

// UAVT address: the next list opens when the one before it is answered.
function addressPicker(id){
  const lists=$$('select',$('#'+id)), found=$('#'+id+'-found');
  let answer=null;
  const chosen=()=>lists.map(list=>list.value).filter(Boolean);
  async function open(level){
    lists.forEach((list,i)=>{
      if(i<level)return;
      list.length=1;
      list.closest('.field').hidden=true;
    });
    found.hidden=true;
    answer=null;
    if(level===lists.length)return look();
    for(const name of await services.address.options(chosen()))lists[level].add(new Option(name,name));
    lists[level].closest('.field').hidden=false;
  }
  function look(){
    answer=services.address.find(chosen()).then(({code})=>{
      found.textContent='UAVT Adres Kodu: '+code;
      found.hidden=false;
      fieldError($('#'+id),'');
      return {value:chosen()};
    },error=>{
      const message=messageOf(error);
      answer=null;
      fieldError($('#'+id),message);
      return {message};
    });
    return answer;
  }
  lists.forEach((list,i)=>list.onchange=()=>{fieldError($('#'+id),'');open(list.value?i+1:i)});
  return {
    async set(path=[]){
      await open(0);
      for(const [i,name] of (path||[]).entries()){
        lists[i].value=name;
        await open(i+1);
      }
    },
    async value(){
      if(chosen().length<lists.length)return {message:messages.address};
      return answer||look();
    }
  };
}

const screenOf=name=>screens.find(node=>node.dataset.step===name);
const asked=()=>stepsOf(type,member).filter(name=>!own().known.includes(name));
const firstOpen=()=>asked().find(name=>!steps[name].answered(own(),member));
function showProgress(name){
  const list=[...asked(),'summary'], at=list.indexOf(name);
  $('#wizard-head').hidden=$('#wizard-skip').hidden=!['code',...list,...Object.keys(steps)].includes(name);
  if(at<0)return;
  $('#wizard-role').textContent=roles[type].name+' profili';
  $('#wizard-count').textContent='Adım '+(at+1)+' / '+list.length;
  $('#wizard-progress').max=list.length;
  $('#wizard-progress').value=at+1;
}
async function openStep(name,{edit=false,replace=false,shown=false}={}){
  if(name==='summary')fillSummary();
  else await steps[name].fill();
  $$('[aria-invalid=true]',screenOf(name)).forEach(field=>fieldError(field,''));
  formError(screenOf(name),'');
  if(shown){
    screens.forEach(node=>node.hidden=node.dataset.step!==name);
    enterScreen(name);
  }else showScreen(name,{state:{edit},replace});
  showProgress(name);
  offerSample(name);
}
// After an edit from the summary, back to the summary, unless the change opened new questions.
async function afterStep(name,edit,replace){
  const list=asked();
  return openStep(edit?firstOpen()||'summary':list[list.indexOf(name)+1]||firstOpen()||'summary',{replace});
}
function offerSample(name){
  const sample=steps[name]?.sample;
  window.GK.fillDemo=sample && (async()=>{
    $$('[aria-invalid=true]',screenOf(name)).forEach(field=>fieldError(field,''));
    await sample();
  });
  document.dispatchEvent(new Event('gk-screen'));
}
function fillSummary(){
  $('#summary').innerHTML=stepsOf(type,member).map(name=>'<section><h2>'+steps[name].title+'</h2><button type="button" class="text-link" data-edit="'+name+'" aria-label="'+steps[name].title+': değiştir">Değiştir</button><div class="specs">'+specs(steps[name].rows(own(),member))+'</div></section>').join('');
  $$('[data-edit]').forEach(button=>button.onclick=()=>openStep(button.dataset.edit,{edit:true}));
}
function chooseType({replace=false,shown=false}={}){
  $$('[data-type]').forEach(button=>{
    const profile=member.profiles[button.dataset.type];
    button.disabled=Boolean(profile?.complete);
    $('small',button).textContent=profile?.complete?'Oluşturuldu':profile?'Yarım kaldı, devam edin.':account.profile[button.dataset.type];
  });
  type=null;
  if(shown){
    screens.forEach(node=>node.hidden=node.dataset.step!=='type');
    enterScreen('type');
  }else showScreen('type',{replace});
  $('#wizard-head').hidden=$('#wizard-skip').hidden=true;
  offerSample('type');
}
async function startType(id,options){
  const before=member.profiles[id];
  member=await services.profile.choose(id);
  type=id;
  arrival.setRole(id);
  if(!before){
    const known=stepsOf(type,member).filter(name=>steps[name].answered(own(),member));
    member=await services.profile.save(type,{known});
  }
  await openStep(firstOpen()||'summary',options);
}

async function wizard(current){
  member=current;
  for(const id of ['home-address','property-address','office-address'])picker[id]=addressPicker(id);
  const year=new Date().getFullYear();
  for(let y=year-18;y>year-100;y--)$('#birth-year').add(new Option(y,y));
  formatTyping($('#iban'),text=>text.replace(/\s/g,'').toUpperCase().slice(0,26),show.iban);
  $('#iban').addEventListener('input',()=>steps.iban.verified());
  $('#authority').addEventListener('change',()=>{$('#document-field').hidden=pickedValue('authority')!=='vekalet'});
  $('[data-account-link]').href=root+'hesabim/';
  $('#another').onclick=()=>chooseType();

  $$('[data-type]').forEach(button=>button.onclick=async()=>{
    try{await startType(button.dataset.type)}
    catch(error){formError(screenOf('type'),messageOf(error))}
  });
  for(const name of Object.keys(steps)){
    const form=screenOf(name);
    form.onsubmit=e=>{
      e.preventDefault();
      submitting(form,async()=>{
        const fields=await steps[name].read();
        if(!fields)return;
        member=await services.profile.save(type,fields);
        await afterStep(name,history.state?.edit);
      });
    };
    $('[data-back]',form).onclick=()=>{
      const list=asked(), at=list.indexOf(name);
      if(history.state?.edit || at<0)openStep('summary');
      else if(at===0)chooseType();
      else openStep(list[at-1]);
    };
    const later=$('[data-later]',form);
    if(later)later.onclick=()=>submitting(form,async()=>{
      member=await services.profile.save(type,steps[name].later);
      await afterStep(name,history.state?.edit);
    });
  }
  const summary=screenOf('summary');
  summary.onsubmit=e=>{
    e.preventDefault();
    submitting(summary,async()=>{
      member=await services.profile.complete(type,type==='emlakci'?['emlakci-sozlesmesi']:[]);
      $('#done-title').textContent=roles[type].name+' profiliniz hazır';
      $('#done-text').textContent=account.profile.done[type];
      $('#another').hidden=Object.keys(roles).every(id=>member.profiles[id]?.complete);
      showScreen('done',{replace:true});
      showProgress('done');
      offerSample('done');
    });
  };
  $('[data-back]',summary).onclick=()=>openStep(asked().at(-1)||'bank');

  $('#edevlet').onclick=()=>{
    const {title,text,preview,go:finish,back}=account.profile.edevlet;
    openPanel('e-Devlet ile giriş',title,'<p>'+text+'</p><p class="notice">'+preview+'</p><p class="form-error" role="alert" hidden></p><button class="btn" id="edevlet-go">'+finish+'</button><button class="text-link" id="edevlet-back">'+back+'</button>');
    $('#edevlet-back').onclick=closePanel;
    $('#edevlet-go').onclick=()=>submitting(dialog,async()=>{
      member=await services.profile.save(type,{identity:await services.edevlet.identity()});
      closePanel();
      await openStep('identity',{replace:true,edit:history.state?.edit});
    });
  };
  const typeAgain=async()=>{
    member={...member,identity:null};
    await openStep('identity',{replace:true,edit:history.state?.edit});
    $('#national-id').focus();
  };
  $('#identity-change').onclick=()=>{
    if(member.identity.source!=='edevlet')return typeAgain();
    openPanel('Kimlik bilgileri','Bilgileri değiştirmek istiyor musunuz?','<p>'+messages.edevletChange+'</p><button class="btn" id="change-go">Güncellemeye devam</button><button class="text-link" id="change-back">İptal</button>');
    $('#change-back').onclick=closePanel;
    $('#change-go').onclick=()=>{closePanel();typeAgain()};
  };

  addEventListener('popstate',e=>{
    // Links within the page, such as the one to the content, have no state.
    if(!e.state)return;
    const name=e.state.screen==='code'?'contacts':e.state.screen, known=type && (steps[name] || name==='summary');
    // A finished profile is not opened again with the back button.
    if(!known || own()?.complete)return chooseType({shown:true});
    openStep(name,{shown:true});
  });

  const wanted=new URLSearchParams(location.search).get('tur');
  if(Object.hasOwn(roles,wanted||'') && !member.profiles[wanted]?.complete)await startType(wanted,{replace:true});
  else chooseType({replace:true});
}

forMember({welcome,account:myAccount,profile:wizard}[document.body.dataset.page]);
