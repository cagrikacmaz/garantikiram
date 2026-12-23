'use strict';
// What the panel and the pages of a rental contract share: labels, cards, rows and the fee table.
const {contractRules, disclaimer}=window.GK;
const {limits, endDate, quoteOf, hasDeposit, depositFault}=contractRules;
const transferTexts=contractTexts.transfer;
const contractId=new URLSearchParams(location.search).get('no');
const roleName=id=>roles[id].name;
const clock=new Intl.DateTimeFormat('tr-TR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
const timeText=at=>clock.format(new Date(at));
const dayText=at=>timeText(at).slice(0,10);
const daysLeft=at=>Math.max(0,Math.ceil((new Date(at)-Date.now())/86400000));
// The day of the month as it is said in a sentence: 5’inde, 6’sında, 20’sinde.
const onDay=day=>day+'’'+(day%10===0?{10:'unda',20:'sinde',30:'unda'}[day]:['inde','sinde','ünde','ünde','inde','sında','sinde','inde','unda'][day%10-1]);
const listText=words=>words.length>1?words.slice(0,-1).join(', ')+' ve '+words.at(-1):words[0];

// Under every list of approvals, as on the forms.
const dutyNote='<p class="duty">'+disclaimer+'</p>';
const tag=([text,tone])=>'<span class="tag '+tone+'">'+text+'</span>';
// The other side of a contract that is moved here.
const otherSide=({creator})=>creator==='evsahibi'?'kiraci':'evsahibi';
const statusTag=contract=>{
  const {status,transfer,cancelled}=contract;
  return tag(transfer?contractTexts.transferStatuses[status==='sent'?otherSide(contract):status==='cancelled'?cancelled.reason:status]:contractTexts.statuses[status]);
};
const linkButton=(path,text,style='btn')=>'<a class="'+style+'" href="'+root+path+'">'+text+'</a>';
const emptyState=([title,text],extra='')=>'<div class="empty"><strong>'+title+'</strong><p>'+text+'</p>'+extra+'</div>';

// Looks for an Emlakçı in the list. none: called when nothing was found, with the typed text.
const agentSearch={
  html:'<div class="field" role="group" id="agent-search" aria-label="Emlakçı" aria-describedby="agent-search-error"><label for="agent-words">Emlakçıyı arayın</label><input class="input" type="search" id="agent-words" autocomplete="off" spellcheck="false" aria-describedby="agent-note"><small id="agent-note">En az 3 karakter: unvan, ad soyad, yetki belgesi no, vergi no ya da cep telefonu.</small><div class="options" id="agent-results"></div><p class="fine" id="agent-state" role="status"></p><p class="field-error" id="agent-search-error" hidden></p></div>',
  start({none,picked}={}){
    const words=$('#agent-words'), results=$('#agent-results'), state=$('#agent-state');
    let last=0;
    this.found=[];
    words.oninput=async()=>{
      const turn=++last, text=words.value.trim();
      const found=text.length<3?[]:await services.property.findAgents(text);
      // Only the answer to the last letter counts.
      if(turn!==last)return;
      this.found=found;
      results.innerHTML=found.map(({name,person,licence},i)=>'<label class="choice"><input type="radio" name="agent" value="'+i+'"><span>'+escaped(name)+'<small>'+escaped(person)+' · Yetki belgesi no '+licence+'</small></span></label>').join('');
      state.textContent=text.length<3?'':found.length?found.length+' emlakçı bulundu.':none?messages.agentNotListed:'Listemizde bulunamadı.';
      if(text.length>2 && !found.length)none?.(text);
    };
    results.onchange=()=>picked?.(this.value());
  },
  value(){return this.found[pickedValue('agent')]}
};

// The next step of the signed-in party: the sentence, the button and where it leads.
function nextOf(contract){
  const [text,button]=contractTexts.next[contract.next];
  return {text:contract.next==='closed' || ['cancelled','ended'].includes(contract.status)?closedText(contract):text.replace('{other}',roleName(otherSide(contract))),button,page:stepPage(contract)};
}
function closedText({cancelled,status,parties,next,transfer}){
  if(['expired','ended'].includes(status))return contractTexts.closed[transfer && status==='expired'?'moveExpired':status];
  if(status!=='cancelled' || !cancelled)return next==='closed'?'':contractTexts.next[next][0];
  const {reason,by,text}=cancelled;
  return fillText(contractTexts.closed[reason],{name:escaped(parties?.[by]?.name||roleName(by)),role:roleName(by),text:escaped(text||'')});
}

const invitedText=contract=>{
  const {transfer,invitedBy,me,status}=contract;
  if(['cancelled','expired'].includes(status))return closedText(contract);
  return transfer?escaped(invitedBy)+' mevcut kira sözleşmenizi GarantiKiram’a taşımak istiyor.':escaped(invitedBy)+' sizi '+roleName(me)+' olarak davet etti.';
};
const placeOf=contract=>contract.property?escaped(contract.property.text):contract.place?escaped(contract.place):'Taşınmaz henüz seçilmedi';
const partyState=({state})=>contractTexts.invitationStates[state];
// A rental contract as a card. Everything the member needs to go on is on it.
function contractCard(contract){
  const {text,button,page}=nextOf(contract), {parties={},me,rent,opened}=contract;
  const others=Object.entries(parties).filter(([id])=>id!==me);
  return '<article class="contract-item"><div class="contract-top">'+statusTag(contract)+'<span>'+roleName(me)+' olarak</span></div>'+
    '<h3>'+placeOf(contract)+'</h3>'+
    (opened
      ? (rent?'<p class="rent"><strong>'+money(rent)+'</strong> / ay</p>':'')+
        (others.length?'<ul class="party-list">'+others.map(([id,party])=>'<li><span>'+roleName(id)+'</span><b>'+escaped(party.name)+'</b>'+(contract.status==='draft'?'':'<small>'+partyState(party)+'</small>')+'</li>').join('')+'</ul>':'')
      : contract.next==='closed'?'':'<p class="rent">'+invitedText(contract)+'</p>')+
    (text?'<p class="next-line">'+text+'</p>':'')+
    '<div class="contract-actions">'+linkButton(page,button,contract.next==='closed' || /^wait/.test(contract.next)?'btn outline':'btn')+
    (opened && !['draft','ready'].includes(contract.status) && !page.startsWith('sozlesme-durumu')?linkButton('sozlesme-durumu/?no='+contract.id,'Ayrıntılar','text-link'):'')+'</div></article>';
}

// Amounts of the first payment. share: whose part of the Hak Ediş the table shows, nothing for the
// whole of it. total: the name of the last row, nothing to leave it out.
function feeTable(q,{share,total}={}){
  const {service,vat}=config.rates;
  const own=share==='kiraci'?q.tenantService:share==='evsahibi'?q.ownerService:q.service, half=own!==q.service;
  const rows=[
    ['Depozito',q.deposit,'',q.deposit],
    ['İlk kira',q.rent,'',q.rent],
    ...(q.commission?[['Emlakçı komisyonu',q.commission,percent(vat)+' KDV: '+money(q.commissionVat),q.commissionTotal]]:[]),
    ...(own?[half
      ? ['GarantiKiram Hak Edişi, %50 payınız','','KDV dahil',own]
      : ['GarantiKiram Hak Edişi ('+percent(service)+')',q.serviceNet,percent(vat)+' KDV: '+money(q.serviceVat),q.service]]:[])
  ];
  const cell=(label,value)=>'<td data-label="'+label+'"'+(value===''?' class="none"':typeof value==='number'?' class="amount"':'')+'>'+(typeof value==='number'?money(value):value||'')+'</td>';
  return '<table class="fee-table"><thead><tr>'+['Ödeme kalemi','Tutar','Vergiler','Toplam'].map(text=>'<th scope="col">'+text+'</th>').join('')+'</tr></thead><tbody>'+
    rows.map(([name,net,tax,sum])=>'<tr><th scope="row">'+name+'</th>'+cell('Tutar',net===sum?'':net)+cell('Vergiler',tax)+cell('Toplam',sum)+'</tr>').join('')+
    '</tbody>'+(total?'<tfoot><tr><th scope="row" colspan="3">'+total+'</th><td class="amount">'+money(q.firstPayment)+'</td></tr></tfoot>':'')+'</table>';
}
// What reaches the Ev Sahibi.
const ownerRows=q=>[
  ['Depozito',q.deposit],
  ['İlk kira',q.rent],
  ...(q.ownerService?[['İlk kiradan düşülen GarantiKiram Hak Edişi (KDV dahil)',-q.ownerService]]:[]),
  ['Hesabınıza geçecek toplam',Math.round((q.deposit+q.ownerFirstRent)*100)/100],
  ['Sonraki aylarda hesabınıza geçecek',q.ownerMonthlyRent]
];
const depositText=contract=>{
  const {deposit,rent}=contract;
  return hasDeposit(contract)?money(deposit.amount??deposit.months*rent)+(deposit.amount?'':' ('+deposit.months+' kira)'):'Depozito yok';
};
const valueText=(field,value,contract)=>field==='payer'?contractTexts.payers[value]:field==='deposit'?depositText({...contract,deposit:value}):money(value);
const rentLabel=contract=>contract.parties.kiraci?.kind==='kurumsal'?'Net kira tutarı':'Aylık kira';
const termRows=contract=>[
  ['Kullanım amacı',contractTexts.purposes[contract.purpose]],
  ['Başlangıç ve bitiş',show.date(contract.start)+' - '+show.date(endDate(contract.start,contract.months))],
  ['Süre',contract.months+' ay'],
  [rentLabel(contract),money(contract.rent)],
  ['Ödeme günü','Her ayın '+contract.payday+'. günü']
];
const moneyRows=contract=>[
  ['Depozito',depositText(contract)],
  ...(contract.parties.emlakci && contract.commission?[['Emlakçı komisyonu',money(contract.commission)+' + KDV, Kiracı öder']]:[])
];
const conditionRows=({furnished,items,features})=>[
  ['Taşınmaz durumu',furnished?'Eşyalı':'Eşyasız'],
  ...(items?.length?[['Demirbaşlar',items.map(escaped).join(', ')]]:[]),
  ...Object.entries(features||{}).map(([id,value])=>[contractTexts.features[id],escaped(value)])
];
const propertyRows=({property})=>[['Adres',escaped(property.text)],['UAVT Adres Kodu',property.code]];
// One line for each party: name, contact and answer.
const partyRows=contract=>Object.entries(contract.parties).map(([id,party])=>[roleName(id),'<b>'+escaped(party.name)+'</b>'+[party.phone,party.email].filter(Boolean).map(text=>'<small>'+text+'</small>').join('')+(party.licence?'<small>Yetki belgesi no '+party.licence+'</small>':'')+(['draft','ready'].includes(contract.status)?'':'<small>'+(id===contract.creator?(contract.transfer?'Talebi oluşturan':'Sözleşmeyi oluşturan'):partyState(party))+'</small>')]);
// The approvals that were given in a contract or a membership.
const approvalList=items=>'<ul class="record-list">'+items.map(({id,at,role:by,off})=>{
  const {title,version,step}=approvals[id];
  return '<li><strong>'+title+'</strong><span>Sürüm: '+version+' · '+step+(by?' · '+roleName(by):'')+'</span><small>'+(at?timeText(at)+' · ':'')+(off?'Kapalı':'Onaylandı')+'</small></li>';
}).join('')+'</ul>';

// A contract that is moved to GarantiKiram: its facts as they are in the old contract, then the
// regular payment, which both payment forms show in the same way.
const termText=months=>transferTexts.terms[months]||months+' ay';
const transferRows=({rent,payday,start,months,renewal,renewalDate})=>[
  ...(rent?[['Aylık kira',rent],['Ödeme günü','Her ayın '+payday+'. günü']]:[]),
  ...(start?[['Başlangıç tarihi',show.date(start)],['Sözleşme dönemi',termText(months)],['Kira yenileme şekli',transferTexts.renewals[renewal]],['İlk kira yenileme tarihi',show.date(renewalDate)]]:[]),
  ['Depozito ve emlakçı komisyonu','Alınmaz']
];
const chargeText=({charge})=>charge.isToday?transferTexts.charge.today:fillText(transferTexts.charge.later,{date:show.date(charge.first)});
function regularRows(contract,card){
  const {end,renewalDate,payday,rent,charge,quote:q,me,status,payer}=contract, rate=percent(config.rates.service)+' + KDV'+(payer==='yari'?'’nin yarısı':'');
  return [
    ['Dönem',show.date(charge.from)+' - '+show.date(end)],
    ['İlk kira yenileme tarihi',show.date(renewalDate)],
    ['Ödeme günü','Her ayın '+payday+'. günü'],
    ['İlk çekim',charge.isToday && status!=='done'?'Bugün, onayla birlikte':show.date(charge.first)],
    ['Aylık kira',rent],
    ...(q.tenantMonthlyService?[['Aylık Hak Ediş, Kiracı payı ('+rate+')',q.tenantMonthlyService]]:[]),
    ...(q.ownerMonthlyService?[['Aylık Hak Ediş, Ev Sahibi payı ('+rate+'), kiradan düşülür',-q.ownerMonthlyService]]:[]),
    [me==='kiraci'?'Kartınızdan her ay çekilecek':'Kiracının kartından her ay çekilecek',q.monthlyPayment],
    [me==='evsahibi'?'Hesabınıza her ay aktarılacak':'Ev Sahibine her ay aktarılacak',q.ownerMonthlyRent],
    ['Dönem boyunca (bilgi)',charge.count+' çekim, toplam '+money(charge.total)],
    ...(card?[['Çekim kartı',card]]:[]),
    ['Çekim başarısız olursa',transferTexts.retry]
  ];
}
// The old contract. No file was uploaded, so the panel shows what the form knows about it.
function showOldContract(contract){
  openPanel('Eski kira sözleşmesi',escaped(contract.file),'<p>'+transferTexts.oldContract+'</p><div class="specs">'+specs([['Adres',escaped(contract.property.text)],...transferRows(contract).slice(0,-1)])+'</div>');
}
const fileButton='<button type="button" class="text-link" data-old-contract>Eski sözleşmeyi görün</button>';

// Every fact of a contract, for the status page and for Kira Sözleşmelerim.
function contractDetails(contract){
  const {quote:q,barcode,me,id,payer,transfer}=contract;
  return '<div class="specs">'+specs([
    ...(barcode?[['GK Sözleşme Barkod No','<span class="amount">'+barcode+'</span>']]:[]),
    [transfer?'Talep no':'Sözleşme no',id],
    ...(contract.property?propertyRows(contract):[]),
    ...(transfer?transferRows(contract):[...(contract.start?termRows(contract):[]),...(contract.deposit?moneyRows(contract):[])]),
    ...(contract.file?[['Eski sözleşme',escaped(contract.file)]]:[]),
    ...(payer?[['GarantiKiram Hak Edişi',contractTexts.payers[payer]]]:[]),
    ...(q && me==='kiraci'?[['Aylık kart çekimi',q.monthlyPayment]]:[]),
    ...(q && me==='evsahibi'?[['Her ay hesabınıza geçen',q.ownerMonthlyRent]]:[]),
    ...(q && me==='emlakci'?[['Komisyonunuz (KDV dahil)',q.commissionTotal]]:[])
  ])+'</div><h3>Taraflar</h3><div class="specs">'+specs(partyRows(contract))+'</div>'+
  (contract.approvals.length && contract.history.length?'<h3>Verilen onaylar</h3>'+approvalList(contract.approvals):'');
}

// Name and contacts of another person. taken: contacts that already belong to a party, because one
// person cannot be two parties of a contract. both: the phone and the e-mail address are needed.
function readContact(id,{company,both,taken=[]}={}){
  const name=$('#'+id+'-name').value.trim(), typed={phone:$('#'+id+'-phone').value.trim(),email:$('#'+id+'-email').value.trim()};
  const phone=typed.phone && rules.phone(typed.phone), email=typed.email && rules.email(typed.email);
  const twice=(channel,value)=>value && taken.some(party=>party?.[channel]===value)?messages.oneRole:'';
  const good=valid([
    [id+'-name',(company?name:/\S\s+\S/.test(name))?'':company?messages.partyCompany:messages.partyName],
    [id+'-phone',phone===null || both && !phone?messages.partyPhone:twice('phone',phone)||(!typed.phone && !typed.email?messages.partyReach:'')],
    [id+'-email',email===null || both && !email?messages.partyEmail:twice('email',email)]
  ]);
  return good && {name:name.replace(/\s+/g,' '),phone:phone||'',email:email||''};
}
function showContact(id,party){
  $('#'+id+'-name').value=party?.name||'';
  $('#'+id+'-phone').value=party?.phone?show.phone(party.phone):'';
  $('#'+id+'-email').value=party?.email||'';
}
const contactsOf=member=>({phone:member.phone?.value,email:member.email?.value});

// The account for the rent. Returns it in its standard form, or nothing when it cannot be used.
async function readIban(id){
  const typed=rules.iban($('#'+id).value);
  if(!valid([[id,typed?'':messages.ibanInvalid]]))return;
  try{await services.bank.checkIban(typed)}
  catch(error){
    if(!error.code?.startsWith('iban'))throw error;
    return void valid([[id,messages[error.code]]]);
  }
  return typed;
}
const typesIban=id=>formatTyping($('#'+id),text=>text.replace(/\s/g,'').toUpperCase().slice(0,26),show.iban);

// The approvals of an Ev Sahibi who pays all or half of the Hak Ediş. All three boxes are needed.
const shareBoxes=()=>$$('#share input');
const shareApprovals=['hak-edis-payi','cayma-evsahibi','on-bilgilendirme','mesafeli-hizmet'];
function showShare({payer}){
  shareBoxes().forEach(box=>{
    box.checked=false;
    box.values={share:contractTexts.shares[payer]};
  });
}
const shareGiven=()=>shareBoxes().every(box=>box.checked);
const fillShare=()=>shareBoxes().forEach(box=>box.checked=true);
