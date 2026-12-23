'use strict';
// Hesabım. The home view shows the rental contracts, ?bolum= opens the other sections. The menu and
// the content follow the active profile. Uses the rows about a member from profile.js.
const section=new URLSearchParams(location.search).get('bolum')||'';
const panelBody=$('#panel-body');
const canStart=member=>Boolean(member.profiles[member.active]?.complete);
const profileKey=member=>hasProfile(member)?member.active:'none';
const sectionName=(id,member)=>id==='bilgiler' && member.active==='emlakci' && hasProfile(member)?contractTexts.companyDetails:contractTexts.menu[id][0];
const heading=text=>'<h2>'+text+'</h2>';
// For a list that needs no visible heading under the title of the page.
const listHeading=text=>'<h2 class="visually-hidden">'+text+'</h2>';
let unread=0;

function showMenu(member){
  const [first,more]=contractTexts.menus[profileKey(member)];
  const link=id=>'<a href="'+root+'hesabim/'+(id?'?bolum='+id:'')+'"'+(id===section?' aria-current="page"':'')+'>'+icon(contractTexts.menu[id][1])+'<span>'+sectionName(id,member)+'</span>'+(id==='bildirimler' && unread?'<em>'+unread+'<span class="visually-hidden"> yeni bildirim</span></em>':'')+'</a>';
  const hidden=!first.includes('bildirimler') && unread;
  $('#panel-menu').innerHTML=first.map(link).join('')+
    '<details'+(more.includes(section)?' open':'')+'><summary><span>Diğer başlıklar</span>'+(hidden?'<em>'+unread+'</em>':'')+'</summary>'+more.map(link).join('')+
    '<a href="'+root+'bize-ulasin/">'+icon('page')+'<span>Bize Ulaşın</span></a><button type="button" id="panel-leave">'+icon('ileri')+'<span>Güvenli Çıkış</span></button></details>';
  $('#panel-leave').onclick=async()=>{await services.member.signOut();location.href=root};
}

// The button to start a contract or to move one here. It is not active before a profile is finished.
function startButton(member,style='btn'){
  if(canStart(member))return linkButton('kira-sozlesmesi/',contractTexts.start.button,style);
  return '<button type="button" class="btn off" aria-disabled="true" aria-describedby="start-note" id="start-off">'+contractTexts.start.button+'</button><p class="fine" id="start-note">'+messages.profileNeeded+'</p>';
}

const progressCard=member=>{
  const started=Object.keys(roles).find(type=>member.profiles[type] && !member.profiles[type].complete);
  return '<div class="progress-card"><label for="account-progress">Hesabınız <span id="progress-text"></span> tamamlandı</label><progress id="account-progress" max="100" value="0"></progress><p>'+
    (member.progress===100?'Üyeliğiniz, profiliniz ve ilk ödemeniz tamam.':hasProfile(member)?'Profiliniz hazır. İlk ödemeyle birlikte %100 olur.':'Kira sözleşmesi sürecine katılmak için profilinizi tamamlayın.')+'</p>'+
    (hasProfile(member)?'':linkButton('profil/'+(started?'?tur='+started:''),started?'Kaldığınız yerden devam edin':account.welcome.complete))+'</div>';
};

const sections={
  // Genel Bakış
  async ''(member){
    const ready=hasProfile(member), list=ready?await services.contract.list(member.active):[];
    const order=contract=>/^wait/.test(contract.next)?1:['closed','document','active'].includes(contract.next)?2:0;
    list.sort((a,b)=>order(a)-order(b));
    // An invitation is what a Kiracı looks for first, so the card comes after the list there.
    const [title,text]=contractTexts.start[profileKey(member)], first=ready && member.active!=='kiraci';
    const start='<div class="start-card"><div><h2>'+title+'</h2>'+(text?'<p>'+text+'</p>':'')+'</div><div>'+startButton(member)+'</div></div>';
    panelBody.innerHTML=(ready?'':progressCard(member))+(first?start:'')+
      (ready?heading('Kira sözleşmeleriniz'):'')+
      (list.length?'<div class="contract-list">'+list.map(contractCard).join('')+'</div>':emptyState(contractTexts.empty.contracts[profileKey(member)]))+
      (first?'':start);
    if(!ready)progressBar($('#account-progress'),member);
  },
  async sozlesmeler(member){
    const list=hasProfile(member)?await services.contract.list(member.active):[];
    const rows=items=>'<div class="rows">'+items.map(contract=>'<details class="row"><summary><span><strong>'+placeOf(contract)+'</strong><small>'+dayText(contract.at)+' · '+contract.id+'</small></span>'+statusTag(contract)+'</summary><div>'+
      (contract.opened?contractDetails(contract):'<p>'+invitedText(contract)+'</p>')+
      '<div class="contract-actions">'+linkButton(nextOf(contract).page,nextOf(contract).button,'btn')+(contract.barcode && !contract.transfer && contract.next!=='document'?linkButton('sozlesme-belgesi/?no='+contract.id,'Sözleşmeyi görün','text-link'):'')+'</div></div></details>').join('')+'</div>';
    // A contract that is moved here is a request until it is active. The open ones come first.
    const closed=({status})=>['cancelled','expired'].includes(status), isRequest=({transfer,status})=>transfer && !['done','ended'].includes(status);
    const requests=list.filter(isRequest).sort((a,b)=>closed(a)-closed(b)), contracts=list.filter(contract=>!isRequest(contract));
    panelBody.innerHTML=(requests.length?heading(contractTexts.transfers.open)+rows(requests):'')+
      (contracts.length?(requests.length?heading(contractTexts.transfers.contracts):listHeading('Sözleşme listesi'))+rows(contracts):requests.length?'':emptyState(contractTexts.empty.contracts[profileKey(member)]));
  },
  async odemeler(member){
    const {rows,next}=await services.payment.list(member.active), tenant=member.active==='kiraci';
    const share=rows.some(row=>row.share), shareName=tenant?'GarantiKiram Hak Edişi':'Kiradan düşülen GarantiKiram Hak Edişi';
    panelBody.innerHTML=(next.length?'<div class="next-payments">'+next.map(row=>'<div class="progress-card"><p>'+(tenant?'Sıradaki ödemeniz':'Hesabınıza geçecek sıradaki kira')+'</p><strong>'+money(row.total)+'</strong><p>'+show.date(row.date)+' · '+escaped(row.place)+'</p></div>').join('')+'</div>':'')+
      (rows.length
        ? '<table class="data-table"><thead><tr>'+['Tarih','Taşınmaz','Kira tutarı',...(share?[shareName]:[]),tenant?'Karttan çekilen':'Hesaba geçen','Durum'].map(text=>'<th scope="col">'+text+'</th>').join('')+'</tr></thead><tbody>'+
          rows.map(row=>'<tr><td data-label="Tarih">'+show.date(row.date)+(row.first?'<small>İlk ödeme</small>':'')+'</td><td data-label="Taşınmaz">'+escaped(row.place)+'</td><td data-label="Kira tutarı">'+money(row.rent)+'</td>'+(share?'<td data-label="'+shareName+'">'+(row.share?money(row.share):'Yok')+'</td>':'')+'<td data-label="'+(tenant?'Karttan çekilen':'Hesaba geçen')+'">'+money(row.total)+'</td><td data-label="Durum">'+tag(['Ödendi','done'])+'</td></tr>').join('')+'</tbody></table>'+(rows.some(({first})=>first)?'<p class="fine">İlk ödemede kiranın yanında varsa depozito ve emlakçı komisyonu da yer alır.</p>':'')
        : emptyState(contractTexts.empty.payments));
  },
  async kartlar(member){
    const text=member.active==='emlakci'?contractTexts.cardsTextAgent:contractTexts.cardsText;
    const draw=cards=>{
      panelBody.innerHTML='<p class="panel-lead">'+text+'</p>'+(cards.length
        ? '<ol class="card-list">'+cards.map((card,i)=>'<li><div><span class="mini-card" aria-hidden="true"></span><p><strong>'+escaped(card.name)+'</strong><small>•••• '+card.last+' · '+card.brand+' kredi kartı · Son kullanma '+card.until+'</small></p>'+(i?'<span class="order">'+(i+1)+'. sıra</span>':tag(['Varsayılan','done']))+'</div><div class="card-actions">'+(i?'<button class="text-link" data-first="'+card.id+'">Varsayılan yap</button>':'')+'<button class="text-link" data-rename="'+card.id+'">Adını değiştir</button><button class="text-link" data-remove="'+card.id+'">Sil</button></div></li>').join('')+'</ol>'
        : emptyState(contractTexts.empty.cards))+'<p class="form-error" role="alert" hidden></p>'+linkButton('kart-ekle/','Kart ekle');
      const cardOf=id=>cards.find(item=>item.id===id);
      $$('[data-first]').forEach(button=>button.onclick=async()=>draw(await services.card.first(button.dataset.first)));
      $$('[data-remove]').forEach(button=>button.onclick=()=>askFirst({label:'Ödeme Yöntemlerim',title:escaped(cardOf(button.dataset.remove).name),text:messages.cardRemove,yes:'Sil',work:async()=>draw(await services.card.remove(button.dataset.remove))}));
      $$('[data-rename]').forEach(button=>button.onclick=()=>{
        openPanel('Ödeme Yöntemlerim','Kartın adını değiştirin','<form id="rename" novalidate><div class="field"><label for="card-name">Kart adı</label><input class="input" type="text" id="card-name" maxlength="24" value="'+escaped(cardOf(button.dataset.rename).name)+'" aria-describedby="card-name-error"><p class="field-error" id="card-name-error" hidden></p></div><p class="form-error" role="alert" hidden></p><button class="btn">Kaydet</button></form>');
        $('#rename').onsubmit=e=>{
          e.preventDefault();
          const name=$('#card-name').value.trim();
          if(valid([['card-name',name?'':'Karta bir ad yazın.']]))submitting(e.target,async()=>{draw(await services.card.rename(button.dataset.rename,name));closePanel()});
        };
      });
    };
    draw(await services.card.list());
  },
  async mulkler(member){
    const requests=await services.property.requests(), {properties=[]}=member.profiles.evsahibi;
    const contracts=await services.contract.list('evsahibi');
    const agents=await Promise.all(properties.map(({address})=>services.property.agents(address)));
    const same=(a,b)=>a.join()===b.join();
    panelBody.innerHTML=(requests.length?heading('Yetki talepleri')+requests.map((item,i)=>'<div class="notice request"><p><strong>'+escaped(item.name)+'</strong>, '+escaped(services.addressOf(item.address).text)+' için kiralama yetkisi istiyor.</p>'+
        (item.known?'<div class="contract-actions"><button class="btn" data-grant="'+i+'">Yetki ver</button><button class="text-link" data-refuse="'+i+'">Yetki verme</button></div>':'<p class="fine">'+messages.propertyUnknown+'</p>')+'</div>').join(''):'')+
      (properties.length
        ? listHeading('Mülkleriniz')+'<div class="contract-list">'+properties.map(({address,authority},i)=>{
            const {text,code}=services.addressOf(address), rented=contracts.find(contract=>contract.status==='done' && contract.property && same(contract.property.path,address));
            return '<article class="contract-item"><div class="contract-top">'+(rented?tag(['Kirada','done']):tag(['Boş','closed']))+'</div><h3>'+escaped(text)+'</h3><p class="rent">UAVT Adres Kodu '+code+'<br>'+authorities[authority]+'</p>'+
              (agents[i].length?'<ul class="party-list">'+agents[i].map(agent=>'<li><span>Yetkili emlakçı</span><b>'+escaped(agent.name)+'</b><button class="text-link" data-revoke="'+i+' '+agent.id+'">Yetkiyi geri al</button></li>').join('')+'</ul>':'')+
              '<div class="contract-actions"><button class="btn outline" data-agent="'+i+'">Emlakçıya Yetki Ver</button></div></article>';
          }).join('')+'</div>'
        : emptyState(contractTexts.empty.properties))+linkButton('mulk-ekle/','Yeni mülk ekle');
    const again=async()=>sections.mulkler(await services.member.current());
    const answer=(item,yes)=>askFirst({label:'Mülklerim',title:yes?'Kiralama yetkisi verilsin mi?':'Yetki talebi reddedilsin mi?',text:escaped(item.name)+(yes?' bu taşınmaz için kira sözleşmesi başlatabilir. Yetkiyi istediğiniz zaman geri alabilirsiniz.':' bu taşınmaz için sözleşme başlatamaz.'),yes:yes?'Yetki ver':'Reddet',work:async()=>{await services.property.answer(item.agent,item.address,yes);await again()}});
    $$('[data-grant]').forEach(button=>button.onclick=()=>answer(requests[button.dataset.grant],true));
    $$('[data-refuse]').forEach(button=>button.onclick=()=>answer(requests[button.dataset.refuse],false));
    $$('[data-revoke]').forEach(button=>button.onclick=()=>{
      const [i,id]=button.dataset.revoke.split(' ');
      askFirst({label:'Mülklerim',title:'Yetki geri alınsın mı?',text:'Emlakçı bu taşınmaz için yeni sözleşme başlatamaz.',yes:'Geri al',work:async()=>{await services.property.revoke(properties[i].address,id);await again()}});
    });
    $$('[data-agent]').forEach(button=>button.onclick=()=>{
      openPanel('Mülklerim','Emlakçıya Yetki Ver','<p>'+escaped(services.addressOf(properties[button.dataset.agent].address).text)+'</p><form id="grant" novalidate>'+agentSearch.html+'<p class="form-error" role="alert" hidden></p><button class="btn">Yetki ver</button></form>');
      agentSearch.start();
      $('#grant').onsubmit=e=>{
        e.preventDefault();
        const agent=agentSearch.value();
        if(!valid([['agent-search',agent?'':messages.agent]]))return;
        submitting(e.target,async()=>{await services.property.grant(properties[button.dataset.agent].address,agent.licence);closePanel();await again()});
      };
    });
  },
  async portfoy(member){
    const {portfolio=[]}=member.profiles.emlakci;
    panelBody.innerHTML=(portfolio.length?listHeading('Portföyünüzdeki taşınmazlar')+'<div class="contract-list">'+portfolio.map(({address,owner,state})=>{
      const {text,code}=services.addressOf(address);
      return '<article class="contract-item"><div class="contract-top">'+tag(contractTexts.authority[state])+'</div><h3>'+escaped(text)+'</h3><p class="rent">UAVT Adres Kodu '+code+'</p><ul class="party-list"><li><span>Ev Sahibi</span><b>'+escaped(state==='authorised'?owner.name:show.maskedName(owner.name))+'</b></li></ul></article>';
    }).join('')+'</div>':emptyState(contractTexts.empty.portfolio))+linkButton('mulk-ekle/','Taşınmaz ekle');
  },
  async komisyonlar(){
    const rows=await services.payment.commissions();
    panelBody.innerHTML=rows.length
      ? '<table class="data-table"><thead><tr>'+['Tarih','Taşınmaz','Komisyon','KDV','Toplam','Durum'].map(text=>'<th scope="col">'+text+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr><td data-label="Tarih">'+show.date(row.date)+'</td><td data-label="Taşınmaz">'+escaped(row.place)+'<small>'+row.contract+'</small></td><td data-label="Komisyon">'+money(row.net)+'</td><td data-label="KDV">'+money(row.vat)+'</td><td data-label="Toplam">'+money(row.total)+'</td><td data-label="Durum">'+tag(['Fatura bekleniyor','waiting'])+'</td></tr>').join('')+'</tbody></table><p class="fine">Komisyonunuz, Kiracıya kestiğiniz fatura kontrol edildikten sonra hesabınıza aktarılır.</p>'
      : emptyState(contractTexts.empty.commissions);
  },
  async bildirimler(member){
    const role=member.active, [list,contracts]=await Promise.all([services.notice.list(role),services.contract.list(role)]);
    const waiting=contracts.filter(({next})=>next==='answer');
    const groups=['alert','message'].map(group=>[group,list.filter(item=>contractTexts.notices[item.key][0]===group)]).filter(([,items])=>items.length);
    const line=item=>'<li'+(item.isNew?' class="new"':'')+'><a'+(item.contract?' href="'+root+'sozlesme-durumu/?no='+item.contract+'"':'')+'><strong>'+fillText(contractTexts.notices[item.key][1],{name:escaped(item.name||(item.by?roleName(item.by):'')),field:contractTexts.fields[item.field],text:escaped(item.text||'')})+'</strong><span>'+escaped(item.place)+'</span><small>'+timeText(item.at)+(item.isNew?' · Yeni':'')+'</small></a></li>';
    panelBody.innerHTML=heading(contractTexts.noticeGroups.invitation)+(waiting.length?'<div class="contract-list">'+waiting.map(contractCard).join('')+'</div>':emptyState(contractTexts.empty.invitations))+
      groups.map(([group,items])=>heading(contractTexts.noticeGroups[group])+'<ul class="record-list">'+items.map(line).join('')+'</ul>').join('');
    await services.notice.seen(role);
  },
  async bilgiler(member){
    panelBody.innerHTML=progressCard(member)+heading('Profilleriniz')+'<div class="profile-list" id="profile-list"></div>'+heading('Hesap bilgileriniz')+'<div class="specs" id="account-details"></div>';
    myDetails(member);
  },
  // What comes with the contracts of this profile, then what can be bought from the company.
  async policeler(member){
    const {included,optional,includedTitle,optionalTitle,paid,own,company}=contractTexts.insurance;
    const covered=(await services.contract.list(member.active)).filter(({status})=>status==='done');
    const firm=member.active==='kiraci' && member.profiles.kiraci?.kind==='kurumsal';
    const list=firm?[]:included[member.active]||[];
    const line=([name,text],place)=>'<li><strong>'+name+'</strong><span>'+text+'</span>'+(place?'<small>'+place+'</small>':'')+'</li>';
    panelBody.innerHTML=heading(includedTitle)+
      (firm?'<p class="panel-lead">'+company+'</p>':covered.length?'<p class="panel-lead">'+paid+'</p><ul class="record-list">'+covered.flatMap(contract=>list.map(item=>line(item,placeOf(contract)))).join('')+'</ul>':emptyState(contractTexts.empty.policies))+
      heading(optionalTitle)+'<p class="panel-lead">'+own+'</p><ul class="record-list">'+optional.map(item=>line(item)).join('')+'</ul><button class="btn outline" data-insurance>Sigorta sitesine geçin</button>';
  },
  async izinler(member){
    const {text,note,...channels}=contractTexts.marketing;
    panelBody.innerHTML='<p class="panel-lead">'+text+'</p><div class="switches">'+['phone','email'].map(id=>'<label class="checkline"><span>'+channels[id][0]+'<small>'+channels[id][1]+'</small></span><input type="checkbox" role="switch" id="allow-'+id+'" data-approve="ileti-onayi"'+(member.marketing[id]?' checked':'')+'></label><p class="field-error" id="allow-'+id+'-error" hidden></p>').join('')+'</div><p class="form-error" role="alert" hidden></p><p class="notice">'+note+'</p>'+dutyNote;
    // Switching on asks for the text first, switching off works at once.
    for(const id of ['phone','email']){
      const box=$('#allow-'+id);
      box.addEventListener('click',e=>{if(box.checked && !box.approved?.size){e.preventDefault();openApproval(box)}});
      box.addEventListener('change',async()=>{box.approved?.clear();await services.member.setMarketing({[id]:box.checked})});
    }
  },
  async onaylar(member){
    const contracts=hasProfile(member)?await services.contract.list(member.active):[];
    const own=contracts.filter(({approvals:given})=>given?.length).map(contract=>({...contract,given:contract.approvals.filter(item=>item.role===contract.me).map(({role,...item})=>item)})).filter(({given})=>given.length);
    panelBody.innerHTML=heading('Üyelik ve profil')+approvalList([...member.approvals,...['phone','email'].filter(id=>id in member.marketing).map(id=>({id:'ileti-onayi',at:member.marketingAt,off:!member.marketing[id]}))])+
      own.map(contract=>heading(placeOf(contract))+approvalList(contract.given)).join('')+dutyNote;
  }
};

forMember(async member=>{
  const [first,more]=contractTexts.menus[profileKey(member)];
  // A section of another profile, for example an old link: back to the start.
  if(![...first,...more].includes(section))return location.replace(root+'hesabim/');
  unread=(await services.notice.list(member.active)).filter(({isNew})=>isNew).length;
  showMenu(member);
  $('#panel-title').textContent=section?sectionName(section,member):account.welcome.greeting+' '+member.firstName;
  document.title=(section?sectionName(section,member):'Hesabım')+' | GarantiKiram';
  $('#panel-role').innerHTML=hasProfile(member)?icon(roles[member.active].icon)+roleName(member.active)+' profili':'Henüz profiliniz yok';
  // On the home view the large card has the button already.
  if(section && canStart(member))$('#panel-action').innerHTML=linkButton('kira-sozlesmesi/',contractTexts.start.button);
  else if(section && !hasProfile(member))$('#panel-action').innerHTML=linkButton('profil/',account.welcome.complete);
  await sections[section](member);
});
