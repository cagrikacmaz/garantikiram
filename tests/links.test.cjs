'use strict';
// Every internal link, asset and section link in dist/ has to lead somewhere.
const fs=require('node:fs');
const path=require('node:path');
const dist=path.join(__dirname,'..','dist');
const {roles}=require('../dist/content/roles.js');
const {roleQuestions}=require('../dist/content/faq.js');
const {panels}=require('../dist/content/panels.js');
const {cookies}=require('../dist/content/cookies.js');
const {account}=require('../dist/content/account.js');
const {contractTexts}=require('../dist/content/contract.js');
const {config}=require('../dist/config.js');

const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(item=>item.isDirectory()?walk(path.join(dir,item.name)):path.join(dir,item.name));
const pages=walk(dist).filter(file=>file.endsWith('.html'));
const name=file=>'/'+path.relative(dist,file).replace(/\\/g,'/').replace(/index\.html$/,'');
const errors=[];
const html=new Map(pages.map(file=>[file,fs.readFileSync(file,'utf8')]));
const idsOf=text=>new Set([...text.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]));
const ids=new Map([...html].map(([file,text])=>[file,idsOf(text)]));
let checked=0;

function check(from,link){
  if(/^(https?:|mailto:|tel:|data:)/.test(link))return;
  checked++;
  const fail=reason=>errors.push(name(from)+' -> '+link+': '+reason);
  if(link.startsWith('/'))return fail('absolute path, breaks under a sub-path');
  const [address,hash]=link.split('#');
  const [target]=address.split('?');
  let file=target?path.resolve(path.dirname(from),target):from;
  if(target && (target.endsWith('/') || target==='.'))file=path.join(file,'index.html');
  if(!file.startsWith(dist))return fail('leaves the site');
  if(!fs.existsSync(file) || fs.statSync(file).isDirectory())return fail('no such file');
  if(hash && !ids.get(file)?.has(hash))return fail('no element with this id');
}

for(const [file,text] of html){
  for(const [,link] of text.matchAll(/\s(?:href|src)="([^"]*)"/g))check(file,link);
  for(const [,controls] of text.matchAll(/\s(?:for|aria-controls|aria-labelledby|aria-describedby)="([^"]+)"/g)){
    for(const control of controls.split(' ')){
      // The panel heading is written when a panel opens.
      if(control!=='dialog-title' && !ids.get(file).has(control))errors.push(name(file)+': missing id '+control);
    }
  }
  for(const [,panel] of text.matchAll(/data-panel="([^"]+)"/g))if(!panels[panel])errors.push(name(file)+': missing panel '+panel);
  const all=[...text.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  if(new Set(all).size!==all.length)errors.push(name(file)+': repeated id');
}
// Links that the scripts write: panel texts, the cards of the welcome page, the next pages of the
// account area and the section carried to the role pages.
const home=path.join(dist,'index.html');
for(const {address:role} of Object.values(roles)){
  for(const text of [cookies.text,...Object.values(panels).map(panel=>panel[1])]){
    for(const [,link] of text.matchAll(/href="([^"]*)"/g))check(home,link.replaceAll('{root}','./').replaceAll('{role}',role));
  }
  for(const card of account.welcome.cards)check(home,'./'+card.at(-1).replace('{role}',role));
}
for(const name of ['account','membership','profile','session','contact','presenter','panel','contract-parts','contract-form','contract-status','invitation','payment','card','property','document']){
  const text=fs.readFileSync(path.join(dist,name+'.js'),'utf8');
  for(const [,link] of text.matchAll(/'(?=[a-z-]+\/)([a-z/-]+\/(?:\?\w+=\w*)?)["'>]/g))check(home,'./'+link);
}
// The next steps of a contract and the sections of the panel.
for(const [,,page] of Object.values(contractTexts.next))check(home,'./'+page);
const knownSection=(from,text)=>{
  for(const [,section] of text.matchAll(/hesabim\/\?bolum=([\w-]+)/g))if(!contractTexts.menu[section])errors.push(from+': the panel has no section '+section);
};
for(const [file,text] of html)knownSection(name(file),text);
for(const file of fs.readdirSync(dist).filter(file=>file.endsWith('.js')))knownSection(file,fs.readFileSync(path.join(dist,file),'utf8'));
const script=fs.readFileSync(path.join(dist,'site.js'),'utf8');
for(const text of html.values()){
  for(const [,section] of text.matchAll(/(?<!hesabim\/)\?bolum=([\w-]+)/g)){
    if(!script.includes(section+':'))errors.push('site.js does not know the section '+section);
    for(const {address} of Object.values(roles))check(home,'./'+address+'/#'+section);
  }
}
// Each page has its own title and description.
for(const pattern of [/<title>(.*?)<\/title>/,/<meta name="description" content="(.*?)">/]){
  const seen=new Map();
  for(const [file,text] of html){
    const value=text.match(pattern)?.[1];
    if(!value)errors.push(name(file)+': missing '+pattern);
    else if(seen.has(value))errors.push(name(file)+' and '+seen.get(value)+' share: '+value);
    else seen.set(value,name(file));
  }
}
// Phones: the join bar is on the pages that inform and nowhere else, closed until the script opens it,
// and the calculator links reach the calculator.
const informing=/^\/(?:|nasil-calisir\/|sss\/|rehber\/.*|(?:kiraci|emlakci|mulksahibi)\/)$/;
for(const [file,text] of html){
  const page=name(file), bar=text.match(/<div class="join-bar" id="join-bar" inert>[\s\S]*?<\/div>/)?.[0];
  if(Boolean(bar)!==informing.test(page))errors.push(page+(bar?': has a join bar':': no join bar'));
  const role=Object.values(roles).find(({address})=>page==='/'+address+'/');
  if(bar && !bar.includes('>'+(role||page==='/' && roles.kiraci||{join:'Üye Olun'}).join+'</a>'))errors.push(page+': wrong label in the join bar');
  if(role && [...text.matchAll(/href="#hesapla"/g)].length!==2)errors.push(page+': two links should reach the calculator');
}
// The questions of a role are the same on the landing, on the page of the role and in the full list.
const listOf=text=>[...text.matchAll(/<details><summary>(.*?)<\/summary><p>(.*?)<\/p><\/details>/g)].map(([,question,answer])=>question.replace(/<small>.*?<\/small>/,'').replace(/<\/?span>/g,'')+' '+answer);
const pageOf=folder=>html.get(path.join(dist,folder,'index.html'));
const fullList=listOf(pageOf('sss'));
if(new Set(fullList).size!==fullList.length)errors.push('/sss/: a question is there twice');
for(const [id,{address}] of Object.entries(roles)){
  const own=listOf(pageOf(address).match(/<h2>Merak Ettikleriniz<\/h2>[\s\S]*?<\/section>/)[0]);
  const landing=listOf(pageOf('').match(new RegExp('data-questions="'+id+'"[^>]*>(.*?)</div>'))[1]);
  if(own.length!==roleQuestions[id].length || own.join()!==landing.join())errors.push('/'+address+'/: other questions than on the landing');
  if(own.some(item=>!fullList.includes(item)))errors.push('/'+address+'/: a question is missing from /sss/');
}
// A role that was renamed: the old page only sends visitors on, and nothing leads to it.
const forwards=new Map(Object.entries(roles).filter(([id,{address}])=>id!==address).map(([id,{address}])=>['/'+id+'/','/'+address+'/']));
for(const [from,to] of forwards){
  const text=pageOf(from), target='..'+to;
  if(!text.includes("location.replace('"+target+"'+location.search+location.hash)") || !text.includes('content="0;url='+target+'"'))errors.push(from+': does not lead to '+to);
  for(const [file,other] of html)if(new RegExp('(?:href="[^"]*|[?&](?:tur|rol)=)'+from.slice(1,-1)).test(other))errors.push(name(file)+': still leads to '+from);
}
// What search engines and shared links see.
const {siteUrl,searchEngines}=config;
const listed=[...fs.readFileSync(path.join(dist,'sitemap.xml'),'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
if(!/^https:\/\/.+\/$/.test(siteUrl))errors.push('config.js: siteUrl has to start with https:// and end with a slash');
for(const address of listed)if(![...html.keys()].some(file=>siteUrl+name(file).slice(1)===address))errors.push('sitemap.xml: no page at '+address);
if(!listed.length || new Set(listed).size!==listed.length)errors.push('sitemap.xml: empty or repeated addresses');
for(const [file,text] of html){
  const address=siteUrl+(forwards.get(name(file))||name(file)).slice(1), inMap=!forwards.has(name(file)) && listed.includes(address), fail=reason=>errors.push(name(file)+': '+reason);
  const robots=text.match(/<meta name="robots" content="(.*?)">/)?.[1];
  if(robots!==(searchEngines && inMap?'index,follow':'noindex,nofollow'))fail('robots is '+robots);
  if(!text.includes('<link rel="canonical" href="'+address+'">'))fail('wrong canonical address');
  if(!text.includes('<meta property="og:url" content="'+address+'">'))fail('wrong share address');
  const image=text.match(/<meta property="og:image" content="(.*?)">/)?.[1]||'';
  if(!image.startsWith(siteUrl) || !fs.existsSync(path.join(dist,image.slice(siteUrl.length))))fail('no share image');
  const data=text.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1];
  if(!inMap || file===home)continue;
  const graph=JSON.parse(data||'{}')['@graph']||[], kinds=graph.map(item=>item['@type']);
  const wanted=['BreadcrumbList',...(/^\/rehber\/./.test(name(file))?['Article']:name(file)==='/sss/'?['FAQPage']:[])];
  if(kinds.join()!==wanted.join())fail('structured data is '+kinds.join());
  if(graph[0]?.itemListElement.at(-1).item!==address)fail('the last breadcrumb is not this page');
  if(name(file)==='/sss/' && graph[1]?.mainEntity.length!==[...text.matchAll(/<summary>/g)].length)fail('questions and structured data differ');
}

if(errors.length){
  console.error([...new Set(errors)].join('\n'));
  process.exit(1);
}
console.log(pages.length+' pages, '+checked+' internal links and assets resolve.');
