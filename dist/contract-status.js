'use strict';
// One rental contract for one of its parties: the answers of the others, what is waiting for this
// member, the amounts, every detail and the history.
const statusHead=$('#status-head'), statusAction=$('#status-action'), statusBody=$('#status-body'), shareForm=$('#share-form');

function headingOf(contract){
  const {status,parties,transfer}=contract;
  if(transfer)return {
    draft:'Taşıma formu tamamlanmadı', sent:roleName(otherSide(contract))+' onayı bekleniyor', correction:'Düzeltme istendi', payment:'Taşıma onaylandı', done:'Kira sözleşmeniz GarantiKiram’da',
    cancelled:'Taşıma talebi kapandı', expired:'Davetiyeye yanıt verilmedi', ended:'GarantiKiram hizmeti iptal edildi'
  }[status];
  const approved=['evsahibi','kiraci','emlakci'].filter(id=>parties[id]?.state==='approved').map(roleName);
  return {
    draft:'Sözleşme bilgileri tamamlanmadı', ready:'Davetiyeler henüz gönderilmedi',
    sent:approved.length>1?listText(approved)+' onayladı':'Davetiyeler gönderildi',
    correction:'Düzeltme istendi', payment:'Tüm taraflar onayladı', done:'Kira sözleşmeniz hazır',
    cancelled:'Sözleşme süreci iptal edildi', expired:'Davetiyenin süresi doldu', ended:'GarantiKiram hizmeti iptal edildi'
  }[status];
}
// From the requirements: who is still expected, in smaller type under the heading.
const waitingLines=({status,parties,transfer})=>status!=='sent' || transfer?'':Object.entries(parties).filter(([,party])=>party.state!=='approved').map(([id,party])=>
  '<p>Onay beklenen profil: '+roleName(id)+' ('+escaped(party.name)+') · '+partyState(party)+'. Tüm taraflar onaylamadan ödeme onayına geçilmez.</p>').join('');

const actionBox=(title,text,buttons='')=>'<div class="action-box"><h2>'+title+'</h2>'+text+'<p class="form-error" role="alert" hidden></p>'+(buttons?'<div class="contract-actions">'+buttons+'</div>':'')+'</div>';
const actionButton=(id,text,style='btn')=>'<button type="button" class="'+style+'" id="'+id+'">'+text+'</button>';

// Runs a call for a button of the action box and shows the contract again.
async function act(button,work){
  if(button.getAttribute('aria-busy')==='true')return;
  button.setAttribute('aria-busy','true');
  try{draw(await work())}
  catch(error){
    formError(statusAction,messageOf(error));
    button.removeAttribute('aria-busy');
  }
}
const actions={
  continue:contract=>simple(contract),
  invite:contract=>simple(contract),
  pay:contract=>simple(contract),
  document:contract=>simple(contract),
  moveDraft:contract=>simple(contract),
  waitAnswer:contract=>{statusAction.innerHTML='<p>Davetiye SMS ve e-posta ile gönderildi. '+roleName(otherSide(contract))+' onayladığında size bildirim gelir.</p>'},
  confirm:contract=>simple(contract),
  confirmOwn:contract=>simple(contract),
  waitConfirm:contract=>{statusAction.innerHTML='<p>'+contractTexts.next.waitConfirm[0]+'</p>'},
  moveCorrect(contract){
    const {by,fields,note}=contract.correction;
    statusAction.innerHTML=actionBox(roleName(by)+' düzeltme istedi','<div class="specs">'+specs([['İşaretlenen bilgiler',fields.map(name=>contractTexts.fields[name]).join(', ')],['Not',escaped(note)]])+'</div>',linkButton(stepPage(contract),contractTexts.next.moveCorrect[1]));
  },
  extension(contract){
    statusAction.innerHTML=actionBox('Kiracınız ek süre istedi','<p>Kabul ederseniz yanıt süresi '+limits.extra+' gün uzar.</p>',actionButton('yes','Ek süre ver')+actionButton('no','Süreyi uzatma','text-link'));
    $('#yes').onclick=e=>act(e.currentTarget,()=>services.contract.answerExtension(contract.id,true));
    $('#no').onclick=e=>act(e.currentTarget,()=>services.contract.answerExtension(contract.id,false));
  },
  correct(contract){
    const {by,field,value,note}=contract.correction;
    // A deposit where there was none: the text about it is read and approved with this answer.
    const depositText=field==='deposit' && contract.me==='evsahibi' && hasDeposit({deposit:value}) && !contract.approvals.some(({id,role})=>id==='depozito' && role==='evsahibi');
    statusAction.innerHTML=actionBox(contractTexts.fields[field]+' için düzeltme istendi','<div class="specs">'+specs([
      ['İsteyen',roleName(by)+', '+escaped(contract.parties[by].name)],['Şu anki',valueText(field,contract[field],contract)],['Önerilen',valueText(field,value,contract)],...(note?[['Not',escaped(note)]]:[])
    ])+'</div><p>Kabul ederseniz sözleşme güncellenir ve davetli taraflar yeniden onaylar. Kabul etmezseniz gönderdiğiniz bilgiler geçerli kalır.</p>'+(depositText?'<p>Depozito alınacağı için “Kabul et” düğmesi önce Depozito Onay Metni’ni açar.</p>':''),actionButton('yes','Kabul et')+actionButton('no','Kabul etme','text-link'));
    $('#yes').onclick=e=>{
      const button=e.currentTarget, box=$('#approve-deposit');
      const accept=()=>act(button,()=>services.contract.answerCorrection(contract.id,true,depositText?['depozito']:[]));
      if(!depositText)return accept();
      box.onchange=accept;
      openApproval(box);
    };
    $('#no').onclick=e=>act(e.currentTarget,()=>services.contract.answerCorrection(contract.id,false));
  },
  reactivate(contract){
    const until=new Date(new Date(contract.expiredAt).getTime()+limits.reactivate*86400000).toISOString();
    statusAction.innerHTML=actionBox('Sözleşmeyi yeniden açın','<p>Sözleşme numarası ve bilgiler aynı kalır. Taraflara yeni davetiye gider. '+dayText(until)+' tarihine kadar bir kez yapabilirsiniz.</p><div class="specs">'+specs([...termRows(contract).slice(3),...moneyRows(contract),['GarantiKiram Hak Edişi',contractTexts.payers[contract.payer]]])+'</div>',actionButton('yes','Yeniden etkinleştir'));
    $('#yes').onclick=async e=>{
      const button=e.currentTarget;
      button.setAttribute('aria-busy','true');
      try{
        await services.contract.reactivate(contract.id);
        go('kira-sozlesmesi/?no='+contract.id);
      }catch(error){
        formError(statusAction,messageOf(error));
        button.removeAttribute('aria-busy');
      }
    };
  },
  share(contract){
    statusAction.innerHTML='';
    showShare(contract);
    shareForm.hidden=false;
    shareForm.onsubmit=e=>{
      e.preventDefault();
      if(!shareGiven())return formError(shareForm,messages.shareApproval);
      submitting(shareForm,async()=>{
        draw(await services.contract.approveShare(contract.id,shareApprovals));
        scrollTo({top:0,behavior:'instant'});
      });
    };
  }
};
function simple(contract){
  const {text,button,page}=nextOf(contract);
  statusAction.innerHTML='<div class="action-box">'+(text?'<p>'+text+'</p>':'')+'<div class="contract-actions">'+linkButton(page,button)+'</div></div>';
}

function draw(contract){
  const {status,me,mine,next,quote:q,invites,history:events,correction,deadline,parties,creator,transfer}=contract;
  // The invited party answers on the page of the invitation.
  if(next==='answer')return location.replace(root+stepPage(contract));
  const reason=['cancelled','expired','ended'].includes(status)?closedText(contract):'';
  statusHead.innerHTML='<div class="contract-top">'+statusTag(contract)+'<span>'+roleName(me)+' olarak</span></div><h1 tabindex="-1">'+headingOf(contract)+'</h1><p class="entry-lead">'+placeOf(contract)+'</p>'+(reason?'<p>'+reason+'</p>':'')+waitingLines(contract)+
    (correction && next==='waitCorrection'?'<p>'+(transfer?'Düzeltme talebiniz iletildi. '+roleName(correction.to)+' formu düzeltip gönderdiğinde davetiye yeniden onayınıza gelir.':roleName(correction.by)+' '+contractTexts.fields[correction.field].toLocaleLowerCase('tr')+' için düzeltme istedi. '+roleName(correction.to)+' yanıtladığında süreç devam eder.')+'</p>':'')+
    (next==='waitPayment'?'<p>'+contractTexts.next.waitPayment[0]+'</p>':'');
  shareForm.hidden=true;
  statusAction.innerHTML='';
  actions[next]?.(contract);

  const owner=me==='evsahibi' && q && !transfer && ['payment','done','ended'].includes(status);
  const regular=transfer && q && contract.charge && ['sent','correction','payment','done'].includes(status);
  const card=contract.payment?.card;
  const stopped=mine && ['draft','ready','sent','correction'].includes(status);
  const times=Object.entries(parties).filter(([id,{state}])=>id!==creator && state==='sent' && mine);
  statusBody.innerHTML=
    (owner?'<h2>Hesabınıza geçecek tutarlar</h2><p>'+contractTexts.ownerPays+'</p><div class="specs">'+specs([...ownerRows(q),['Hesabınız',show.iban(contract.iban)]])+'</div>':'')+
    (regular?'<h2>Düzenli ödeme</h2>'+(status==='done'?'':'<p>'+chargeText(contract)+'</p>')+'<div class="specs">'+specs([...regularRows(contract,me==='kiraci' && card?escaped(card.name)+' •••• '+card.last:''),...(me==='evsahibi' && contract.iban?[['Hesabınız',show.iban(contract.iban)]]:[])])+'</div>':'')+
    (me==='evsahibi' && ['payment','done'].includes(status)?'<p class="fine">Pakete dahil sigortalarınızı ve isteğe bağlı DASK ile Konut sigortasını '+linkButton('hesabim/?bolum=policeler','Poliçelerim','text-link')+' sayfasında görürsünüz.</p>':'')+
    (invites.length?'<h2>Davetiyeler</h2><ul class="record-list">'+Object.keys(parties).filter(id=>id!==creator).map(id=>'<li><div class="contract-top"><strong>'+roleName(id)+', '+escaped(parties[id].name)+'</strong>'+tag([partyState(parties[id]),contractTexts.invitationTones[parties[id].state]])+'</div>'+
      invites.filter(({to})=>to===id).map(({channel,at,code,address})=>'<span>'+contractTexts.channels[channel]+' · '+address+'<small>'+timeText(at)+' · Takip kodu '+code+'</small></span>').join('')+'</li>').join('')+'</ul>'+(times.length && status==='sent' && deadline===null?'<p class="fine">Davetiyenin açılması için '+limits.open+' gün, açıldıktan sonra yanıt için '+limits.answer+' gün süre vardır.</p>':''):'')+
    '<h2>Sözleşme bilgileri</h2>'+contractDetails(contract)+(contract.file?'<p>'+fileButton+'</p>':'')+
    (events.length?'<h2>Süreç</h2><ol class="record-list">'+events.map(({key,role:by,at,field,fields=field?[field]:[]})=>'<li><strong>'+contractTexts.history[key]+(fields.length?': '+fields.map(name=>contractTexts.fields[name]).join(', '):'')+'</strong><small>'+timeText(at)+(by?' · '+roleName(by):'')+'</small></li>').join('')+'</ol>':'')+
    (stopped?'<p><button type="button" class="text-link danger" id="stop">'+(transfer?'Taşıma talebini geri çek':'Sözleşme sürecini iptal et')+'</button></p>':'')+
    '<p>'+linkButton('hesabim/','Hesabıma dön','btn outline')+'</p>';
  const question=transfer
    ? {label:'Sözleşme taşıma',title:'Talep geri çekilsin mi?',text:'Davetiye kapanır ve karşı taraf bilgilendirilir. Kira sözleşmeniz geçerliliğini korur. İsterseniz yeni bir talep açabilirsiniz.',yes:'Talebi geri çek'}
    : {label:'Kira sözleşmesi',title:'Süreç iptal edilsin mi?',text:'Davetiyeler kapanır ve taraflar bilgilendirilir. İptal edilen sözleşme yeniden açılamaz, yeni sözleşme oluşturabilirsiniz.',yes:'Süreci iptal et'};
  if(stopped)$('#stop').onclick=()=>askFirst({...question,work:async()=>draw(await services.contract.cancel(contract.id))});
  if(contract.file)$('[data-old-contract]').onclick=()=>showOldContract(contract);
  $('h1').focus({preventScroll:true});
  offerFillShare(next==='share');
  document.dispatchEvent(new Event('gk-contract'));
}
function offerFillShare(open){
  window.GK.fillDemo=open?fillShare:null;
  document.dispatchEvent(new Event('gk-screen'));
}

forMember(async()=>{
  try{draw(await services.contract.get(contractId))}
  catch(error){statusHead.innerHTML='<h1 tabindex="-1">Kayıt bulunamadı</h1><p class="entry-lead">'+messageOf(error)+'</p>'+linkButton('hesabim/','Hesabıma dön')}
});
