'use strict';
// A rental contract from the first answer to the document, and a running contract that is moved to
// GarantiKiram: who may do what, and in which order.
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
const {services}=require('../dist/services/transfers.js');
const {contract,transfer,invitation,card,payment,property,notice,member,demo}=services, documents=services.document;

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
// The same for a contract that is moved here, from either side.
const hikmet={name:'Hikmet Aydın',phone:'05000000002',email:'hikmet.aydin@ornek.com'};
const moveApprovals=['duzenli-odeme','cayma-tasima','on-bilgilendirme','mesafeli-hizmet'];
const today=()=>new Date(now+3*60*60*1000).toISOString().slice(0,10);
const paydayIn=count=>Number(new Date(now+count*24*60*60*1000+3*60*60*1000).toISOString().slice(8,10));
const moving=(role,details={})=>{
  const begun=(Number(today().slice(0,4))-2)+today().slice(4,8)+'01';
  return {
    property:contractProperty,start:begun,months:12,rent:30000,payday:paydayIn(3),renewal:'tufe',renewalDate:contractRules.renewalAfter(begun,12,today()),
    file:'eski-sozlesme.pdf',payer:'yari',party:role==='evsahibi'?elif:hikmet,...(role==='evsahibi'?{iban}:{}),...details
  };
};
async function moved(role,details){
  await demo.enter(role==='evsahibi'?'hikmet':'elif',role);
  const {id}=await transfer.start(role), saved=await transfer.save(id,moving(role,details));
  await transfer.send(id,['tasima-beyani-'+role,...(role==='evsahibi' && saved.payer!=='kiraci'?['hak-edis-payi']:[])]);
  return id;
}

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
  async 'a contract without a deposit'(){
    await demo.enter('hikmet','evsahibi');
    const {id}=await contract.start('evsahibi');
    await contract.save(id,{...answers(),deposit:{months:0}});
    // No deposit text is asked for, and none is kept.
    const created=await contract.create(id,['cekilme']);
    assert.deepEqual([created.next,created.quote.deposit,contractRules.hasDeposit(created)],['invite',0,false]);
    await contract.send(id,[{to:'kiraci',channel:'sms'}]);
    await openedBy('elif',id,'kiraci');
    await invitation.approve(id,'kiraci',[]);
    await payment.approve(id,tenantApprovals);
    const {quote:q,approvals}=await payment.pay(id,(await card.list())[0].id);
    // The first rent, and half of 1% of it with VAT. Nothing else.
    assert.deepEqual([q.deposit,q.firstPayment],[0,30180]);
    assert.ok(!approvals.some(item=>item.id==='depozito'));
    assert.equal((await documents.get(id)).deposit.total,0);
    // Someone who asks for a deposit later sends it back to the Mülk Sahibi with the text.
    const other=await sent({deposit:{months:0},property:newProperty});
    await openedBy('elif',other,'kiraci');
    await invitation.correct(other,'kiraci',{field:'rent',value:28000});
    await demo.enter('hikmet','evsahibi');
    assert.equal((await contract.answerCorrection(other,true)).quote.deposit,0);
  },
  'dates of a moved contract'(){
    const {renewalAfter,charges,addMonths}=contractRules;
    assert.equal(renewalAfter('2025-03-01',12,'2026-12-23'),'2027-03-01');
    assert.equal(renewalAfter('2025-03-01',12,'2027-03-01'),'2028-03-01','a term that ends today is over');
    assert.equal(renewalAfter('2026-08-31',6,'2026-12-23'),'2027-02-28');
    assert.equal(addMonths('2026-01-31',1),'2026-02-28');
    const plan=(payday,renewalDate,day='2026-12-23',months=12)=>charges({payday,renewalDate,months},day);
    assert.deepEqual(plan(5,'2027-03-01').dates,['2027-01-05','2027-02-05']);
    assert.deepEqual([plan(23,'2027-03-01').isToday,plan(23,'2027-03-01').first],[true,'2026-12-23']);
    assert.deepEqual([plan(24,'2027-03-01').isToday,plan(24,'2027-03-01').first],[false,'2026-12-24']);
    assert.deepEqual(plan(31,'2027-03-15','2027-02-01').dates,['2027-02-28'],'the last day of a shorter month');
    // The term of the charges, which can be a later one than the first.
    const term=(start,renewalDate)=>charges({start,payday:5,renewalDate,months:12},'2026-12-23').from;
    assert.deepEqual([term('2025-03-01','2027-03-01'),term('2026-10-15','2027-09-01')],['2026-03-01','2026-10-15']);
    // The rent is renewed before the first charge: the term after it counts.
    assert.deepEqual([plan(5,'2027-01-01').dates.length,plan(5,'2027-01-01').end],[12,'2027-12-31']);
  },
  async 'who can move a contract'(){
    await refuses(transfer.start('kiraci'),'signedOut');
    await demo.enter('derya');
    await refuses(transfer.start('emlakci'),'transferRole');
    await refuses(transfer.start('evsahibi'),'profileNeeded');
    await demo.enter('elif');
    const {id,status,next,payer,deposit}=await transfer.start('kiraci');
    assert.match(id,/^TSM-\d{4}-\d{8}$/);
    assert.deepEqual([status,next,payer,deposit.months],['draft','moveDraft',null,0]);
    await refuses(transfer.send(id,['tasima-beyani-kiraci']),'transferMissing');
    for(const field of ['property','rent','payday','start','months','renewal','renewalDate','file','payer']){
      await transfer.save(id,{...moving('kiraci'),[field]:null});
      await refuses(transfer.send(id,['tasima-beyani-kiraci']),'transferMissing');
    }
    await transfer.save(id,moving('kiraci',{renewalDate:today()}));
    await refuses(transfer.send(id,['tasima-beyani-kiraci']),'renewalDate');
    await transfer.save(id,moving('kiraci'));
    await refuses(transfer.send(id,[]),'transferDeclaration');
    // The steps of a new contract are closed for it.
    for(const step of [()=>contract.create(id,['cekilme']),()=>contract.save(id,{rent:1}),()=>contract.send(id,[])])await refuses(step(),'contractMoved');
    // The draft is kept.
    await demo.enter('elif');
    assert.deepEqual([(await contract.get(id)).rent,(await contract.get(id)).file],[30000,'eski-sozlesme.pdf']);
    const {status:open,invites}=await transfer.send(id,['tasima-beyani-kiraci']);
    assert.deepEqual([open,invites.map(({channel})=>channel)],['sent',['sms','email']],'the invitation goes both ways');
    // A Mülk Sahibi gives the account and approves the own part before it is sent.
    await demo.enter('hikmet','evsahibi');
    const own=await transfer.start('evsahibi');
    await transfer.save(own.id,moving('evsahibi',{iban:null,property:newProperty}));
    await refuses(transfer.send(own.id,['tasima-beyani-evsahibi','hak-edis-payi']),'transferMissing');
    await transfer.save(own.id,{iban});
    await refuses(transfer.send(own.id,['tasima-beyani-evsahibi']),'shareApproval');
    await transfer.save(own.id,{payer:'kiraci'});
    assert.equal((await transfer.send(own.id,['tasima-beyani-evsahibi'])).status,'sent','no share, no approval of it');
  },
  async 'a Kiracı moves the contract'(){
    const id=await moved('kiraci');
    assert.equal((await contract.get(id)).next,'waitAnswer');
    await refuses(transfer.confirm(id,(await card.list())[0].id,moveApprovals),'contractMoved');
    const seen=await openedBy('hikmet',id,'evsahibi');
    assert.deepEqual([seen.next,seen.rent,seen.file,seen.parties.kiraci.name],['answer',30000,'eski-sozlesme.pdf','E. K*****']);
    await refuses(invitation.approve(id,'evsahibi',[]),'contractMoved');
    await refuses(transfer.approve(id,'evsahibi',['hak-edis-payi'],'TR1'),'ibanInvalid');
    await refuses(transfer.approve(id,'evsahibi',[],iban),'shareApproval');
    assert.deepEqual([(await transfer.approve(id,'evsahibi',['hak-edis-payi'],iban)).next,await state(id)],['waitConfirm','payment']);
    await demo.enter('elif');
    const {next,charge,quote:q}=await contract.get(id);
    assert.deepEqual([next,charge.isToday,q.deposit,q.commission],['confirm',false,0,0]);
    assert.equal(contractTexts.next.confirm[0],'Mülk sahibiniz sözleşmenizin GarantiKiram’a taşınmasını onayladı. Kart ve ödeme onaylarınızı tamamlayarak süreci başlatın.');
    // 1% of 30.000 and VAT is 360 a month, shared by both sides.
    assert.deepEqual([q.monthlyPayment,q.ownerMonthlyRent,charge.total],[30180,29820,Math.round(charge.count*3018000)/100]);
    const [{id:cardId}]=await card.list();
    await refuses(transfer.confirm(id,cardId,moveApprovals.slice(1)),'approval');
    const before=JSON.stringify((await member.current()).progress);
    const active=await transfer.confirm(id,cardId,moveApprovals);
    assert.deepEqual([active.status,active.next],['done','active']);
    assert.match(active.barcode,/^GK[A-Z0-9]{16}$/);
    // Nothing is charged when it is approved.
    const {rows,next:coming}=await payment.list('kiraci');
    assert.ok(!rows.some(row=>row.contract===id) && coming.find(row=>row.contract===id).date===charge.first);
    assert.equal(JSON.stringify((await member.current()).progress),before,'it is not paid yet');
    await refuses(documents.get(id),'contractGone');
    await refuses(contract.cancel(id),'contractMoved');
    await demo.enter('hikmet','evsahibi');
    assert.ok((await notice.list('evsahibi')).some(item=>item.contract===id && item.key==='moveActive'));
    days(4);
    await demo.enter('elif');
    const paid=(await payment.list('kiraci')).rows.filter(row=>row.contract===id);
    assert.deepEqual([paid.length,paid[0].total,paid[0].first],[1,30180,undefined],'the first rent comes on the day of payment');
    await refuses((async()=>{const again=await transfer.start('kiraci');await transfer.save(again.id,moving('kiraci'));})(),'transferActive');
  },
  async 'a Mülk Sahibi moves the contract'(){
    const id=await moved('evsahibi',{payer:'evsahibi',payday:paydayIn(0)});
    const seen=await openedBy('elif',id,'kiraci');
    assert.deepEqual([seen.next,seen.charge.isToday,seen.quote.monthlyPayment,seen.quote.ownerMonthlyRent],['answer',true,30000,29640]);
    assert.equal((await transfer.approve(id,'kiraci',[])).next,'confirmOwn');
    const [{id:cardId}]=await card.list();
    await demo.setFailing(true);
    await refuses(transfer.confirm(id,cardId,moveApprovals),'paymentFailed');
    await demo.setFailing(false);
    assert.equal(await state(id),'payment','a refused payment keeps the request');
    await transfer.confirm(id,cardId,moveApprovals);
    // Today is the day of payment, so the first rent goes with the approval.
    const {rows}=await payment.list('kiraci');
    assert.deepEqual(rows.filter(row=>row.contract===id).map(({date,total})=>[date,total]),[[contractRules.today(),30000]]);
    await demo.enter('hikmet','evsahibi');
    assert.equal((await contract.get(id)).status,'done');
    assert.equal((await payment.list('evsahibi')).rows.find(row=>row.contract===id).total,29640);
  },
  async 'correction, refusal and no answer'(){
    const id=await moved('kiraci');
    await openedBy('hikmet',id,'evsahibi');
    await refuses(transfer.correct(id,'evsahibi',{fields:[],note:'x'}),'contractMoved');
    await transfer.correct(id,'evsahibi',{fields:['rent','payday'],note:'Kira 32.000 oldu.'});
    assert.equal((await contract.get(id)).next,'waitCorrection');
    await refuses(transfer.approve(id,'evsahibi',['hak-edis-payi'],iban),'contractMoved');
    await demo.enter('elif');
    const back=await contract.get(id);
    assert.deepEqual([back.next,back.correction.fields,back.correction.note],['moveCorrect',['rent','payday'],'Kira 32.000 oldu.']);
    await transfer.save(id,{rent:32000});
    await refuses(transfer.send(id,[]),'transferDeclaration');
    await transfer.send(id,['tasima-beyani-kiraci']);
    const again=await openedBy('hikmet',id,'evsahibi');
    assert.deepEqual([again.next,again.rent,again.correction],['answer',32000,null]);
    await refuses(transfer.refuse(id,'evsahibi',''),'contractMoved');
    await transfer.refuse(id,'evsahibi','Havale istiyorum.');
    await demo.enter('elif');
    const {status,cancelled}=await contract.get(id);
    assert.deepEqual([status,cancelled.reason,cancelled.text],['cancelled','moveRejected','Havale istiyorum.']);
    assert.equal((await notice.list('kiraci')).find(item=>item.contract===id && item.key==='moveRejected').text,'Havale istiyorum.');
    const stopped=await moved('kiraci');
    assert.equal((await contract.cancel(stopped)).cancelled.reason,'moveStopped');
    const quiet=await moved('kiraci');
    days(8);
    await demo.enter('elif');
    assert.deepEqual([await state(quiet),(await contract.get(quiet)).next],['expired','closed']);
    await refuses(contract.reactivate(quiet),'contractMoved');
    for(const key of ['moveRejected','moveStopped','ownerFirst'])assert.ok(contractTexts.transferStatuses[key] && contractTexts.closed[key] && contractTexts.notices[key],key);
  },
  async 'the request of the Mülk Sahibi comes first'(){
    const first=await moved('kiraci');
    await refuses((async()=>{const again=await transfer.start('kiraci');await transfer.save(again.id,moving('kiraci'));})(),'transferRunning');
    const second=await moved('evsahibi');
    await demo.enter('elif');
    const {status,cancelled}=await contract.get(first);
    assert.deepEqual([status,cancelled.reason],['cancelled','ownerFirst']);
    const notices=await notice.list('kiraci');
    assert.ok(notices.some(item=>item.contract===second && item.key==='moveInvited'),'the Kiracı gets the invitation instead');
    await assert.rejects(transfer.start('kiraci'),error=>error.code==='transferByOwner' && error.contract===second);
    assert.ok(messages.transferByOwner.includes('{link}'));
    // A form the Kiracı had already begun cannot be sent either.
    await demo.enter('hikmet','evsahibi');
    await contract.cancel(second);
    await demo.enter('elif');
    const {id}=await transfer.start('kiraci');
    await transfer.save(id,moving('kiraci'));
    await moved('evsahibi');
    await demo.enter('elif');
    await assert.rejects(transfer.send(id,['tasima-beyani-kiraci']),error=>error.code==='transferByOwner');
  },
  async 'a new contract and a moved one for the same home'(){
    const id=await sent();
    await demo.enter('hikmet','evsahibi');
    const {id:other}=await transfer.start('evsahibi');
    await refuses(transfer.save(other,moving('evsahibi')),'contractRunning');
    await contract.cancel(id);
    await transfer.save(other,moving('evsahibi'));
    assert.equal((await contract.get(other)).rent,30000);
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
    assert.deepEqual(paper.parties.map(({name})=>name),['Elif Kaya','Hikmet Aydın']);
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
