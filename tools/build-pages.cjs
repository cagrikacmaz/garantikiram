'use strict';
// Writes the HTML pages in dist/ from templates/. Usage:
//   node tools/build-pages.cjs          write the pages
//   node tools/build-pages.cjs --check  fail when a page on disk differs from its template
const fs=require('node:fs');
const path=require('node:path');
const base=path.join(__dirname,'..');
const read=file=>fs.readFileSync(path.join(base,file),'utf8').replace(/\r\n/g,'\n');
const template=name=>read('templates/'+name+'.html').replace(/\n$/,'');

const pages=[
  {out:'index.html',content:'pages/home'}
];

function render(page){
  const parts={content:()=>template(page.content)};
  return template('layout').replace(/\{\{> ([\w-]+)\}\}/g,(_,name)=>parts[name]?parts[name]():template('partials/'+name))+'\n';
}

const checking=process.argv.includes('--check');
const stale=[];
for(const page of pages){
  const file=path.join('dist',page.out);
  const html=render(page);
  const current=fs.existsSync(path.join(base,file))?read(file):null;
  if(current===html)continue;
  if(checking){stale.push(file);continue;}
  fs.mkdirSync(path.dirname(path.join(base,file)),{recursive:true});
  fs.writeFileSync(path.join(base,file),html);
}
if(stale.length){
  console.error('Out of date, run node tools/build-pages.cjs:\n  '+stale.join('\n  '));
  process.exit(1);
}
console.log(pages.length+(checking?' pages match their templates':' pages built'));
