'use strict';
// The printed contract, one A4 page. "PDF indir" opens the print window of the browser. The real
// service returns a file instead, see document.download in services/contracts.js.
// GarantiKiram Hak Edişi is not part of the contract, so nothing on this page mentions it.
const paper=$('#paper');
const logo='<p class="brand"><span>Garanti<b>Kiram</b></span><small>Güvenli Kira, Kolay Yaşam</small></p>';
const paperPart=(title,rows,style='')=>'<section><h2>'+title+'</h2><dl class="'+style+'">'+rows.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+'</dl></section>';

function draw(found){
  const {document:texts,terms,purposes}=contractTexts, {parties,property,deposit,rent,payday,start,end,months,purpose,barcode:number,id,ownTerm,paidAt}=found;
  const depositGiven=found.approvals.find(item=>item.id==='depozito');
  paper.innerHTML='<header>'+logo+(config.flags.secondPdfLogo?'<p class="second-logo">İkinci logo</p>':'')+'<div class="paper-code">'+window.GK.barcode(number,texts.barcode)+'<p>'+texts.barcode+'<strong>'+number+'</strong></p></div></header>'+
    '<h1>'+texts.title+'</h1><p class="paper-sample">'+texts.sample+'</p>'+
    paperPart('Taraflar',parties.map(({role,name,licence})=>[roleName(role),escaped(name)+(licence?' · Yetki belgesi no '+licence:'')]))+
    paperPart('Taşınmaz',[...propertyRows({property}),['Kullanım amacı',purposes[purpose]]])+
    paperPart('Taşınmazın durumu',conditionRows(found),'two')+
    paperPart('Kira ve süre',[
      [rentLabel({parties:{kiraci:parties.find(({role})=>role==='kiraci')}}),money(rent)],
      ['Depozito',deposit.total?money(deposit.total)+(deposit.amount?'':' ('+deposit.months+' kira)'):texts.noDeposit],
      ['Ödeme günü','Her ayın '+payday+'. günü'],
      ['Süre',months+' ay'],['Başlangıç',show.date(start)],['Bitiş',show.date(end)]
    ],'two')+
    paperPart('Şartlar',[...found.terms.map(key=>[terms[key],contractTexts.termPending]),...(ownTerm?[['Ek şart',escaped(ownTerm)]]:[]),...(found.terms.length || ownTerm?[]:[['Ek şart','Yok']])])+
    paperPart('Onay kayıtları',[
      ...parties.map(({role,name,approvedAt})=>[roleName(role)+' onayı',escaped(name)+' · '+timeText(approvedAt)]),
      ...(depositGiven?[[approvals.depozito.title,roleName(depositGiven.role)+' · '+timeText(depositGiven.at)]]:[]),
      ['İlk ödeme',timeText(paidAt)]
    ])+
    '<p class="paper-foot">Sözleşme no: '+id+'<br>'+texts.footer+'</p>';
  // The name the browser suggests for the file.
  document.title='Kira Sözleşmesi '+number;
}
$('#download').onclick=()=>services.document.download();

forMember(async()=>{
  try{draw(await services.document.get(contractId))}
  catch(error){
    $('.paper-tools').remove();
    paper.className='';
    paper.innerHTML='<h1 tabindex="-1">Belge bulunamadı</h1><p class="entry-lead">'+messageOf(error)+'</p>'+linkButton('hesabim/?bolum=sozlesmeler','Kira Sözleşmelerim');
  }
  document.dispatchEvent(new Event('gk-contract'));
});
