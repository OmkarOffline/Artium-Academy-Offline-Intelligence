/* ORBIT Soft UI (24 December 2026): small touches every Soft UI page shares.
   1. Three brand squares above the page title.  2. The title ends in an ember full stop. */
(function(){
  function titles(){
    document.querySelectorAll('h1').forEach(h=>{
      const r=h.getBoundingClientRect();
      if(!(h.closest('.hero,header')||h.id==='h1'||(r.top+window.scrollY<260&&r.height>20)))return;   // the page title, near the top
      const box=h.parentNode;
      if(box&&!box.querySelector(':scope > .dots3')){const d=document.createElement('div');d.className='dots3';d.innerHTML='<i style="background:#DD30B1"></i><i style="background:#F5906F"></i><i style="background:#4101F7"></i>';box.insertBefore(d,box.firstChild);}
      if(h.querySelector('em.sd')||/<em>\.<\/em>\s*$/.test(h.innerHTML))return;
      const t=h.textContent.replace(/\s+$/,'');if(!t)return;
      if(t.endsWith('.')){const w=document.createTreeWalker(h,NodeFilter.SHOW_TEXT);let n,last=null;while((n=w.nextNode()))if(n.nodeValue.trim())last=n;if(last){last.nodeValue=last.nodeValue.replace(/\.\s*$/,'');}else return;}   // the title's own full stop, even inside a highlighted word
      const em=document.createElement('em');em.className='sd';em.textContent='.';h.appendChild(em);
    });
  }
  let q=0;const later=()=>{clearTimeout(q);q=setTimeout(titles,20);};
  document.addEventListener('DOMContentLoaded',()=>{titles();new MutationObserver(later).observe(document.body,{childList:true,subtree:true,characterData:true});});
})();
