const assert=require('node:assert/strict');
const {quote,agentFee,depositAllowed}=require('../dist/fees.js');

function check(input,expected){
  const result=quote(input);
  for(const [key,value] of Object.entries(expected))assert.equal(result[key],value,key+' '+JSON.stringify(input));
}
// The first case is the worked example of the product requirements.
const cases=[
  [{rent:30000,depositMonths:3,commission:30000,payer:'kiraci'},
    {serviceNet:1440,serviceVat:288,service:1728,tenantService:1728,ownerService:0,commissionTotal:36000,beforePos:157728,pos:4731.84,firstPayment:162459.84,monthlyPayment:31344.96,ownerFirstRent:30000,ownerMonthlyRent:30000}],
  [{rent:30000,depositMonths:3,payer:'evsahibi'},
    {ownerService:1728,tenantService:0,ownerMonthlyService:432,firstPayment:123600,monthlyPayment:30900,ownerFirstRent:28272,ownerMonthlyRent:29568}],
  [{rent:15499,depositMonths:2,payer:'yari'},
    {service:669.55,ownerService:334.77,tenantService:334.78,monthlyService:223.19,ownerMonthlyService:111.59,tenantMonthlyService:111.60,firstPayment:48236.73,monthlyPayment:16078.92,ownerFirstRent:15164.23,ownerMonthlyRent:15387.41}],
  [{rent:30749,depositMonths:1,commission:20000,payer:'yari'},
    {commissionTotal:24000,service:885.58,ownerService:442.79,tenantService:442.79,ownerMonthlyService:221.39,tenantMonthlyService:221.40,firstPayment:88519.01,monthlyPayment:31899.51}],
  [{rent:25000,depositAmount:40000,payer:'kiraci'},
    {service:936,firstPayment:67914.08,monthlyPayment:26120.80}],
  // Whole kuruş: when the owner pays all of it, nothing may be left for the tenant.
  [{rent:10500,depositMonths:1,payer:'evsahibi'},
    {service:302.40,ownerService:302.40,tenantService:0,monthlyService:151.20,ownerMonthlyService:151.20,tenantMonthlyService:0,firstPayment:21630,monthlyPayment:10815,ownerFirstRent:10197.60,ownerMonthlyRent:10348.80}]
];
for(const [input,expected] of cases)check(input,expected);

// The commission never exceeds one month's rent. The deposit is between 0 and three months.
assert.deepEqual(agentFee(30000,30000),{net:30000,vat:6000,total:36000});
assert.equal(agentFee(60000,30000).total,36000);
assert.equal(agentFee(0,30000).total,0);
assert.equal(depositAllowed(90000,30000),true);
assert.equal(depositAllowed(90001,30000),false);
assert.equal(depositAllowed(0,30000),false);
assert.throws(()=>quote({rent:30000,depositAmount:90001,payer:'kiraci'}),RangeError);
assert.throws(()=>quote({rent:30000,depositMonths:3}),RangeError);

// For every rent the two shares add up to the fee and differ by one kuruş at most.
let count=0;
const kurus=value=>Math.round(value*100);
for(let rent=5000;rent<=100000;rent+=7)for(const depositMonths of [1,2,3])for(const payer of ['kiraci','evsahibi','yari']){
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
