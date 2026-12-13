const assert=require('node:assert/strict');
const {quote}=require('../dist/fees.js');
const base={rent:30000,deposit:2,payer:'both',premiumPayer:'0',insurance:false,broker:false,commission:30000};
function check(role,settings={}){return quote({...base,role,...settings});}
assert.equal(check(0).total,29820);
assert.equal(check(0).rows.at(-1)[1],357480);
assert.equal(check(0,{insurance:true}).rows.at(-1)[1],342360);
assert.equal(check(1).total,90540);
assert.equal(check(1,{broker:true}).total,126540);
assert.equal(check(1,{broker:true,insurance:true,premiumPayer:'both'}).total,134100);
assert.equal(check(2).total,36000);
assert.equal(check(2,{commission:60000}).total,36000);
assert.equal(check(2,{commission:0}).total,0);
let count=0;
for(const deposit of [0,1,2,3])for(const payer of ['0','1','both'])
for(const premiumPayer of ['0','1','both'])for(const broker of [true,false])
for(const insurance of [true,false])for(const rent of [30_000,15_499,850,100_000,30_749]){
  const cfg={rent,deposit,payer,premiumPayer,broker,insurance};
  const owner=check(0,cfg), renter=check(1,cfg);
  const expense=renter.total+renter.rows.at(-1)[1]*11-owner.rows.at(-1)[1];
  const expected=rent*(deposit+.012*(12+deposit)+(insurance?.504:0))+(broker?Math.min(rent,30000)*1.2:0);
  assert.ok(Math.abs(expense-expected)<.14);
  count++;
}
console.log(count+' scenarios and 9 sample calculations passed');
