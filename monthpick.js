/* Month picker for every page: click the month name (between the ‹ › buttons) to pick any month from a grid, with a year drop-down.
   It works on any page with a "Previous month" (or "Earlier") button, a label such as "December 2026" or "to December 2026", and a "Next" button
   side by side. Picking a month presses ‹ or › as many times as needed, so each page keeps its own rules (limits, loading, what changes).
   Loaded by auth.js on every page. */
(function(){
  if(window.ArtiumMonthPick)return;
  const FULL=['January','February','March','April','May','June','July','August','September','October','November','December'];
  const SH=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const FIRST_Y=2024;
  const RX=new RegExp('\\b('+FULL.join('|')+'|'+SH.join('|')+')\\b[^0-9]{0,3}(\\d{4})');
  const kOf=t=>{const m=RX.exec(String(t||''));if(!m)return null;let i=FULL.indexOf(m[1]);if(i<0)i=SH.indexOf(m[1]);return+m[2]*12+i;};
  const now=new Date(),NOWK=now.getFullYear()*12+now.getMonth();
  const okPrev=b=>/previous month|^earlier$/i.test(b.getAttribute('aria-label')||'');
  const isBtn=e=>e&&e.tagName==='BUTTON';
  function pairOf(prev){const l=prev.nextElementSibling,nx=l&&l.nextElementSibling;return l&&!isBtn(l)&&isBtn(nx)?{prev,l,next:nx}:null;}
  function scan(){
    document.querySelectorAll('button[aria-label]').forEach(b=>{if(!okPrev(b))return;const p=pairOf(b);if(!p||p.l.classList.contains('amp-l'))return;
      p.l.classList.add('amp-l');p.l.setAttribute('role','button');p.l.setAttribute('tabindex','0');p.l.setAttribute('title','Pick a month');});
  }
  let pop=null,cur=null,Y=0,YO=false;
  function close(){if(pop){pop.remove();pop=null;}if(cur)cur.classList.remove('amp-on');cur=null;YO=false;}
  function bounds(p){const k=kOf(p.l.textContent);return{k,max:p.next.disabled?k:null,min:p.prev.disabled?k:null};}
  function draw(){
    if(!pop||!cur)return;const p=pairOf(cur.previousElementSibling);if(!p){close();return;}
    const B=bounds(p),maxY=B.max!=null?Math.floor(B.max/12):Math.max(now.getFullYear()+1,Math.floor(B.k/12)),minY=B.min!=null?Math.floor(B.min/12):Math.min(FIRST_Y,Math.floor(B.k/12));
    const ys=[];for(let y=maxY;y>=minY;y--)ys.push(y);
    pop.innerHTML=`<div class="amp-yr"><button type="button" class="amp-ya" data-ay="-1"${Y<=minY?' disabled':''} aria-label="Previous year">‹</button>
      <div class="amp-ys"><button type="button" class="amp-yb" data-ayo>${Y}<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>
      ${YO?`<div class="amp-yl">${ys.map(y=>`<button type="button" data-ayp="${y}" class="${y===Y?'on':''}">${y}</button>`).join('')}</div>`:''}</div>
      <button type="button" class="amp-ya" data-ay="1"${Y>=maxY?' disabled':''} aria-label="Next year">›</button></div>
      <div class="amp-g">${SH.map((m,i)=>{const k=Y*12+i,off=(B.max!=null&&k>B.max)||(B.min!=null&&k<B.min);
        return`<button type="button" data-am="${k}" class="${k===B.k?'on':''}${k===NOWK?' nw':''}"${off?' disabled':''}>${m}</button>`;}).join('')}</div>
      <div class="amp-f"><button type="button" data-am="${NOWK}"${(B.max!=null&&NOWK>B.max)||(B.min!=null&&NOWK<B.min)?' disabled':''}>This month</button></div>`;
    place();
  }
  function place(){if(!pop||!cur)return;const r=cur.getBoundingClientRect(),W=pop.offsetWidth,H=pop.offsetHeight;
    let x=r.left+r.width/2-W/2,y=r.bottom+8;x=Math.max(8,Math.min(innerWidth-W-8,x));if(y+H>innerHeight-8&&r.top-H-8>8)y=r.top-H-8;
    pop.style.left=x+'px';pop.style.top=y+'px';}
  function open(l){close();const p=pairOf(l.previousElementSibling);if(!p)return;const k=kOf(l.textContent);if(k==null)return;
    cur=l;l.classList.add('amp-on');Y=Math.floor(k/12);pop=document.createElement('div');pop.className='amp-pop';pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Pick a month');
    document.body.appendChild(pop);draw();}
  async function go(target){
    let l=cur;close();if(!l)return;
    for(let i=0;i<240;i++){
      if(!l.isConnected){scan();l=[...document.querySelectorAll('.amp-l')].find(x=>x.offsetParent&&kOf(x.textContent)!=null);if(!l)break;}   // the page drew its bar again
      const p=pairOf(l.previousElementSibling);if(!p)break;
      const k=kOf(p.l.textContent);if(k==null||k===target)break;
      const b=k>target?p.prev:p.next;if(b.disabled)break;
      b.click();await new Promise(r=>setTimeout(r,0));
      if(kOf(p.l.textContent)===k)await new Promise(r=>setTimeout(r,60));   // a page that updates its label a moment later
      if(kOf(p.l.textContent)===k)break;
    }
  }
  document.addEventListener('click',e=>{
    const t=e.target;
    if(pop&&pop.contains(t)){
      const m=t.closest('[data-am]');if(m&&!m.disabled){go(+m.dataset.am);return;}
      const ya=t.closest('[data-ay]');if(ya&&!ya.disabled){Y+=+ya.dataset.ay;YO=false;draw();return;}
      if(t.closest('[data-ayo]')){YO=!YO;draw();return;}
      const yp=t.closest('[data-ayp]');if(yp){Y=+yp.dataset.ayp;YO=false;draw();return;}
      return;}
    const l=t.closest&&t.closest('.amp-l');
    if(l){if(cur===l){close();return;}open(l);return;}
    if(pop)close();
  },true);
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&pop){close();return;}
    const l=e.target.closest&&e.target.closest('.amp-l');if(l&&(e.key==='Enter'||e.key===' ')){e.preventDefault();open(l);}
  });
  addEventListener('resize',()=>place());addEventListener('scroll',()=>{if(pop)close();},true);
  const css=document.createElement('style');
  css.textContent=`.amp-l{cursor:pointer;border-radius:10px;position:relative;padding-right:22px!important;transition:background .15s}
.amp-l::after{content:"";position:absolute;right:6px;top:50%;width:12px;height:12px;margin-top:-6px;background:currentColor;opacity:.55;
-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E") center/contain no-repeat;
mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E") center/contain no-repeat}
.amp-l:hover,.amp-l.amp-on{background:#F1EAFE;color:#4101F7}.amp-l:hover::after,.amp-l.amp-on::after{opacity:1}
.amp-l:focus-visible{outline:2px solid #4101F7;outline-offset:2px}
.amp-pop{position:fixed;z-index:2147483000;width:236px;background:#fff;border-radius:16px;box-shadow:0 0 0 1px #E6E0F3,0 24px 48px -20px rgba(1,7,60,.45);padding:10px;font-family:'Onest',system-ui,-apple-system,'Segoe UI',sans-serif;color:#01073C;text-align:left}
.amp-pop button{font-family:inherit;cursor:pointer}
.amp-yr{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:8px}
.amp-ya{width:28px;height:28px;border:0;border-radius:8px;background:#F4F1FB;font-weight:700;font-size:14px;line-height:1.2;color:#4A4466}.amp-ya:disabled{opacity:.35;cursor:default}
.amp-ys{position:relative}
.amp-yb{display:flex;align-items:center;gap:6px;border:0;border-radius:9px;background:#F1EAFE;padding:6px 11px;font-weight:800;font-size:13.5px;line-height:1.2;color:#4101F7}
.amp-yb svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round}
.amp-yl{position:absolute;z-index:2;top:calc(100% + 5px);left:50%;transform:translateX(-50%);background:#fff;border-radius:12px;box-shadow:0 0 0 1px #E6E0F3,0 16px 30px -16px rgba(1,7,60,.4);padding:4px;display:flex;flex-direction:column;min-width:92px;max-height:180px;overflow:auto}
.amp-yl button{border:0;background:none;padding:7px 10px;border-radius:8px;font-weight:600;font-size:13px;line-height:1.2;color:#4A4466}.amp-yl button:hover{background:#F6F2FF}.amp-yl button.on{background:#4101F7;color:#fff}
.amp-g{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}
.amp-g button{position:relative;border:0;background:none;height:34px;border-radius:9px;font-weight:600;font-size:13px;line-height:1.2;color:#01073C}
.amp-g button:hover:not(:disabled){background:#F6F2FF}.amp-g button.on{background:linear-gradient(135deg,#4101F7,#DD30B1);color:#fff;box-shadow:0 8px 16px -10px rgba(65,1,247,.8)}
.amp-g button.nw::after{content:"";position:absolute;bottom:4px;left:50%;width:4px;height:4px;margin-left:-2px;border-radius:50%;background:#DD30B1}
.amp-g button.on.nw::after{background:#fff}
.amp-g button:disabled{color:#C9C3DC;cursor:default}
.amp-f{display:flex;justify-content:center;border-top:1px solid #EEE8FB;margin-top:8px;padding-top:7px}
.amp-f button{border:0;background:none;font-weight:700;font-size:12.5px;line-height:1.2;color:#4101F7;padding:3px 8px}.amp-f button:disabled{color:#C9C3DC;cursor:default}`;
  const start=()=>{document.head.appendChild(css);scan();new MutationObserver(()=>scan()).observe(document.body,{childList:true,subtree:true});};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
  window.ArtiumMonthPick={scan};
})();
