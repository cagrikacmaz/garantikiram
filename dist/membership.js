'use strict';
// Üye Ol, Giriş, Şifremi unuttum, sign-in with another account and the credit card question.
const contactKey='gk-giris';
const signedInAlready=async()=>{
  if(!await session)return false;
  location.replace(root+'hesabim/');
  return true;
};
const tickedApprovals=()=>$$('[data-approve]:checked').map(box=>box.dataset.approve);
// A page always opens on its first screen, also when it is reloaded on a later one.
const reopened=history.state?.screen;
history.replaceState({screen:screens[0].dataset.step},'');
addEventListener('popstate',e=>{
  // Links within the page, such as the one to the content, have no state.
  if(!e.state)return;
  const name=e.state.screen;
  screens.forEach(node=>node.hidden=node.dataset.step!==name);
  enterScreen(name);
});

const start={
  async 'sign-up'(){
    if(await signedInAlready())return;
    const form=$('#sign-up'), draftKey='gk-uyelik';
    let channel='phone';
    // One contact only. Changing it empties the other one and its message permission.
    function setChannel(name){
      channel=name;
      for(const other of ['phone','email']){
        const input=$('#'+other), box=$('#marketing-'+other), off=other!==name;
        $('[data-channel='+other+']').setAttribute('aria-pressed',String(!off));
        input.closest('.field').hidden=off;
        box.closest('.approval').parentElement.hidden=off;
        if(off){input.value='';fieldError(input,'');box.checked=false}
      }
    }
    const saved=draft.read(draftKey);
    if(saved){
      setChannel(saved.channel);
      for(const id of ['first-name','last-name','phone','email'])$('#'+id).value=saved.values[id]||'';
      $$('[data-approve]').forEach(box=>box.checked=saved.ticked.includes(box.id));
    }
    const keep=()=>draft.write(draftKey,{channel,ticked:$$('[data-approve]:checked').map(box=>box.id),values:Object.fromEntries(['first-name','last-name','phone','email'].map(id=>[id,$('#'+id).value]))});
    form.addEventListener('input',keep);
    form.addEventListener('change',keep);
    $$('[data-channel]').forEach(button=>button.onclick=()=>{setChannel(button.dataset.channel);keep()});

    const askForCode=(sent,options)=>{
      showScreen('code',options);
      askCode(sent,{confirm:services.member.confirmSignUp,done:({existing})=>{
        $('#joined').textContent=existing?messages.joinedBefore:messages.joined;
        draft.write(contactKey,$('#'+channel).value);
        draft.drop(draftKey);
        showScreen('done',{replace:true});
      }});
    };
    form.onsubmit=e=>{
      e.preventDefault();
      const value=rules[channel]($('#'+channel).value);
      if(!valid([...nameFields(),[channel,value?'':messages[channel]],...passwordFields(),approvalField('approve-kvkk'),approvalField('approve-terms')]))return;
      submitting(form,async()=>askForCode(await services.member.signUp({
        firstName:$('#first-name').value.trim(), lastName:$('#last-name').value.trim(),
        channel, value, password:$('#password').value,
        marketing:$('#marketing-'+channel).checked, approvals:tickedApprovals(), role:arrivedAs()
      })));
    };
    window.GK.fillDemo=()=>{
      const {firstName,lastName,phone,email}=window.GK.demoData.samples.signUp;
      $('#first-name').value=firstName;
      $('#last-name').value=lastName;
      $('#'+channel).value=channel==='phone'?show.phone(phone):email;
      $('#password').value=$('#password-repeat').value=window.GK.demoData.password;
      $('#approve-kvkk').checked=$('#approve-terms').checked=true;
      keep();
      $$('[aria-invalid=true]',form).forEach(field=>fieldError(field,''));
    };
    const waiting=saved && await services.member.pendingCode('signUp');
    if(waiting)askForCode(waiting,{scroll:false,replace:reopened==='code'});
  },

  async 'sign-in'(){
    if(await signedInAlready())return;
    const form=$('#sign-in'), contactInput=$('#contact');
    contactInput.value=draft.read(contactKey)||'';
    if(new URLSearchParams(location.search).get('neden')==='sure')formError(form,messages.signedOut);
    const resetLink=text=>'<a href="'+root+'sifremi-unuttum/">'+text+'</a>';
    form.onsubmit=e=>{
      e.preventDefault();
      const contact=rules.contact(contactInput.value), password=$('#password').value;
      if(!valid([['contact',contact?'':messages.contact],['password',password?'':messages.passwordEmpty]]))return;
      submitting(form,async()=>{
        try{
          const sent=await services.member.signIn(contact,password);
          showScreen('code');
          askCode(sent,{confirm:services.member.confirmSignIn,done:member=>{draft.drop(contactKey);go(nextPage(member))}});
        }catch(error){
          draft.write(contactKey,contactInput.value);
          if(error.code==='signInLocked')return go('sifremi-unuttum/?neden=kilit');
          $('#password').value='';
          if(error.code==='signIn')formError(form,messages.signIn+'<small>'+messages.signInHint.replace('{link}',resetLink('Şifremi Unuttum')+'’u')+'</small>');
          else if(error.code==='signInPassword')formError(form,messages.signInPassword+'<small>'+resetLink(messages.signInForgot)+'</small>');
          else throw error;
        }
      });
    };
  },

  async reset(){
    const form=$('#reset'), newForm=$('#new-password');
    $('#contact').value=draft.read(contactKey)||'';
    if(new URLSearchParams(location.search).get('neden')==='kilit'){
      $('#locked').hidden=false;
      $('#locked').textContent=messages.signInLocked;
    }
    form.onsubmit=e=>{
      e.preventDefault();
      const contact=rules.contact($('#contact').value);
      if(!valid([['contact',contact?'':messages.contact]]))return;
      submitting(form,async()=>{
        await services.member.requestReset(contact);
        $('#reset-sent').textContent=messages.resetSent;
        showScreen('sent');
        document.dispatchEvent(new Event('gk-reset'));
      });
    };
    // The address of the link in the message. In the preview the presenter tools open it.
    window.GK.openResetLink=()=>showScreen('password');
    newForm.onsubmit=e=>{
      e.preventDefault();
      if(!valid(passwordFields()))return;
      submitting(newForm,async()=>{
        await services.member.resetPassword($('#password').value);
        showScreen('done',{replace:true});
      });
    };
  },

  async provider(){
    if(await signedInAlready())return;
    const name=new URLSearchParams(location.search).get('ile');
    const allowed={garanti:config.flags.garantiLogin,google:config.flags.socialLogin,apple:config.flags.socialLogin};
    if(!allowed[name])return location.replace(root+'giris/');
    const texts=account.providers[name], bank=name==='garanti';
    document.title=texts.button[0]+' | GarantiKiram';
    $$('[data-provider]').forEach(node=>node.textContent=texts[node.dataset.provider]);
    $('#match-approval').values={match:texts.matchApproval};
    $('#handoff').innerHTML=texts.steps.map(([title,text])=>'<li><strong>'+title+'</strong><small>'+text+'</small></li>').join('');
    showScreen('start',{replace:true,scroll:false});
    let given;

    $('#connect').onclick=()=>submitting($('[data-step=start]'),async()=>{
      const answer=await services.provider.connect(name,window.GK.demoAccount);
      if(answer.status==='signedIn')return go(nextPage(answer.member));
      if(answer.status==='match')return showScreen('match');
      given=answer.account;
      const verified=' <em>Doğrulandı</em>';
      $('#received').innerHTML=specs([
        ...(given.firstName?[['Ad soyad',escaped(given.firstName+' '+given.lastName)]]:[]),
        ...(bank?[['T.C. kimlik no',given.nationalId],['Doğum tarihi',show.date(given.birthDate)],['Cep telefonu',show.phone(given.phone)+verified]]:[]),
        ['E-posta',escaped(given.email)+verified]
      ]);
      $('#provider-names').hidden=Boolean(given.firstName);
      $('#approve-provider').closest('.approval').parentElement.hidden=bank;
      $('#marketing-phone').closest('.approval').parentElement.hidden=!given.phone;
      $('#marketing-email').closest('.approval').parentElement.hidden=false;
      showScreen('new');
    });

    const form=$('#provider-sign-up');
    form.onsubmit=e=>{
      e.preventDefault();
      if(!valid([...(given.firstName?[]:nameFields()),approvalField('approve-kvkk'),approvalField('approve-terms'),...(bank?[]:[approvalField('approve-provider')])]))return;
      submitting(form,async()=>go(nextPage(await services.provider.signUp({
        firstName:given.firstName||$('#first-name').value.trim(), lastName:given.lastName||$('#last-name').value.trim(),
        marketing:{phone:$('#marketing-phone').checked,email:$('#marketing-email').checked},
        approvals:tickedApprovals(), role:arrivedAs()
      }))));
    };
    const match=$('#match');
    match.onsubmit=e=>{
      e.preventDefault();
      if(!valid([['password',$('#password').value?'':messages.passwordEmpty],approvalField('match-approval')]))return;
      submitting(match,async()=>go(nextPage(await services.provider.match($('#password').value,['eslestirme']))));
    };
    window.GK.fillDemo=()=>{
      ['approve-kvkk','approve-terms','approve-provider','match-approval'].forEach(id=>{$('#'+id).checked=true;fieldError($('#'+id),'')});
      $('#password').value=window.GK.demoData.password;
      fieldError($('#password'),'');
    };
  },

  card:()=>forMember(member=>{
    const answer=(button,hasCard,wantsOffer)=>submittingAnswer(button,async()=>{
      const updated=await services.member.answerCard(hasCard,wantsOffer);
      if(hasCard)return go(nextPage(updated));
      $('#card-result').textContent=wantsOffer?account.cardApplied:messages.cardLater;
      showScreen('result',{replace:true});
    });
    async function submittingAnswer(button,work){
      const area=button.closest('[data-step]');
      if($('[aria-busy]',area))return;
      button.setAttribute('aria-busy','true');
      formError(area,'');
      try{await work()}
      catch(error){formError(area,messageOf(error))}
      finally{button.removeAttribute('aria-busy')}
    }
    $('[data-card=yes]').onclick=e=>answer(e.currentTarget,true);
    $('[data-card=no]').onclick=()=>showScreen('offer');
    $$('[data-offer]').forEach(button=>button.onclick=()=>answer(button,false,button.dataset.offer==='yes'));
    $('[data-step=offer] [data-back]').onclick=()=>history.back();
  })
};
start[document.body.dataset.page]();
