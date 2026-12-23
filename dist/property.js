'use strict';
// A new property for Mülklerim of an Ev Sahibi or Portföyüm of an Emlakçı. With ?no= it was opened
// from a contract that is being filled in, and leads back there.
const place=addressPicker('property-address'), samples=window.GK.demoData.samples;
let member;
const owner=()=>member.active==='evsahibi';

screenOf('form').onsubmit=e=>{
  e.preventDefault();
  submitting(e.target,async()=>{
    const path=await place.value(), authority=pickedValue('authority'), file=$('#document').files[0]?.name;
    if(owner()){
      if(!valid([['property-address',path.message],['authority',authority?'':messages.choose],['document',authority==='vekalet' && !file?messages.document:'']]))return;
      await services.property.add('evsahibi',{address:path.value,authority,...(file && authority==='vekalet'?{document:file}:{})});
      // The new property is the answer to the question that was open in the contract.
      if(contractId && !(await services.contract.running(contractId,path.value)).length)await services.contract.save(contractId,{property:path.value});
      return go(contractId?'kira-sozlesmesi/?no='+contractId:'hesabim/?bolum=mulkler');
    }
    if(!valid([['property-address',path.message]]))return;
    const contact=readContact('owner',{taken:[contactsOf(member)]});
    if(!contact)return;
    await services.property.add('emlakci',{address:path.value,owner:{...contact,member:null}});
    showScreen('done',{replace:true});
    offerFill('done');
  });
};
$('#authority').addEventListener('change',()=>{$('#document-field').hidden=pickedValue('authority')!=='vekalet'});

forMember(async signedIn=>{
  member=signedIn;
  if(!['evsahibi','emlakci'].includes(member.active) || !member.profiles[member.active]?.complete)return location.replace(root+'hesabim/');
  const back=contractId?'kira-sozlesmesi/?no='+contractId:'hesabim/?bolum='+(owner()?'mulkler':'portfoy');
  $$('[data-return]').forEach(link=>link.href=root+back);
  if(contractId)$('.btn[data-return]').textContent='Sözleşmeye dön';
  $('#property-title').textContent=owner()?'Mülkünüzü ekleyin':'Portföyünüze taşınmaz ekleyin';
  $('#owner-only').hidden=!owner();
  $('#agent-only').hidden=owner();
  await place.set();
  showScreen('form',{replace:true,scroll:false});
  offerFill('form',async()=>{
    await place.set(owner()?samples.newProperty:samples.portfolio);
    if(owner()){
      pick('authority','tapu');
      $('#document-field').hidden=true;
    }else showContact('owner',samples.owner);
  });
});
