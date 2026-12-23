'use strict';
// Presenter tools: sample accounts, filling forms, failing checks and starting over.
// Loaded only while demoHelpers is on in config.js. Not part of the product.
const {demoData}=window.GK;
const failingSwitch=$('[data-demo-failing]');
$$('[data-demo-enter]').forEach(button=>button.onclick=async()=>go(nextPage(await services.demo.enter(button.dataset.demoEnter))));
$$('[data-demo-credentials]').forEach(button=>button.onclick=()=>{
  const {phone}=demoData.members.find(member=>member.id===button.dataset.demoCredentials);
  $('#contact').value=show.phone(phone.value);
  $('#password').value=demoData.password;
  ['contact','password'].forEach(id=>fieldError($('#'+id),''));
  $('#sign-in .btn').focus();
});
$$('[data-demo-reset]').forEach(button=>button.onclick=async()=>{
  await services.demo.reset();
  for(const key of ['gk-uyelik','gk-giris'])draft.drop(key);
  go('giris/');
});
$('[data-demo-code]')?.addEventListener('click',()=>{
  $('#code').value='123456';
  fieldError($('#code'),'');
});
$$('[name=demo-account]').forEach(input=>input.onchange=()=>{window.GK.demoAccount=input.value});

const fillButton=$('[data-demo-fill]');
const offerFill=()=>{fillButton.hidden=!window.GK.fillDemo};
fillButton.onclick=()=>window.GK.fillDemo();
document.addEventListener('gk-screen',offerFill);
setTimeout(offerFill,0);

const showFailing=on=>{
  failingSwitch.checked=on;
  $('.presenter').classList.toggle('failing',on);
};
failingSwitch.onchange=async()=>{
  await services.demo.setFailing(failingSwitch.checked);
  showFailing(failingSwitch.checked);
};
services.demo.state().then(({failing})=>showFailing(failing));

// What the forgotten password request sent, and the link in it.
document.addEventListener('gk-reset',async()=>{
  const {message}=await services.demo.state(), line=$('#reset-message');
  const sent={
    resetLink:'GarantiKiram şifre belirleme bağlantınız: <button class="text-link" id="open-link">bağlantıyı aç</button>',
    unknownPhone:'“GarantiKiram: Bu numarayla kayıtlı bir üyelik bulunmuyor. Üye olmak için: [bağlantı]”',
    unknownEmail:'“Bu e-posta adresiyle kayıtlı bir GarantiKiram üyeliği bulunmamaktadır. Farklı bir telefon numarası ya da e-posta adresiyle üye olduysanız onunla deneyebilir ya da yeni üyelik oluşturabilirsiniz.”',
    none:'Bu bilgi hesapta doğrulanmadığı için mesaj gönderilmez.'
  }[message];
  line.innerHTML='<strong>Girilen adrese giden mesaj:</strong> '+sent;
  line.hidden=false;
  const link=$('#open-link');
  if(link)link.onclick=window.GK.openResetLink;
});
