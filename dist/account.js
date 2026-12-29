'use strict';
// Shared parts of the membership, sign-in and profile pages: screens, forms, legal texts and codes.
// Uses the helpers of site.js.
const {rules, show, approvals, account, contractTexts} = window.GK;
const go=path=>{location.href=root+path};
const hasProfile=member=>Object.values(member.profiles).some(profile=>profile.complete);
const arrivedAs=()=>store.read('gk-gelis')?.role||'kiraci';
// Kept while the tab is open: a form that was left and the contact to sign in with. Never a password.
const draft={
  read(key){try{return JSON.parse(sessionStorage.getItem(key))}catch{return null}},
  write(key,value){try{sessionStorage.setItem(key,JSON.stringify(value))}catch{}},
  drop(key){try{sessionStorage.removeItem(key)}catch{}}
};
// The page that was open when the session closed. Used once, by the same member.
const returnKey='gk-donus';
function resumed(member){
  const saved=draft.read(returnKey);
  draft.drop(returnKey);
  return saved?.member===member.id?saved.path:null;
}
// An invitation that was opened before signing in. Answered or closed invitations drop it.
const inviteKey='gk-davet';
const invitePage=({id,role})=>'davet/?no='+id+'&rol='+rolePath(role);
// The page of the next step in a contract. The names of the steps come from contract.js.
const stepPage=({id,me,next})=>contractTexts.next[next][2].replace('{id}',id).replace('{role}',rolePath(me));
// Where a member continues after signing in, and after a profile is finished.
function nextPage(member){
  const back=resumed(member), invited=draft.read(inviteKey), {done,open}=member.rentals||{};
  if(back)return back;
  if(member.card===null)return 'kredi-karti/';
  if(invited)return member.profiles[invited.role]?.complete?invitePage(invited):'profil/?tur='+rolePath(invited.role);
  if(!hasProfile(member))return 'hosgeldin/';
  if(done)return 'hesabim/';
  if(open)return stepPage(open);
  return member.active==='kiraci'?'hesabim/?bolum=bildirimler':'kira-sozlesmesi/';
}
const fillText=(text,values)=>text.replace(/\{(\w+)\}/g,(whole,key)=>key in values?values[key]:whole);
const escaped=text=>String(text).replace(/[&<>"]/g,letter=>'&#'+letter.charCodeAt(0)+';');
const messageOf=error=>{
  if(!messages[error.code])throw error;
  return fillText(messages[error.code],{left:error.left,link:'<a class="text-link" href="'+root+invitePage({id:error.contract,role:'kiraci'})+'">daveti açın</a>'});
};
const photo=$('.entry-photo img');
if(photo){photo.src=root+config.roles[arrivedAs()].banner;photo.dataset.for=arrivedAs()}

// Screens of a page. The browser's back button goes to the previous screen.
const screens=$$('[data-step]');
function showScreen(name,{state={},replace=false,scroll=true}={}){
  screens.forEach(node=>node.hidden=node.dataset.step!==name);
  history[replace?'replaceState':'pushState']({...state,screen:name},'');
  enterScreen(name,scroll);
}
function enterScreen(name,scroll=true){
  const shown=screens.find(node=>node.dataset.step===name);
  if(!scroll)return;
  scrollTo({top:0,behavior:'instant'});
  $('h1',shown)?.focus({preventScroll:true});
}

// Forms
const focusField=node=>(node.matches('input,select,textarea')?node:$('input,select:not([hidden])',node)).focus();
// fields: [id, message or nothing]. Shows every message and moves to the first field that has one.
function valid(fields){
  for(const [id,message] of fields)fieldError($('#'+id),message||'');
  const wrong=fields.find(([,message])=>message);
  if(wrong)focusField($('#'+wrong[0]));
  return !wrong;
}
function formError(form,text){
  const line=$('.form-error',form);
  line.hidden=!text;
  line.innerHTML=text||'';
}
const pickedValue=id=>$('input[name="'+id+'"]:checked')?.value||'';
const pick=(id,value)=>{$$('input[name="'+id+'"]').forEach(input=>input.checked=input.value===value)};
document.addEventListener('input',e=>{
  const field=e.target.closest('[role=radiogroup],[role=group][aria-describedby]')||e.target;
  if(field.getAttribute('aria-invalid')==='true')fieldError(field,'');
});
// Runs a call of the services for a form: one at a time, with the button marked as busy.
async function submitting(form,work){
  const button=$('.btn:not([type=button])',form);
  if(button.getAttribute('aria-busy')==='true')return;
  button.setAttribute('aria-busy','true');
  formError(form,'');
  try{await work()}
  catch(error){
    if(error.code==='signedOut')go('giris/');
    else formError(form,messageOf(error));
  }
  finally{button.removeAttribute('aria-busy')}
}
$$('[data-show]').forEach(button=>button.onclick=()=>{
  const input=$('#'+button.dataset.show), hidden=input.type==='password';
  input.type=hidden?'text':'password';
  button.textContent=hidden?'Gizle':'Göster';
  button.setAttribute('aria-label',button.getAttribute('aria-label').replace(/(göster|gizle)$/,hidden?'gizle':'göster'));
});
// Formats while typing and keeps the caret after the same character.
function formatTyping(input,clean,format){
  input.addEventListener('input',()=>{
    const count=clean(input.value.slice(0,input.selectionStart)).length;
    input.value=format(clean(input.value));
    let at=0,seen=0;
    while(seen<count && at<input.value.length){if(clean(input.value[at]))seen++;at++}
    if(document.activeElement===input)input.setSelectionRange(at,at);
  });
}
const digitsOnly=length=>text=>rules.digits(text).slice(0,length);
$$('[data-phone]').forEach(input=>formatTyping(input,text=>rules.digits(text).replace(/^(?:00)?90(?=5)/,'').replace(/^5/,'05').slice(0,11),show.phone));
$$('.input[inputmode=numeric]').forEach(input=>formatTyping(input,digitsOnly(input.maxLength),text=>text));
$$('.money input').forEach(input=>input.addEventListener('input',()=>formatMoney(input)));

const passwordFields=()=>{
  const password=$('#password').value, repeat=$('#password-repeat').value;
  const good=rules.password(password);
  return [['password',good?'':messages.password],['password-repeat',good && password!==repeat?messages.passwordRepeat:'']];
};
const nameFields=()=>[['first-name',$('#first-name').value.trim()?'':messages.firstName],['last-name',$('#last-name').value.trim()?'':messages.lastName]];

// Legal texts: the box ticks itself once the text was read to its end and approved. A box can
// stand for several texts, which are then read one after the other. box.values: what the page
// fills into the text.
function openApproval(box,wanted){
  const names=box.dataset.approve.split(' '), done=box.approved||=new Set();
  const name=wanted||names.find(other=>!done.has(other))||names[0];
  const {title,note,intro,sections}=approvals[name];
  openPanel('Yasal metin',title,'<div class="legal-text" tabindex="0" role="region" aria-labelledby="dialog-title">'+
    (note?'<p><strong>'+note+'</strong></p>':'')+(intro?'<p>'+intro+'</p>':'')+sections.map(([heading,text])=>(heading?'<h3>'+heading+'</h3>':'')+'<p>'+fillText(text,box.values||{})+'</p>').join('')+
    '</div><p class="fine" id="read-state" role="status">Onaylamak için metnin sonuna kadar kaydırın.</p><button class="btn" id="approve" disabled>Okudum, onaylıyorum</button>');
  const text=$('.legal-text',dialog), approve=$('#approve');
  const check=()=>{
    if(!approve.disabled || text.scrollTop+text.clientHeight<text.scrollHeight-8)return;
    approve.disabled=false;
    $('#read-state').textContent='Metnin sonuna geldiniz.';
  };
  text.onscroll=check;
  check();
  approve.onclick=()=>{
    done.add(name);
    const left=names.find(other=>!done.has(other));
    if(left)return openApproval(box,left);
    box.checked=true;
    fieldError(box,'');
    closePanel();
    box.dispatchEvent(new Event('change',{bubbles:true}));
  };
}
$$('[data-approve]').forEach(box=>box.addEventListener('click',e=>{
  if(!box.checked)return;
  e.preventDefault();
  openApproval(box);
}));
$$('[data-read]').forEach(button=>button.onclick=()=>openApproval($('#'+button.dataset.read),button.dataset.text));
// A text that is only shown, without an approval.
function showText(name){
  const {title,note,intro,sections}=approvals[name];
  openPanel('Yasal metin',title,'<div class="legal-text" tabindex="0" role="region" aria-labelledby="dialog-title">'+(note?'<p><strong>'+note+'</strong></p>':'')+(intro?'<p>'+intro+'</p>':'')+
    sections.map(([heading,text])=>(heading?'<h3>'+heading+'</h3>':'')+'<p>'+text+'</p>').join('')+'</div>');
}
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-text-only]');
  if(button)showText(button.dataset.textOnly);
});
const approvalField=id=>[id,$('#'+id).checked?'':messages.approval];

// The code screen. "confirm" checks the code, "done" receives what it returns.
let codeTimer;
function askCode(sent,{confirm,done,back}){
  const form=$('#code-form'), input=$('#code'), resend=$('#resend'), time=$('#code-time');
  const clock=left=>Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
  const secondsTo=at=>Math.max(0,Math.ceil((at-Date.now())/1000));
  let expired=false;
  function start(state){
    sent=state;
    expired=false;
    input.value='';
    fieldError(input,'');
    $('#code-sent').textContent=sent.to+(sent.channel==='phone'?' numarasına SMS ile':' adresine e-posta ile')+' 6 haneli bir kod gönderdik.';
    clearInterval(codeTimer);
    codeTimer=setInterval(tick,1000);
    tick();
  }
  function tick(){
    const life=secondsTo(sent.expiresAt), wait=secondsTo(sent.resendAt);
    time.textContent=life?'Kod '+clock(life)+' boyunca geçerli.':'';
    resend.disabled=wait>0;
    resend.textContent=wait?'Yeni kod '+clock(wait)+' sonra istenebilir':'Yeni kod gönder';
    if(!life && !expired){
      expired=true;
      fieldError(input,messages.codeExpired);
      clearInterval(codeTimer);
    }
  }
  const failed=error=>{
    if(!/^code/.test(error.code))throw error;
    fieldError(input,messageOf(error));
    input.select();
  };
  form.onsubmit=e=>{
    e.preventDefault();
    if(!/^\d{6}$/.test(input.value))return valid([['code',expired?messages.codeExpired:messages.codeFormat]]);
    submitting(form,async()=>{
      try{
        const result=await confirm(input.value);
        clearInterval(codeTimer);
        await done(result);
      }catch(error){failed(error)}
    });
  };
  resend.onclick=()=>submitting(form,async()=>{
    try{
      start(await services.member.resendCode());
      time.textContent='Yeni kod gönderildi. '+time.textContent;
      input.focus();
    }catch(error){failed(error)}
  });
  $('[data-back]',form).onclick=back||(()=>history.back());
  start(sent);
}
// UAVT address: the next list opens when the one before it is answered.
function addressPicker(id){
  const lists=$$('select',$('#'+id)), found=$('#'+id+'-found');
  let answer=null;
  const chosen=()=>lists.map(list=>list.value).filter(Boolean);
  async function open(level){
    lists.forEach((list,i)=>{
      if(i<level)return;
      list.length=1;
      list.closest('.field').hidden=true;
    });
    found.hidden=true;
    answer=null;
    if(level===lists.length)return look();
    for(const name of await services.address.options(chosen()))lists[level].add(new Option(name,name));
    lists[level].closest('.field').hidden=false;
  }
  function look(){
    answer=services.address.find(chosen()).then(({code})=>{
      found.textContent='UAVT Adres Kodu: '+code;
      found.hidden=false;
      fieldError($('#'+id),'');
      return {value:chosen()};
    },error=>{
      const message=messageOf(error);
      answer=null;
      fieldError($('#'+id),message);
      return {message};
    });
    return answer;
  }
  lists.forEach((list,i)=>list.onchange=()=>{fieldError($('#'+id),'');open(list.value?i+1:i)});
  return {
    async set(path=[]){
      await open(0);
      for(const [i,name] of (path||[]).entries()){
        lists[i].value=name;
        await open(i+1);
      }
    },
    async value(){
      if(chosen().length<lists.length)return {message:messages.address};
      return answer||look();
    }
  };
}
// What the presenter tools type on the screen that is open. Nothing hides the button.
const screenOf=name=>screens.find(node=>node.dataset.step===name);
function offerFill(name,sample){
  window.GK.fillDemo=sample && (async()=>{
    $$('[aria-invalid=true]',screenOf(name)).forEach(field=>fieldError(field,''));
    await sample();
  });
  document.dispatchEvent(new Event('gk-screen'));
}
// A question in the panel. "work" runs when the answer is yes, the panel closes after it.
function askFirst({label,title,text,yes,no='Vazgeç',work,refused}){
  openPanel(label,title,'<p>'+text+'</p><p class="form-error" role="alert" hidden></p><button class="btn" id="ask-yes">'+yes+'</button><button type="button" class="text-link" id="ask-no">'+no+'</button>');
  $('#ask-no').onclick=()=>{closePanel();refused?.()};
  $('#ask-yes').onclick=()=>submitting(dialog,async()=>{await work();closePanel()});
}
// Pages for members only. Everyone else is sent to sign in.
const memberArea=$('[data-for-member]');
async function forMember(start){
  const member=await session;
  if(!member)return location.replace(root+'giris/');
  memberArea.hidden=false;
  start(member);
}
function progressBar(bar,member){
  bar.value=member.progress;
  $('#progress-text').textContent='%'+member.progress;
}
