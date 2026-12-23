'use strict';
// Words that must not appear in any served file, and the "sen" form: the site says "siz".
const fs=require('node:fs');
const path=require('node:path');
const dist=path.join(__dirname,'..','dist');
const lower=text=>text.toLocaleLowerCase('tr');

// Compared in lower case, with Turkish rules.
const phrases=[
  'kontrat','mülk sahibi','mülk sahipleri','hizmet bedeli',
  'kira alacak sigortası','alacak garanti sigortası','ferdi kaza / hayat','hayat sigortası',
  'blokeli','bloke hesap','%4,2','depozito yok','depozitosuz','olarak başla',
  'e-devlet üzerinden onay','e-devlet’te onayla','15 usd'
];
const patterns=[
  ['TL as a currency',/(?<![\p{L}_])TL(?![\p{L}\p{N}_])/u],
  ['lira sign',/₺/],
  // "Kaza Sigortası" is a product; "<Name> Sigorta" is a company. GarantiKiram Sigorta is our own.
  ['name of an insurer',/(?<!\p{L})(?!GarantiKiram )\p{Lu}\p{L}+ Sigorta(?!\p{L})/u],
  // Not the file names, which keep the words of the first version.
  ['e-Kira',/e-kira(?!-)/iu],
  ['em dash',/\u2014/],
  ['sen: verb',/\p{L}(?:(?<!(?<!\p{L})[Vv])ersin|arsın|ırsın|irsin|ursun|ürsün|diğin|dığın|duğun|düğün|tiğin|tığın)(?!\p{L})/u],
  ['sen: possessive',/(?<!\p{L})(?:[Pp]rofilini|[Rr]olünü|[Kk]iranı|[Kk]iran|[Dd]epozitonu|[Ss]özleşmeni|[Pp]ortföyünü|[Kk]iracını|[Ee]mlakçını|[Kk]iracın|[Kk]artınla|[Dd]ilersen|[Ii̇İ]stersen)(?!\p{L})/u],
  ['sen: request',/(?<![\p{L}-])(?:gör|öde|seç|incele|izle)(?=[<.,;'’ ]|$)/u]
];
function findings(text){
  const small=lower(text);
  return [...phrases.filter(phrase=>small.includes(phrase)),...patterns.filter(([,pattern])=>pattern.test(text)).map(([label])=>label)];
}

// The check itself: it has to catch what it is for and leave other words alone.
const samples=[
  ['Kira KONTRATI',true],['30.000 TL',true],['30.000TL',true],['30.000 ₺',true],['HTML, TLS, ATL',false],
  ['Örnek Sigorta ile',true],['Kira Güvence Sigortası',false],['Kiracı olarak başla',true],['E-DEVLET ÜZERİNDEN ONAY',true],['30.000,00 TRY',false],
  ['Kiranı kartınla öde',true],['Onayları takip edersin.',true],['Kiranızı kartınızla ödeyin',false],['kiranız çekilsin',false],['hata versin',false],['Adımları gör</a>',true]
];
for(const [text,expected] of samples){
  if(findings(text).length>0!==expected){console.error('The check is wrong for: '+text);process.exit(1);}
}

const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(item=>item.isDirectory()?walk(path.join(dir,item.name)):path.join(dir,item.name));
const files=walk(dist).filter(file=>/\.(html|js|css|svg|json|txt)$/.test(file));
const errors=[];
for(const file of files){
  fs.readFileSync(file,'utf8').split('\n').forEach((line,i)=>{
    for(const found of findings(line))errors.push(path.relative(dist,file)+':'+(i+1)+' '+found);
  });
}
if(errors.length){
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(files.length+' served files are free of the retired terms.');
