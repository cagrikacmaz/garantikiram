'use strict';
// The first payment of a Kiracı: the figures, the optional insurance, the approvals, the card, the
// page of the bank and the result. For a contract that is moved here the card comes first and only
// the regular payment is approved. It is charged on the next day of payment, so the page of the bank
// opens only when that is today. The bank page is simulated and the typed code is not kept.
let contract, member, cards=[], chosen='', insuranceShared=false;
const order=()=>contract.transfer?['card','info','insurance','approve']:['info','insurance','approve','card'];
const openers={info,insurance,approve,card:cardScreen};
const nextScreen=name=>openers[order()[order().indexOf(name)+1]]();
function previous(name){
  const at=order().indexOf(name);
  if(at)openers[order()[at-1]]();
  else go('sozlesme-durumu/?no='+contract.id);
}
const chosenCard=()=>cards.find(({id})=>id===chosen);
const totalRows=q=>[['Kartınızdan çekilecek toplam',q.firstPayment],['Sonraki aylarda',q.monthlyPayment]];
const cardText=card=>escaped(card.name)+' •••• '+card.last;

function info(options){
  const {quote:q,payday,payer,transfer}=contract;
  $('#info-lead').textContent=contract.property.text+(transfer?' için düzenli ödemeniz.':' için ilk ödemeniz.');
  if(transfer){
    $('#info-table').innerHTML='<div class="specs">'+specs(regularRows(contract,cardText(chosenCard())))+'</div>';
    $('#info-monthly').textContent=chargeText(contract);
    showScreen('info',options);
    return offerFill('info');
  }
  $('#info-table').innerHTML=feeTable(q,{share:'kiraci',total:'Genel Toplam'});
  $('#info-monthly').innerHTML='Sonraki aylarda her ayın '+onDay(payday)+' kartınızdan <strong>'+money(q.monthlyPayment)+'</strong> çekilir. '+(payer==='evsahibi'?'GarantiKiram Hak Edişini Mülk Sahibi öder.':'Bu tutar kira ile GarantiKiram Hak Edişi payınızdan oluşur.');
  showScreen('info',options);
  offerFill('info');
}
screenOf('info').onsubmit=e=>{e.preventDefault();nextScreen('info')};

// Optional and never in the way of the payment. The other site opens after the data is shared.
function insurance(options){
  $('#insurance-company').hidden=member.profiles.kiraci?.kind!=='kurumsal';
  showScreen('insurance',options);
  offerFill('insurance');
}
screenOf('insurance').onsubmit=e=>{e.preventDefault();nextScreen('insurance')};
$('#insurance-go').onclick=()=>{
  insuranceShared=$('#insurance-share').checked;
  if(insuranceShared)return openInsurance();
  // The included policy is for a person, so only an individual hears that it needs the approval.
  if(!$('#insurance-company').hidden)return valid([['insurance-share',messages.insuranceShare]]);
  askFirst({label:'Sigorta seçenekleri',title:'Onayınız gerekiyor',text:messages.insuranceConsent,yes:'Devam',no:'İstemiyorum',work:async()=>$('#insurance-share').focus(),refused:()=>nextScreen('insurance')});
};
$('#insurance-share').addEventListener('change',e=>{insuranceShared=e.target.checked});

function approve(options){
  const {quote:q,start,end,payday,transfer,charge}=contract, right=$('#approve-right');
  $('#approve-total').innerHTML=specs(transfer?regularRows(contract,cardText(chosenCard())):totalRows(q));
  $('#approve-note').hidden=!transfer;
  if(transfer)$('#approve-note').textContent=chargeText(contract);
  $('#approve-order').values={start:show.date(transfer?charge.first:start),end:show.date(end),day:onDay(payday)};
  right.dataset.approve=transfer?'cayma-tasima':'cayma';
  $('#approve-button').textContent=transfer?'Düzenli Ödemeyi Onayla':'Ödemeyi Onaylayın';
  showScreen('approve',options);
  offerFill('approve',()=>['approve-order','approve-right','approve-texts'].forEach(id=>$('#'+id).checked=true));
}
screenOf('approve').onsubmit=e=>{
  e.preventDefault();
  if(!valid(['approve-order','approve-right','approve-texts'].map(approvalField)))return;
  submitting(e.target,async()=>{
    if(contract.transfer)return contract.charge.isToday?bankPage():confirm();
    contract=await services.payment.approve(contract.id,given());
    nextScreen('approve');
  });
};
const given=()=>['duzenli-odeme',$('#approve-right').dataset.approve,'on-bilgilendirme','mesafeli-hizmet',...(insuranceShared?['sigorta-paylasim']:[])];
// The end of a contract that is moved here: the card is checked and the contract becomes active.
async function confirm(){
  try{contract=await services.transfer.confirm(contract.id,chosen,given())}
  catch(error){return refused(error)}
  done({replace:true});
}
// Back to the cards. Nothing was charged and the contract stays open.
async function refused(error){
  if(!['paymentFailed','cardUnverified'].includes(error.code))throw error;
  await cardScreen({replace:true});
  formError(screenOf('card'),messageOf(error));
}

// Every saved card can be chosen, the default one comes first.
async function cardScreen(options){
  cards=await services.card.list();
  const form=screenOf('card'), empty=!cards.length, add=$('#card-add');
  if(!chosenCard())chosen=cards[0]?.id||'';
  $('#card-lead').textContent=empty?'Ödeme için adınıza düzenlenmiş bir kredi kartı gerekir.':contract.transfer?'Kiranız her ay bu karttan çekilir.':'Çekilecek tutar: '+money(contract.quote.firstPayment);
  $('#card-button').textContent=contract.transfer?'Devam et':'Bankaya geçin';
  $('#card-list').innerHTML=empty?emptyState(contractTexts.empty.cards):cards.map(card=>'<label class="choice"><input type="radio" name="pay-card" value="'+card.id+'"'+(card.id===chosen?' checked':'')+'><span>'+escaped(card.name)+'<small>•••• '+card.last+' · '+card.brand+' kredi kartı</small></span></label>').join('');
  $('.btn',form).hidden=empty;
  add.className=empty?'btn':'text-link';
  add.textContent=empty?'Kart ekle':'Başka kart ekle';
  add.href=root+'kart-ekle/?no='+contract.id;
  formError(form,'');
  showScreen('card',options);
  offerFill('card');
}
screenOf('card').onsubmit=e=>{
  e.preventDefault();
  if(!valid([['pay-card',pickedValue('pay-card')?'':messages.choose]]))return;
  chosen=pickedValue('pay-card');
  contract.transfer?nextScreen('card'):bankPage();
};

function bankPage(){
  $('#pos-rows').innerHTML=specs([['İş yeri','GarantiKiram'],['Tutar',contract.quote.firstPayment],['Kart',cardText(chosenCard())]]);
  $('#pos-code').value='';
  fieldError($('#pos-code'),'');
  showScreen('pos');
  offerFill('pos',()=>{$('#pos-code').value='123456'});
}
screenOf('pos').onsubmit=e=>{
  e.preventDefault();
  if(!valid([['pos-code',/^\d{6}$/.test($('#pos-code').value)?'':messages.codeFormat]]))return;
  submitting(e.target,async()=>{
    if(contract.transfer)return confirm();
    try{contract=await services.payment.pay(contract.id,chosen)}
    catch(error){return refused(error)}
    done({replace:true});
  });
};

function done(options){
  const {id,payment:{at,first,card,quote:q},barcode,transfer}=contract, code=['GK Sözleşme Barkod No','<span class="amount">'+barcode+'</span>'];
  $('#paid-account').href=root+'hesabim/';
  $('#paid-document').href=root+(transfer?'sozlesme-durumu/?no=':'sozlesme-belgesi/?no=')+id;
  if(transfer){
    $('#paid-title').textContent='Düzenli ödemeniz onaylandı';
    $('#paid-text').textContent=first>contractRules.today()?transferTexts.active:transferTexts.activeToday;
    $('#paid-document').textContent='Sözleşme ayrıntıları';
    $('#paid-heading').textContent='Düzenli ödemeniz';
    $('#paid-card').innerHTML=specs([...regularRows(contract,cardText(card)),code]);
  }else{
    $('#paid-text').textContent=member.email?.verified?messages.paid:messages.paidPhoneOnly;
    $('#paid-table').innerHTML=feeTable(q,{share:'kiraci',total:'Toplam'});
    $('#paid-card').innerHTML=specs([['Ödeme zamanı',timeText(at)],['Kullanılan kart',cardText(card)],code]);
  }
  showScreen('done',options);
  offerFill('done');
  document.dispatchEvent(new Event('gk-contract'));
}

for(const name of ['info','insurance','approve','card'])$('[data-back]',screenOf(name)).onclick=()=>previous(name);
$('[data-back]',screenOf('pos')).onclick=()=>contract.transfer?approve():cardScreen();
addEventListener('popstate',e=>{
  if(!e.state || !contract)return;
  const open={...openers,done}[contract.barcode?'done':e.state.screen]||cardScreen;
  open({replace:true});
});

forMember(async signedIn=>{
  member=signedIn;
  const start={replace:true,scroll:false};
  try{contract=await services.contract.get(contractId)}
  catch{return location.replace(root+'hesabim/')}
  if(contract.me==='kiraci' && contract.barcode)return done(start);
  if(!['pay','confirm','confirmOwn'].includes(contract.next))return location.replace(root+stepPage(contract));
  if(contract.transfer || contract.paymentApproved)await cardScreen(start);
  else info(start);
});
