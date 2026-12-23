'use strict';
// Asks for the password again when a member leaves the site open. The times are in config.js.
// Built into every page while sessionTimeout is on and the presenter tools are off.
//
// The time of the last use is shared by all tabs. Public pages only keep it up to date, the pages
// for members also warn, lock and close.
(async()=>{
  const key='gk-etkinlik', {idle,warning,answer}=config.sessionTime, area=$('[data-for-member]');
  const member=await session;
  if(!member)return store.write(key,null);
  const quiet=()=>(Date.now()-store.read(key))/1000;
  const used=()=>store.write(key,Date.now());
  if(!store.read(key) || quiet()<idle)used();

  let state='open', noted=0;
  // While a question is on screen only its answer counts. After the pause only the password does.
  const note=()=>{
    if(state!=='open' || quiet()>=idle || Date.now()-noted<1000)return;
    noted=Date.now();
    used();
  };
  for(const name of ['pointerdown','keydown','wheel','touchmove'])document.addEventListener(name,note,{passive:true,capture:true});

  const box=document.createElement('dialog');
  box.setAttribute('aria-labelledby','session-title');
  document.body.append(box);
  box.addEventListener('keydown',e=>{if(e.key==='Escape' && state==='locked')e.preventDefault()});
  box.addEventListener('cancel',e=>{
    if(state==='locked')e.preventDefault();
    else used();
  });

  // Leaves the page and comes back to it after signing in. Only the address is kept.
  async function close(page){
    clearInterval(timer);
    const path=location.pathname.slice(new URL(root,location.href).pathname.length)+location.search;
    await services.member.signOut();
    store.write(key,null);
    if(!area)return location.reload();
    draft.write(returnKey,{member:member.id,path});
    go(page);
  }
  function show(next){
    if(next===state)return;
    state=next;
    document.body.classList.toggle('locked',state==='locked');
    if(state==='open')return box.close();
    const {[state]:[title,text,button],provider,leave}=window.GK.account.session;
    const other=state==='locked' && !member.hasPassword && Object.keys(member.links)[0];
    box.innerHTML='<div class="sheet"><div class="dialog-body"><h2 id="session-title" tabindex="-1">'+(other?provider[0]:title)+'</h2><p>'+text.replace('{left}','<b id="session-left"></b>')+'</p>'+
      (state==='warning' || other
        ? '<button class="btn" id="session-go">'+(other?provider[1].replace('{name}',account.providers[other].name):button)+'</button>'
        : '<form id="session-form" novalidate><div class="field"><label for="session-password">Şifre</label><input class="input" type="password" id="session-password" autocomplete="current-password" aria-describedby="session-password-error"><p class="field-error" id="session-password-error" hidden></p></div><p class="form-error" role="alert" hidden></p><button class="btn">'+button+'</button></form>')+
      (state==='locked'?'<button class="text-link" id="session-leave">'+leave+'</button>':'')+'</div></div>';
    if(!box.open)box.showModal();
    $('#session-title').focus({preventScroll:true});
    if(state==='warning'){
      $('#session-go').onclick=used;
      return;
    }
    $('#session-leave').onclick=async()=>{
      clearInterval(timer);
      await services.member.signOut();
      go('');
    };
    if(other)$('#session-go').onclick=()=>close('devam-et/?ile='+other);
    else $('#session-form').onsubmit=e=>{
      e.preventDefault();
      const input=$('#session-password');
      if(!valid([['session-password',input.value?'':messages.passwordEmpty]]))return;
      submitting(e.target,async()=>{
        try{await services.member.unlock(input.value)}finally{input.value=''}
        used();
        tick();
      });
    };
  }
  function tick(){
    const left=idle-quiet();
    if(left<=-answer)return close('giris/?neden=sure');
    if(!area)return;
    show(left>warning?'open':left>0?'warning':'locked');
    if(state==='warning')$('#session-left').textContent=Math.ceil(left);
  }
  const timer=setInterval(tick,1000);
  tick();
})();
