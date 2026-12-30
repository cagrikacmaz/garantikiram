'use strict';
// The page behind the link of an invitation. It opens for everyone: first a notice about personal
// data, then a code, then the contract with four possible answers. An approval needs a member with
// the finished profile of the invited role, so the page can be left and comes back after that.
const invited={id:contractId,role:roleFrom(new URLSearchParams(location.search).get('rol'))};
let contract, signedIn;

function say([title,text],{button='Ana sayfaya dön',page='',done=false}={}){
  $('#message-title').textContent=title;
  $('#message-text').textContent=text;
  $('#message-mark').innerHTML=icon(done?'tick':'page');
  $('#message-link').textContent=signedIn && !page?'Hesabıma git':button;
  $('#message-link').href=root+(page||(signedIn?'hesabim/':''));
  draft.drop(inviteKey);
  showScreen('message',{replace:true,scroll:false});
  offerFill('message');
}
const answered=contractTexts.answered, moveAnswered={...answered,...transferTexts.answered};

async function openInvitation(){
  signedIn=await session;
  let found;
  try{found=await services.invitation.peek(invited.id,invited.role)}catch{return say(answered.gone)}
  const {status,state,by,opened,known,transfer}=found, answers=transfer?moveAnswered:answered;
  if(status==='expired')return say(['Davetiyenin süresi doldu',messages.inviteExpired]);
  if(answers[state] && (state!=='approved' || !known || !signedIn))return say(answers[state],{done:state==='approved'});
  if(state==='approved')return location.replace(root+'sozlesme-durumu/?no='+invited.id);
  if(status!=='sent')return say(status==='correction'?['Sözleşmede düzeltme bekleniyor','Düzeltme yanıtlandığında davetiyeniz yeniden açılır.']:answers.cancelled);
  if(opened && known)return details({replace:true});
  $('#notice-text').innerHTML=fillText(transfer?transferTexts.notice:contractTexts.notice,{name:escaped(by),kvkk:'<button type="button" class="text-link" data-text-only="kvkk">KVKK Aydınlatma Metni</button>'});
  showScreen('notice',{replace:true,scroll:false});
}
screenOf('notice').onsubmit=e=>{
  e.preventDefault();
  submitting(e.target,async()=>{
    const sent=await services.invitation.open(invited.id,invited.role);
    if(!sent)return details();
    showScreen('code');
    askCode(sent,{confirm:services.invitation.confirm,done:()=>details({replace:true})});
  });
};

const part=(title,rows)=>'<section><h2>'+title+'</h2><div class="specs">'+specs(rows)+'</div></section>';
const otherAnswer=(id,title,small)=>'<button type="button" class="choice" data-answer="'+id+'"><span>'+title+'<small>'+small+'</small></span></button>';
async function details(options){
  contract=await services.invitation.get(invited.id,invited.role);
  if(contract.transfer)return moveDetails(options);
  const {quote:q,payer,deadline,me,corrections,extension}=contract;
  $('#details-lead').textContent=contract.invitedBy+' sizi '+roleName(me)+' olarak davet ediyor. Bilgileri inceleyip yanıtlayın.';
  $('#details').innerHTML=part('Taraflar',partyRows(contract))+part('Taşınmaz',[...propertyRows(contract),...conditionRows(contract)])+part('Kira ve süre',[...termRows(contract),...moneyRows(contract)])+
    part('Şartlar',[...contract.terms.map(id=>[contractTexts.terms[id],contractTexts.termPending]),...(contract.ownTerm?[['Ek şart',escaped(contract.ownTerm)]]:[])])+
    part('GarantiKiram Hak Edişi',[['Ödeyen',contractTexts.payers[payer]],...(me==='kiraci'?[['İlk ödemeniz',q.firstPayment],['Aylık ödemeniz',q.monthlyPayment]]:me==='evsahibi'?ownerRows(q).slice(-2):[['Komisyonunuz (KDV dahil)',q.commissionTotal]])]);
  $('#details-fees').innerHTML=feeTable(q);
  const days=daysLeft(deadline);
  $('#deadline').innerHTML='Yanıt için son gün '+dayText(deadline)+(days?', '+days+' gün kaldı.':'.')+(me==='kiraci'?extension?(extension.state==='asked'?' Ek süre talebiniz yanıt bekliyor.':''):' <button type="button" class="text-link" id="extend">Ek süre iste</button>':'');
  if($('#extend'))$('#extend').onclick=()=>askFirst({label:'Davetiye',title:'Ek süre istensin mi?',text:'Daveti gönderen kabul ederse yanıt süreniz '+limits.extra+' gün uzar. Ek süre bir kez istenebilir.',yes:'Ek süre iste',work:async()=>{await services.invitation.extend(invited.id,invited.role);await details({replace:true})}});
  $('#other-answers').innerHTML=(contractRules.correctable(contract,me).length?otherAnswer('correct','Düzeltme iste','Bir tutarı ya da ödeyen tarafı değiştirmeyi önerirsiniz. Kalan hakkınız: '+corrections.left):'')+otherAnswer('rejected','Reddet','Sözleşme süreci kapanır.')+otherAnswer('notMine','Bu davet bana ait değil','Davetiye kapanır, bilgileriniz silinir.');
  $$('[data-answer]').forEach(button=>button.onclick=()=>button.dataset.answer==='correct'?correct():refuse(button.dataset.answer));
  showScreen('details',options);
  offerFill('details');
  document.dispatchEvent(new Event('gk-contract'));
}
// A contract that is moved here: the facts, the old contract and what will be paid every month.
function moveDetails(options){
  const {payer,deadline,me}=contract, days=daysLeft(deadline);
  $('#details-title').textContent='Mevcut kira sözleşmenizi taşıma talebi';
  $('#details-lead').textContent=(me==='evsahibi'?'Kiracınız ':'Mülk Sahibiniz ')+contract.invitedBy+' mevcut kira sözleşmenizi GarantiKiram’a taşımak istiyor.';
  $('#details').innerHTML=part('Taraflar',partyRows(contract))+part('Taşınmaz',propertyRows(contract))+part('Sözleşme bilgileri',transferRows(contract))+
    part('Eski sözleşme',[[escaped(contract.file),fileButton]])+part('GarantiKiram Hak Edişi',[['Ödeyen',contractTexts.payers[payer]]]);
  $('#details-fees').innerHTML='<div class="specs">'+specs(regularRows(contract))+'</div><p class="fine">'+chargeText(contract)+'</p>';
  $('[data-old-contract]').onclick=()=>showOldContract(contract);
  $('#deadline').textContent='Yanıt için son gün '+dayText(deadline)+(days?', '+days+' gün kaldı.':'.');
  $('#other-answers').innerHTML=otherAnswer('mark','Düzeltme istiyorum','Yanlış bilgileri işaretlersiniz, form geri gönderilir.')+otherAnswer('reason','Reddediyorum','Gerekçenizi yazarsınız. Kira sözleşmeniz geçerliliğini korur.');
  $$('[data-answer]').forEach(button=>button.onclick=()=>({mark,reason})[button.dataset.answer]());
  showScreen('details',options);
  offerFill('details');
  document.dispatchEvent(new Event('gk-contract'));
}
const samples=window.GK.demoData.samples.transfer;
function mark(){
  const {property,rent,payday,start,months,renewal,renewalDate,file,payer}=contract;
  const now={property:escaped(property.text),rent:money(rent),payday:'Her ayın '+payday+'. günü',start:show.date(start),months:termText(months),renewal:transferTexts.renewals[renewal],renewalDate:show.date(renewalDate),file:escaped(file),payer:contractTexts.payers[payer]};
  $('#mark-list').innerHTML=services.transfer.correctable.map(name=>'<label class="checkline"><span>'+contractTexts.fields[name]+'<small>'+now[name]+'</small></span><input type="checkbox" name="mark" value="'+name+'"></label>').join('');
  showScreen('mark');
  offerFill('mark',()=>{
    $('input[name=mark][value=rent]').checked=true;
    $('#mark-note').value=samples.note;
  });
}
screenOf('mark').onsubmit=e=>{
  e.preventDefault();
  const fields=$$('input[name=mark]:checked').map(box=>box.value), note=$('#mark-note').value.trim();
  if(!valid([['mark-fields',fields.length?'':messages.correctionFields],['mark-note',note?'':messages.correctionNote]]))return;
  submitting(e.target,async()=>{
    await services.transfer.correct(invited.id,invited.role,{fields,note});
    say(moveAnswered.correction,{done:true});
  });
};
function reason(){
  showScreen('reason');
  offerFill('reason',()=>{$('#refuse-reason').value=samples.reason});
}
screenOf('reason').onsubmit=e=>{
  e.preventDefault();
  const text=$('#refuse-reason').value.trim();
  if(!valid([['refuse-reason',text?'':messages.refuseReason]]))return;
  submitting(e.target,async()=>{
    await services.transfer.refuse(invited.id,invited.role,text);
    say(moveAnswered.rejected);
  });
};
for(const name of ['mark','reason'])$('[data-back]',screenOf(name)).onclick=()=>history.back();

function refuse(reason){
  const [title,text,yes]=contractTexts.refuse[reason];
  askFirst({label:'Davetiye',title,text,yes,work:async()=>{
    await services.invitation.refuse(invited.id,invited.role,reason);
    say(answered[reason]);
  }});
}

// Approval. What is missing for it comes first: a membership, then the profile of the role.
screenOf('details').onsubmit=e=>{
  e.preventDefault();
  submitting(e.target,async()=>{
    if(!signedIn?.profiles[contract.me]?.complete)return needAccount();
    if(contract.me==='evsahibi')return ownerForms();
    await approve(contract.transfer?[]:['davet-onayi']);
  });
};
// A Kiracı who approves a contract that is moved here goes on with the card and the approvals.
async function approve(given,iban){
  const answer=await (contract.transfer?services.transfer.approve(invited.id,invited.role,given,iban):services.invitation.approve(invited.id,invited.role,given));
  draft.drop(inviteKey);
  go(answer.next==='confirmOwn'?stepPage(answer):'sozlesme-durumu/?no='+invited.id);
}
function needAccount(){
  const role=roleName(contract.me);
  draft.write(inviteKey,invited);
  $('#account-title').textContent=signedIn?role+' profiliniz gerekli':'Onay için üye olun';
  $('#account-text').textContent=signedIn?'Sözleşmeyi onaylamak için '+role+' profilinizi tamamlayın. Sonra bu davetiyeye dönersiniz.':'Üyeliğinizi ve '+role+' profilinizi tamamladığınızda bu davetiyeye dönersiniz.';
  $('#account-go').textContent=signedIn?account.welcome.complete:'Üye Olun';
  $('#account-go').href=root+(signedIn?'profil/?tur='+rolePath(contract.me):'uye-ol/');
  $('#account-other').hidden=Boolean(signedIn);
  $('#account-other').textContent='Giriş Yapın';
  $('#account-other').href=root+'giris/';
  showScreen('account');
}
$('[data-back]',screenOf('account')).onclick=()=>history.back();

// The Mülk Sahibi confirms the property, the deposit text when there is a deposit, and the own part
// of the Hak Ediş. For a contract that is moved here the account is on the form, and the property is
// only confirmed when it is not one of Mülklerim yet.
const ownsProperty=()=>(signedIn.profiles.evsahibi.properties||[]).some(({address})=>address.join()===contract.property.path.join());
const asksProperty=()=>!contract.transfer || !ownsProperty();
typesIban('iban');
function ownerForms(){
  const {profiles}=signedIn;
  $('#owner-lead').textContent=contract.transfer?'Kira, ilk çekimden sonra bu hesaba aktarılır.':'Kira bu hesaba yatar: '+show.iban(profiles.evsahibi.iban);
  $('#iban-field').hidden=!contract.transfer;
  $('#iban').value=show.iban(profiles.evsahibi.iban);
  $('#owner-property').closest('.approval').parentElement.hidden=!asksProperty();
  $('#approve-deposit').closest('.approval').parentElement.hidden=!hasDeposit(contract);
  $('#share').hidden=!contract.ownerShares;
  if(contract.ownerShares)showShare(contract);
  showScreen('owner');
  offerFill('owner',()=>{
    $('#owner-property').checked=true;
    $('#approve-deposit').checked=hasDeposit(contract);
    if(contract.ownerShares)fillShare();
  });
}
screenOf('owner').onsubmit=e=>{
  e.preventDefault();
  const deposit=hasDeposit(contract), asks=asksProperty();
  if(!valid([...(asks?[approvalField('owner-property')]:[]),['approve-deposit',!deposit || $('#approve-deposit').checked?'':messages.depositApprovalInvited]]))return;
  if(contract.ownerShares && !shareGiven())return formError(e.target,messages.shareApproval);
  submitting(e.target,async()=>{
    const iban=contract.transfer && await readIban('iban');
    if(contract.transfer && !iban)return;
    if(!ownsProperty())signedIn=await services.property.add('evsahibi',{address:contract.property.path,authority:'tapu'});
    await approve([...(contract.transfer?[]:['davet-onayi']),...(asks?['mulk-beyani']:[]),...(deposit?['depozito']:[]),...(contract.ownerShares?shareApprovals:[])],iban);
  });
};
$('[data-back]',screenOf('owner')).onclick=()=>history.back();

// Correction request: one field at a time.
function correct(){
  const fields=contractRules.correctable(contract,contract.me);
  $('.options',$('#correct-field')).innerHTML=fields.map(field=>'<label class="choice"><input type="radio" name="correct-field" value="'+field+'"><span>'+contractTexts.fields[field]+'<small>Şu anki: '+valueText(field,contract[field],contract)+'</small></span></label>').join('');
  $('#correct-left').textContent='Kalan düzeltme hakkınız: '+contract.corrections.left+'. Taraf bilgileri düzeltilemez.';
  correctFields();
  showScreen('correct');
  offerFill('correct',()=>{
    pick('correct-field','rent');
    correctFields();
    $('#correct-amount').value=digits.format(window.GK.demoData.samples.correction);
  });
}
function correctFields(){
  const field=pickedValue('correct-field');
  $('#correct-amount-field').hidden=!['rent','commission'].includes(field) && !(field==='deposit' && pickedValue('correct-deposit')==='other');
  $('#correct-deposit-choice').hidden=field!=='deposit';
  $('#correct-payer-choice').hidden=field!=='payer';
}
for(const id of ['correct-field','correct-deposit'])$('#'+id).addEventListener('change',correctFields);
screenOf('correct').onsubmit=e=>{
  e.preventDefault();
  const field=pickedValue('correct-field'), amount=numberOf($('#correct-amount')), months=pickedValue('correct-deposit'), payer=pickedValue('correct-payer');
  if(!valid([['correct-field',field?'':messages.choose]]))return;
  const other=field==='deposit' && months==='other', typed=other || ['rent','commission'].includes(field);
  const value=field==='payer'?payer:field==='deposit'?(other?{amount}:{months:Number(months)}):amount;
  const same=JSON.stringify(value)===JSON.stringify(contract[field]);
  const tooHigh=field==='commission' && amount>contract.rent?messages.commissionTooHigh:other && amount?messages[depositFault({deposit:value,rent:contract.rent})]||'':'';
  if(!valid([
    ['correct-deposit',field!=='deposit' || months?same && !other?messages.correctionSame:'':messages.choose],
    ['correct-payer',field!=='payer' || payer?same?messages.correctionSame:'':messages.choose],
    ['correct-amount',!typed?'':!amount?messages[{rent:'rent',commission:'commission',deposit:'depositAmount'}[field]]:tooHigh||(same?messages.correctionSame:'')]
  ].filter(([id])=>id==='correct-amount'?typed:id==='correct-'+field)))return;
  submitting(e.target,async()=>{
    await services.invitation.correct(invited.id,invited.role,{field,value,note:$('#correct-note').value.trim()});
    say(answered.correction,{done:true});
  });
};
$('[data-back]',screenOf('correct')).onclick=()=>history.back();

addEventListener('popstate',e=>{
  if(!e.state)return;
  const name=['details','notice','message'].includes(e.state.screen)?e.state.screen:contract?'details':'notice';
  screens.forEach(node=>node.hidden=node.dataset.step!==name);
  enterScreen(name);
});
openInvitation();
