'use strict';
// The first payment of a Kiracı: the figures, the approvals, the card, the page of the bank and the
// result. The bank page is simulated, no card is charged and the typed code is not kept.
let contract, member, cards=[];
const totalRows=q=>[['Kartınızdan çekilecek toplam',q.firstPayment],['Sonraki aylarda',q.monthlyPayment]];
const cardText=card=>escaped(card.name)+' •••• '+card.last;

function info(options){
  const {quote:q,payday,payer}=contract;
  $('#info-lead').textContent=contract.property.text+' için ilk ödemeniz.';
  $('#info-table').innerHTML=feeTable(q,{share:'kiraci',total:'Genel Toplam'});
  $('#info-monthly').innerHTML='Sonraki aylarda her ayın '+onDay(payday)+' kartınızdan <strong>'+money(q.monthlyPayment)+'</strong> çekilir. Bu tutar kira'+(payer==='evsahibi'?'':', GarantiKiram Hakedişi payınız')+' ve banka komisyonundan oluşur.'+(payer==='evsahibi'?' GarantiKiram Hakedişini Ev Sahibi öder.':'');
  showScreen('info',options);
  offerFill('info');
}
screenOf('info').onsubmit=e=>{e.preventDefault();approve()};

function approve(options){
  const {quote:q,start,end,payday}=contract;
  $('#approve-total').innerHTML=specs(totalRows(q));
  $('#order-text').textContent=fillText(contractTexts.standingOrder,{start:show.date(start),end:show.date(end),day:onDay(payday)});
  showScreen('approve',options);
  offerFill('approve',()=>['approve-order','approve-right','approve-texts'].forEach(id=>$('#'+id).checked=true));
}
screenOf('approve').onsubmit=e=>{
  e.preventDefault();
  const ticked=id=>[id,$('#'+id).checked?'':messages.tick];
  if(!valid([ticked('approve-order'),ticked('approve-right'),approvalField('approve-texts')]))return;
  submitting(e.target,async()=>{
    contract=await services.payment.approve(contract.id,['duzenli-odeme','cayma','on-bilgilendirme','mesafeli-hizmet']);
    await cardScreen();
  });
};

// Every saved card can be chosen, the default one comes first.
async function cardScreen(options){
  cards=await services.card.list();
  const form=screenOf('card'), empty=!cards.length, add=$('#card-add');
  $('#card-lead').textContent=empty?'Ödeme için adınıza düzenlenmiş bir kredi kartı gerekir.':'Çekilecek tutar: '+money(contract.quote.firstPayment);
  $('#card-list').innerHTML=empty?emptyState(contractTexts.empty.cards):cards.map((card,i)=>'<label class="choice"><input type="radio" name="pay-card" value="'+card.id+'"'+(i?'':' checked')+'><span>'+escaped(card.name)+'<small>•••• '+card.last+' · '+card.brand+' kredi kartı</small></span></label>').join('');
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
  if(valid([['pay-card',pickedValue('pay-card')?'':messages.choose]]))bankPage();
};

function bankPage(){
  const card=cards.find(({id})=>id===pickedValue('pay-card'));
  $('#pos-rows').innerHTML=specs([['İş yeri','GarantiKiram'],['Tutar',contract.quote.firstPayment],['Kart',cardText(card)]]);
  $('#pos-code').value='';
  fieldError($('#pos-code'),'');
  showScreen('pos');
  offerFill('pos',()=>{$('#pos-code').value='123456'});
}
screenOf('pos').onsubmit=e=>{
  e.preventDefault();
  const card=pickedValue('pay-card');
  if(!valid([['pos-code',/^\d{6}$/.test($('#pos-code').value)?'':messages.codeFormat]]))return;
  submitting(e.target,async()=>{
    try{contract=await services.payment.pay(contract.id,card)}
    catch(error){
      if(error.code!=='paymentFailed')throw error;
      // Back to the cards. Nothing was charged and the contract stays open.
      await cardScreen({replace:true});
      return formError(screenOf('card'),messageOf(error));
    }
    done({replace:true});
  });
};

function done(options){
  const {id,payment:{at,card,quote:q},barcode}=contract;
  $('#paid-text').textContent=member.email?.verified?messages.paid:messages.paidPhoneOnly;
  $('#paid-document').href=root+'sozlesme-belgesi/?no='+id;
  $('#paid-account').href=root+'hesabim/';
  $('#paid-table').innerHTML=feeTable(q,{share:'kiraci',total:'Toplam'});
  $('#paid-card').innerHTML=specs([['Ödeme zamanı',timeText(at)],['Kullanılan kart',cardText(card)],['GK Sözleşme Barkod No','<span class="amount">'+barcode+'</span>']]);
  showScreen('done',options);
  offerFill('done');
  document.dispatchEvent(new Event('gk-contract'));
}

for(const name of ['approve','card','pos'])$('[data-back]',screenOf(name)).onclick=()=>({approve:info,card:approve,pos:cardScreen})[name]();
addEventListener('popstate',e=>{
  if(!e.state || !contract)return;
  const open={info,approve,card:cardScreen,done}[contract.barcode?'done':e.state.screen]||cardScreen;
  open({replace:true});
});

forMember(async signedIn=>{
  member=signedIn;
  const start={replace:true,scroll:false};
  try{contract=await services.contract.get(contractId)}
  catch{return location.replace(root+'hesabim/')}
  $('[data-status-link]').href=root+'sozlesme-durumu/?no='+contract.id;
  if(contract.me==='kiraci' && contract.barcode)return done(start);
  if(contract.next!=='pay')return location.replace(root+stepPage(contract));
  if(contract.paymentApproved)await cardScreen(start);
  else info(start);
});
