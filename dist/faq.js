'use strict';
// Sıkça sorulan sorular: search in the questions and answers, and the topic buttons.
// Without this script every question is on the page.
(()=>{
  const input=$('#faq-search'), count=$('#faq-count'), none=$('#faq-none');
  const topics=$$('[data-topic]'), groups=$$('.faq[data-group]');
  // "Ödeme" is found by "odeme" too.
  const plain=text=>text.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i').replace(/[’']/g,'');
  // Longer words are also compared without their last two letters, so "komisyonu" finds "komisyon".
  const matches=(text,word)=>text.includes(word) || word.length>5 && text.includes(word.slice(0,-2));
  const items=$$('.faq details').map(node=>({node,group:node.closest('.faq').dataset.group,text:plain(node.textContent)}));
  let topic='';
  function update(){
    const words=plain(input.value).split(/\s+/).filter(Boolean);
    let shown=0;
    for(const {node,group,text} of items){
      const found=(!topic || group===topic) && words.every(word=>matches(text,word));
      node.hidden=!found;
      if(found)shown++;
    }
    groups.forEach(group=>{group.hidden=!$('details:not([hidden])',group)});
    count.textContent=words.length || topic?shown+' soru gösteriliyor.':'';
    none.hidden=shown>0;
  }
  input.oninput=update;
  topics.forEach(button=>button.onclick=()=>{
    topic=button.dataset.topic;
    topics.forEach(other=>other.setAttribute('aria-pressed',String(other===button)));
    update();
  });
  $('#faq-tools').hidden=false;
})();
