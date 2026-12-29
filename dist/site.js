'use strict';
const $ = (sel, ctx=document) => ctx.querySelector(sel);
const $$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));
const {config, money, percent, roles, panels, insurancePanel, cookies, messages, services} = window.GK;
const root = document.body.dataset.root;
// A role as an address names it. Links from before it was renamed carry the key instead.
const rolePath = id => roles[id].address;
const roleFrom = text => Object.keys(roles).find(id => text === id || text === rolePath(id));
const icon = id => '<svg class="ic" aria-hidden="true"><use href="#'+id+'"/></svg>';
const digits = new Intl.NumberFormat('tr-TR', {maximumFractionDigits:0});
const numberOf = input => Number(input.value.replace(/[^0-9]/g,''));
const specs = lines => lines.map(([key,val]) => '<div class="spec"><span>'+key+'</span>'+(typeof val === 'number' ? '<b class="amount">'+money(val) : '<b>'+val)+'</b></div>').join('');
const reveal = node => {
  node.classList.remove('update');
  void node.offsetWidth;
  node.classList.add('update');
};
// Browser storage can be switched off. The site works without it.
const store = {
  read(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}},
  write(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
};

// How the visitor arrived: kept for 15 minutes together with the role they came for.
const channels=['direct','bank_referral','emlakci_referral','ilan_sitesi','davetiye'];
const campaignRoles=new Map([['kiraci','kiraci'],['emlakci','emlakci'],['ev_sahibi','evsahibi']]);
const arrival=(()=>{
  const key='gk-gelis', lifetime=15*60*1000;
  const params=new URLSearchParams(location.search);
  const named=['channel_source','referral_id','campaign_id'].some(name=>params.has(name));
  const saved=store.read(key);
  let record=saved;
  if(named || !saved || !(Date.now()-saved.at<lifetime)){
    const channel=params.get('channel_source');
    record={
      channel_source:channels.includes(channel)?channel:'direct',
      referral_id:params.get('referral_id'),
      campaign_id:params.get('campaign_id'),
      role:campaignRoles.get(params.get('campaign_id'))||null,
      at:Date.now()
    };
    store.write(key,record);
  }
  return {
    campaignRole:campaignRoles.get(record.campaign_id),
    setRole(role){record.role=role;store.write(key,record)}
  };
})();

// The header and the footer follow the session. Called again when a profile is completed.
function showAccount(member){
  $$('[data-guest]').forEach(node=>node.hidden=Boolean(member));
  $$('[data-member]').forEach(node=>node.hidden=!member);
  const ready=Object.keys(roles).filter(id=>member?.profiles[id]?.complete);
  $$('[data-unfinished]').forEach(node=>node.hidden=!member || ready.length>0);
  // More than one profile: every page offers the other one.
  if(ready.length<2)return $$('[data-other-profile]').forEach(button=>button.hidden=true);
  const others=ready.filter(id=>id!==member.active), use=async id=>{
    await services.profile.use(id);
    arrival.setRole(id);
    location.href=root+'hesabim/';
  };
  $$('[data-other-profile]').forEach(button=>{
    button.hidden=false;
    button.innerHTML='Diğer profil'+(others.length===1?'<small>'+roles[others[0]].name+'</small>':'');
    button.onclick=()=>{
      if(others.length===1)return use(others[0]);
      openPanel('Diğer profil','Hangi profille devam etmek istersiniz?','<div class="options">'+others.map(id=>'<button type="button" class="choice" data-use="'+id+'">'+icon(roles[id].icon)+'<span>'+roles[id].name+'</span></button>').join('')+'</div>');
      $$('[data-use]').forEach(choice=>choice.onclick=()=>use(choice.dataset.use));
    };
  });
}
const session=services.member.current();
session.then(showAccount);
$$('[data-sign-out]').forEach(button=>button.onclick=async()=>{
  await services.member.signOut();
  location.href=root;
});

const menu = $('#nav');
const burger = $('.burger');
function menuState(open){
  menu.classList.toggle('open',open);
  burger.setAttribute('aria-expanded',String(open));
  burger.setAttribute('aria-label',open?'Menüyü kapat':'Menüyü aç');
  $('use',burger).setAttribute('href',open?'#close':'#menu');
}
burger.onclick = () => menuState(!menu.classList.contains('open'));
document.addEventListener('click',e=>{if(!burger.contains(e.target))menuState(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && menu.classList.contains('open')){menuState(false);burger.focus()}
});
matchMedia('(max-width:1010px)').addEventListener('change',()=>menuState(false));
// Role pages: the menu links scroll within the page and follow the section on screen.
const sectionWatch=new IntersectionObserver(items=>{
  for(const item of items){
    const a=$('a[href="#'+item.target.id+'"]',menu);
    if(item.isIntersecting)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
},{rootMargin:'-24% 0px -65% 0px'});
$$('a[href^="#"]',menu).forEach(a=>sectionWatch.observe($(a.hash)));

// Landing: the tabs change the banner, the story, the button, the paragraph below and the questions.
let role=document.body.dataset.role||'kiraci', signedUp=false;
if(document.body.dataset.role)arrival.setRole(role);
if(document.body.dataset.page==='home'){
  $$('[data-role]').forEach(b=>b.onclick=()=>{setRole(b.dataset.role);arrival.setRole(role)});
  if(arrival.campaignRole)setRole(arrival.campaignRole);
  // A member with a finished profile starts with their own role and goes to their account.
  session.then(member=>{
    if(!member?.profiles[member.active]?.complete)return;
    const join=$('#join');
    signedUp=true;
    join.textContent=join.dataset.memberText;
    join.href=root+'hesabim/';
    if(!arrival.campaignRole)setRole(member.active);
  });
}
function setRole(id){
  if(role===id)return;
  role=id;
  const data=roles[id];
  $$('[data-role]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.role===id)));
  $$('[data-banner]').forEach(img=>img.classList.toggle('shown',img.dataset.banner.split(' ').includes(id)));
  $('h1').innerHTML=data.title[0]+'<br><span>'+data.title[1]+'</span>';
  $('#story p').textContent=data.story;
  reveal($('#story'));
  $$('[data-role-link]').forEach(a=>a.setAttribute('href',root+rolePath(id)+'/'));
  // The bar at the bottom is not there for a member with a finished profile.
  if(!signedUp)$$('#join,#join-bar-go').forEach(link=>link.textContent=data.join);
  $$('[data-about]').forEach(part=>part.hidden=part.dataset.about!==id);
  reveal($('[data-about="'+id+'"] .about-cards'));
  $$('[data-questions]').forEach(part=>part.hidden=part.dataset.questions!==id);
  $('#questions-head use').setAttribute('href','#'+data.icon);
  $('#questions-head span').textContent=data.name+' için';
  reveal($('[data-questions="'+id+'"]'));
}

// Interim page: carry the section the visitor asked for to the role page.
const wantedSections={ucretler:'Ücretleri görmek için rolünüzü seçin.'};
if(document.body.dataset.page==='how'){
  const wanted=new URLSearchParams(location.search).get('bolum');
  if(Object.hasOwn(wantedSections,wanted||'')){
    $('#how-intro').textContent=wantedSections[wanted];
    $$('[data-role-card]').forEach(a=>a.hash=wanted);
  }
}

// Role page: the number of the step on screen is filled in.
const stepWatch=new IntersectionObserver(items=>{
  for(const item of items)if(item.isIntersecting)$$('#steps .step-text').forEach(text=>text.classList.toggle('now',text===item.target));
},{rootMargin:'-42% 0px -42% 0px'});
$$('#steps .step-text').forEach(text=>stepWatch.observe(text));

function formatMoney(input){
  const caret=input.selectionStart;
  const typed=input.value.slice(0,caret).replace(/\D/g,'').length;
  const amount=numberOf(input);
  input.value=amount?digits.format(amount):'';
  let at=0,count=0;
  while(count<typed && at<input.value.length){if(/\d/.test(input.value[at]))count++;at++}
  input.setSelectionRange(at,at);
}
// One message per field, under the field. An empty message clears it.
function fieldError(input,message){
  const line=$('#'+input.id+'-error');
  input.setAttribute('aria-invalid',String(Boolean(message)));
  line.hidden=!message;
  if(line.textContent!==message)line.textContent=message;
}

// Fee calculator. The role of the page decides which fields are there.
const fees=$('#fees');
if(fees){
  const {quote, agentFee, depositAllowed}=window.GK;
  const {service, vat}=config.rates;
  const rent=$('#rent'), deposit=$('#deposit'), typedDeposit=$('#deposit-amount'), payer=$('#payer'), broker=$('#broker'), commission=$('#commission');
  let customCommission=false;
  const views={
    kiraci(q){
      return ['İlk ödeme toplamı',q.firstPayment,[
        ['Depozito'+(Number(deposit.value)?' ('+deposit.value+' kira)':''),q.deposit],
        ['İlk kira',q.rent],
        ...(broker.checked?[['Emlakçı komisyonu + '+percent(vat)+' KDV',q.commissionTotal]]:[]),
        ['GarantiKiram Hak Edişi payınız ('+percent(service)+' + KDV)',q.tenantService],
        ['Aylık ödeme (kira + hak ediş payı)',q.monthlyPayment]
      ]];
    },
    evsahibi(q){
      return ['Sonraki aylarda hesabınıza geçecek',q.ownerMonthlyRent,[
        ['Aylık hak ediş payınız',q.ownerMonthlyService],
        ['Depozito (hesabınıza)',q.deposit],
        ['Hak Ediş payınız (ilk kiradan düşülür)',q.ownerService],
        ['İlk kiradan hesabınıza geçecek',q.ownerFirstRent]
      ]];
    },
    emlakci(q){
      return ['Kiracıdan tahsil edilen komisyon',q.total,[
        ['Komisyon (KDV hariç)',q.net],
        ['KDV '+percent(vat),q.vat],
        ['GarantiKiram Hak Edişi','Komisyondan alınmaz']
      ]];
    }
  };
  function updateQuote(){
    const amount=numberOf(rent);
    fieldError(rent,amount?'':'Aylık kira tutarını girin.');
    let valid=amount>0;

    const other=deposit?.value==='other';
    if(deposit)$('#deposit-other').hidden=!other;
    if(other){
      const typed=numberOf(typedDeposit);
      const message=!typed?'Depozito tutarını girin.':amount && !depositAllowed(typed,amount)?messages.depositTooHigh:'';
      fieldError(typedDeposit,message);
      valid=valid && !message;
    }

    const withAgent=commission && (!broker || broker.checked);
    if(commission){
      $('#commission-line').hidden=!withAgent;
      const over=amount>0 && numberOf(commission)>amount;
      fieldError(commission,withAgent && over?'Komisyon en fazla 1 aylık kira olabilir. Hesapta '+money(amount)+' alındı.':'');
      $('#commission-hint').hidden=over;
    }

    if(!valid){
      $('#result').innerHTML='<div>Sonucu görmek için işaretli alanı düzeltin.</div>';
      return;
    }
    const fee=withAgent?numberOf(commission):0;
    const result=role==='emlakci'
      ? agentFee(fee,amount)
      : quote({rent:amount,depositMonths:other?undefined:+deposit.value,depositAmount:other?numberOf(typedDeposit):undefined,commission:fee,payer:payer.value});
    const [title,total,rows]=views[role](result);
    $('#result').innerHTML='<div>'+title+'</div><strong>'+money(total)+'</strong>'+specs(rows);
  }
  fees.oninput=e=>{
    if(e.target.inputMode==='numeric')formatMoney(e.target);
    if(e.target===commission)customCommission=true;
    if(e.target===rent && commission && !customCommission)commission.value=rent.value;
    updateQuote();
  };
  fees.onsubmit=e=>{
    e.preventDefault();
    const wrong=$('[aria-invalid=true]',fees);
    if(wrong && wrong!==commission)wrong.focus();
    else $('.receipt').scrollIntoView({block:'center'});
  };
  updateQuote();
}

// Information panels
const dialog=$('#dialog'), body=$('.dialog-body');
let focusOnClose;
function openPanel(label,title,html) {
  if(!dialog.open)focusOnClose=document.activeElement;
  body.innerHTML='<p class="intro">'+label+'</p><h2 id="dialog-title" tabindex="-1">'+title+'</h2>'+html;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  $('#dialog-title').focus({preventScroll:true});
}
function closePanel(){
  dialog.close();
  if(focusOnClose?.isConnected)focusOnClose.focus({preventScroll:true});
}
$('#dismiss').onclick=closePanel;
dialog.addEventListener('click',e=>{if(e.target===dialog)closePanel()});
dialog.addEventListener('click',e=>{if(e.target.closest('a[href^="#"]'))closePanel()});
$$('[data-panel]').forEach(b=>b.onclick=()=>{
  const [title,html]=panels[b.dataset.panel];
  openPanel('GarantiKiram',title,html.replaceAll('{root}',root).replaceAll('{role}',rolePath(role)));
});
// Also for the buttons that the panel and the payment page write later.
document.addEventListener('click',e=>{if(e.target.closest('[data-insurance]'))openInsurance()});
function openInsurance(){
  const {title,body:text,go,notReady}=insurancePanel;
  openPanel('GarantiKiram · Sigorta',title,text+(config.insuranceSiteLive
    ? '<a class="btn" href="https://'+config.insuranceSite.toLowerCase()+'/" target="_blank" rel="noopener noreferrer">'+go+'</a>'
    : '<p class="fine">'+notReady+'</p>'));
}

// Cookie choice. No cookie is set, only the choice itself is stored in the browser.
const band=$('#cookie-band');
const cookieKey='gk-cerez';
function cookieChoice(){
  const saved=store.read(cookieKey);
  return saved?.version===config.cookiePolicyVersion?saved:null;
}
function bandState(open){
  band.hidden=!open;
  // Keep the end of the page and focused controls clear of the band.
  const space=open?band.offsetHeight+'px':'';
  document.body.style.paddingBottom=space;
  document.documentElement.style.scrollPaddingBottom=space;
}
function saveCookies(allowed){
  store.write(cookieKey,{
    categories:Object.fromEntries(cookies.categories.map(([id],i)=>[id,i===0 || allowed.includes(id)])),
    version:config.cookiePolicyVersion,
    at:new Date().toISOString()
  });
  bandState(false);
}
function manageCookies(){
  const chosen=cookieChoice()?.categories||{};
  openPanel('GarantiKiram',cookies.title,'<form id="cookie-form">'+cookies.categories.map(([id,name,text],i)=>
    '<label class="checkline"><span>'+name+'<small>'+text+'</small></span><input role="switch" type="checkbox" value="'+id+'"'+(i===0?' checked disabled':chosen[id]?' checked':'')+'></label>').join('')+
    '<button class="btn">'+cookies.save+'</button></form>');
  $('#cookie-form').onsubmit=e=>{
    e.preventDefault();
    saveCookies($$('input:checked',e.target).map(input=>input.value));
    closePanel();
  };
}
const cookieActions={
  accept:()=>saveCookies(cookies.categories.map(([id])=>id)),
  reject:()=>saveCookies([]),
  manage:manageCookies
};
$$('[data-cookies]').forEach(b=>b.onclick=()=>cookieActions[b.dataset.cookies]());
if(!cookieChoice())bandState(true);
addEventListener('resize',()=>{if(!band.hidden)bandState(true)});

// Phones: the join bar comes when no other way to membership is on screen, and stays away
// from the footer, the cookie band, the open menu and the on-screen keyboard.
const bar=$('#join-bar');
if(bar){
  const inView=new Set();
  let typing=false;
  const show=()=>{
    const on=!inView.size && !typing && band.hidden && !menu.classList.contains('open') && Boolean($('a:not([hidden])',bar));
    bar.classList.toggle('on',on);
    bar.inert=!on;
  };
  const watch=new IntersectionObserver(items=>{
    items.forEach(item=>item.isIntersecting?inView.add(item.target):inView.delete(item.target));
    show();
  },{rootMargin:'-70px 0px 0px'});
  const own=$$('.hero .actions,.page-head,.article-head,.closing,.prose>.btn,body>footer');
  own.forEach(node=>{inView.add(node);watch.observe(node)});
  const feesLink=$('#join-bar-fees');
  if(feesLink)new IntersectionObserver(([item])=>feesLink.hidden=item.isIntersecting,{rootMargin:'-20% 0px -20% 0px'}).observe($('.calculator'));
  document.addEventListener('focusin',e=>{typing=e.target.matches('main input:not([type=checkbox])');show()});
  document.addEventListener('focusout',()=>{typing=false;show()});
  new MutationObserver(show).observe(band,{attributes:true,attributeFilter:['hidden']});
  new MutationObserver(show).observe(menu,{attributes:true,attributeFilter:['class']});
  // A member with a finished profile needs no invitation.
  session.then(member=>{if(member && Object.values(member.profiles).some(p=>p?.complete))bar.remove()});
}

// Phones: long topic texts and the worked example open on request. Nothing leaves the page.
if(matchMedia('(max-width:760px)').matches){
  const shorten=(part,label,place,focus)=>{
    part.classList.add('short');
    const more=document.createElement('button');
    more.type='button';more.className='text-link';more.textContent=label;
    more.onclick=()=>{part.classList.remove('short');more.remove();focus.tabIndex=-1;focus.focus({preventScroll:true})};
    place.append(more);
  };
  $$('.topic-text').forEach(text=>{
    const words=$$('p',text);
    if(words.map(p=>p.textContent).join(' ').length>=300)shorten(text,'Devamını okuyun',text,words[0]);
  });
  const worked=$('.worked');
  if(worked)shorten(worked,'Örnek hesabı görün',$('.worked-text',worked),$('.worked-text h2',worked));
}
