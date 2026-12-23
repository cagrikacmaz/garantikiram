const assert=require('node:assert/strict');
const {quote,agentFee,depositAllowed}=require('../dist/fees.js');

function check(input,expected){
  const result=quote(input);
  for(const [key,value] of Object.entries(expected))assert.equal(result[key],value,key+' '+JSON.stringify(input));
}
// The first six cases are the worked examples of the product requirements of 23.12.2026.
const cases=[
  [{rent:30000,depositMonths:3,commission:30000,payer:'kiraci'},
    {serviceNet:1200,serviceVat:240,service:1440,tenantService:1440,ownerService:0,commissionTotal:36000,firstPayment:157440,monthlyPayment:30360,ownerFirstRent:30000,ownerMonthlyRent:30000}],
  [{rent:30000,depositMonths:2,commission:30000,payer:'kiraci'},
    {service:1080,firstPayment:127080,monthlyPayment:30360,ownerFirstRent:30000,ownerMonthlyRent:30000}],
  // Without a deposit the Hak Ediş is taken on the first rent only.
  [{rent:30000,depositMonths:0,commission:30000,payer:'kiraci'},
    {deposit:0,serviceNet:300,service:360,firstPayment:66360,monthlyPayment:30360,ownerFirstRent:30000,ownerMonthlyRent:30000}],
  [{rent:30000,depositMonths:2,commission:0,payer:'evsahibi'},
    {service:1080,ownerService:1080,tenantService:0,ownerMonthlyService:360,firstPayment:90000,monthlyPayment:30000,ownerFirstRent:28920,ownerMonthlyRent:29640}],
  [{rent:30000,depositMonths:3,commission:0,payer:'yari'},
    {service:1440,ownerService:720,tenantService:720,firstPayment:120720,monthlyPayment:30180,ownerFirstRent:29280,ownerMonthlyRent:29820}],
  [{rent:33333,depositMonths:2,commission:33333,payer:'yari'},
    {service:1199.99,ownerService:599.99,tenantService:600,firstPayment:140598.60,monthlyPayment:33533,ownerFirstRent:32733.01,ownerMonthlyRent:33133}],
  // An amount that was typed in instead of a number of months.
  [{rent:25000,depositAmount:40000,payer:'kiraci'},
    {serviceNet:650,service:780,firstPayment:65780,monthlyPayment:25300}],
  // Whole kuruş: when the owner pays all of it, nothing may be left for the tenant.
  [{rent:10575,depositMonths:1,payer:'evsahibi'},
    {service:253.80,ownerService:253.80,tenantService:0,monthlyService:126.90,ownerMonthlyService:126.90,tenantMonthlyService:0,firstPayment:21150,monthlyPayment:10575,ownerFirstRent:10321.20,ownerMonthlyRent:10448.10}]
];
for(const [input,expected] of cases)check(input,expected);

// The commission never exceeds one month's rent. The deposit is between 0 and three months.
assert.deepEqual(agentFee(30000,30000),{net:30000,vat:6000,total:36000});
assert.equal(agentFee(60000,30000).total,36000);
assert.equal(agentFee(0,30000).total,0);
assert.equal(depositAllowed(90000,30000),true);
assert.equal(depositAllowed(90001,30000),false);
assert.equal(depositAllowed(0,30000),true);
assert.equal(depositAllowed(-1,30000),false);
assert.throws(()=>quote({rent:30000,depositAmount:90001,payer:'kiraci'}),RangeError);
assert.throws(()=>quote({rent:30000,depositMonths:3}),RangeError);
// There is no charge for the card payment.
assert.ok(!Object.keys(quote({rent:30000,depositMonths:3,payer:'kiraci'})).some(key=>/pos/i.test(key.replace('deposit',''))));

// For every rent the two shares add up to the fee and differ by one kuruş at most.
let count=0;
const kurus=value=>Math.round(value*100);
for(let rent=5000;rent<=100000;rent+=7)for(const depositMonths of [0,1,2,3])for(const payer of ['kiraci','evsahibi','yari']){
  const r=quote({rent,depositMonths,payer});
  for(const [total,owner,tenant] of [[r.service,r.ownerService,r.tenantService],[r.monthlyService,r.ownerMonthlyService,r.tenantMonthlyService]]){
    const [t,o,k]=[total,owner,tenant].map(kurus);
    assert.equal(o+k,t);
    if(payer==='kiraci')assert.equal(o,0);
    if(payer==='evsahibi')assert.equal(k,0);
    if(payer==='yari')assert.ok(k-o===t%2);
  }
  count++;
}
console.log(cases.length+' worked cases and '+count+' split scenarios passed');
