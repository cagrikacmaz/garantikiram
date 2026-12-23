'use strict';
// The page behind the link of an invitation. It opens for everyone: first a notice about personal
// data, then a code, then the contract with four possible answers. An approval needs a member with
// the finished profile of the invited role, so the page can be left and comes back after that.
const wanted=new URLSearchParams(location.search).get('rol'), invited={id:contractId,role:wanted};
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
const answered=contractTexts.answered;

async function openInvitation(){
  signedIn=await session;
  let found;
  try{found=await services.invitation.peek(invited.id,invited.role)}catch{return say(answered.gone)}
  const {status,state,by,opened,known}=found;
  if(status==='expired')return say(['Davetiyenin süresi doldu',messages.inviteExpired]);
  if(answered[state] && (state!=='approved' || !known || !signedIn))return say(answered[state],{done:state==='approved'});
  if(state==='approved')return location.replace(root+'sozlesme-durumu/?no='+invited.id);
  if(status!=='sent')return say(status==='correction'?['Sözleşmede düzeltme bekleniyor','Düzeltme yanıtlandığında davetiyeniz yeniden açılır.']:answered.cancelled);
  if(opened && known)return details({replace:true});
  $('#notice-text').innerHTML=fillText(contractTexts.notice,{name:escaped(by),kvkk:'<button type="button" class="text-link" data-text-only="kvkk">KVKK Aydınlatma Metni</button>'});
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

async function details(options){
  contract=await services.invitation.get(invited.id,invited.role);
  const part=(title,rows)=>'<section><h2>'+title+'</h2><div class="specs">'+specs(rows)+'</div></section>';
  const {quote:q,payer,deadline,me,creator,corrections,extension}=contract;
  $('#details-lead').textContent=contract.invitedBy+' sizi '+roleName(me)+' olarak davet ediyor. Bilgileri inceleyip yanıtlayın.';
  $('#details').innerHTML=part('Taraflar',partyRows(contract))+part('Taşınmaz',[...propertyRows(contract),...conditionRows(contract)])+part('Kira ve süre',[...termRows(contract),...moneyRows(contract)])+
    part('Şartlar',[...contract.terms.map(id=>[contractTexts.terms[id],contractTexts.termPending]),...(contract.ownTerm?[['Ek şart',escaped(contract.ownTerm)]]:[])])+
    part('GarantiKiram Hak Edişi',[['Ödeyen',contractTexts.payers[payer]],...(me==='kiraci'?[['İlk ödemeniz',q.firstPayment],['Aylık ödemeniz',q.monthlyPayment]]:me==='evsahibi'?ownerRows(q).slice(-2):[['Komisyonunuz (KDV dahil)',q.commissionTotal]])]);
  $('#details-fees').innerHTML=feeTable(q);
  const days=daysLeft(deadline);
  $('#deadline').innerHTML='Yanıt için son gün '+dayText(deadline)+(days?', '+days+' gün kaldı.':'.')+(me==='kiraci'?extension?(extension.state==='asked'?' Ek süre talebiniz yanıt bekliyor.':''):' <button type="button" class="text-link" id="extend">Ek süre iste</button>':'');
  if($('#extend'))$('#extend').onclick=()=>askFirst({label:'Davetiye',title:'Ek süre istensin mi?',text:'Daveti gönderen kabul ederse yanıt süreniz '+limits.extra+' gün uzar. Ek süre bir kez istenebilir.',yes:'Ek süre iste',work:async()=>{await services.invitation.extend(invited.id,invited.role);await details({replace:true})}});
  const other=(id,title,small)=>'<button type="button" class="choice" data-answer="'+id+'"><span>'+title+'<small>'+small+'</small></span></button>';
  $('#other-answers').innerHTML=(contractRules.correctable(contract,me).length?other('correct','Düzeltme iste','Bir tutarı ya da ödeyen tarafı değiştirmeyi önerirsiniz. Kalan hakkınız: '+corrections.left):'')+other('rejected','Reddet','Sözleşme süreci kapanır.')+other('notMine','Bu davet bana ait değil','Davetiye kapanır, bilgileriniz silinir.');
  $$('[data-answer]').forEach(button=>button.onclick=()=>button.dataset.answer==='correct'?correct():refuse(button.dataset.answer));
  showScreen('details',options);
  offerFill('details');
  document.dispatchEvent(new Event('gk-contract'));
}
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
    await approve(['davet-onayi']);
  });
};
async function approve(given){
  await services.invitation.approve(invited.id,invited.role,given);
  draft.drop(inviteKey);
  go('sozlesme-durumu/?no='+invited.id);
}
function needAccount(){
  const role=roleName(contract.me);
  draft.write(inviteKey,invited);
  $('#account-title').textContent=signedIn?role+' profiliniz gerekli':'Onay için üye olun';
  $('#account-text').textContent=signedIn?'Sözleşmeyi onaylamak için '+role+' profilinizi tamamlayın. Sonra bu davetiyeye dönersiniz.':'Üyeliğinizi ve '+role+' profilinizi tamamladığınızda bu davetiyeye dönersiniz.';
  $('#account-go').textContent=signedIn?account.welcome.complete:'Üye Ol';
  $('#account-go').href=root+(signedIn?'profil/?tur='+contract.me:'uye-ol/');
  $('#account-other').hidden=Boolean(signedIn);
  $('#account-other').textContent='Giriş Yap';
  $('#account-other').href=root+'giris/';
  showScreen('account');
}
$('[data-back]',screenOf('account')).onclick=()=>history.back();

// The Ev Sahibi confirms the property, the deposit text when there is a deposit, and the own part
// of the Hak Ediş.
function ownerForms(){
  const {profiles}=signedIn;
  $('#owner-lead').textContent='Kira bu hesaba yatar: '+show.iban(profiles.evsahibi.iban);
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
  const deposit=hasDeposit(contract);
  if(!valid([approvalField('owner-property'),['approve-deposit',!deposit || $('#approve-deposit').checked?'':messages.depositApprovalInvited]]))return;
  if(contract.ownerShares && !shareGiven())return formError(e.target,messages.shareApproval);
  submitting(e.target,async()=>{
    const {properties=[]}=signedIn.profiles.evsahibi, {path}=contract.property;
    if(!properties.some(({address})=>address.join()===path.join()))signedIn=await services.property.add('evsahibi',{address:path,authority:'tapu'});
    await approve(['davet-onayi','mulk-beyani',...(deposit?['depozito']:[]),...(contract.ownerShares?shareApprovals:[])]);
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
