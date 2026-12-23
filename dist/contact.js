'use strict';
// Bize Ulaşın: open to everyone, filled in for a member as far as we know the answers.
(async()=>{
  const form=$('#contact-form'), field=name=>$('#contact-'+name);
  const fill=({name,phone,email,role})=>{
    field('name').value=name;
    field('phone').value=phone?show.phone(phone):'';
    field('email').value=email||'';
    field('role').value=role;
  };
  form.onsubmit=e=>{
    e.preventDefault();
    const typed={phone:field('phone').value.trim(),email:field('email').value.trim()};
    const phone=rules.phone(typed.phone), email=rules.email(typed.email), none=!typed.phone && !typed.email;
    const value=name=>field(name).value.trim();
    if(!valid([
      ['contact-name',value('name')?'':messages.fullName],
      ['contact-phone',none?messages.reach:typed.phone && !phone?messages.phone:''],
      ['contact-email',typed.email && !email?messages.email:''],
      ['contact-role',value('role')?'':messages.role],
      ['contact-topic',value('topic')?'':messages.topic],
      ['contact-message',value('message')?'':messages.messageEmpty],
      approvalField('approve-kvkk')
    ]))return;
    submitting(form,async()=>{
      const {reference}=await services.contact.send({name:value('name'),phone,email,role:value('role'),topic:value('topic'),message:value('message'),approvals:['kvkk']});
      $('#reference').textContent=reference;
      form.reset();
      showScreen('sent',{replace:true});
    });
  };
  window.GK.fillDemo=()=>{
    const {topic,message,...person}=window.GK.demoData.samples.contact;
    fill(person);
    field('topic').value=topic;
    field('message').value=message;
    $('#approve-kvkk').checked=true;
    $$('[aria-invalid=true]',form).forEach(input=>fieldError(input,''));
  };
  const member=await session;
  if(member)fill({name:member.firstName+' '+member.lastName,phone:member.phone?.value,email:member.email?.value,role:member.role});
})();
