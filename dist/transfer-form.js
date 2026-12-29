'use strict';
// Mevcut kira sözleşmesini taşıma: one subject per screen, then a preview with the declaration. The
// answers are saved screen by screen. After a correction request the form opens on the preview.
let member, current;
const {today, addMonths, renewalAfter}=contractRules;
const sample=window.GK.demoData.samples.transfer;
const isOwner=()=>current.creator==='evsahibi';
const typedParty=()=>current.parties[otherSide(current)]?.typed;
const place=addressPicker('property-address');
const setAmount=value=>{$('#rent').value=value?digits.format(value):''};
const order=['property','party','rent','term','file','payer','check'];

let fileName='', ownDate=false;
const steps={
  property:{
    answered:()=>current.property,
    async fill(){
      const owner=isOwner();
      $('#transfer-info').textContent=transferTexts.info[current.creator];
      $('#property-lead').textContent=owner?'Mülklerim listenizden seçin.':'Oturduğunuz evin adresini sırayla seçin.';
      $('#property-own').hidden=!owner;
      $('#property-typed').hidden=owner;
      $('.btn',screenOf('property')).disabled=false;
      if(!owner)return place.set(current.property?.path);
      const {properties=[]}=member.profiles.evsahibi, chosen=current.property?.path.join()||(properties.length===1?properties[0].address.join():'');
      $('#property-list').innerHTML=properties.map(({address},i)=>{
        const {text,code}=services.addressOf(address);
        return '<label class="choice"><input type="radio" name="property" value="'+i+'"'+(address.join()===chosen?' checked':'')+'><span>'+escaped(text)+'<small>UAVT Adres Kodu '+code+'</small></span></label>';
      }).join('')||emptyState(contractTexts.empty.properties);
      $('#add-property').textContent=properties.length?'Başka mülk ekle':'Mülk ekle';
      $('#add-property').href=root+'mulk-ekle/?no='+current.id;
      $('.btn',screenOf('property')).disabled=!properties.length;
    },
    async read(){
      if(isOwner()){
        const picked=pickedValue('property');
        return valid([['property',picked===''?messages.property:'']]) && {property:member.profiles.evsahibi.properties[picked].address};
      }
      const {value,message}=await place.value();
      return valid([['property-address',message]]) && {property:value};
    },
    sample:()=>isOwner()?pick('property',String(member.profiles.evsahibi.properties.findIndex(({address})=>address.join()===sample.property.join()))):place.set(sample.property)
  },
  party:{
    answered:typedParty,
    fill(){
      $('#party-title').textContent=isOwner()?'Kiracınız kim?':'Mülk Sahibiniz kim?';
      showContact('party',typedParty());
    },
    read(){
      const party=readContact('party',{both:true,taken:[contactsOf(member)]});
      return party && {party};
    },
    sample(){
      const {tenant,owner}=window.GK.demoData.samples;
      showContact('party',isOwner()?{...tenant,name:tenant.firstName+' '+tenant.lastName}:owner);
    }
  },
  rent:{
    answered:()=>current.rent && current.payday && (!isOwner() || current.iban),
    fill(){
      setAmount(current.rent);
      $('#payday').value=current.payday||'';
      $('#iban-field').hidden=!isOwner();
      if(isOwner())$('#iban').value=show.iban(current.iban||member.profiles.evsahibi.iban);
    },
    async read(){
      const rent=numberOf($('#rent')), payday=Number($('#payday').value);
      if(!valid([['rent',rent?'':messages.rent],['payday',payday?'':messages.payday]]))return;
      if(!isOwner())return {rent,payday};
      const iban=await readIban('iban');
      return iban && {rent,payday,iban};
    },
    sample(){setAmount(sample.rent);$('#payday').value=sample.payday}
  },
  term:{
    answered:()=>current.start && current.months && current.renewal && current.renewalDate,
    fill(){
      const {start,months,renewal,renewalDate}=current, known=!months || transferTexts.terms[months];
      $('#start-date').max=today();
      $('#start-date').value=start||'';
      pick('months',months?(known?String(months):'other'):'');
      $('#months-other').value=known?'':months;
      pick('renewal',renewal||'');
      $('#renewal-date').value=renewalDate||'';
      ownDate=Boolean(renewalDate) && renewalDate!==renewalAfter(start,months);
      steps.term.renew();
    },
    months:()=>{
      const picked=pickedValue('months'), months=Number(picked==='other'?$('#months-other').value:picked);
      return months>=1 && months<=120?months:0;
    },
    // The date is worked out until someone types another one.
    renew(){
      const start=$('#start-date').value, months=steps.term.months();
      $('#months-field').hidden=pickedValue('months')!=='other';
      if(!ownDate && start && months)$('#renewal-date').value=renewalAfter(start,months);
    },
    read(){
      const start=$('#start-date').value, choice=pickedValue('months'), months=steps.term.months(), renewal=pickedValue('renewal'), renewalDate=$('#renewal-date').value;
      const inTerm=renewalDate>today() && (!months || renewalDate<=addMonths(today(),months));
      return valid([
        ['start-date',start && start<=today()?'':messages.oldStart],['months',choice?'':messages.choose],['months-other',choice==='other' && !months?messages.termMonths:''],
        ['renewal',renewal?'':messages.choose],['renewal-date',inTerm?'':messages.renewalDate]
      ]) && {start,months,renewal,renewalDate};
    },
    sample(){
      $('#start-date').value=sample.start;
      pick('months',String(sample.months));
      pick('renewal',sample.renewal);
      ownDate=false;
      steps.term.renew();
    }
  },
  file:{
    answered:()=>current.file,
    fill(){
      $('#old-contract').value='';
      steps.file.show(current.file||'');
    },
    show(name){
      fileName=name;
      $('#old-contract-name').hidden=!name;
      $('#old-contract-name').textContent=name && 'Seçilen dosya: '+name;
      fieldError($('#old-contract'),'');
    },
    read:()=>valid([['old-contract',fileName?'':messages.oldContract]]) && {file:fileName},
    sample:()=>steps.file.show(sample.file)
  },
  payer:{
    answered:()=>current.payer,
    // Nothing is chosen in advance.
    fill(){
      const {service,vat}=config.rates;
      $('#payer-lead').textContent='GarantiKiram Hak Edişi aylık kiranın '+percent(service)+'’i ve '+percent(vat)+' KDV’dir. Kira sözleşmenizin parçası değildir.';
      pick('payer',current.payer||'');
      steps.payer.table();
    },
    table(){
      const payer=pickedValue('payer'), result=$('#payer-result');
      result.hidden=!payer;
      if(!payer)return;
      const q=quoteOf(current,payer);
      result.innerHTML=specs([['Kiracının kartından her ay çekilecek',q.monthlyPayment],['Mülk Sahibinin hesabına her ay geçecek',q.ownerMonthlyRent]]);
    },
    read(){
      const payer=pickedValue('payer');
      return valid([['payer',payer?'':messages.payerNeeded]]) && {payer};
    },
    sample(){pick('payer','yari');steps.payer.table()}
  },
  check:{
    answered:()=>false,
    box:()=>$(isOwner()?'#approve-owner':'#approve-tenant'),
    fill(){
      const {correction,quote:q,charge,ownerShares,creator}=current, to=otherSide(current), party=typedParty();
      const part=(name,title,rows)=>'<section><h2>'+title+'</h2><button type="button" class="text-link" data-edit="'+name+'" aria-label="'+title+': değiştir">Değiştir</button><div class="specs">'+specs(rows)+'</div></section>';
      const rows=transferRows(current);
      $('#correction').hidden=!correction;
      if(correction)$('#correction').innerHTML='<strong>'+roleName(to)+' düzeltme istedi:</strong> '+correction.fields.map(name=>contractTexts.fields[name]).join(', ')+'<br>'+escaped(correction.note);
      $('#check').innerHTML=part('property','Taşınmaz',propertyRows(current))+
        part('party',roleName(to),[['Ad soyad',escaped(party.name)],['Cep telefonu',show.phone(party.phone)],['E-posta',escaped(party.email)]])+
        part('rent','Kira',[...rows.slice(0,2),...(isOwner()?[['Kiranın yatacağı hesap',show.iban(current.iban)]]:[]),...rows.slice(-1)])+
        part('term','Süre ve yenileme',rows.slice(2,-1))+part('file','Eski sözleşme',[['Dosya',escaped(current.file)]])+
        part('payer','GarantiKiram Hak Edişi',[['Ödeyen',contractTexts.payers[current.payer]]]);
      $('#estimate').innerHTML=specs([['Kiracının ilk çekimi, '+(charge.isToday?'bugün':show.date(charge.first)),q.monthlyPayment],['Kiracının sonraki ayları',q.monthlyPayment],...(isOwner() && ownerShares?[['Kiradan her ay düşülen Hak Ediş payınız',-q.ownerMonthlyService]]:[]),['Mülk Sahibine her ay geçen',q.ownerMonthlyRent]]);
      $('#estimate-note').textContent=chargeText(current);
      $('#invite-text').textContent=fillText(transferTexts.invitation[to],{name:show.maskedName(current.parties[creator].name),link:contractTexts.invitation.link});
      $('#send-text').textContent=roleName(to)+(to==='kiraci'?'ya':'ne')+' davetiye gönder';
      for(const box of [$('#approve-owner'),$('#approve-tenant')]){
        box.checked=false;
        box.closest('.approval').parentElement.hidden=box!==steps.check.box();
      }
      $('#share').hidden=!isOwner() || !ownerShares;
      showShare(current);
      $$('[data-edit]').forEach(button=>button.onclick=()=>openStep(button.dataset.edit,{edit:true}));
    },
    async read(){
      const box=steps.check.box(), shares=!$('#share').hidden;
      if(!valid([[box.id,box.checked?'':messages.transferDeclaration]]))return;
      if(shares && !shareGiven())return formError(screenOf('check'),messages.shareApproval);
      await services.transfer.send(current.id,[box.dataset.approve,...(shares?shareApprovals:[])]);
      go('sozlesme-durumu/?no='+current.id);
    },
    sample(){
      steps.check.box().checked=true;
      if(!$('#share').hidden)fillShare();
    }
  }
};

const firstOpen=()=>order.find(name=>!steps[name].answered());
async function openStep(name,{edit=false,replace=false,shown=false}={}){
  await steps[name].fill();
  const screen=screenOf(name), at=order.indexOf(name);
  $$('[aria-invalid=true]',screen).forEach(field=>fieldError(field,''));
  formError(screen,'');
  if(shown){
    screens.forEach(node=>node.hidden=node!==screen);
    enterScreen(name);
  }else showScreen(name,{state:{edit},replace});
  $('#wizard-role').textContent=transferTexts.steps[at];
  $('#wizard-count').textContent='Adım '+(at+1)+' / '+order.length;
  $('#wizard-progress').value=at+1;
  offerFill(name,steps[name].sample);
}
async function saveStep(name,answer){
  current=await services.transfer.save(current.id,answer);
  // A change of one part leads back to the preview, unless something is still missing.
  const open=firstOpen(), next=order[order.indexOf(name)+1];
  await openStep(history.state?.edit || order.indexOf(open)<order.indexOf(next)?open:next);
}

forMember(async signedIn=>{
  member=signedIn;
  for(const name of order){
    const form=screenOf(name);
    form.onsubmit=e=>{
      e.preventDefault();
      submitting(form,async()=>{
        const answer=await steps[name].read();
        if(answer)await saveStep(name,answer);
      });
    };
    $('[data-back]',form).onclick=()=>{
      const at=order.indexOf(name);
      if(history.state?.edit)openStep('check');
      else if(at)openStep(order[at-1]);
      else go('kira-sozlesmesi/');
    };
  }
  typesIban('iban');
  for(const id of ['start-date','months','months-other'])$('#'+id).addEventListener('input',steps.term.renew);
  $('#renewal-date').addEventListener('input',()=>{ownDate=Boolean($('#renewal-date').value)});
  $('#payer').addEventListener('change',steps.payer.table);
  $('#old-contract').addEventListener('change',e=>{
    const name=e.target.files[0]?.name||'', good=/\.pdf$/i.test(name);
    steps.file.show(good?name:'');
    if(name && !good)fieldError(e.target,messages.oldContract);
  });
  addEventListener('popstate',e=>{if(e.state?.screen)openStep(e.state.screen,{shown:true})});

  try{current=await services.contract.get(contractId)}
  catch{return location.replace(root+'kira-sozlesmesi/')}
  if(!['moveDraft','moveCorrect'].includes(current.next))return location.replace(root+stepPage(current));
  await openStep(firstOpen(),{replace:true});
});
