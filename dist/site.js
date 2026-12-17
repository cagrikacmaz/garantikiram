'use strict';
const $ = (sel, ctx=document) => ctx.querySelector(sel);
const $$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));
const icon = id => '<svg class="ic" aria-hidden="true"><use href="#'+id+'"/></svg>';
const tr = new Intl.NumberFormat('tr-TR', {maximumFractionDigits:2});
const tl = n => tr.format(n || 0) + ' ₺';
const numberOf = input => Number(input.value.replace(/[^0-9]/g,''));
const specs = lines => lines.map(([key,val]) => '<div class="spec"><span>'+key+'</span><b>'+(typeof val === 'number' ? tl(val) : val)+'</b></div>').join('');
const reveal = node => {
  node.classList.remove('update');
  void node.offsetWidth;
  node.classList.add('update');
};

const roles = [
  {
    name:'Ev sahibi', icon:'ev', description:'Kira sözleşmesi ve tahsilat takibi',
    title:['Kira gelirinizi','güvenceye alın.'],
    story:'Sözleşmenizi dijitalde hazırlayın. Kiracınız kredi kartıyla ödesin, kiranız her ay hesabınıza geçsin. Dilerseniz kira alacağınızı sigortalayın.',
    steps:[
      ['Evinizi doğrulayın','Ev sahibi profilinizi oluşturun. Kimliğiniz Kimlik Paylaşım Sistemi, mülk bilgileriniz Tapu ve Kadastro Genel Müdürlüğü üzerinden doğrulanır.',
        'ev','Konut bilgileri',[['Taşınmaz','Daire'],['İlçe','Kadıköy, İstanbul'],['Kullanım','Konut']],'Tapu bilgileri doğrulandı'],
      ['Sözleşmeyi hazırlayın','Kira bedeli, depozito ve ödeme gününü belirleyin. Kiracınıza davet gönderin. İkiniz de koşulları kontrol ederek e-Devlet üzerinden onaylayın.',
        'page','e-Kira sözleşmesi',[['Aylık kira',30000],['Depozito',60000],['Ödeme günü','Her ayın 5’i']],'Taraflar onayladı'],
      ['Kira ödemelerini takip edin','Kiracınızın kredi kartıyla yaptığı ödemeleri ve kesintileri panelinizde görün. Kira ödenmezse isteğe bağlı Alacak Garanti Sigortası, poliçe koşullarına göre devreye girebilir.',
        'card','Kira tahsilatı',[['Kira bedeli',30000],['Hizmet bedeli payınız','−180 ₺'],['Hesabınıza geçen',29820]],'Tahsilat tamamlandı']
    ]
  },
  {
    name:'Kiracı', icon:'anahtar', description:'Davet, depozito ve kredi kartıyla ödeme',
    title:['Kiranızı kredi','kartınızla ödeyin.'],
    story:'Sözleşmenizi dijitalde onaylayın. Depozitonuz adınıza blokeli hesapta kalsın, kiranız her ay kredi kartınızdan rahatça ödensin.',
    steps:[
      ['Davetinizi inceleyin','Kimliğinizi doğruladıktan sonra ev sahibi veya emlakçıdan gelen daveti açın. Mülk ve ödeme bilgilerini kontrol edin.',
        'anahtar','Kiralama daveti',[['Konut','Kadıköy, İstanbul'],['Süre','12 ay'],['Aylık kira',30000]],'Davet alındı'],
      ['Koşulları onaylayın','Dilerseniz düzeltme isteyin. Anlaştığınızda e-Devlet üzerinden onay verin. Depozitonuz Garanti BBVA’da adınıza açılan blokeli hesapta tutulur.',
        'page','Sözleşme özeti',[['Depozito',60000],['Ödeme günü','Her ayın 5’i'],['Hizmet bedeli','Yarı yarıya']],'Sözleşme onaylandı'],
      ['Ödemeyi planlayın','İlk kira, depozito ve varsa emlakçı komisyonunu kredi kartıyla ödeyin. Sonraki aylarda kiranız seçtiğiniz günde kredi kartınızdan çekilir.',
        'card','İlk ödeme',[['Kira ve depozito',90000],['Hizmet bedeli payınız',540],['Toplam',90540]],'Otomatik ödeme planlandı']
    ]
  },
  {
    name:'Emlakçı', icon:'canta', description:'Portföy, sözleşme ve komisyon takibi',
    title:['Kiralama süreci','tek panelde.'],
    story:'Kira sözleşmesini hazırlayın, tarafları davet edin ve onayları takip edin. GarantiKiram, emlakçı komisyonunuzdan pay almaz.',
    steps:[
      ['Ofisinizi doğrulayın','Şirket bilgilerinizi girin. Yetki belgeniz Taşınmaz Ticareti Bilgi Sistemi üzerinden kontrol edilir. Ev sahibinden kiralama yetkisi alın.',
        'canta','Ofis profili',[['Şirket kaydı','Doğrulandı'],['Yetki belgesi','Geçerli'],['Kiralama yetkisi','Onaylandı']],'Portföy kullanıma hazır'],
      ['Tarafları davet edin','Ev sahibinin yetkisiyle sözleşme taslağını hazırlayın. Ev sahibi ve kiracıyı davet ederek koşulları onaylarına sunun.',
        'page','Kiralama dosyası',[['Konut','Kadıköy, İstanbul'],['Ev sahibi','Onayladı'],['Kiracı','Onayladı']],'Sözleşme tamamlandı'],
      ['Komisyonunuzu takip edin','Fatura doğrulandıktan sonra komisyonunuz KDV dahil hesabınıza aktarılır. GarantiKiram, komisyonunuzdan pay almaz.',
        'card','Komisyon özeti',[['Komisyon',30000],['KDV',6000],['Toplam',36000]],'Fatura doğrulandı']
    ]
  }
];
// 0 owner, 1 tenant, 2 agent. The page opens for the tenant, who is also listed first.
const roleOrder=[1,0,2];
let role=1;
const menu = $('#nav');
const burger = $('.burger');
function menuState(open){
  menu.classList.toggle('open',open);
  burger.setAttribute('aria-expanded',String(open));
  burger.setAttribute('aria-label',open?'Menüyü kapat':'Menüyü aç');
  $('use',burger).setAttribute('href',open?'#close':'#menu');
}
burger.onclick = () => menuState(!menu.classList.contains('open'));
document.addEventListener('click',e=>{if(!burger.contains(e.target))menuState(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && menu.classList.contains('open')){menuState(false);burger.focus()}
});
matchMedia('(max-width:1010px)').addEventListener('change',()=>menuState(false));
const sectionWatch=new IntersectionObserver(items=>{
  for(const item of items){
    const a=$('a[href="#'+item.target.id+'"]',menu);
    if(item.isIntersecting)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
},{rootMargin:'-24% 0px -65% 0px'});
$$('a',menu).forEach(a=>sectionWatch.observe($(a.hash)));
for(const group of $$('.switcher[data-roles]')){
  group.innerHTML=roleOrder.map(i=>'<button data-role="'+i+'">'+roles[i].name+'</button>').join('');
}
$$('[data-role]').forEach(b=>b.onclick=()=>setRole(+b.dataset.role));
function setRole(id){
  const changed=role!==id;
  role=id;
  const data=roles[id];
  $$('[data-role]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.role===id)));
  if(changed){
    $('h1').innerHTML=data.title[0]+'<br><span>'+data.title[1]+'</span>';
    $('#story p').textContent=data.story;
    reveal($('#story'));
  }
  $('#steps').innerHTML=data.steps.map(([label,body],j)=>
    '<div class="step"><button aria-controls="step-'+j+'" aria-expanded="false"><i>'+(j+1)+'</i>'+label+'</button><p id="step-'+j+'" hidden>'+body+'</p></div>'
  ).join('');
  $$('.step button').forEach((b,j)=>b.onclick=()=>showStep(j));
  $('#start-steps').textContent=data.name+' olarak başla';
  showStep(0);
  updateQuote();
}
function showStep(id){
  $$('.step').forEach((s,j)=>{
    $('button',s).setAttribute('aria-expanded',String(j===id));
    $('p',s).hidden=id!==j;
  });
  const [,,symbol,title,rows,result]=roles[role].steps[id];
  const pane=$('#sample');
  pane.innerHTML='<div class="sample-title">'+icon(symbol)+'<strong>'+title+'</strong><small>Örnek</small></div>'+specs(rows)+'<div class="stamp">'+icon('tick')+result+'</div>';
  reveal(pane);
}
$('#cover-list').addEventListener('toggle',e=>{
  if(e.target.open)$$('#cover-list details').forEach(d=>{if(d!==e.target)d.open=false});
},true);

const rent=$('#rent'), commission=$('#commission');
let customCommission=false;
function formatMoney(input){
  const caret=input.selectionStart;
  const digits=input.value.slice(0,caret).replace(/\D/g,'').length;
  const amount=numberOf(input);
  input.value=amount?tr.format(amount):'';
  let at=0,count=0;
  while(count<digits && at<input.value.length){if(/\d/.test(input.value[at]))count++;at++}
  input.setSelectionRange(at,at);
}
function updateQuote(){
  const amount=numberOf(rent);
  const insured=$('#insurance').checked;
  const brokerage=$('#broker').checked;
  $$('[data-for]').forEach(x=>x.hidden=!x.dataset.for.includes(role));
  $('#premium-line').hidden=!insured;
  $('#commission-line').hidden=!(role===2 || (role===1 && brokerage));
  $('#error').hidden=amount>0;
  rent.setAttribute('aria-invalid',String(amount<=0));
  const over=numberOf(commission)>amount;
  $('#limit').textContent=over?'Hesaplamada en fazla '+tl(amount)+' dikkate alındı.':'En fazla bir aylık kira tutarıdır.';
  $('#limit').classList.toggle('alert',over);
  const result=quote({role,rent:amount,deposit:+$('#deposit').value,payer:$('#payer').value,insurance:insured,premiumPayer:$('#premium').value,broker:brokerage,commission:numberOf(commission)});
  $('#result').innerHTML=amount ? '<div>'+result.title+'</div><strong>'+tl(result.total)+'</strong>'+specs(result.rows) : '<div>Sonucu görmek için aylık kirayı girin.</div>';
  $('#rate-note').textContent=role===2?'Örnek hesaplama. Komisyon için %20 KDV varsayılmıştır. Fatura doğrulamasından sonra ödeme yapılır.':'Örnek hesaplama. Kira ve depozito için %1 hizmet bedeli ve bu bedel üzerinden %20 KDV esas alınır. Banka komisyonu hariçtir. Kesin tutarlar ödeme öncesinde gösterilir.';
}
$('#fees').oninput=e=>{
  if(e.target===rent || e.target===commission)formatMoney(e.target);
  if(e.target===commission)customCommission=true;
  if(e.target===rent && !customCommission)commission.value=rent.value;
  updateQuote();
};
$('#fees').onsubmit=e=>{e.preventDefault(); if(!numberOf(rent))rent.focus();else $('.receipt').scrollIntoView({block:'center'})};
setRole(role);

// Information and reading panels
const dialog=$('#dialog'), body=$('.dialog-body');
let focusOnClose;
function openPanel(label,title,html) {
  if(!dialog.open)focusOnClose=document.activeElement;
  body.innerHTML='<p class="intro">'+label+'</p><h2 id="dialog-title" tabindex="-1">'+title+'</h2>'+html;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  $('#dialog-title').focus({preventScroll:true});
}
function closePanel(){
  dialog.close();
  if(focusOnClose?.isConnected)focusOnClose.focus({preventScroll:true});
}
$('#dismiss').onclick=closePanel;
dialog.addEventListener('click',e=>{if(e.target===dialog)closePanel()});
dialog.addEventListener('click',e=>{if(e.target.closest('a[href^="#"]'))closePanel()});
const priceLink='<a href="#ucretler" class="btn">Ücret Hesapla</a>';
const info={
  about:['GarantiKiram hakkında','<p>Garanti Kiram Elektronik Ticaret Hizmetleri A.Ş., konut kiralarken ev sahibi, kiracı ve emlakçının aynı sözleşme üzerinde çalışmasını sağlar.</p><h3>Sözleşme ve ödeme</h3><p>Taraflar koşulları çevrim içi inceler. Sözleşme onayı e-Devlet üzerinden, kartla ödemeler ve depozito işlemleri Garanti BBVA altyapısıyla yürür.</p><h3>Sigorta seçenekleri</h3><p>Ev sahipleri ve kiracılar, Ray Sigorta ile sunulan güvenceleri ihtiyaçlarına göre değerlendirebilir.</p><a class="btn" href="#nasil-calisir">İşlem adımlarını incele</a>'],
  data:['Gizlilik ve çerezler','<p>Bu arayüzü örnek hesaplarla deneyebilirsiniz. Kimlik, iletişim, şifre veya ödeme bilgisi istenmez.</p><h3>Girdiğiniz tutarlar</h3><p>Hesaplamalar tarayıcınızda yapılır. Girdiğiniz tutarlar, örnek sözleşmeler ve rol tercihiniz sunucuya gönderilmez. Sayfayı yenilediğinizde örnek veriler geri gelir.</p><h3>Çerezler</h3><p>Bu önizlemede GarantiKiram reklam ya da analiz çerezi kullanmaz. Önizlemeyi barındıran platform kendi erişim çerezlerini kullanabilir.</p>'],
  rates:['Hizmet bedelleri','<p>Bu önizlemede kullanılan tutarlar örnektir. İşlem yapılmadan önce gösterilen ücretler ve poliçe teklifi esas alınır.</p><h3>Kira ve depozito</h3><p>İlk kira, sonraki kira ödemeleri ve depozito için ayrı ayrı %1 hizmet bedeli hesaplanır. Bu bedele %20 KDV eklenir. Bedeli ev sahibi veya kiracı üstlenebilir ya da iki taraf eşit paylaşabilir.</p><h3>Sigorta</h3><p>İsteğe bağlı Alacak Garanti Sigortası için yıllık kiranın %4,2’si örnek prim olarak kullanılır. Taraflar bu primi de paylaşabilir.</p><h3>Emlakçı</h3><p>GarantiKiram, emlakçı komisyonundan kesinti yapmaz. Örnekte panel yönetimi ilk 12 ay ücretsiz, sonrasında yıllık 15 USD olarak gösterilmiştir.</p>'+priceLink],
  cover:['Güvenceleri karşılaştırın','<h3>Alacak Garanti Sigortası</h3><p>Ev sahibi adına ve isteğe bağlı düzenlenir. Ödenmeyen kiraları poliçe şartları kapsamında karşılar. Örnek prim yıllık kira tutarının %4,2’sidir.</p><h3>Ferdi Kaza / Hayat Sigortası</h3><p>Kiracı adına düzenlenir ve pakete dahildir. Kaza sonucu kalıcı maluliyet veya vefat halinde sözleşmenin kalan süresinde 12 aya kadar kira ödemesi için teminat sağlar.</p><h3>Blokeli depozito</h3><p>Kiracı adına Garanti BBVA’da açılan banka hesabında tutulur. Depozito için ayrıca bir sigorta primi hesaplanmaz.</p><p class="fine">Sigorta teminatları, süreleri ve istisnaları ilgili poliçeye göre belirlenir.</p>'+priceLink],
  0:['Dijital kira sözleşmesi','<p>Ev sahibi veya yetkili emlakçı kira tutarını, ödeme gününü ve depozitoyu belirleyip taslağı kiracı ile paylaşır. Kiracı düzeltme isteyebilir.</p><h3>Onay nerede verilir?</h3><p>Taraflar e-Devlet üzerinden onay verir. Oluşturulan barkodlu belgeyi yine e-Devlet üzerinden doğrulayabilirsiniz.</p><p><a href="https://www.turkiye.gov.tr/hazine-ve-maliye-kira-sozlesmesi-islemleri" rel="noopener noreferrer" target="_blank">e-Devlet Kira Sözleşmesi İşlemleri</a></p><a href="#nasil-calisir" class="btn">Nasıl çalıştığını incele</a>'],
  1:['Kredi kartıyla kira ödemesi','<p>Kiracı ilk kirayı, depozitoyu ve varsa emlakçı komisyonunu Garanti BBVA ödeme altyapısı üzerinden kredi kartıyla öder. Sonraki aylarda kira, sözleşmedeki ödeme gününde kredi kartından otomatik olarak tahsil edilir. İki taraf da tutarları ve hizmet bedeli paylarını ödemeden önce görür.</p><h3>Depozito ve kira ayrı tutulur</h3><p>Kira ev sahibinin hesabına aktarılır. Depozito ise kiracı adına açılan blokeli hesapta kalır.</p>'+priceLink],
  2:['Kira alacak sigortası','<p>Kiracının ödeme yapmaması halinde ev sahibinin kira alacağı, isteğe bağlı Alacak Garanti Sigortası ile koruma altına alınabilir.</p><h3>Teminat nasıl belirlenir?</h3><p>Ray Sigorta poliçesinde yer alan limitler, istisnalar ve başvuru koşulları geçerlidir. Primi ev sahibi veya kiracı karşılayabilir, taraflar eşit olarak da paylaşabilir.</p><a href="#guvenceler" class="btn">Diğer güvenceleri incele</a>']
};
$$('[data-feature],[data-info]').forEach(b=>b.onclick=()=>openPanel('GarantiKiram',...info[b.dataset.feature??b.dataset.info]));
const questions=[
  ['Her ay yeniden ödeme yapmam gerekir mi?','İlk ödemenin ardından kira tutarı, sözleşmede belirlediğiniz günde kayıtlı kredi kartınızdan otomatik olarak çekilir. Tahsilatları panelinizden takip edebilirsiniz.'],
  ['Hizmet bedelini kim öder?','Ev sahibi ve kiracı birlikte karar verir. Tek taraf üstlenebilir veya bedeli yarı yarıya paylaşabilirler. Ücret hesaplamada her iki tarafın payını ayrı ayrı inceleyebilirsiniz.'],
  ['Banka komisyonu hesaplamaya dahil mi?','Varsa banka komisyonu ödeme öncesinde ayrı bir satırda gösterilir. Bu sayfadaki örnek hesaplamaya banka komisyonu eklenmez.'],
  ['Kira sözleşmesini kim başlatabilir?','Ev sahibi ya da yetkilendirdiği emlakçı sözleşme taslağını oluşturup kiracıya iletebilir. Kiracı bilgileri inceleyip onay verebilir veya düzeltme talep edebilir.'],
  ['Sözleşme davetini nasıl iletebilirim?','SMS, e-posta, WhatsApp, Telegram veya uygulama içinden davet gönderebilirsiniz. Onay öncesinde taraflar koşulları gözden geçirebilir.'],
  ['Kira gününde ödenmezse ne olur?','Ev sahibi Alacak Garanti Sigortası yaptırmışsa, poliçedeki şartlara göre tazminat başvurusu yapabilir. Teminatın kapsamı ve ödeme zamanı ilgili poliçeye bağlıdır.'],
  ['Sigortayı kim öder?','Alacak Garanti Sigortası primini ev sahibi, kiracı veya her iki taraf eşit olarak ödeyebilir. Kiracı adına düzenlenen Ferdi Kaza / Hayat Sigortası ise pakete dahildir.'],
  ['Depozitom nerede tutulur?','Depozito Garanti BBVA’da kiracı adına açılan blokeli hesapta tutulur. Taraflar kira sona erdiğinde iade sürecini birlikte başlatabilir.'],
  ['Emlakçı komisyonundan kesinti yapılır mı?','GarantiKiram emlakçı komisyonundan pay almaz. Fatura doğrulaması tamamlandıktan sonra komisyon KDV dahil emlakçının hesabına aktarılır.']
];
$('#questions').innerHTML=questions.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('');
const articles=[
 ['kirayi-kartla-odemek','Ödeme','Kiranızı kredi kartıyla öderken ilk ay ne ödersiniz?',[
   ['İlk ödeme','İlk kiraya depozito ve varsa emlakçı komisyonu eklenir. Kira ile depozito üzerinden hesaplanan hizmet bedelinin size düşen payı da bu ödemede yer alır.'],
   ['30.000 TL kira için örnek','Depozito iki aylıksa ilk kira ve depozito toplamı 90.000 TL olur. Hizmet bedeli eşit paylaşılırsa kiracı payı KDV dahil 540 TL’dir. Ek sigorta, banka komisyonu ve emlakçı yoksa ilk toplam 90.540 TL olur.'],
   ['İkinci aydan itibaren','Aynı örnekte sonraki ayların her birinde karttan kira ve hizmet bedeli payı için 30.180 TL çekilir.']]],
 ['e-kira-sozlesmesi-nedir','Sözleşme','e-Kira sözleşmesi nasıl yapılır?',[
   ['Taslağı hazırlayın','Kiralayacağınız konutun bilgilerini kontrol edin. Kira bedelini, ödeme gününü ve depozitoyu taraflarla netleştirin. Ev sahibi veya yetkili emlakçı bu bilgileri sözleşme taslağına işler.'],
   ['Daveti kontrol edin','Kiracı, gelen davette başlangıç tarihine ve tutarlara bakar. Hatalı bir bilgi varsa onaydan önce düzeltme ister.'],
   ['Barkodlu belgenizi saklayın','Tarafların e-Devlet üzerinden onayladığı sözleşme için zaman damgalı, barkodlu belge oluşturulur. Belgeyi e-Devlet üzerinden doğrulayabilirsiniz.']]],
 ['kira-alacak-sigortasi-nedir','Sigorta','Kira alacak sigortası neyi karşılar?',[
   ['Ev sahibi için koruma','Alacak Garanti Sigortası, kiracının ödeme yapmaması riskine karşı ev sahibi adına düzenlenir. Kapsam, bekleme süreleri ve ödeme limitleri poliçede belirtilir.'],
   ['Primi kim ödeyecek?','Taraflardan biri primi karşılayabilir veya prim eşit paylaşılabilir. Hesaplama alanında isteğe bağlı sigortayı açıp prim paylaşımını değiştirebilirsiniz.'],
   ['Poliçeyi incelerken','Hangi durumların teminat dışında olduğunu, başvuru süresini ve istenen belgeleri kontrol edin. Kiracı adına düzenlenen Ferdi Kaza / Hayat Sigortası farklı riskleri kapsar.']]],
 ['kira-depozitosu-nasil-korunur','Depozito','Blokeli hesapta depozito nasıl korunur?',[
   ['Hesap kimin adına açılır?','Depozito, kiracının adına açılan blokeli banka hesabında tutulur. Kira ev sahibine aktarılırken depozito bu hesapta kalır.'],
   ['Taşınırken','Taraflar eve girişte demirbaşları ve varsa hasarları birlikte kaydedebilir. Aynı listeyi çıkışta kontrol etmek, iade görüşmesini kolaylaştırır.'],
   ['Sözleşme sona erdiğinde','Taraflar iade tutarında anlaştıktan sonra bankadaki blokeyi kaldırma sürecini başlatır. Uyuşmazlık halinde bankanın işlem koşullarını inceleyin.']]],
 ['emlakcilar-icin-dijital-kiralama','Emlakçı','Emlakçılar için yetkiden komisyona kiralama süreci',[
   ['Yetki kontrolü','Ofis kaydınızı tamamlayın. Yetki belgesi kontrolünden sonra ilgili konut için ev sahibinden kiralama yetkisini alın.'],
   ['Tek dosyada iki taraf','Kira şartlarını belirleyip sözleşmeyi hem kiracının hem de ev sahibinin kontrolüne sunun. Tarafların onay durumunu panelden izleyin.'],
   ['Komisyon takibi','Komisyon tutarını KDV hariç girin. Fatura kontrolü tamamlandığında komisyon KDV dahil hesabınıza geçer. GarantiKiram komisyonunuzdan pay almaz.']]]
];
$('#articles').innerHTML=articles.map(([image,type,title],i)=>'<button class="article" data-article="'+i+'"><picture><img loading="lazy" alt="" src="assets/'+image+'.webp"></picture><span>'+type+'</span><strong>'+title+'</strong></button>').join('');
$$('.article').forEach((b,i)=>b.onclick=()=>{
  const [image,type,title,content]=articles[i];
  openPanel('Kira rehberi · '+type,title,'<img alt="" src="assets/'+image+'.webp">'+content.map(([h,p])=>'<h3>'+h+'</h3><p>'+p+'</p>').join('')+(image==='e-kira-sozlesmesi-nedir'?'<p><a target="_blank" rel="noopener" href="https://www.turkiye.gov.tr/hazine-ve-maliye-kira-sozlesmesi-islemleri">e-Devlet Kira Sözleşmesi İşlemleri</a></p>':priceLink));
});
function expandable(id,limit,more,less){
 const btn=$('#more-'+id), section=$('#'+id), items=Array.from(section.children);
 function apply(full){
   items.forEach((item,i)=>item.hidden=!full && i>=limit);
   btn.setAttribute('aria-expanded',String(full));
   btn.textContent=full?less:more;
 }
 apply(false);
 btn.onclick=()=>{
   const wasFull=btn.getAttribute('aria-expanded')==='true';
   apply(!wasFull);
   if(wasFull && id==='questions')btn.scrollIntoView({block:'center'});
   if(!wasFull && id==='articles')items[limit].scrollIntoView({block:'nearest'});
 };
}
expandable('questions',5,'Tüm soruları göster','Daha az soru göster');
expandable('articles',3,'Tüm yazılar','Daha az göster');


// Prototype sessions never request credentials. Sample terms live in memory only.
const trial={amount:30000,months:2,day:5};
function beginTrial(){
  trial.amount=numberOf(rent)||30000;
  trial.months=+$('#deposit').value;
  trial.day=5;
  if(role===1)review();
  else editTerms();
}
function start(type,selected=role){
  if(type==='begin')return beginTrial();
  const signingIn=type==='login';
  const label=signingIn?'Giriş yap':'Üye ol';
  const enter=()=>{
    setRole(selected);
    if(signingIn)return account(0);
    beginTrial();
  };
  openPanel('GarantiKiram · '+label, signingIn?'Hesabınıza girin':'GarantiKiram’a katılın',
    '<button class="bank" id="bank"><span><strong>Garanti BBVA ile '+(signingIn?'giriş yap':'devam et')+'</strong><small>Bankanın kendi sitesine yönlendirilirsiniz</small></span>'+icon('ileri')+'</button>'+
    '<p class="or">veya örnek profille deneyin</p>'+
    roleOrder.map(i=>'<button class="choice" data-choice="'+i+'" aria-pressed="'+(i===selected)+'">'+icon(roles[i].icon)+'<span><strong>'+roles[i].name+'</strong><small>'+roles[i].description+'</small></span></button>').join('')+
    '<button class="btn" id="proceed">'+(signingIn?'Örnek hesaba gir':'Örnek profille devam et')+'</button>'+
    '<p class="fine">Bu bir arayüz önizlemesidir. Gerçek üyelik oluşturulmaz ve kimlik bilgisi istenmez.</p>');
  const choices=$$('.choice',body);
  choices.forEach(b=>b.onclick=()=>{
    selected=+b.dataset.choice;
    choices.forEach(other=>other.setAttribute('aria-pressed',String(other===b)));
  });
  $('#proceed').onclick=enter;
  $('#bank').onclick=()=>bankHandoff(label,signingIn?roles[selected].name+' paneliniz açılır.':'Üyeliğinize kaldığınız yerden devam edersiniz.',enter,()=>start(type,selected));
}
// The bank signs the customer in on its own site. This page never asks for bank details,
// so the hand-off only explains the steps and links to the bank's official address.
function bankHandoff(label,next,enter,back){
  openPanel('GarantiKiram · '+label,'Garanti BBVA’ya yönlendirileceksiniz',
    '<ol class="handoff"><li><strong>Garanti BBVA’da giriş yapın</strong><small>Müşteri bilgilerinizi yalnızca bankanın kendi sitesine girersiniz.</small></li>'+
    '<li><strong>Bağlantıyı onaylayın</strong><small>Onayı bankanın ekranında verirsiniz.</small></li>'+
    '<li><strong>GarantiKiram’a dönün</strong><small>'+next+'</small></li></ol>'+
    '<a class="btn" href="https://www.garantibbva.com.tr/" target="_blank" rel="noopener noreferrer">Garanti BBVA sitesine git</a>'+
    '<button class="text-link" id="bank-return">Dönüş ekranını örnek hesapla gör</button><button class="text-link" id="bank-back">Geri dön</button>'+
    '<p class="fine">Bu bir arayüz önizlemesidir. Banka bağlantısı henüz kurulmadı, buton bankanın resmi sitesini yeni sekmede açar. GarantiKiram banka şifrenizi ve kart bilgilerinizi istemez.</p>');
  $('#bank-return').onclick=enter;
  $('#bank-back').onclick=back;
}
$$('[data-start]').forEach(b=>b.onclick=()=>start(b.dataset.start));
function editTerms(){
  const days=Array.from({length:28},(_,idx)=>'<option value="'+(idx+1)+'" '+(trial.day===idx+1?'selected':'')+'>Her ayın '+(idx+1)+'. günü</option>').join('');
  openPanel(roles[role].name+' · Örnek profil',role===1?'Düzeltme önerin':'Sözleşme taslağı',
    '<p>Kadıköy, İstanbul · Örnek konut</p><form id="terms"><label>Aylık kira<div class="money"><input aria-label="Örnek kira tutarı" id="trial-rent" required type="text" value="'+tr.format(trial.amount)+'" inputmode="numeric" maxlength="11"><span>₺</span></div></label>'+
    '<label>Depozito<select id="trial-months">'+$('#deposit').innerHTML+'</select></label>'+
    '<label>Ödeme günü<select id="trial-day">'+days+'</select></label><button class="btn">Taslağı incele</button></form>'+
    '<p class="fine">Bu örnekte tüm değişiklikler yalnızca tarayıcınızda kalır.</p>');
  const field=$('#trial-rent');
  $('#trial-months').value=String(trial.months);
  field.oninput=()=>formatMoney(field);
  $('#terms').onsubmit=e=>{
    e.preventDefault();
    if(!numberOf(field))return field.focus();
    trial.amount=numberOf(field);
    trial.months=+$('#trial-months').value;
    trial.day=+$('#trial-day').value;
    review(role===1);
  };
}
function leaseLines(){
  return [['Konut','Kadıköy, İstanbul'],['Kira süresi','12 ay'],['Aylık kira',trial.amount],['Depozito',trial.amount*trial.months],['Ödeme günü','Ayın '+trial.day+'. günü']];
}
function review(edited=false){
  const tenant=role===1;
  openPanel(roles[role].name+' · Örnek profil',tenant&&!edited?'Kira davetiniz':'Sözleşme özeti',
    '<div class="specs">'+specs(leaseLines())+'</div><p class="fine">Önizleme sırasında davet gönderilmez. Buradaki onay sözleşme oluşturmaz ve ödeme başlatmaz.</p>'+
    '<button class="btn" id="complete">'+(tenant?(edited?'Öneriyi önizle':'Örnek daveti onayla'):'Örnek davet oluştur')+'</button>'+
    '<button class="text-link" id="edit">'+(tenant?'Düzeltme iste':'Koşulları düzenle')+'</button>');
  $('#edit').onclick=editTerms;
  $('#complete').onclick=()=>{
    openPanel('Önizleme · '+roles[role].name,tenant?(edited?'Düzeltme taslağınız hazır':'Örnek daveti onayladınız'):'Davet taslağınız hazır',
      '<p>'+(tenant?(edited?'Önerdiğiniz tutarları ev sahibiyle paylaşmadan önce sözleşme özetinden kontrol edebilirsiniz.':'Sonraki adımda tarafların e-Devlet üzerinden onay vermesi gerekir.'):'Gerçek işlemde '+(role===0?'kiracınıza':'taraflara')+' SMS, WhatsApp veya e-posta ile davet iletebilirsiniz.')+'</p><div class="specs">'+specs(leaseLines())+'</div><p class="fine">Bu önizlemede hiçbir işlem resmi kayıtlara iletilmedi.</p><button class="btn" id="calculate-terms">Bu tutarla ücret hesapla</button><button class="text-link" id="review-again">Özete dön</button>');
    $('#review-again').onclick=()=>review(edited);
    $('#calculate-terms').onclick=()=>{
      rent.value=tr.format(trial.amount);
      if(!customCommission)commission.value=rent.value;
      $('#deposit').value=String(trial.months);
      updateQuote();
      closePanel();
      location.hash='ucretler';
      $('#ucretler').scrollIntoView({block:'start'});
    };
  };
}
function account(index){
  const profile=roles[role];
  const screens=[['Sözleşme',[['Konut','Kadıköy, İstanbul'],['Aylık kira',30000],['Depozito',60000],['Süre','12 ay']],'Örnek sözleşme aktif'],['Ödemeler',profile.steps[2][4],profile.steps[2][5]],['Güvence',[['Depozito','Blokeli hesap'],['Kira alacak sigortası','Seçilmedi'],['Ferdi Kaza / Hayat','Pakete dahil']],'Örnek teminat durumu']];
  openPanel(profile.name+' · Örnek hesap','Kiralama paneliniz',
    '<div class="switcher">'+screens.map(([label],i)=>'<button aria-pressed="'+(index===i)+'">'+label+'</button>').join('')+'</div><div id="statement"></div>'+
    '<p class="fine">Örnek verilerle oluşturulmuştur. Gerçek bir banka, sigorta veya e-Devlet işlemi yapılmaz.</p>'+
    '<button class="btn" id="new-lease">'+(role===1?'Örnek daveti incele':'Yeni taslak oluştur')+'</button><button class="text-link" id="logout">Örnek hesaptan çık</button>');
  const tabs=$$('.switcher button',body);
  function render(i){
    tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
    $('#statement').innerHTML='<div class="specs">'+specs(screens[i][1])+'</div><div class="stamp">'+icon('tick')+screens[i][2]+'</div>';
  }
  tabs.forEach((b,i)=>b.onclick=()=>render(i));
  render(index);
  $('#new-lease').onclick=()=>{
    trial.amount=30000; trial.months=2; trial.day=5;
    if(role===1)review();else editTerms();
  };
  $('#logout').onclick=closePanel;
}
