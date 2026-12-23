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
const {faq}=require('../dist/content/faq.js');
const {guide}=require('../dist/content/guide.js');
const {legal}=require('../dist/content/legal.js');
const {cookies}=require('../dist/content/cookies.js');
const accountPages=require('./account-pages.cjs');

const read=file=>fs.readFileSync(path.join(base,file),'utf8').replace(/\r\n/g,'\n');
const template=name=>read('templates/'+name+'.html').replace(/\n$/,'');
const attr=text=>text.replace(/&/g,'&amp;').replace(/"/g,'&quot;');
const icon=id=>'<svg class="ic" aria-hidden="true"><use href="#'+id+'"/></svg>';
const roleIds=Object.keys(roles);
// The presenter tools switch the timeout off, so a presentation is not interrupted.
const timeout=config.flags.sessionTimeout && !config.flags.demoHelpers;

// Values the texts refer to in braces. One example is used across the site.
const example={rent:30000,depositMonths:3,commission:30000};
const tenant=quote({...example,payer:'kiraci'});
const owner=quote({...example,commission:0,payer:'evsahibi'});
const values={
  hakedis:percent(config.rates.service),
  kdv:percent(config.rates.vat),
  pos:percent(config.rates.pos),
  rent:money(tenant.rent),
  deposit:money(tenant.deposit),
  depositAndRent:money(tenant.deposit+tenant.rent),
  commission:money(tenant.commission),
  commissionVat:money(tenant.commissionVat),
  commissionTotal:money(tenant.commissionTotal),
  service:money(tenant.tenantService),
  posAmount:money(tenant.pos),
  serviceAndPos:money(tenant.tenantService+tenant.pos),
  firstPayment:money(tenant.firstPayment),
  monthlyExtra:money(tenant.monthlyPayment-tenant.rent),
  monthlyPayment:money(tenant.monthlyPayment),
  ownerMonthlyService:money(-owner.ownerMonthlyService),
  ownerMonthlyRent:money(owner.ownerMonthlyRent)
};
const fill=text=>text.replace(/\{(\w+)\}/g,(_,key)=>{
  if(!(key in values))throw new Error('Unknown value in text: '+key);
  return values[key];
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

const banner=(root,id,extra='')=>{
  const role=config.roles[id];
  return '<img src="'+root+role.banner+'" alt="'+attr(role.bannerAlt)+'"'+extra+'>';
};
const accordions=(items,open)=>items.map(([q,a],i)=>'<details'+(open&&i===0?' open':'')+'><summary>'+fill(q)+'</summary><p>'+fill(a)+'</p></details>').join('');
const sections=items=>items.map(([title,text])=>'\n      <h2>'+fill(title)+'</h2><p>'+fill(text)+'</p>').join('');
const articleCard=(root,item)=>'<a class="article" href="'+root+'rehber/'+item.slug+'/"><picture><img loading="lazy" alt="" width="880" height="495" src="'+root+'assets/'+item.image+'.webp"></picture><span>'+item.type+'</span><strong>'+fill(item.title)+'</strong></a>';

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
    description:'Kiracı depozitoyu, komisyonu ve kirayı kredi kartıyla öder, kira her ay Ev Sahibinin hesabına geçer. Ev Sahibi, Kiracı ve Emlakçı aynı dijital kira sözleşmesinde buluşur.',
    preload:[...files.keys()],
    banners:[...files.values()].map(ids=>banner(root,ids[0],' data-banner="'+ids.join(' ')+'"'+(ids.includes(first)?' class="shown" fetchpriority="high"':''))).join(''),
    roleTabs:roleIds.map(id=>'        <button type="button" data-role="'+id+'" aria-pressed="'+(id===first)+'">'+icon(roles[id].icon)+roles[id].tab+'</button>\n').join(''),
    heroTitle:role.title[0]+'<br><span>'+role.title[1]+'</span>',
    heroStory:role.story,
    aboutLines:role.about.map(line=>'<li>'+icon('tick')+'<span>'+line+'</span></li>').join('')+'<li class="guarantee">'+icon('shield')+'<span><strong>Güvence</strong>'+role.guarantee+'</span></li>',
    aboutMore:role.more
  };
}

function rolePage(id){
  const role=roles[id];
  return root=>{
    const field=(label,control,extra='')=>'          <div class="field"'+extra+'>'+label+control+'</div>\n';
    const amount=(name,label,value)=>field('<label for="'+name+'">'+label+'</label>','<div class="money"><input type="text" inputmode="numeric" id="'+name+'" value="'+value+'" maxlength="11" autocomplete="off" aria-describedby="'+name+'-error"><span>TRY</span></div><p class="field-error" id="'+name+'-error" hidden></p>');
    const choice=(name,label,options)=>field('<label for="'+name+'">'+label+'</label>','<select id="'+name+'">'+options.map(([value,text])=>'<option value="'+value+'"'+(value===options.selected?' selected':'')+'>'+text+'</option>').join('')+'</select>');
    const deposits=[['1','1 kira'],['2','2 kira'],['3','3 kira'],['other','Diğer']];
    deposits.selected='3';
    const payers=[['kiraci','Kiracı'],['evsahibi','Ev Sahibi'],['yari','%50 - %50']];
    let fields=amount('rent','Aylık kira','30.000');
    if(id!=='emlakci')fields+=choice('deposit','Depozito',deposits)+amount('deposit-amount','Depozito tutarı','').replace('class="field"','class="field" id="deposit-other" hidden')+choice('payer','GarantiKiram Hakedişini kim ödeyecek?',payers);
    if(id==='kiraci')fields+='          <label class="checkline field"><span>Emlakçı var</span><input role="switch" type="checkbox" id="broker" checked></label>\n';
    if(id!=='evsahibi')fields+=amount('commission','Emlakçı komisyonu, KDV hariç','30.000').replace('class="field"','class="field" id="commission-line"').replace('<p class="field-error"','<small id="commission-hint">En fazla 1 aylık kira; daha düşük girilebilir.</small><p class="field-error"');
    const side=roleIds.find(other=>config.roles[other].banner!==config.roles[id].banner)||id;
    return {
      content:'pages/role',
      page:'role',
      role:id,
      title:role.page.title,
      description:role.page.description,
      preload:[config.roles[id].banner],
      scripts:['fees.js','content/messages.js'],
      banner:banner(root,id,' class="shown" fetchpriority="high"'),
      roleTabs:roleIds.map(other=>'        <a href="'+root+other+'/"'+(other===id?' aria-current="page"':'')+'>'+icon(roles[other].icon)+roles[other].name+'</a>\n').join(''),
      heading:role.page.heading,
      intro:role.page.intro,
      steps:role.steps.map(([text],i)=>'<li class="step"><button type="button" aria-controls="sample-'+i+'" aria-pressed="'+(i===0)+'"><i>'+(i+1)+'</i><span>'+text+'</span></button></li>').join(''),
      samples:role.steps.map(([,symbol,title,rows,result],i)=>'<div class="sample" id="sample-'+i+'"'+(i?' hidden':'')+'><div class="sample-title">'+icon(symbol)+'<strong>'+title+'</strong><small>Örnek</small></div>'+rows.map(([key,value])=>'<div class="spec"><span>'+key+'</span><b>'+fill(value)+'</b></div>').join('')+'<div class="stamp">'+icon('tick')+result+'</div></div>').join(''),
      benefits:role.benefits.map(text=>'<li>'+icon('tick')+text+'</li>').join(''),
      guarantees:accordions(role.guarantees,true),
      // Policies are for the owner and the tenant only.
      insuranceLink:id==='emlakci'?'':'        <button class="text-link" data-insurance>Sigorta sitesine geçin</button>\n',
      sideImage:config.roles[side].banner,
      sideAlt:attr(config.roles[side].bannerAlt),
      feeFigure:fill(role.fee.figure),
      feeLines:role.fee.lines.map(line=>'<li>'+fill(line)+'</li>').join(''),
      feeFields:fields,
      feeNote:id==='emlakci'?'Değerler örnek amaçlıdır. Komisyon, faturanız doğrulanınca hesabınıza aktarılır.':'Değerler örnek amaçlıdır; kesin tutarlar ödeme ön bilgilendirme formunda gösterilir.',
      questions:accordions(faq.flatMap(([,items])=>items).filter(item=>item.roles.includes(id)).map(item=>[item.q,item.a])),
      joinTitle:role.join[0],
      joinText:role.join[1]
    };
  };
}

const how=root=>({
  content:'pages/how',
  page:'how',
  title:'Nasıl çalışır? | GarantiKiram',
  description:'Kiracı, Emlakçı ya da Ev Sahibi: rolünüzü seçin, GarantiKiram’ın adımlarını, güvencelerini ve ücretlerini kendi açınızdan görün.',
  roleCards:roleIds.map(id=>'<a class="role-card" data-role-card href="'+root+id+'/">'+icon(roles[id].icon)+'<strong>'+roles[id].name+' için</strong><span>'+roles[id].card+'</span>'+icon('ileri')+'</a>').join('')
});

const guideIndex=root=>({
  content:'pages/guide',
  page:'guide',
  title:'Kira rehberi | GarantiKiram',
  description:'Kirayı kredi kartıyla ödeme, dijital kira sözleşmesi, depozito, Kira Güvence Sigortası ve emlakçı komisyonu hakkında kısa yazılar.',
  articles:guide.map(item=>articleCard(root,item)).join('')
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
  description:'Kira sözleşmesi, kredi kartıyla kira ödemesi, GarantiKiram Hakedişi, depozito, sigorta ve emlakçı komisyonu hakkında sorular ve yanıtlar.',
  pageScripts:['faq.js'],
  topics:faq.map(([title],i)=>'<button type="button" data-topic="'+(i+1)+'" aria-pressed="false">'+title+'</button>').join(''),
  groups:faq.map(([title,items],i)=>'<section class="faq" data-group="'+(i+1)+'"><h2>'+title+'</h2><div class="accordions">'+accordions(items.map(item=>[item.q,item.a]))+'</div></section>').join('')
});

const legalPage=item=>()=>({
  content:'pages/legal',
  page:'legal',
  title:item.title+' | GarantiKiram',
  description:item.description,
  heading:item.title,
  note:item.note,
  sections:(item.intro?'<p>'+item.intro+'</p>':'')+sections(item.sections)
});

const pages=[
  ['',home],
  ['nasil-calisir',how],
  ...roleIds.map(id=>[id,rolePage(id)]),
  ['rehber',guideIndex],
  ...guide.map(item=>['rehber/'+item.slug,article(item)]),
  ['sss',questions],
  ...Object.entries(legal).map(([slug,item])=>[slug,legalPage(item)]),
  ...accountPages({roles,roleIds,icon,attr})
];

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
    navCover:onRole?'#guvenceler':root+'nasil-calisir/?bolum=guvenceler',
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

const sitemap=()=>'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
  pages.filter(([,build])=>!build('').unlisted).map(([folder])=>'  <url><loc>'+addressOf(folder)+'</loc></url>\n').join('')+'</urlset>\n';

const checking=process.argv.includes('--check');
const stale=[];
for(const [file,text] of [...pages.map(([folder,build])=>[path.join('dist',folder,'index.html'),render(folder,build)]),[path.join('dist','sitemap.xml'),sitemap()]]){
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
console.log(pages.length+(checking?' pages match their sources':' pages built'));
