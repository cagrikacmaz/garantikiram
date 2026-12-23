'use strict';
// Every internal link, asset and section link in dist/ has to lead somewhere.
const fs=require('node:fs');
const path=require('node:path');
const dist=path.join(__dirname,'..','dist');
const {roles}=require('../dist/content/roles.js');
const {panels}=require('../dist/content/panels.js');
const {cookies}=require('../dist/content/cookies.js');
const {account}=require('../dist/content/account.js');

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
for(const role of Object.keys(roles)){
  for(const text of [cookies.text,...Object.values(panels).map(panel=>panel[1])]){
    for(const [,link] of text.matchAll(/href="([^"]*)"/g))check(home,link.replaceAll('{root}','./').replaceAll('{role}',role));
  }
  for(const card of account.welcome.cards)check(home,'./'+card.at(-1).replace('{role}',role));
}
for(const name of ['account','membership','profile','session','contact','presenter']){
  const text=fs.readFileSync(path.join(dist,name+'.js'),'utf8');
  for(const [,link] of text.matchAll(/'(?=[a-z-]+\/)([a-z/-]+\/(?:\?\w+=\w*)?)["'>]/g))check(home,'./'+link);
}
const script=fs.readFileSync(path.join(dist,'site.js'),'utf8');
for(const text of html.values()){
  for(const [,section] of text.matchAll(/\?bolum=([\w-]+)/g)){
    if(!script.includes(section+':'))errors.push('site.js does not know the section '+section);
    for(const role of Object.keys(roles))check(home,'./'+role+'/#'+section);
  }
}
// Each page has its own title and description, and stays out of search while this is a preview.
for(const pattern of [/<title>(.*?)<\/title>/,/<meta name="description" content="(.*?)">/]){
  const seen=new Map();
  for(const [file,text] of html){
    const value=text.match(pattern)?.[1];
    if(!value)errors.push(name(file)+': missing '+pattern);
    else if(seen.has(value))errors.push(name(file)+' and '+seen.get(value)+' share: '+value);
    else seen.set(value,name(file));
  }
}
for(const [file,text] of html)if(!text.includes('content="noindex,nofollow"'))errors.push(name(file)+': noindex is missing');

if(errors.length){
  console.error([...new Set(errors)].join('\n'));
  process.exit(1);
}
console.log(pages.length+' pages, '+checked+' internal links and assets resolve.');
