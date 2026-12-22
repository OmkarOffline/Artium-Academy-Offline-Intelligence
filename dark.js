/* Dark look (22 December 2026). Pages restyled to the Home page's dark ink carry class "odk" on <html> and load this file.
   Their own styles were re-coloured when they were restyled; this re-colours the styles that shared scripts add while the page
   runs (Riyaz, the month picker, forms and dialogs), the same way: text turns light, light surfaces turn to dark solids,
   light borders to faint lines and shadows to black. Brand colours stay. Pages without "odk" are left as they are. */
(function(){
  const rgbOf=h=>{h=h.slice(1);if(h.length===3)h=h.split('').map(c=>c+c).join('');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16));};
  const lum=c=>(.2126*c[0]+.7152*c[1]+.0722*c[2])/255;
  const hue=c=>{const [r,g,b]=c.map(x=>x/255),mx=Math.max(r,g,b),mn=Math.min(r,g,b);if((mx-mn)*255<22)return 'n';
    const l=(mx+mn)/2,s=l>.5?(mx-mn)/(2-mx-mn):(mx-mn)/(mx+mn);if(s<.24)return 'n';
    let h;const d=mx-mn;if(mx===r)h=((g-b)/d)%6;else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;h=(h*60+360)%360;
    if(h>=75&&h<170)return 'g';if(h>=18&&h<75)return 'o';if(h<18||h>=300)return 'p';return 'v';};
  const sat=c=>{const [r,g,b]=c.map(x=>x/255),mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;return mx===mn?0:l>.5?(mx-mn)/(2-mx-mn):(mx-mn)/(mx+mn);};
  const SOLID={n:'#19142F',v:'#241C47',p:'#33183A',o:'#35201F',g:'#13302A'},SOLID2={n:'#221B3E',v:'#2B2254',p:'#3D1D44',o:'#402824',g:'#183A31'};
  const TINT={n:'244,241,251',v:'185,164,255',p:'240,139,214',o:'245,144,111',g:'63,203,139'},TEXT={v:'#B9A4FF',p:'#F08BD6',o:'#F5906F',g:'#3FCB8B'};
  const rgba=(t,a)=>`rgba(${t},${+a.toFixed(3)})`;
  function map(prop,c,a,vn){let L=lum(c),h=hue(c),textish=/^(color|-webkit-text-fill-color|caret-color|text-decoration-color)$/.test(prop);
    if(prop.startsWith('--')){
      if(/(^|-)(bg|page|canvas|paper)(-|$)/.test(vn)&&L>.8)return '#110D24';
      if((L<.5&&h==='n')||L<.08||(L<.13&&sat(c)<.7))textish=true;else if(L>.8)prop='background';
      else return L<.5?({v:'#8C6BFF',p:'#DD30B1',o:'#F5906F',g:'#2FB57B'}[h]||null):null;}
    if(textish){if(L>.86&&h==='n')return null;
      if(L<.62){if(h==='n'||(L<.16&&c[2]<130))return a<1?rgba('244,241,251',Math.max(.6,a)):L<.2?'#F4F1FB':L<.36?'#CEC8EA':'#A9A2C6';return TEXT[h]||'#CEC8EA';}
      return h==='n'?'#A9A2C6':TEXT[h];}
    if(prop==='fill'||prop==='stroke'||prop==='stop-color'){if(L>.85)return rgba(TINT[h],h==='n'?.16:.35);if(L<.22&&(h==='n'||c[2]<130))return '#F4F1FB';return null;}
    if(/shadow/.test(prop)){if(L<.4)return rgba('0,0,0',Math.min(.6,a*1.4));if(L>.8)return rgba(TINT[h],a*(h==='n'?.035:.14));return null;}
    if(/border|outline/.test(prop)){if(L>.72&&a<=.3&&h==='n')return null;if(L>.72)return rgba(TINT[h],h==='n'?.13:.3);return null;}
    if(L>.9){if(a<=.3&&h==='n')return null;if(a<1)return rgba(TINT[h],h==='n'?a*.08:a*.2);if(h==='n'&&L<.975)return '#201A3B';return SOLID[h];}
    if(L>.78){if(a<1)return rgba(TINT[h],h==='n'?a*.12:a*.24);return SOLID2[h];}
    return null;}
  const COL=/#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b|rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)|\b(white)\b/g;
  const val=(p,v,vn)=>v.replace(COL,(m,r,g,b,a,w)=>{const c=w?[255,255,255]:m[0]==='#'?rgbOf(m):[+r,+g,+b];return map(p,c,a==null?1:+a,vn||'')||m;});
  const TG='linear-gradient(90deg,#F4F1FB 0,#F4F1FB 2.4em,#F5906F 4.4em,#DD30B1 6.6em)';
  const SIG=/rgba\(\s*244\s*,\s*241\s*,\s*251|#110D24|#1B1535|#16112C/i;
  function css(s){return s.replace(/\{([^{}]*)\}/g,(m,b,at)=>{
    const sel=s.slice(s.lastIndexOf('}',at)+1,at);if(SIG.test(b)||/data-q="?(pulse|hiring)|\.bp-|html\.odk|(^|[\s,>])\.dk\b/.test(sel))return m;
    b=b.replace(/(^|;|\{)(\s*)([-a-zA-Z0-9]+)(\s*):([^;{}]*)/g,(d,sep,s1,p,s2,v)=>{const q=p.toLowerCase();
      if(q.startsWith('--'))return sep+s1+p+s2+':'+val('--',v,q.slice(2));
      if(q==='background'&&/url\(/.test(v)&&!v.match(COL))return d;
      return sep+s1+p+s2+':'+val(q,v);});
    if(/background-clip:\s*text/.test(b)&&/gradient\(/.test(b))b=b.replace(/background(-image)?\s*:\s*(?:linear|radial)-gradient\((?:[^()]|\([^()]*\))*\)/g,(x,i)=>'background'+(i||'')+':'+TG);
    return '{'+b+'}';});}
  function fix(st){if(st.dataset.dk)return;st.dataset.dk='1';st.textContent=css(st.textContent);}
  window.ArtiumDark={css,fix};
  if(!document.documentElement.classList.contains('odk'))return;
  /* Titles in gradient text read like Home's: the words in white, the last one in ember into pink */
  const gs=document.createElement('style');gs.dataset.dk='1';gs.textContent='.dk-g{background:linear-gradient(100deg,#F5906F,#DD30B1);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;padding-right:.04em}';
  document.head?document.head.appendChild(gs):document.addEventListener('DOMContentLoaded',()=>document.head.appendChild(gs));
  function titles(){document.querySelectorAll('h1').forEach(h=>{const t=h.textContent.trim();if(!t||h.dataset.dkt===t||h.children.length&&!h.querySelector('.dk-g'))return;
    const cs=getComputedStyle(h);if(!/gradient/.test(cs.backgroundImage)||!/text/.test(cs.webkitBackgroundClip||cs.backgroundClip||''))return;
    const w=t.split(/\s+/),last=w.pop(),m=last.match(/^(.*?)([.!?]?)$/);
    h.innerHTML=(w.length?w.join(' ').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))+' ':'')+'<span class="dk-g">'+m[1].replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))+'</span>'+m[2];
    h.style.background='none';h.style.webkitTextFillColor='#F4F1FB';h.style.color='#F4F1FB';h.dataset.dkt=h.textContent.trim();});}
  let tq=0;const later=()=>{clearTimeout(tq);tq=setTimeout(titles,30);};
  const scan=()=>{document.querySelectorAll('style:not([data-dk])').forEach(fix);later();};
  new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});
  document.addEventListener('DOMContentLoaded',scan);
})();
