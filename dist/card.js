'use strict';
// A new card on the simulated GarantiPay page. Only the sample cards are accepted. What is typed is
// compared with them and dropped, the name of the card is the only thing that stays.
const cardFields=['holder','number','until','code'].map(id=>$('#card-'+id));
const [holder,number,until,securityCode]=cardFields;
const back=contractId?'odeme/?no='+contractId:'hesabim/?bolum=kartlar';
$$('[data-return]').forEach(link=>link.href=root+back);
$('#card-next').textContent=contractId?'Ödemeye devam et':'Ödeme yöntemlerime dön';

formatTyping(number,digitsOnly(16),text=>text.replace(/(.{4})(?=.)/g,'$1 '));
formatTyping(until,digitsOnly(4),text=>text.length>2?text.slice(0,2)+'/'+text.slice(2):text);
// A month from 1 to 12 that has not passed.
function goodDate(text){
  const [,month,year]=/^(\d\d)\/(\d\d)$/.exec(text)||[], now=new Date();
  return month>=1 && month<=12 && Number(year)*12+Number(month)>=(now.getFullYear()-2000)*12+now.getMonth()+1;
}
screenOf('form').onsubmit=e=>{
  e.preventDefault();
  if(!valid([
    ['card-holder',/\S\s+\S/.test(holder.value.trim())?'':messages.cardHolder],
    ['card-number',/^(\d{4} ){3}\d{4}$/.test(number.value)?'':messages.cardNumber],
    ['card-until',goodDate(until.value)?'':messages.cardUntil],
    ['card-code',/^\d{3}$/.test(securityCode.value)?'':messages.cardCode],
    approvalField('approve-pay')
  ]))return;
  submitting(e.target,async()=>{
    const list=await services.card.add({holder:holder.value,number:rules.digits(number.value),name:$('#card-name').value}), {name,last,brand}=list.at(-1);
    cardFields.forEach(field=>field.value='');
    $('#card-added').textContent=messages.cardAdded;
    $('#card-shown').textContent=name+' · •••• '+last+' · '+brand;
    showScreen('done',{replace:true});
    offerFill('done');
  });
};

forMember(async member=>{
  const samples=window.GK.demoData.cards.filter(({valid:good})=>good);
  async function fill(){
    const saved=await services.card.list(), card=samples.find(item=>!saved.some(({last})=>item.number.endsWith(last)))||samples[0];
    holder.value=(member.firstName+' '+member.lastName).toLocaleUpperCase('tr');
    number.value=card.number.replace(/(.{4})(?=.)/g,'$1 ');
    until.value=card.until;
    securityCode.value='123';
    cardFields.forEach(field=>fieldError(field,''));
    formError(screenOf('form'),'');
  }
  $('#sample-card')?.addEventListener('click',fill);
  showScreen('form',{replace:true,scroll:false});
  offerFill('form',async()=>{await fill();$('#approve-pay').checked=true});
});
