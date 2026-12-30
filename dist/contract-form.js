'use strict';
// Kira Sözleşmesi Oluştur: a guide, then one subject per screen. The answers of a screen are saved
// before the next one opens, so a contract goes on where it stopped (?no=).
let member, current;
const samples=window.GK.demoData.samples;
const isOwner=()=>current.creator==='evsahibi';
const typedParty=id=>current.parties[id]?.typed;
const starters=()=>['evsahibi','emlakci'].filter(id=>member.profiles[id]?.complete);
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
const choiceCard=(name,value,title,small,{checked=false,disabled=false}={})=>'<label class="choice'+(disabled?' off':'')+'"><input type="radio" name="'+name+'" value="'+value+'"'+(checked?' checked':'')+(disabled?' disabled':'')+'><span>'+title+(small?'<small>'+small+'</small>':'')+'</span></label>';
const amountOf=id=>numberOf($('#'+id));
const setAmount=(id,value)=>{$('#'+id).value=value?digits.format(value):''};

// The screens in their order, and the step of the progress line each one belongs to.
const stepNumbers={property:1,tenant:2,agent:2,term:3,rent:3,deposit:3,condition:4,terms:5,payer:6,check:7,approvals:7,invite:8};
// The texts a Mülk Sahibi approves here: one about the deposit, one about paying the Hak Ediş.
const needsApprovals=()=>isOwner() && (hasDeposit(current) || current.ownerShares);
const order=()=>Object.keys(stepNumbers).filter(name=>name==='agent'?isOwner():name!=='approvals' || Boolean(current.deposit && needsApprovals()));

// The contacts of everyone in the contract except the party that is being filled in.
const taken=role=>[contactsOf(member),...Object.entries(current.parties).filter(([id])=>id!==role && id!==current.creator).map(([,party])=>party.typed)];

let places=[], agent=null, ibanOpen=false;
// answered: whether the screen can be passed. fill: shows what is saved. read: checks the fields and
// returns what to save, or nothing. sample: typed by the presenter tools.
const steps={
  property:{
    answered:()=>current.property,
    async fill(){
      const profile=member.profiles[current.creator];
      const rented=(await services.contract.list(current.creator)).filter(({status,property})=>status==='done' && property).map(({property})=>property.path.join());
      places=isOwner()?(profile.properties||[]):(profile.portfolio||[]);
      const usable=places.filter(({state})=>isOwner() || state==='authorised'), wanted=current.property?.path.join()||(usable.length===1?usable[0].address.join():'');
      $('#property-list').innerHTML=places.map(({address,state},i)=>{
        const {text,code}=services.addressOf(address), allowed=isOwner() || state==='authorised';
        const small=['UAVT Adres Kodu '+code,...(rented.includes(address.join())?['Şu an kirada']:[]),...(isOwner()?[]:[contractTexts.authority[state][0]])].join(' · ');
        return choiceCard('property',i,escaped(text),small,{checked:address.join()===wanted,disabled:!allowed});
      }).join('')||emptyState(contractTexts.empty[isOwner()?'properties':'portfolio']);
      $('#add-property').textContent=isOwner()?'Başka mülk ekle':'Portföye taşınmaz ekle';
      $('#add-property').href=root+'mulk-ekle/?no='+current.id;
      $('.btn',screenOf('property')).disabled=!usable.length;
    },
    async read(){
      const picked=pickedValue('property');
      if(!valid([['property',picked===''?messages.property:'']]))return;
      const {address,owner}=places[picked];
      const answer={property:address,...(owner?{parties:{evsahibi:{name:owner.name,phone:owner.phone,email:owner.email}}}:{})};
      const open=current.property?.path.join()===address.join()?[]:await services.contract.running(current.id,address);
      if(!open.length)return answer;
      // An open process for the same place: asked before going on.
      askFirst({
        label:'Kira sözleşmesi', title:'Devam eden bir süreç var', text:contractTexts.openProcess[current.creator], yes:'Evet', no:'Hayır',
        work:async()=>saveStep('property',{...answer,replaces:open}),
        refused:async()=>{
          if(!isOwner())return;
          await services.contract.cancel(current.id);
          go('hesabim/');
        }
      });
    },
    sample:()=>pick('property',String(places.findIndex(({address})=>address.join()===samples.contractProperty.join())))
  },
  tenant:{
    answered:()=>typedParty('kiraci'),
    fill(){
      const party=typedParty('kiraci');
      pick('party-kind',party?.kind||'bireysel');
      steps.tenant.label();
      showContact('party',party);
    },
    label(){$('label[for=party-name]').textContent=pickedValue('party-kind')==='kurumsal'?'Şirket unvanı':'Ad soyad'},
    read(){
      const kind=pickedValue('party-kind'), party=readContact('party',{company:kind==='kurumsal',taken:taken('kiraci')});
      return party && {parties:{kiraci:{...party,kind}}};
    },
    sample(){
      const {firstName,lastName,phone,email,kind}=samples.tenant;
      pick('party-kind',kind);
      steps.tenant.label();
      showContact('party',{name:firstName+' '+lastName,phone,email});
    }
  },
  agent:{
    answered:()=>current.agent,
    fill(){
      const party=typedParty('emlakci');
      agent=party||null;
      pick('agent-has',current.agent||'');
      $('#agent-picker').innerHTML=agentSearch.html;
      agentSearch.start({none:()=>steps.agent.view('new'),picked:chosen=>{agent=chosen;steps.agent.view('chosen')}});
      showContact('agent',party && !party.licence?party:null);
      steps.agent.view(party?(party.licence?'chosen':'new'):'search');
    },
    // search: the list, chosen: one of the list, new: someone who is not in it.
    view(name){
      steps.agent.shown=name;
      $('#agent-fields').hidden=pickedValue('agent-has')!=='yes';
      $('#agent-chosen').hidden=name!=='chosen';
      if(name==='chosen')$('#agent-chosen').innerHTML='<strong>'+escaped(agent.name)+'</strong><br>Yetki belgesi no '+agent.licence;
      $('#agent-picker').hidden=name==='chosen';
      $('#agent-new').hidden=name!=='new';
      $('#agent-other').textContent={search:'Emlakçı listede yok',chosen:'Başka Emlakçı',new:'Listeye dön'}[name];
    },
    read(){
      const has=pickedValue('agent-has');
      if(!valid([['agent-has',has?'':messages.choose]]))return;
      if(has==='no')return {agent:has,commission:null,parties:{emlakci:null}};
      const view=steps.agent.shown;
      if(view==='search')return valid([['agent-search',messages.agent]])||undefined;
      const twice=view==='chosen' && taken('emlakci').some(party=>agent.phone && agent.phone===party?.phone);
      const party=view==='new'?readContact('agent',{company:true,taken:taken('emlakci')}):twice?formError(screenOf('agent'),messages.oneRole):{name:agent.name,phone:agent.phone,email:agent.email,licence:agent.licence};
      return party && {agent:has,parties:{emlakci:party}};
    },
    sample(){pick('agent-has','no');steps.agent.view('search')}
  },
  term:{
    answered:()=>current.purpose && current.start && current.months,
    fill(){
      pick('purpose',current.purpose||'konut');
      $('#start-date').min=today();
      $('#start-date').value=current.start||'';
      pick('months',String(current.months||12));
      steps.term.end();
    },
    end(){
      const start=$('#start-date').value, months=pickedValue('months');
      $('#end-date').textContent=start && months?'Sözleşme '+show.date(endDate(start,months))+' tarihinde biter.':'';
    },
    read(){
      const start=$('#start-date').value, purpose=pickedValue('purpose'), months=pickedValue('months');
      return valid([['purpose',purpose?'':messages.choose],['start-date',start>=today()?'':messages.startDate],['months',months?'':messages.choose]]) && {purpose,start,months:Number(months)};
    },
    sample(){
      const date=new Date(Date.now()+14*86400000);
      $('#start-date').value=date.toISOString().slice(0,10);
      steps.term.end();
    }
  },
  rent:{
    answered:()=>current.rent && current.payday,
    fill(){
      const profile=member.profiles[current.creator];
      $('label[for=rent]').textContent=rentLabel(current);
      setAmount('rent',current.rent);
      $('#payday').value=current.payday||'';
      $('#iban-label').textContent=isOwner()?'Kira bu hesaba yatar':'Komisyonunuz bu hesaba yatar';
      $('#iban-known').textContent=show.iban(current.iban||profile.iban);
      $('#iban-change').hidden=!isOwner();
      steps.rent.iban(false);
    },
    iban(open){
      ibanOpen=open;
      $('#iban-field').hidden=!open;
      $('#iban-change').textContent=open?'Kayıtlı hesabı kullan':'Başka hesap yaz';
      if(open)$('#iban').focus();
    },
    async read(){
      const rent=amountOf('rent'), payday=Number($('#payday').value);
      let iban=current.iban||member.profiles[current.creator].iban;
      if(!valid([['rent',rent?'':messages.rent],['payday',payday?'':messages.payday],['iban',!ibanOpen || rules.iban($('#iban').value)?'':messages.ibanInvalid]]))return;
      if(ibanOpen){
        try{await services.bank.checkIban($('#iban').value)}
        catch(error){
          if(!error.code?.startsWith('iban'))throw error;
          return valid([['iban',messages[error.code]]])||undefined;
        }
        iban=rules.iban($('#iban').value);
      }
      // A lower rent can make the other two amounts too high. They are asked again then.
      const {deposit,commission}=current;
      return {rent,payday,...(isOwner()?{iban}:{}),...(deposit && depositFault({deposit,rent})?{deposit:null}:{}),...(commission>rent?{commission:null}:{})};
    },
    sample(){setAmount('rent',samples.rent);$('#payday').value='5'}
  },
  deposit:{
    answered:()=>current.deposit && (!current.parties.emlakci || current.commission),
    fill(){
      const {deposit,rent,commission}=current;
      $$('input[name=deposit]').forEach(input=>{
        const text=$('span',input.parentElement), months=Number(input.value);
        text.innerHTML=input.value==='other'?'Diğer<small>Tutarı kendiniz yazın</small>':months?months+' kira<small>'+money(months*rent)+'</small>':'Depozito yok<small>Kiracıdan depozito alınmaz</small>';
      });
      pick('deposit',deposit?(deposit.amount?'other':String(deposit.months)):'');
      setAmount('deposit-amount',deposit?.amount);
      $('#commission-field').hidden=!current.parties.emlakci;
      setAmount('commission',commission||rent);
      steps.deposit.other();
    },
    other(){$('#deposit-amount-field').hidden=pickedValue('deposit')!=='other'},
    read(){
      const choice=pickedValue('deposit'), other=choice==='other', amount=amountOf('deposit-amount'), withAgent=Boolean(current.parties.emlakci), commission=amountOf('commission');
      const good=valid([
        ['deposit',choice?'':messages.choose],
        ['deposit-amount',other?messages[depositFault({deposit:{amount},rent:current.rent})]:''],
        ['commission',!withAgent?'':!commission?messages.commission:commission>current.rent?messages.commissionTooHigh:'']
      ]);
      return good && {deposit:other?{amount}:{months:Number(choice)},...(withAgent?{commission}:{})};
    },
    sample(){pick('deposit','3');steps.deposit.other();setAmount('commission',current.rent)}
  },
  condition:{
    answered:()=>typeof current.furnished==='boolean',
    fill(){
      pick('furnished',steps.condition.answered()?(current.furnished?'yes':'no'):'');
      $('#items').value=(current.items||[]).join('\n');
      $$('[id^=feature-]').forEach(field=>{if(!field.id.endsWith('-error'))field.value=current.features?.[field.id.slice(8)]||''});
      steps.condition.list();
    },
    list(){$('#items-field').hidden=pickedValue('furnished')!=='yes'},
    read(){
      const furnished=pickedValue('furnished');
      if(!valid([['furnished',furnished?'':messages.choose]]))return;
      const features=Object.fromEntries($$('input[id^=feature-],select[id^=feature-]').map(field=>[field.id.slice(8),field.value.trim()]).filter(([,value])=>value));
      return {furnished:furnished==='yes',items:furnished==='yes'?$('#items').value.split('\n').map(line=>line.trim()).filter(Boolean):[],features};
    },
    sample(){pick('furnished','no');steps.condition.list()}
  },
  terms:{
    answered:()=>Array.isArray(current.terms),
    fill(){
      $$('input[name=terms]').forEach(box=>box.checked=current.terms?current.terms.includes(box.value):true);
      $('#own-term').value=current.ownTerm||'';
    },
    read:()=>({terms:$$('input[name=terms]:checked').map(box=>box.value),ownTerm:$('#own-term').value.trim()})
  },
  payer:{
    answered:()=>current.payer,
    // Nothing is chosen in advance.
    fill(){
      pick('payer',current.payer||'');
      steps.payer.table();
    },
    table(){
      const payer=pickedValue('payer'), q=quoteOf(current,payer||'kiraci'), result=$('#payer-result');
      $('#payer-table').innerHTML=feeTable(q);
      result.hidden=!payer;
      if(payer)result.innerHTML=specs([
        ['Kiracının ilk ödemesi',q.firstPayment],['Kiracının aylık ödemesi',q.monthlyPayment],
        ['Mülk Sahibinin hesabına ilk ödemede geçecek',Math.round((q.deposit+q.ownerFirstRent)*100)/100],['Mülk Sahibinin hesabına her ay geçecek',q.ownerMonthlyRent]
      ]);
    },
    read(){
      const payer=pickedValue('payer');
      return valid([['payer',payer?'':messages.payerNeeded]]) && {payer};
    },
    sample(){pick('payer','yari');steps.payer.table()}
  },
  // Everything on one screen, with a way back to each part.
  check:{
    answered:()=>steps.check.seen,
    fill(){
      steps.check.seen=false;
      const part=(name,title,rows)=>'<section><h2>'+title+'</h2>'+(name?'<button type="button" class="text-link" data-edit="'+name+'" aria-label="'+title+': değiştir">Değiştir</button>':'')+'<div class="specs">'+specs(rows)+'</div></section>';
      const party=(name,id)=>current.parties[id]?part(name,roleName(id),[[current.parties[id].typed.kind==='kurumsal'?'Unvan':'Ad soyad',escaped(current.parties[id].name)],...['phone','email'].filter(channel=>current.parties[id].typed[channel]).map(channel=>[channel==='phone'?'Cep telefonu':'E-posta',channel==='phone'?show.phone(current.parties[id].typed.phone):escaped(current.parties[id].typed.email)])]):'';
      const dates=termRows(current), q=quoteOf(current);
      $('#check').innerHTML=part('property','Taşınmaz',propertyRows(current))+
        party('tenant','kiraci')+(isOwner()?party('agent','emlakci')||part('agent','Emlakçı',[['Emlakçı','Yok']]):party('','evsahibi'))+
        part('term','Süre',dates.slice(0,3))+part('rent','Kira',[...dates.slice(3),...(isOwner()?[['Kiranın yatacağı hesap',show.iban(current.iban)]]:[])])+part('deposit',current.parties.emlakci?'Depozito ve komisyon':'Depozito',moneyRows(current))+
        part('condition','Taşınmaz durumu',conditionRows(current))+
        part('terms','Şartlar',[...current.terms.map(id=>[contractTexts.terms[id],'Eklendi']),...(current.ownTerm?[['Eklediğiniz şart',escaped(current.ownTerm)]]:[]),...(current.terms.length || current.ownTerm?[]:[['Şartlar','Eklenmedi']])])+
        part('payer','Ödeme rakamları',[['GarantiKiram Hak Edişi',contractTexts.payers[current.payer]],['Kiracının ilk ödemesi',q.firstPayment]]);
      $$('[data-edit]').forEach(button=>button.onclick=()=>openStep(button.dataset.edit,{edit:true}));
      $('.btn',screenOf('check')).textContent=needsApprovals()?'Bilgiler doğru, devam et':'Sözleşmeyi oluştur';
    },
    async read(){
      steps.check.seen=true;
      if(needsApprovals())return {};
      await create([]);
    }
  },
  approvals:{
    answered:()=>false,
    fill(){
      for(const [id,shown] of steps.approvals.boxes()){
        $('#'+id).checked=false;
        $('#'+id).closest('.approval').parentElement.hidden=!shown;
      }
    },
    boxes:()=>[['approve-deposit',hasDeposit(current),'depozito',messages.depositApproval],['approve-withdrawal',current.ownerShares,'cekilme',messages.withdrawalApproval]],
    async read(){
      const wanted=steps.approvals.boxes().filter(([,shown])=>shown);
      if(!valid(wanted.map(([id,,,message])=>[id,$('#'+id).checked?'':message])))return;
      await create(wanted.map(([,,text])=>text));
    },
    sample(){steps.approvals.boxes().forEach(([id,shown])=>{$('#'+id).checked=shown})}
  },
  invite:{
    answered:()=>false,
    fill(){
      const invited=Object.keys(current.parties).filter(id=>id!==current.creator);
      $('#invite-list').innerHTML=invited.map(id=>{
        const party=current.parties[id], open=Object.keys(contractTexts.channels).filter(channel=>party.typed[channel==='email'?'email':'phone']);
        return '<fieldset class="invite"><legend>'+roleName(id)+': '+escaped(party.name)+'</legend>'+open.map((channel,i)=>'<label class="checkline"><span>'+contractTexts.channels[channel]+'<small>'+(channel==='email'?party.email:party.phone)+'</small></span><input type="checkbox" data-to="'+id+'" value="'+channel+'"'+(i?'':' checked')+'></label>').join('')+
          '<details class="more"><summary>Mesajı görün</summary><p class="message">'+escaped(inviteText(id))+'</p></details></fieldset>';
      }).join('');
      $('[data-later-link]').href=root+'hesabim/';
    },
    async read(){
      const picks=$$('#invite-list input:checked').map(box=>({to:box.dataset.to,channel:box.value}));
      const missing=Object.keys(current.parties).some(id=>id!==current.creator && !picks.some(({to})=>to===id));
      fieldError($('#invite'),missing?messages.inviteChannel:'');
      if(missing)return $('#invite-list input').focus();
      await services.contract.send(current.id,picks);
      go('sozlesme-durumu/?no='+current.id);
    }
  }
};
// The message of an invitation, with the names masked.
function inviteText(id){
  const {invitation:texts}=contractTexts, {rent,commission,parties,property,purpose}=current, creator=parties[current.creator].name;
  const text=id==='kiraci'?texts.kiraci[current.creator]:texts.other.replace('{commission}',commission?texts.commission:'');
  return fillText(text,{name:current.creator==='emlakci'?creator:show.maskedName(creator),place:property.short,purpose:contractTexts.purposes[purpose].toLocaleLowerCase('tr'),role:roleName(id),tenant:show.maskedName(parties.kiraci.name),rent:money(rent),commission:money(commission||0),id:current.id,link:texts.link});
}
async function create(approved){
  current=await services.contract.create(current.id,approved);
  await openStep('invite',{replace:true});
}

const firstOpen=()=>current.status==='ready'?'invite':order().find(name=>!steps[name].answered());
function showProgress(name){
  const at=stepNumbers[name], list=contractTexts.steps;
  $('#wizard-head').hidden=!at;
  // The invitation screen has its own "Sonra gönder".
  $('#wizard-skip').hidden=!at || name==='invite';
  if(!at)return;
  $('#wizard-role').textContent=list[at-1][0];
  $('#wizard-count').textContent='Adım '+at+' / '+list.length;
  $('#wizard-progress').value=at;
  // The profile can change until the contract is created.
  const other=current.status==='draft' && starters().find(id=>id!==current.creator);
  $('#role-line').textContent=fillText(contractTexts.roleReminder,{role:roleName(current.creator).toLocaleUpperCase('tr')});
  $('#role-change').hidden=!other;
  $('#role-change').textContent=other?roleName(other)+' profiline geç':'';
}
async function openStep(name,{edit=false,replace=false,shown=false}={}){
  await steps[name].fill();
  const screen=screenOf(name);
  $$('[aria-invalid=true]',screen).forEach(field=>fieldError(field,''));
  formError(screen,'');
  if(shown){
    screens.forEach(node=>node.hidden=node!==screen);
    enterScreen(name);
  }else showScreen(name,{state:{edit},replace});
  showProgress(name);
  offerFill(name,steps[name].sample);
}
async function saveStep(name,{parties,...fields}){
  const edit=history.state?.edit;
  if(name!=='check')current=await services.contract.save(current.id,{...fields,...(parties?{parties}:{})});
  // A change can open an earlier question again. Otherwise back to the check, or to the next one.
  const list=order(), open=firstOpen();
  await openStep(edit?open:list.indexOf(open)<list.indexOf(name)?open:list[list.indexOf(name)+1]);
}

// The first question of a Mülk Sahibi and a Kiracı. An Emlakçı only makes new contracts.
async function startChoice(options={replace:true,scroll:false}){
  const tenant=member.active==='kiraci', {new:fresh,move}=contractTexts.startChoices, line=$('#open-transfer');
  const open=(await services.contract.list(member.active)).find(({status,transfer})=>transfer && status==='draft');
  line.hidden=!open;
  if(open)line.innerHTML='Yarım kalan bir taşıma formunuz var. <a class="text-link" href="'+root+stepPage(open)+'">Kaldığınız yerden devam edin</a>';
  $('#start-options').innerHTML=choiceCard('start-kind','new',fresh[0],tenant?messages.tenantCannotStart:fresh[1],{disabled:tenant})+choiceCard('start-kind','move',move[0],move[1]);
  $('#start-leave').href=root+'hesabim/';
  showScreen('start',options);
  showProgress('start');
  offerFill('start');
}
function blocked(text,button,page){
  $('#blocked-text').textContent=text;
  $('#blocked-link').textContent=button;
  $('#blocked-link').href=root+page;
  showScreen('blocked',{replace:true,scroll:false});
}
async function guide(options={replace:true,scroll:false}){
  $('#guide-skip').href=root+'hesabim/';
  const open=(await services.contract.list(member.active)).find(({status,transfer})=>!transfer && status==='draft'), line=$('#open-draft');
  line.hidden=!open;
  if(open)line.innerHTML='Yarım kalan bir sözleşmeniz var. <a class="text-link" href="'+root+'kira-sozlesmesi/?no='+open.id+'">Kaldığınız yerden devam edin</a>';
  showScreen('guide',options);
  showProgress('guide');
  offerFill('guide');
}

forMember(async signedIn=>{
  member=signedIn;
  for(const name of Object.keys(steps)){
    const form=screenOf(name);
    form.onsubmit=e=>{
      e.preventDefault();
      submitting(form,async()=>{
        const answer=await steps[name].read();
        if(answer)await saveStep(name,answer);
      });
    };
    const back=$('[data-back]',form);
    if(back)back.onclick=()=>{
      const list=order(), at=list.indexOf(name);
      if(history.state?.edit)openStep('check');
      else if(at>0)openStep(list[at-1]);
      else guide();
    };
  }
  screenOf('start').onsubmit=e=>{
    e.preventDefault();
    const kind=pickedValue('start-kind');
    if(!valid([['start-kind',kind?'':messages.chooseStart]]))return;
    submitting(e.target,async()=>{
      if(kind==='new')return guide({});
      const {id}=await services.transfer.start(member.active);
      go('sozlesme-tasima/?no='+id);
    });
  };
  $('#start-contract').onclick=async()=>{
    const button=$('#start-contract');
    if(button.getAttribute('aria-busy')==='true')return;
    button.setAttribute('aria-busy','true');
    try{
      current=await services.contract.start(member.active);
      await openStep('property');
      history.replaceState(history.state,'','?no='+current.id);
    }catch(error){formError(screenOf('guide'),messageOf(error))}
    finally{button.removeAttribute('aria-busy')}
  };
  $('#role-change').onclick=()=>{
    const other=starters().find(id=>id!==current.creator);
    askFirst({label:'Kira sözleşmesi',title:roleName(other)+' profiline geçilsin mi?',text:'Kiracı bilgileri kalır. Taşınmazı ve ödeyen tarafı yeniden seçersiniz.',yes:'Profili değiştir',work:async()=>{
      current=await services.contract.changeRole(current.id,other);
      member=await services.member.current();
      await openStep('property');
    }});
  };
  $('#party-kind').addEventListener('change',steps.tenant.label);
  $('#agent-has').addEventListener('change',()=>steps.agent.view(steps.agent.shown));
  $('#agent-other').onclick=()=>steps.agent.view(steps.agent.shown==='search'?'new':'search');
  for(const id of ['start-date','months'])$('#'+id).addEventListener('change',steps.term.end);
  $('#iban-change').onclick=()=>steps.rent.iban(!ibanOpen);
  formatTyping($('#iban'),text=>text.replace(/\s/g,'').toUpperCase().slice(0,26),show.iban);
  $('#deposit').addEventListener('change',steps.deposit.other);
  $('#furnished').addEventListener('change',steps.condition.list);
  $('#payer').addEventListener('change',steps.payer.table);
  $('#invite-list').addEventListener('change',()=>fieldError($('#invite'),''));
  addEventListener('popstate',e=>{
    if(!e.state)return;
    const name=e.state.screen;
    // A created contract does not go back into the form.
    if(current?.status==='ready')return openStep('invite',{shown:true});
    if(name==='start')return startChoice();
    if(!current || !steps[name])return guide();
    openStep(name,{shown:true});
  });

  if(!member.profiles[member.active]?.complete)return blocked(messages.profileNeeded,account.welcome.complete,'profil/');
  if(!contractId)return member.active==='emlakci'?guide():startChoice();
  try{current=await services.contract.get(contractId)}
  catch(error){return blocked(messageOf(error),'Hesabıma git','hesabim/')}
  if(!['continue','invite'].includes(current.next))return location.replace(root+stepPage(current));
  await openStep(firstOpen(),{replace:true});
});
