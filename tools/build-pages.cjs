'use strict';
// Writes the HTML pages in dist/ from templates/, dist/content/ and dist/config.js. Usage:
//   node tools/build-pages.cjs          write the pages and sitemap.xml
//   node tools/build-pages.cjs --check  fail when a page on disk differs from its source
const fs=require('node:fs');
const path=require('node:path');
const base=path.join(__dirname,'..');
const {config}=require('../dist/config.js');
const {quote}=require('../dist/fees.js');
const {money,percent}=require('../dist/format.js');
const {roles}=require('../dist/content/roles.js');
const {faq,roleQuestions}=require('../dist/content/faq.js');
const {guide}=require('../dist/content/guide.js');
const {legal}=require('../dist/content/legal.js');
const {cookies}=require('../dist/content/cookies.js');
const accountPages=require('./account-pages.cjs');

const read=file=>fs.readFileSync(path.join(base,file),'utf8').replace(/\r\n/g,'\n');
const template=name=>read('templates/'+name+'.html').replace(/\n$/,'');
const attr=text=>text.replace(/&/g,'&amp;').replace(/"/g,'&quot;');
const icon=id=>'<svg class="ic" aria-hidden="true"><use href="#'+id+'"/></svg>';
const roleIds=Object.keys(roles);
const pathOf=id=>roles[id].address;
// The presenter tools switch the timeout off, so a presentation is not interrupted.
const timeout=config.flags.sessionTimeout && !config.flags.demoHelpers;

// Values the texts refer to in braces. One example is used across the site.
const example={rent:30000,depositMonths:2,commission:30000};
const tenant=quote({...example,payer:'kiraci'});
const owner=quote({...example,commission:0,payer:'evsahibi'});
const values={
  none:money(0),
  serviceRate:percent(config.rates.service),
  kdv:percent(config.rates.vat),
  rent:money(tenant.rent),
  deposit:money(tenant.deposit),
  depositAndRent:money(tenant.deposit+tenant.rent),
  commission:money(tenant.commission),
  commissionVat:money(tenant.commissionVat),
  commissionTotal:money(tenant.commissionTotal),
  serviceNet:money(tenant.serviceNet),
  serviceVat:money(tenant.serviceVat),
  service:money(tenant.tenantService),
  firstPayment:money(tenant.firstPayment),
  monthlyNet:money(tenant.monthlyServiceNet),
  monthlyVat:money(tenant.monthlyServiceVat),
  monthlyPayment:money(tenant.monthlyPayment),
  ownerMonthlyService:money(-owner.ownerMonthlyService),
  ownerMonthlyRent:money(owner.ownerMonthlyRent)
};
// What reaches the Mülk Sahibi, by who pays the Hak Ediş.
for(const payer of ['kiraci','yari','evsahibi']){
  const q=quote({...example,commission:0,payer});
  Object.assign(values,{['cut_'+payer]:money(q.ownerMonthlyService),['net_'+payer]:money(q.ownerMonthlyRent),['first_'+payer]:money(q.deposit+q.ownerFirstRent)});
}
// {name} is the value as it is, {name#} leaves out the currency.
const fill=text=>text.replace(/\{(\w+)(#?)\}/g,(_,key,bare)=>{
  if(!(key in values))throw new Error('Unknown value in text: '+key);
  return bare?values[key].replace(/\s*TRY$/,''):values[key];
});

// For search engines: the same texts without markup, as JSON-LD.
const plain=text=>fill(text).replace(/<[^>]+>/g,'');
const publisher={'@type':'Organization',name:'GarantiKiram',url:config.siteUrl};
const addressOf=folder=>config.siteUrl+(folder?folder+'/':'');
const breadcrumbs=(folder,title,between=[])=>({
  '@type':'BreadcrumbList',
  itemListElement:[['GarantiKiram',''],...between,[title,folder+'/']].map(([name,to],i)=>({'@type':'ListItem',position:i+1,name,item:config.siteUrl+to}))
});
const structured=items=>items.length?'  <script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':items}).replace(/</g,'\\u003c')+'</script>\n':'';

// alt: empty where the picture only repeats the banner or decorates a link.
const banner=(root,id,extra='',alt=config.roles[id].bannerAlt)=>'<img src="'+root+config.roles[id].banner+'" alt="'+attr(alt)+'"'+extra+'>';
// Words of an answer that lead somewhere once config.js has the address.
const linked=(text,[words,name]=[])=>config[name]?text.replace(words,'<a href="'+attr(config[name])+'" target="_blank" rel="noopener noreferrer">'+words+'</a>'):text;
// role: who the question is for, where the page does not say it.
const accordions=(items,named)=>items.map(({q,a,role,link})=>'<details><summary>'+(named && role?'<span>'+fill(q)+'<small>'+roles[role].name+' için</small></span>':fill(q))+'</summary><p>'+linked(fill(a),link)+'</p></details>').join('');
const anchor=text=>plain(text).toLocaleLowerCase('tr').replace(/[çğıöşü]/g,c=>'cgiosu'['çğıöşü'.indexOf(c)]).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const sections=items=>items.map(([title,text])=>'\n      <h2 id="'+anchor(title)+'">'+fill(title)+'</h2><p>'+fill(text)+'</p>').join('');
const contents=(name,items)=>'<div class="contents" role="navigation" aria-label="'+name+'"><strong>'+name+'</strong>'+items.map(([title])=>'<a href="#'+anchor(title)+'">'+fill(title)+'</a>').join('')+'</div>';
const articleCard=(root,item,feature)=>'<a class="article'+(feature?' feature':'')+'" href="'+root+'rehber/'+item.slug+'/"><picture><img loading="lazy" alt="" width="1440" height="810" src="'+root+'assets/'+item.image+'.webp"></picture><span>'+item.type+'</span><strong>'+fill(item.title)+'</strong>'+(feature?'<small>'+fill(item.description)+'</small>':'')+'</a>';

// The landing's section below the badges: what changes for this role, next to its example cards.
const sample=([,,symbol,title,rows,result],extra='')=>'<div class="sample"'+extra+'><div class="sample-title">'+icon(symbol)+'<strong>'+title+'</strong><small>Örnek</small></div>'+rows.map(([key,value])=>'<div class="spec"><span>'+key+'</span><b>'+fill(value)+'</b></div>').join('')+'<div class="stamp">'+icon('tick')+result+'</div></div>';
function aboutRole(id,shown){
  const {about,steps}=roles[id], [,,symbol,title,,result]=steps[about.before];
  return '\n    <div class="about" data-about="'+id+'"'+(shown?'':' hidden')+'>'+
    '<div><h2>'+about.lead+'</h2><ul>'+about.points.map(([name,text])=>'<li><i>'+icon(name)+'</i><p>'+text+'</p></li>').join('')+'</ul></div>'+
    '<div class="example-bg"><div class="about-cards"><div class="about-before">'+icon(symbol)+'<span><strong>'+title+'</strong><small>'+result+'</small></span>'+icon('tick')+'</div>'+sample(steps[about.step])+'</div></div></div>';
}

// Role pages: the four steps. Each step stands next to its own example card and the cards pile up
// like papers while the page scrolls.
const step=(entry,i)=>'<li class="step"><div class="step-text"><i>'+(i+1)+'</i><h3>'+entry[0]+'</h3><p>'+entry[1]+'</p></div>'+sample(entry,' style="--at:'+(i+1)+'"')+'</li>';

// Role pages: small drawings for the topics. They repeat what the text says, so readers skip them.
const line=(name,value='')=>'<div class="spec"><span>'+name+'</span><b>'+(value?fill(value):icon('tick'))+'</b></div>';
const arts={
  cards:()=>'<div class="pay-card back"></div><div class="pay-card"><i></i><span>•••• 4242</span></div>',
  lines:()=>'<div class="art-paper">'+['Kira','Depozito','Emlakçı komisyonu','GarantiKiram Hak Edişi'].map(name=>line(name)).join('')+'<em>Ödemeyi Onayla</em></div>',
  whole:()=>'<div class="art-sum"><span>Hesabınıza geçen<small>Örnek</small></span><strong>{commissionTotal}</strong><u><s></s></u><div class="spec"><span>GarantiKiram Hak Edişi</span><b>{none}</b></div></div>',
  places:()=>'<div class="art-paper">'+[['Taşınmaz','Kadıköy / İstanbul'],['Kiralama yetkisi','Onaylandı'],['Kira sözleşmesi','Taraflar onayladı'],['Komisyon','{commissionTotal}']].map(row=>line(...row)).join('')+'</div>',
  retries:()=>'<div class="art-days">'+[1,2,3].map(day=>'<div><span>'+day+'. gün</span><i>'+icon('card')+'</i><i>'+icon('card')+'</i></div>').join('')+'<div class="both">'+icon('bell')+'<span>Mülk Sahibi</span><span>Kiracı</span></div></div>',
  shares:()=>'<div class="art-parts"><div><b>Mülk Sahibi</b></div><div><b>Mülk Sahibi</b><s>Kiracı</s></div><div><s>Kiracı</s></div></div>',
  deposit:()=>'<div class="art-sum"><span>Hesabınıza geçen<small>Örnek</small></span><strong>{deposit}</strong><div class="spec"><span>Açıklama</span><b>depozito</b></div></div>',
  umbrella:root=>'<img loading="lazy" src="'+root+'assets/kira-alacak-sigortasi-nedir.webp" width="1440" height="810" alt="">',
  handover:root=>'<img loading="lazy" src="'+root+config.roles.evsahibi.banner+'" width="1800" height="1200" alt="">',
  door:root=>'<img loading="lazy" src="'+root+config.roles.kiraci.banner+'" width="1536" height="1024" alt="">'
};
const photos=['umbrella','handover','door'];
const topic=root=>({id,title,text,art,size,dark,plain:bare})=>'<section class="topic'+(dark?' dark':'')+(bare?' bare':'')+(photos.includes(art)?' with-photo':'')+'" style="--size:'+size+'"'+(id?' id="'+id+'"':'')+'>'+
  (art?'<div class="art art-'+art+'" aria-hidden="true">'+fill(arts[art](root))+'</div>':'')+
  '<div class="topic-text"><h2>'+title+'</h2>'+text.map(words=>'<p>'+words+'</p>').join('')+'</div></section>';

function home(root){
  const first=roleIds[0], role=roles[first];
  // One image per file: roles that share a picture share the element.
  const files=new Map();
  for(const id of roleIds){
    const file=config.roles[id].banner;
    files.set(file,[...(files.get(file)||[]),id]);
  }
  return {
    content:'pages/home',
    page:'home',
    title:'GarantiKiram | Güvenli Kira, Kolay Yaşam',
    description:'Kiracı depozitoyu, komisyonu ve kirayı kredi kartıyla öder, kira her ay Mülk Sahibinin hesabına geçer. Kiracı, Emlakçı ve Mülk Sahibi aynı dijital kira sözleşmesinde buluşur.',
    preload:[...files.keys()],
    banners:[...files.values()].map(ids=>banner(root,ids[0],' data-banner="'+ids.join(' ')+'"'+(ids.includes(first)?' class="shown" fetchpriority="high"':''))).join(''),
    roleTabs:roleIds.map(id=>'        <button type="button" data-role="'+id+'" aria-pressed="'+(id===first)+'">'+icon(roles[id].icon)+roles[id].tab+'</button>\n').join(''),
    heroTitle:role.title[0]+'<br><span>'+role.title[1]+'</span>',
    heroStory:role.story,
    join:role.join,
    about:roleIds.map(id=>aboutRole(id,id===first)).join(''),
    questionsIcon:icon(role.icon),
    questionsRole:role.name+' için',
    questions:roleIds.map(id=>'<div class="accordions" data-questions="'+id+'"'+(id===first?'':' hidden')+'>'+accordions(roleQuestions[id])+'</div>').join('')
  };
}

// The worked example. The last row of a table with a sum stands out.
function exampleTable({head,rows,sum}){
  const cells=head.slice(1).map(fill);
  return '<table class="'+(cells.length>1?'data-table':'sum-table')+'"><thead><tr>'+head.map(name=>'<th scope="col">'+name+'</th>').join('')+'</tr></thead><tbody>'+
    rows.map(([name,...amounts],i)=>'<tr'+(sum && i===rows.length-1?' class="sum"':'')+'><th scope="row">'+fill(name)+'</th>'+amounts.map((amount,j)=>'<td data-label="'+cells[j]+'">'+fill(amount)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
}

function rolePage(id){
  const role=roles[id];
  return root=>{
    const field=(label,control,extra='')=>'          <div class="field"'+extra+'>'+label+control+'</div>\n';
    const amount=(name,label,value)=>field('<label for="'+name+'">'+label+'</label>','<div class="money"><input type="text" inputmode="numeric" id="'+name+'" value="'+value+'" maxlength="11" autocomplete="off" aria-describedby="'+name+'-error"><span>TRY</span></div><p class="field-error" id="'+name+'-error" hidden></p>');
    const choice=(name,label,options)=>field('<label for="'+name+'">'+label+'</label>','<select id="'+name+'">'+options.map(([value,text])=>'<option value="'+value+'"'+(value===options.selected?' selected':'')+'>'+text+'</option>').join('')+'</select>');
    const deposits=[['0','Depozito yok'],['1','1 kira'],['2','2 kira'],['3','3 kira'],['other','Diğer']];
    deposits.selected=String(example.depositMonths);
    const payers=[['kiraci','Kiracı'],['evsahibi','Mülk Sahibi'],['yari','%50 - %50']];
    let fields=amount('rent','Aylık kira','30.000');
    if(id!=='emlakci')fields+=choice('deposit','Depozito',deposits)+amount('deposit-amount','Depozito tutarı','').replace('class="field"','class="field" id="deposit-other" hidden')+choice('payer','GarantiKiram Hak Edişini kim ödeyecek?',payers);
    if(id==='kiraci')fields+='          <label class="checkline field"><span>Emlakçı var</span><input role="switch" type="checkbox" id="broker" checked></label>\n';
    if(id!=='evsahibi')fields+=amount('commission','Emlakçı komisyonu, KDV hariç','30.000').replace('class="field"','class="field" id="commission-line"').replace('<p class="field-error"','<small id="commission-hint">En fazla 1 aylık kira; daha düşük girilebilir.</small><p class="field-error"');
    return {
      content:'pages/role',
      page:'role',
      role:id,
      title:role.page.title,
      description:role.page.description,
      preload:[config.roles[id].banner],
      scripts:['fees.js','content/messages.js'],
      banner:banner(root,id,' class="shown" fetchpriority="high"'),
      roleTabs:roleIds.map(other=>'        <a href="'+root+pathOf(other)+'/"'+(other===id?' aria-current="page"':'')+'>'+icon(roles[other].icon)+roles[other].name+'</a>\n').join(''),
      heading:role.page.heading,
      intro:role.page.intro,
      join:role.join,
      steps:role.steps.map(step).join(''),
      topics:role.topics.map(topic(root)).join(''),
      closingPhoto:banner(root,id,' loading="lazy"',''),
      exampleWide:role.example.head.length>2?' wide':'',
      exampleTitle:role.example.title,
      exampleText:fill(role.example.text),
      exampleTable:exampleTable(role.example),
      exampleAfter:role.example.after.map(line=>'        <p>'+fill(line)+'</p>\n').join(''),
      feeFields:fields,
      questions:accordions(roleQuestions[id]),
      articles:guide.filter(item=>item.roles.includes(id)).map(item=>articleCard(root,item)).join(''),
      joinTitle:role.title.join(' ')
    };
  };
}

const how=root=>({
  content:'pages/how',
  page:'how',
  title:'Nasıl çalışır? | GarantiKiram',
  description:'Kiracı, Emlakçı ya da Mülk Sahibi: rolünüzü seçin, GarantiKiram’ın adımlarını ve ücretlerini kendi açınızdan görün.',
  roleCards:roleIds.map(id=>'<a class="role-card" data-role-card href="'+root+pathOf(id)+'/"><picture>'+banner(root,id,'','')+'</picture><strong>'+roles[id].name+' için</strong><span>'+roles[id].card+'</span>'+icon('ileri')+'</a>').join('')
});

const guideIndex=root=>({
  content:'pages/guide',
  page:'guide',
  title:'Kira rehberi | GarantiKiram',
  description:'Kirayı kredi kartıyla ödeme, dijital kira sözleşmesi, depozito, Kira Güvence Sigortası ve emlakçı komisyonu hakkında kısa yazılar.',
  feature:articleCard(root,guide[0],true),
  articles:guide.slice(1).map(item=>articleCard(root,item)).join('')
});

const article=item=>root=>({
  content:'pages/article',
  page:'article',
  title:fill(item.title)+' | Kira rehberi',
  description:fill(item.description),
  type:item.type,
  crumbs:[['Kira rehberi','rehber/']],
  shareType:'article',
  about:address=>({
    '@type':'Article',
    headline:fill(item.title),
    description:fill(item.description),
    image:config.siteUrl+'assets/'+item.image+'.webp',
    inLanguage:'tr',
    mainEntityOfPage:address,
    author:publisher,
    publisher
  }),
  heading:fill(item.title),
  image:item.image,
  lead:fill(item.description),
  contents:contents('Bu yazıda',item.sections),
  example:item.example?sample(roles[item.example[0]].steps[item.example[1]]):'',
  sections:sections(item.sections),
  linkText:item.link[0],
  linkHref:item.link[1],
  others:[1,2,3].map(step=>articleCard(root,guide[(guide.indexOf(item)+step)%guide.length])).join('')
});

const questions=()=>({
  content:'pages/faq',
  about:()=>({
    '@type':'FAQPage',
    inLanguage:'tr',
    mainEntity:faq.flatMap(([,items])=>items).map(({q,a})=>({'@type':'Question',name:plain(q),acceptedAnswer:{'@type':'Answer',text:plain(a)}}))
  }),
  page:'faq',
  title:'Sıkça sorulan sorular | GarantiKiram',
  description:'Kira sözleşmesi, kredi kartıyla kira ödemesi, GarantiKiram Hak Edişi, depozito, sigorta ve emlakçı komisyonu hakkında sorular ve yanıtlar.',
  pageScripts:['faq.js'],
  topics:faq.map(([title],i)=>'<button type="button" data-topic="'+(i+1)+'" aria-pressed="false">'+title+'</button>').join(''),
  groups:faq.map(([title,items],i)=>'<section class="faq" data-group="'+(i+1)+'"><h2>'+title+'</h2><div class="accordions">'+accordions(items,true)+'</div></section>').join('')
});

const legalPage=item=>()=>({
  content:'pages/legal',
  page:'legal',
  title:item.title+' | GarantiKiram',
  description:item.description,
  heading:item.title,
  note:item.note,
  contents:contents('Bu metinde',item.sections),
  sections:(item.intro?'<p>'+item.intro+'</p>':'')+sections(item.sections)
});

const pages=[
  ['',home],
  ['nasil-calisir',how],
  ...roleIds.map(id=>[pathOf(id),rolePage(id)]),
  ['rehber',guideIndex],
  ...guide.map(item=>['rehber/'+item.slug,article(item)]),
  ['sss',questions],
  ...Object.entries(legal).map(([slug,item])=>[slug,legalPage(item)]),
  ...accountPages({roles,roleIds,icon,attr})
];

const barPages=['home','how','role','guide','article','faq'];
function render(folder,build){
  // Every link is relative, so the site works under any path.
  const root=folder?'../'.repeat(folder.split('/').length):'./';
  const page=build(root);
  const onRole=page.page==='role';
  const current=on=>on?' aria-current="page"':'';
  const address=addressOf(folder), title=page.title.split(' | ')[0];
  const vars={
    root,
    presenter:'',
    // Phones: the way to membership stays at hand on the pages that inform.
    joinBar:barPages.includes(page.page)?template('partials/join-bar').replace('{{barText}}',page.join||'Üye Ol').replace('{{barFees}}',onRole?'\n  <a class="btn outline" id="join-bar-fees" href="#hesapla"><svg class="ic" aria-hidden="true"><use href="#hesap"/></svg><span>Hesapla</span></a>':'').replaceAll('{{root}}',root)+'\n':'',
    shareType:'website',
    ...page,
    description:attr(page.description),
    siteUrl:config.siteUrl,
    address,
    shareTitle:attr(folder?title:page.title),
    robots:config.searchEngines && !page.unlisted?'index,follow':'noindex,nofollow',
    structured:structured(page.unlisted || !folder?[]:[breadcrumbs(folder,title,page.crumbs),...(page.about?[page.about(address)]:[])]),
    bodyRole:page.role?' data-role="'+page.role+'"':'',
    preload:(page.preload||[]).map(file=>'  <link rel="preload" as="image" href="'+root+file+'">\n').join(''),
    scripts:['config.js','format.js','rules.js','content/roles.js',...(page.scripts||[]),'content/panels.js','content/cookies.js','services/demo-data.js','services/mock.js',...(page.services||[]),'site.js',...(page.pageScripts||[]),...(timeout?['session.js']:[])].map(file=>'  <script src="'+root+file+'" defer></script>\n').join(''),
    navHow:onRole?'#nasil-calisir':root+'nasil-calisir/',
    navFees:onRole?'#ucretler':root+'nasil-calisir/?bolum=ucretler',
    currentHow:current(page.page==='how'),
    currentGuide:current(page.page==='guide'||page.page==='article'),
    currentFaq:current(page.page==='faq'),
    support:config.supportPhone?'    <p>Danışma Hattı: <a href="tel:'+config.supportPhone.replace(/[^\d+]/g,'')+'">'+config.supportPhone+'</a></p>\n':'',
    cookieText:cookies.text.replaceAll('{root}',root),
    cookieAccept:cookies.accept,
    cookieReject:cookies.reject,
    cookieManage:cookies.manage
  };
  const expand=text=>text
    .replace(/\{\{> ([\w-]+)\}\}/g,(_,name)=>expand(template('partials/'+name)))
    .replace(/\{\{(\w+)\}\}/g,(_,key)=>{
      if(key==='content')return expand(template(page.content));
      if(vars[key]===undefined)throw new Error('Missing value '+key+' for /'+folder);
      return vars[key];
    });
  return expand(template('layout'))+'\n';
}

// The page a role had before it was renamed. It sends the visitor on, with the query and the section.
const renamed=roleIds.filter(id=>pathOf(id)!==id);
const forward=id=>{
  const {name,page:{title,description}}=roles[id];
  const vars={name,title:attr(title),description:attr(description),siteUrl:config.siteUrl,address:addressOf(pathOf(id)),target:'../'+pathOf(id)+'/'};
  return template('renamed').replace(/\{\{(\w+)\}\}/g,(_,key)=>vars[key])+'\n';
};

const sitemap=()=>'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
  pages.filter(([,build])=>!build('').unlisted).map(([folder])=>'  <url><loc>'+addressOf(folder)+'</loc></url>\n').join('')+'</urlset>\n';

const checking=process.argv.includes('--check');
const stale=[];
for(const [file,text] of [...pages.map(([folder,build])=>[path.join('dist',folder,'index.html'),render(folder,build)]),...renamed.map(id=>[path.join('dist',id,'index.html'),forward(id)]),[path.join('dist','sitemap.xml'),sitemap()]]){
  const current=fs.existsSync(path.join(base,file))?read(file):null;
  if(current===text)continue;
  if(checking){stale.push(file);continue;}
  fs.mkdirSync(path.dirname(path.join(base,file)),{recursive:true});
  fs.writeFileSync(path.join(base,file),text);
}
if(stale.length){
  console.error('Out of date, run node tools/build-pages.cjs:\n  '+stale.join('\n  '));
  process.exit(1);
}
console.log(pages.length+renamed.length+(checking?' pages match their sources':' pages built'));
