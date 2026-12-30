'use strict';
// Words that must not appear in any served file, and the "sen" form: the site says "siz".
const fs=require('node:fs');
const path=require('node:path');
const dist=path.join(__dirname,'..','dist');
const lower=text=>text.toLocaleLowerCase('tr');

// Compared in lower case, with Turkish rules.
const phrases=[
  'kontrat',
  'kira alacak sigortası','alacak garanti sigortası','ferdi kaza / hayat','hayat sigortası',
  'blokeli','bloke hesap','%4,2','olarak başla','15 usd',
  // Dropped with the requirements of 23.12.2026.
  '%1,2','pos işlem','pos komisyon','banka komisyon','banka işlem komisyon','kart komisyon',
  'e-devlet ile','e-devlet üzerinden','e-devlet’te onayla','e-devlet’te kayıtlı',
  // The insurance site is at garantikiramsigorta.com.
  'sigorta.com.tr'
];
// The role is called Mülk Sahibi, in every form. Compared in lower case too.
const oldRole=/(?<!\p{L})ev(?:\s|&nbsp;)+sah[iı][bp]/u;
const patterns=[
  // 30.000 TL: the currency is TL, and kuruş are written only when there are any.
  ['TRY as a currency',/(?<![\p{L}_])TRY(?![\p{L}\p{N}_])/u],
  ['kuruş of a whole amount',/\d,00(?!\d)/],
  ['lira sign',/₺/],
  ['Emlakçı in lower case',/(?<!\p{L})emlakçı/u],
  ['Hak Ediş in lower case',/(?<!\p{L})hak ediş/u],
  // Buttons and links say it politely: Üye Olun, Gönderin.
  ['old label of a button',/[>'“](?:Hemen [Bb]aşla|Üye [Oo]l|Giriş [Yy]ap|Gönder|Doğrula|Ödemeyi [Oo]nayla)[<'”]/u],
  // "Kaza Sigortası" is a product; "<Name> Sigorta" is a company. GarantiKiram Sigorta is our own.
  ['name of an insurer',/(?<!\p{L})(?!GarantiKiram )\p{Lu}\p{L}+ Sigorta(?!\p{L})/u],
  // Not the file names, which keep the words of the first version.
  ['e-Kira',/e-kira(?!-)/iu],
  ['em dash',/\u2014/],
  // Hak Ediş is two words, with every ending and in the names used in the code.
  ['old spelling of Hak Ediş',/haked[iİ][şs]/iu],
  // The service of GarantiKiram is cancelled, the rental contract does not end with it.
  ['old name of the status',/Sona erdi(?!\p{L})/u],
  ['Kira Güvence is included',/Kira Güvence[^.<|]*isteğe bağlı|isteğe bağlı[^.<|]*Kira Güvence/iu],
  ['sen: verb',/\p{L}(?:(?<!(?<!\p{L})[Vv])ersin|arsın|ırsın|irsin|ursun|ürsün|diğin|dığın|duğun|düğün|tiğin|tığın)(?!\p{L})/u],
  ['sen: possessive',/(?<!\p{L})(?:[Pp]rofilini(?! oluşturur)|[Rr]olünü|[Kk]iranı|[Kk]iran|[Dd]epozitonu|[Ss]özleşmeni|[Pp]ortföyünü|[Kk]iracını|[Ee]mlakçını|[Kk]iracın|[Kk]artınla|[Dd]ilersen|[Ii̇İ]stersen)(?!\p{L})/u],
  ['sen: request',/(?<![\p{L}-])(?:gör|öde|seç|incele|izle)(?=[<.,;'’ ]|$)/u]
];
// The worked example of the Kiracı page waits for the client and keeps the old way of writing amounts.
const waiting=['aylık kira 30.000,00 TRY, depozito 2 kira','30.000,00 kira + 300,00 Hak Ediş + 60,00 KDV = 30.360,00 TRY'];
function findings(line){
  const text=waiting.reduce((rest,words)=>rest.replaceAll(words,''),line);
  const small=lower(text);
  return [...phrases.filter(phrase=>small.includes(phrase)),...(oldRole.test(small)?['old name of the Mülk Sahibi']:[]),...patterns.filter(([,pattern])=>pattern.test(text)).map(([label])=>label)];
}

// The check itself: it has to catch what it is for and leave other words alone.
const samples=[
  ['Kira KONTRATI',true],['30.000 TL',false],['60,50 TL',false],['30.000 TRY',true],['30.000,00 TL',true],['30.000 ₺',true],['HTML, ENTRY, RETRY_1',false],
  ['Emlakçınız hazırlar',false],['varsa emlakçı komisyonu',true],['data-role="emlakci"',false],['>Üye ol</a>',true],['>Üye Olun</a>',false],['<title>Üye Ol | GarantiKiram',false],['“Ödemeyi Onayla” butonu',true],['>Doğrulama kodu<',false],['GarantiKiramsigorta.com.tr',true],['garantikiramsigorta.com’da',false],
  ['Örnek Sigorta ile',true],['Kira Güvence Sigortası',false],['Kiracı olarak başla',true],['E-DEVLET ÜZERİNDEN ONAY',true],
  ['GarantiKiram Hakedişini',true],['HAKEDİŞ',true],['GarantiKiram Hak Edişini',false],['Hak Ediş payınız',false],['hak ediş payınız',true],['Banka işlem komisyonu (%3)',true],
  ['Durum: Sona erdi',true],['sözleşme sona erdiğinde',false],['Sözleşmeyi e-Devlet’te mi onaylıyoruz?',false],
  ['Kira Güvence Sigortası, isteğe bağlı',true],['Kira Güvence pakete dahildir. DASK isteğe bağlıdır.',false],['Depozito yok',false],
  ['Kiranı kartınla öde',true],['Onayları takip edersin.',true],['Kiranızı kartınızla ödeyin',false],['kiranız çekilsin',false],['hata versin',false],['Adımları gör</a>',true],['Profilini oluştur',true],['Mülk Sahibi profilini oluşturur',false],
  ['Ev Sahibi onayladı',true],['Ev Sahibiyim',true],['EV SAHİBİNİN',true],['ev sahibinize',true],['Ev sahipleri için',true],['Ev Sahiplerinin',true],
  ['Mülk Sahibi onayladı',false],['MÜLK SAHİBİNİN',false],['mülk sahibinize',false],['Mülk sahipleri için',false],['Evinizi ekleyin',false],['Kiracınız zaten evde mi?',false],['data-role="evsahibi"',false]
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
