'use strict';
// Membership rules of the simulated services and the rules for typed values.
const assert=require('node:assert');
const saved=new Map();
globalThis.localStorage={getItem:key=>saved.get(key)??null,setItem:(key,value)=>saved.set(key,value),removeItem:key=>saved.delete(key)};
let now=Date.now();
Date.now=()=>now;
const pass=seconds=>{now+=seconds*1000;};
const {rules,show}=require('../dist/rules.js');
const {config}=require('../dist/config.js');
// The sample accounts are part of what is tested, also when a build leaves them out.
config.flags.demoHelpers=true;
const {messages}=require('../dist/content/messages.js');
const {demoData}=require('../dist/services/demo-data.js');
const {services}=require('../dist/services/mock.js');
const {member,provider,profile,bank,address,edevlet,contact,demo}=services;

async function refuses(promise,code){
  await assert.rejects(promise,error=>{
    assert.equal(error.code,code);
    assert.ok(messages[code],'no message for '+code);
    return true;
  });
}
const phone=value=>({channel:'phone',value});
const form={firstName:'Deneme',lastName:'Üye',channel:'phone',value:'05000000099',password:'Deneme123',marketing:false,role:'kiraci',approvals:['kvkk','kullanici-sozlesmesi']};
async function join(details={}){
  await member.signUp({...form,...details});
  return member.confirmSignUp('123456');
}
async function enter(contact,password){
  await member.signIn(contact,password);
  return member.confirmSignIn('123456');
}

const tests={
  'typed values'(){
    for(const text of ['05321112233','0532 111 22 33','5321112233','+90 532 111 22 33'])assert.equal(rules.phone(text),'05321112233');
    for(const text of ['','0532111223','02121112233','053211122334'])assert.equal(rules.phone(text),null);
    assert.equal(rules.email(' Ad.Soyad@Ornek.com '),'ad.soyad@ornek.com');
    for(const text of ['ad','ad@ornek','ad @ornek.com'])assert.equal(rules.email(text),null);
    for(const [text,valid] of [['Kira2026',true],['Şifre123',true],['kira2026',false],['KIRA2026',false],['KiraKira',false],['Kira202',false]])assert.equal(rules.password(text),valid,text);
    assert.ok(rules.nationalId('12345678901') && !rules.nationalId('02345678901') && !rules.nationalId('1234567890'));
    assert.equal(rules.iban('tr33 0006 1005 1978 6457 8413 26'),'TR330006100519786457841326');
    assert.equal(rules.iban('TR330006100519786457841327'),null);
    assert.equal(rules.birthDate('29','2','2000'),'2000-02-29');
    assert.equal(rules.birthDate('29','2','2001'),null);
    assert.deepEqual([show.phone('05321112233'),show.phone('0532'),show.maskedPhone('05321112233'),show.maskedEmail('ornek@ornek.com')],['0532 111 22 33','0532','0532 *** ** 33','or***@ornek.com']);
    for(const {iban} of [demoData.members[1].profiles.evsahibi,demoData.members[2].profiles.emlakci,demoData.samples])assert.ok(rules.iban(iban),iban);
  },
  async 'sign-up, then sign-in'(){
    const sent=await member.signUp(form);
    assert.deepEqual([sent.to,sent.attempts,sent.expiresAt-now,sent.resendAt-now],['0500 *** ** 99',3,180000,60000]);
    assert.deepEqual(await member.confirmSignUp('123456'),{existing:false,channel:'phone'});
    assert.equal(await member.current(),null,'joining must not sign in');
    const found=await enter(phone(form.value),form.password);
    assert.deepEqual([found.firstName,found.phone.verified,found.email,found.card,found.progress],['Deneme',true,null,null,10]);
    assert.ok(!('password' in found) && ![...saved.values()].join('').includes(form.password),'the password is kept');
    await member.signOut();
    assert.equal(await member.current(),null);
  },
  async 'code: attempts, life and limit'(){
    await member.signUp(form);
    await demo.setFailing(true);
    await refuses(member.confirmSignUp('123456'),'codeWrong');
    await refuses(member.confirmSignUp('123456'),'codeWrong');
    await refuses(member.confirmSignUp('123456'),'codeAttempts');
    await demo.setFailing(false);
    await refuses(member.confirmSignUp('123456'),'codeAttempts');
    await member.resendCode();
    pass(181);
    await refuses(member.confirmSignUp('123456'),'codeExpired');
    for(let i=0;i<3;i++)await member.resendCode();
    await refuses(member.resendCode(),'codeLimit');
    pass(3600);
    await member.resendCode();
    assert.equal((await member.confirmSignUp('123456')).existing,false);
  },
  async 'joining twice is only told after the code'(){
    await join();
    assert.ok((await member.signUp({...form,password:'Baska1234'})).to);
    assert.equal((await member.confirmSignUp('123456')).existing,true);
    await enter(phone(form.value),form.password);
  },
  async 'known and unknown contacts answer alike'(){
    await join();
    for(const value of [form.value,'05000000098']){
      for(const code of ['signIn','signIn','signInPassword','signInPassword','signInLocked','signInLocked'])await refuses(member.signIn(phone(value),'Yanlis123'),code);
    }
    await refuses(member.signIn(phone(form.value),form.password),'signInLocked');
    assert.equal(await member.requestReset(phone(form.value)),await member.requestReset(phone('05000000098')));
    pass(15*60+1);
    await enter(phone(form.value),form.password);
  },
  async 'password again after a pause'(){
    await refuses(member.unlock(form.password),'signedOut');
    await join();
    const {id}=await enter(phone(form.value),form.password);
    await refuses(member.unlock('Yanlis123'),'signInPassword');
    await member.unlock(form.password);
    for(let i=0;i<4;i++)await refuses(member.unlock('Yanlis123'),'signInPassword');
    await refuses(member.unlock('Yanlis123'),'signInLocked');
    assert.equal((await member.current()).id,id);
  },
  async 'message to us'(){
    const message={name:'Deniz Yalın',phone:'05000000005',email:null,role:'kiraci',topic:'odeme',message:'Deneme',approvals:['kvkk']};
    assert.match((await contact.send(message)).reference,/^BU-\d{8}$/);
    await demo.setFailing(true);
    await refuses(contact.send(message),'connection');
    await demo.setFailing(false);
  },
  async 'new password'(){
    await join();
    await enter(phone(form.value),form.password);
    await member.requestReset(phone(form.value));
    await member.resetPassword('Yeni12345');
    assert.equal(await member.current(),null,'sessions must close');
    await refuses(member.signIn(phone(form.value),form.password),'signIn');
    await enter(phone(form.value),'Yeni12345');
  },
  async 'second contact'(){
    await join();
    await enter(phone(form.value),form.password);
    const mail={channel:'email',value:'deneme@ornek.com'};
    await refuses(member.addContact({channel:'email',value:'elif.kaya@ornek.com'}),'contactTaken');
    await member.addContact(mail);
    await refuses(member.signIn(mail,form.password),'signInUnverified');
    await member.addContact(mail);
    assert.equal((await member.confirmContact('123456')).email.verified,true);
    await enter(mail,form.password);
  },
  async 'other sign-in services'(){
    assert.equal((await provider.connect('google')).status,'new');
    const joined=await provider.signUp({firstName:'Selin',lastName:'Arı',marketing:{},approvals:[],role:'evsahibi'});
    assert.deepEqual([joined.email.verified,joined.phone,joined.card,joined.role],[true,null,null,'evsahibi']);
    assert.equal((await provider.connect('google')).status,'signedIn');
    assert.equal((await provider.connect('garanti','known')).status,'match');
    await refuses(provider.match('Yanlis123'),'signInPassword');
    assert.equal((await provider.match(demoData.password)).id,'hikmet');
    await refuses(member.signIn(phone('05000000002'),demoData.password),'signInWithGaranti');
    assert.deepEqual((await provider.disconnect('garanti')).links,{});
    assert.equal((await provider.connect('garanti')).status,'new');
    const bankMember=await provider.signUp({firstName:'Ahmet',lastName:'Yılmaz',marketing:{},approvals:[],role:'kiraci'});
    await refuses(provider.disconnect('garanti'),'passwordFirst');
    assert.deepEqual([bankMember.card,bankMember.customer,bankMember.identity.gender],['yes',true,null]);
    await demo.setFailing(true);
    await refuses(provider.connect('garanti'),'garantiFailed');
    await refuses(provider.connect('apple'),'connection');
  },
  async 'profiles'(){
    await join();
    await refuses(profile.choose('kiraci'),'signedOut');
    await enter(phone(form.value),form.password);
    await refuses(profile.choose('kefil'),'choose');
    assert.equal((await profile.choose('emlakci')).progress,30);
    await profile.save('emlakci',{identity:{nationalId:'11*******11'},licence:'3400127'});
    await refuses(profile.complete('emlakci'),'licenceTaken');
    await profile.save('emlakci',{licence:'3400999'});
    await demo.setFailing(true);
    await refuses(profile.complete('emlakci'),'edevletMismatch');
    await demo.setFailing(false);
    const done=await profile.complete('emlakci',['emlakci-sozlesmesi']);
    assert.deepEqual([done.progress,done.identity.source,done.profiles.emlakci.complete],[80,'edevlet',true]);
    await refuses(profile.choose('emlakci'),'profileExists');
    for(const type of ['kiraci','evsahibi']){await profile.choose(type);await profile.complete(type);}
    assert.equal(Object.keys((await member.current()).profiles).length,3);
  },
  async 'address, IBAN and e-Devlet'(){
    const path=[];
    for(let i=0;i<6;i++)path.push((await address.options(path))[0]);
    assert.match((await address.find(path)).code,/^\d{10}$/);
    await bank.checkIban(demoData.samples.iban);
    await refuses(bank.checkIban('TR00'),'ibanInvalid');
    assert.equal((await edevlet.identity()).source,'edevlet');
    await demo.setFailing(true);
    await refuses(address.find(path),'addressNotFound');
    await refuses(bank.checkIban(demoData.samples.iban),'ibanName');
    await refuses(edevlet.identity(),'edevletMismatch');
  },
  async 'sample accounts and reset'(){
    for(const {id,role} of demoData.members)assert.ok((await demo.enter(id)).profiles[role].complete);
    assert.equal((await member.current()).progress,config.profileProgress[2]);
    await demo.reset();
    assert.equal(await member.current(),null);
  }
};
(async()=>{
  for(const [name,test] of Object.entries(tests)){
    saved.clear();
    try{await test()}catch(error){console.error('Failed: '+name);console.error(error);process.exit(1)}
  }
  console.log(Object.keys(tests).length+' groups of membership and profile rules hold.');
})();
