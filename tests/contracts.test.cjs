'use strict';
// A rental contract from the first answer to the document: who may do what, and in which order.
const assert=require('node:assert');
const saved=new Map();
globalThis.localStorage={getItem:key=>saved.get(key)??null,setItem:(key,value)=>saved.set(key,value),removeItem:key=>saved.delete(key)};
let now=Date.now();
const RealDate=Date;
globalThis.Date=class extends RealDate{
  constructor(...args){super(...(args.length?args:[now]))}
  static now(){return now}
};
const days=count=>{now+=count*24*60*60*1000;};
const {config}=require('../dist/config.js');
config.flags.demoHelpers=true;
const {messages}=require('../dist/content/messages.js');
const {contractTexts}=require('../dist/content/contract.js');
const {contractRules}=require('../dist/contract.js');
const {barcode,barcodeWidths}=require('../dist/barcode.js');
const {demoData}=require('../dist/services/demo-data.js');
const {services}=require('../dist/services/contracts.js');
const {contract,invitation,card,payment,property,notice,member,demo}=services, documents=services.document;

async function refuses(promise,code){
  await assert.rejects(promise,error=>{
    assert.equal(error.code,code);
    assert.ok(messages[code],'no message for '+code);
    return true;
  });
}
const {contractProperty,iban,newProperty,portfolio}=demoData.samples;
const elif={name:'Elif Kaya',phone:'05000000001',email:'elif.kaya@ornek.com'};
const start=()=>new Date(now+20*24*60*60*1000).toISOString().slice(0,10);
const answers=()=>({
  property:contractProperty,purpose:'konut',start:start(),months:12,rent:30000,payday:5,iban,deposit:{months:3},
  furnished:false,items:[],features:{},terms:['kullanim'],ownTerm:'',payer:'yari',parties:{kiraci:elif}
});
const ownerApprovals=['depozito','cekilme'], tenantApprovals=['duzenli-odeme','cayma','on-bilgilendirme','mesafeli-hizmet'];
// Hikmet creates a contract and sends it to Elif. Leaves Hikmet signed in.
async function sent(details={}){
  await demo.enter('hikmet','evsahibi');
  const {id}=await contract.start('evsahibi');
  await contract.save(id,{...answers(),...details});
  await contract.create(id,ownerApprovals);
  await contract.send(id,[{to:'kiraci',channel:'sms'}]);
  return id;
}
async function openedBy(name,id,role){
  await demo.enter(name,role);
  assert.equal(await invitation.open(id,role),null,'a known contact needs no code');
  return invitation.get(id,role);
}
const state=async id=>(await contract.get(id)).status;

const tests={
  'dates and next steps'(){
    const {endDate,dueDates,limits}=contractRules;
    assert.equal(endDate('2027-01-06',12),'2028-01-05');
    assert.equal(endDate('2027-03-01',12),'2028-02-29');
    const dates=dueDates({start:'2027-01-20',months:12,payday:5});
    assert.deepEqual([dates.length,dates[0],dates[10]],[11,'2027-02-05','2027-12-05']);
    assert.deepEqual([limits.open,limits.answer,limits.total],[7,7,21]);
    for(const list of [contractTexts.statuses,contractTexts.next])assert.ok(list && Object.keys(list).length);
  },
  'barcode'(){
    assert.equal(barcodeWidths.length,106);
    assert.equal(new Set(barcodeWidths).size,106);
    for(const widths of barcodeWidths)assert.equal([...widths].reduce((sum,width)=>sum+Number(width),0),11,widths);
    const svg=barcode('GK7Q2M9X4B1T8R5K3N','Barkod');
    // Start, 18 characters and the check value have three bars each, the stop sign has four.
    assert.equal(svg.match(/M\d+ 0h/g).length,20*3+4);
    assert.match(svg,/viewBox="0 0 253 50"/);
    assert.throws(()=>barcode('İ','Barkod'),RangeError);
  },
  async 'who can start'(){
    await refuses(contract.start('evsahibi'),'signedOut');
    await demo.enter('elif');
    await refuses(contract.start('kiraci'),'tenantCannotStart');
    await refuses(contract.start('evsahibi'),'profileNeeded');
    await demo.enter('hikmet','evsahibi');
    const {id,status,next}=await contract.start('evsahibi');
    assert.match(id,/^SID-\d{4}-\d{8}$/);
    assert.deepEqual([status,next],['draft','continue']);
    await demo.enter('elif');
    await refuses(contract.get(id),'contractGone');
  },
  async 'what a contract needs'(){
    await demo.enter('hikmet','evsahibi');
    const {id,payer}=await contract.start('evsahibi');
    assert.equal(payer,null,'nobody is chosen to pay the Hak Ediş');
    await refuses(contract.create(id,ownerApprovals),'contractMissing');
    await contract.save(id,{...answers(),payer:null});
    await refuses(contract.create(id,ownerApprovals),'payerNeeded');
    await contract.save(id,{payer:'yari',deposit:{amount:90001}});
    await refuses(contract.create(id,ownerApprovals),'depositTooHigh');
    await contract.save(id,{deposit:{months:3}});
    await refuses(contract.create(id,[]),'depositApproval');
    await refuses(contract.create(id,['depozito']),'withdrawalApproval');
    assert.equal((await contract.create(id,ownerApprovals)).next,'invite');
    await refuses(contract.save(id,{rent:1}),'contractMoved');
    await refuses(contract.send(id,[]),'inviteChannel');
    const {status,invites,parties}=await contract.send(id,[{to:'kiraci',channel:'sms'},{to:'kiraci',channel:'email'}]);
    assert.deepEqual([status,invites.length,invites[0].address,invites[1].address],['sent',2,'0500 *** ** 01','el***@ornek.com']);
    assert.match(invites[0].code,/^TRK-\w{6}$/);
    assert.equal(parties.kiraci.state,'sent');
  },
  async 'invitation, payment and document'(){
    const id=await sent();
    await refuses(contract.approveShare(id,[]),'contractMoved');
    await demo.enter('elif');
    const closed=(await contract.list('kiraci')).find(item=>item.id===id);
    assert.deepEqual([closed.opened,closed.invitedBy,closed.rent],[false,'H. A*****',undefined],'nothing is shown before the invitation is opened');
    const seen=await openedBy('elif',id,'kiraci');
    assert.deepEqual([seen.rent,seen.parties.evsahibi.name,seen.parties.evsahibi.phone,seen.invites.length],[30000,'H. A*****','0500 *** ** 02',0]);
    await invitation.approve(id,'kiraci',[]);
    assert.deepEqual([await state(id),(await contract.get(id)).next],['payment','pay']);
    const [{id:cardId}]=await card.list();
    await refuses(payment.pay(id,cardId),'contractMoved');
    await payment.approve(id,tenantApprovals);
    await demo.setFailing(true);
    await refuses(payment.pay(id,cardId),'paymentFailed');
    await demo.setFailing(false);
    assert.equal(await state(id),'payment','a refused payment keeps the contract');
    const done=await payment.pay(id,cardId);
    assert.match(done.barcode,/^GK[A-Z0-9]{16}$/);
    assert.deepEqual([done.status,done.payment.quote.firstPayment],['done',done.quote.firstPayment]);
    await refuses(payment.pay(id,cardId),'contractMoved');
    await refuses(card.remove(cardId),'cardInUse');
    const paper=await documents.get(id);
    assert.deepEqual(paper.parties.map(({name})=>name),['Hikmet Aydın','Elif Kaya']);
    assert.deepEqual([paper.deposit.total,paper.rent],[90000,30000]);
    for(const name of ['quote','payer','payment'])assert.ok(!(name in paper),name+' is not part of the document');
    const {rows,next}=await payment.list('kiraci');
    assert.ok(rows.some(row=>row.contract===id && row.first) && next.some(row=>row.contract===id));
    await demo.enter('derya');
    await refuses(documents.get(id),'contractGone');
  },
  async 'someone who is not a member'(){
    const id=await sent({parties:{kiraci:{name:'Deniz Yalın',phone:'05000000005',email:''}}});
    await member.signOut();
    assert.deepEqual(await invitation.peek(id,'kiraci'),{status:'sent',state:'sent',by:'H. A*****',opened:false,known:false});
    await refuses(invitation.get(id,'kiraci'),'contractGone');
    await refuses(invitation.peek(id,'evsahibi'),'contractGone');
    assert.equal((await invitation.open(id,'kiraci')).to,'0500 *** ** 05');
    await demo.setFailing(true);
    await refuses(invitation.confirm('111111'),'codeInvite');
    await demo.setFailing(false);
    assert.deepEqual(await invitation.confirm('123456'),{id,role:'kiraci'});
    assert.equal((await invitation.get(id,'kiraci')).rent,30000);
    await refuses(invitation.approve(id,'kiraci',[]),'signedOut');
    await demo.enter('derya');
    await refuses(invitation.approve(id,'kiraci',[]),'inviteProfile');
    await demo.enter('hikmet','kiraci');
    await refuses(invitation.approve(id,'kiraci',[]),'oneRole');
  },
  async 'corrections'(){
    const id=await sent();
    await openedBy('elif',id,'kiraci');
    await refuses(invitation.correct(id,'kiraci',{field:'commission',value:1}),'contractMoved');
    await refuses(invitation.correct(id,'kiraci',{field:'deposit',value:{months:4}}),'depositTooHigh');
    await invitation.correct(id,'kiraci',{field:'rent',value:28000});
    await refuses(invitation.approve(id,'kiraci',[]),'contractMoved');
    await refuses(contract.answerCorrection(id,true),'contractMoved');
    await demo.enter('hikmet','evsahibi');
    assert.equal((await contract.get(id)).next,'correct');
    const changed=await contract.answerCorrection(id,true);
    assert.deepEqual([changed.status,changed.rent,changed.parties.kiraci.state],['sent',28000,'sent']);
    await demo.enter('elif');
    await refuses(invitation.correct(id,'kiraci',{field:'payer',value:'evsahibi'}),'correctionToday');
    for(const field of ['payer','rent']){
      days(1.1);
      await demo.enter('elif');
      await invitation.correct(id,'kiraci',{field,value:field==='rent'?20000:'evsahibi'});
      await demo.enter('hikmet','evsahibi');
      const kept=await contract.answerCorrection(id,false);
      assert.deepEqual([kept.rent,kept.payer],[28000,'yari'],'a refused correction changes nothing');
    }
    days(1.1);
    await demo.enter('elif');
    assert.equal((await invitation.get(id,'kiraci')).corrections.left,0);
    await refuses(invitation.correct(id,'kiraci',{field:'rent',value:27000}),'correctionLimit');
  },
  async 'refused, stopped or replaced'(){
    for(const reason of ['rejected','notMine']){
      const id=await sent();
      await openedBy('elif',id,'kiraci');
      await invitation.refuse(id,'kiraci',reason);
      await demo.enter('hikmet','evsahibi');
      const {status,cancelled}=await contract.get(id);
      assert.deepEqual([status,cancelled.reason,cancelled.by],['cancelled',reason,'kiraci']);
      assert.ok((await notice.list('evsahibi')).some(item=>item.contract===id && item.key===reason));
    }
    const first=await sent(), second=await sent();
    assert.deepEqual([(await contract.get(first)).cancelled.reason,await state(second)],['replaced','sent'],'one open contract for a property');
    assert.equal((await contract.cancel(second)).cancelled.reason,'stopped');
    await refuses(contract.cancel(second),'contractMoved');
  },
  async 'time limits'(){
    const id=await sent();
    await openedBy('elif',id,'kiraci');
    days(6);
    await demo.enter('elif');
    await invitation.extend(id,'kiraci');
    await refuses(invitation.extend(id,'kiraci'),'contractMoved');
    await demo.enter('hikmet','evsahibi');
    assert.equal((await contract.get(id)).next,'extension');
    await contract.answerExtension(id,true);
    days(6);
    await demo.enter('hikmet','evsahibi');
    assert.equal(await state(id),'sent');
    days(3);
    await demo.enter('elif');
    await refuses(invitation.approve(id,'kiraci',[]),'inviteExpired');
    await demo.enter('hikmet','evsahibi');
    assert.deepEqual([await state(id),(await contract.get(id)).next],['expired','reactivate']);
    assert.equal((await contract.reactivate(id)).id,id,'the number stays');
    await contract.send(id,[{to:'kiraci',channel:'sms'}]);
    days(8);
    await demo.enter('hikmet','evsahibi');
    assert.deepEqual([await state(id),(await contract.get(id)).next],['expired','closed'],'it can be opened again only once');
    await refuses(contract.reactivate(id),'contractMoved');
  },
  async 'an Emlakçı creates the contract'(){
    await demo.enter('derya');
    const {id}=await contract.start('emlakci');
    const owner={name:'Hikmet Aydın',phone:'05000000002',email:'hikmet.aydin@ornek.com'};
    await contract.save(id,{...answers(),parties:{kiraci:elif,evsahibi:owner}});
    await refuses(contract.create(id,[]),'contractMissing');
    await contract.save(id,{commission:30001});
    await refuses(contract.create(id,[]),'commissionTooHigh');
    await contract.save(id,{commission:30000});
    await contract.create(id,[]);
    await refuses(contract.send(id,[{to:'kiraci',channel:'sms'}]),'inviteChannel');
    await contract.send(id,[{to:'kiraci',channel:'sms'},{to:'evsahibi',channel:'email'}]);
    await openedBy('hikmet',id,'evsahibi');
    await refuses(invitation.approve(id,'evsahibi',[]),'depositApprovalInvited');
    await refuses(invitation.approve(id,'evsahibi',['depozito']),'shareApproval');
    await invitation.approve(id,'evsahibi',['depozito','hak-edis-payi']);
    assert.equal(await state(id),'sent','the payment waits for everyone');
    await openedBy('elif',id,'kiraci');
    await invitation.correct(id,'kiraci',{field:'commission',value:20000});
    await demo.enter('derya');
    await contract.answerCorrection(id,true);
    await demo.enter('hikmet','evsahibi');
    assert.equal((await contract.get(id)).next,'answer','everyone approves again after a correction');
    await invitation.approve(id,'evsahibi',['depozito','hak-edis-payi']);
    await demo.enter('elif');
    await invitation.approve(id,'kiraci',[]);
    await payment.approve(id,tenantApprovals);
    const {quote}=await payment.pay(id,(await card.list())[0].id);
    assert.deepEqual([quote.commission,quote.commissionTotal],[20000,24000]);
    await demo.enter('derya');
    assert.deepEqual((await payment.commissions()).map(({net,vat,total})=>[net,vat,total]),[[20000,4000,24000]]);
  },
  async 'cards'(){
    await demo.enter('elif');
    const add=details=>card.add({holder:'Elif Kaya',number:'5555555555554444',name:'',...details});
    await refuses(add({number:'4242424242424242'}),'cardSampleOnly');
    await refuses(add({holder:'Can Demir'}),'cardOwner');
    await refuses(add({number:'4111111111111111'}),'cardKnown');
    const list=await add();
    assert.equal(list.length,2);
    assert.ok(![...saved.values()].join('').includes('5555555555554444'),'the card number is kept');
    assert.equal((await card.first(list[1].id))[0].last,'4444');
    for(const code of ['cardUnusable','cardUnusable','cardUnverified'])await refuses(add({number:'4000000000000002'}),code);
  },
  async 'properties and authority'(){
    await demo.enter('hikmet','evsahibi');
    await property.add('evsahibi',{address:newProperty,authority:'tapu'});
    await refuses(property.add('evsahibi',{address:newProperty,authority:'tapu'}),'propertyKnown');
    await demo.enter('derya');
    const owner={name:'Hikmet Aydın',phone:'05000000002',email:''};
    await property.add('emlakci',{address:portfolio,owner});
    assert.equal((await member.current()).profiles.emlakci.portfolio.at(-1).state,'asked');
    await demo.enter('hikmet','evsahibi');
    const [request]=await property.requests();
    assert.equal(request.known,true);
    await property.answer(request.agent,request.address,true);
    assert.deepEqual((await property.agents(portfolio)).map(({id})=>id),['derya']);
    await property.revoke(portfolio,'derya');
    assert.equal((await property.agents(portfolio)).length,0);
    await refuses(property.grant(portfolio,'9999999'),'agentNotMember');
    assert.deepEqual((await property.findAgents('moda')).map(({licence})=>licence),['3400127']);
    assert.equal((await property.findAgents('mo')).length,0);
  },
  async 'sample contracts'(){
    await demo.enter('hikmet','evsahibi');
    const list=await contract.list('evsahibi');
    assert.deepEqual([...new Set(list.map(({status})=>status))].sort(),['cancelled','done','ended','expired','sent']);
    for(const {status} of list)assert.ok(contractTexts.statuses[status],status);
    assert.equal((await contract.list('kiraci')).length,0,'the empty panel of a Kiracı');
    await demo.enter('derya');
    assert.equal((await contract.list('emlakci')).length,0,'the empty panel of someone who can start');
  }
};
(async()=>{
  for(const [name,test] of Object.entries(tests)){
    saved.clear();
    try{await test()}catch(error){console.error('Failed: '+name);console.error(error);process.exit(1)}
  }
  console.log(Object.keys(tests).length+' groups of contract, payment and property rules hold.');
})();
