/* ══ Dexter, the ORBIT sales assistant (phase 1: greeting and Today's plan) ══
   Lives on the Renewals page and reads that page's own data (DUE, ALL, ITEMS, TARGETS, CENTRES and its helpers), so his numbers always match it.
   Shown to people with the "Dexter" column of the Pages Sign-in sheet (page key "dexter").
   Greets once a day. Inside working hours (Tuesday to Saturday 12 pm to 9 pm, Sunday 8 am to 4 pm) he offers Today's plan;
   outside them, and on Mondays, he only says hello. A small Dexter button bottom right brings him back at any time.
   Images: dexter/*.webp, all in the same Orbit outfit: single poses, 6-frame clips (c_*: walk, run, jump for joy) and close-ups (b_*). Motion: anticipation, squash and stretch, overshoot and settle,
   and a moving hold, all switched off for people who ask for reduced motion. */
(function(){
  if(window.Dexter)return;
  const POSES=['shh','greet','tip','relief','shy','nervous','m_rest','m_aa','m_l','m_n','m_r','m_q','m_f','m_e'];
  /* moving: frame-by-frame clips (6 frames each, in one strip), played with CSS steps; the speed of each clip matches how fast he travels, so his feet don't slide */
  const CLIP={walk:{w:268,h:481,hc:472},run:{w:323,h:480,hc:468.5},jumpjoy:{w:308,h:487,hc:445}};
  const ALIAS={walk:['walk',120],stroll:['walk',165],jog:['run',70],run:['run',85],jump:['jumpjoy',120]};
  /* close-ups beside his name on the card: a smile at rest, and a laugh, a cheer, a clap or a sad face when something happens */
  const BUST={smile:[180,'infinite alternate'],laugh:[120,'3 alternate'],celebrate:[140,'infinite'],clap:[140,'3'],sad:[220,'1 forwards']};
  /* talking: one presenting pose with eight mouth shapes (m_*), the same picture apart from the mouth, swapped in time with the text */
  const VIS=c=>/[mbp]/.test(c)?'m_rest':/[aih]/.test(c)?'m_aa':c==='l'?'m_l':/[ouwq]/.test(c)?'m_q':c==='r'?'m_r':/[fv]/.test(c)?'m_f':/[eszx]/.test(c)?'m_e':'m_n';
  /* inside the site, Dexter's face in the corner (studentsearch.js) is his button; opened on its own, the page keeps its own button */
  const DOCK=(()=>{try{return window.parent!==window&&window.parent.ArtiumDock||null;}catch(e){return null;}})();
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const has=()=>{try{return(window.ArtiumAuth.pages||[]).includes('dexter');}catch(e){return false;}};
  const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}};
  const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const wait=ms=>new Promise(r=>setTimeout(r,RM?Math.min(ms,60):ms));
  const MONF=['January','February','March','April','May','June','July','August','September','October','November','December'],MON3=MONF.map(m=>m.slice(0,3));
  const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const day0=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate());
  const same=(a,b)=>a&&b&&a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate();
  const rupee=x=>'₹'+Math.round(x||0).toLocaleString('en-IN');
  const fd=d=>d?String(d.getDate()).padStart(2,'0')+' '+MON3[d.getMonth()]:'';

  /* ── styles ── */
  const css=`
  .dx-stage{position:fixed;left:0;right:0;bottom:0;height:660px;pointer-events:none;z-index:60;overflow:hidden}
  .dx-dex{position:absolute;bottom:18px;left:0;width:0;height:0}
  .dx-lift,.dx-sway,.dx-sq,.dx-fl{position:absolute;bottom:0;left:0;transform-origin:50% 100%}
  .dx-fl img{position:absolute;bottom:0;left:50%;height:330px;transform:translateX(-50%);opacity:0;filter:drop-shadow(0 14px 16px rgba(58,42,106,.22))}
  .dx-fl img.on{opacity:1}
  .dx-clip{position:absolute;bottom:0;left:50%;transform:translateX(-50%);opacity:0;background-repeat:no-repeat;background-size:600% 100%;background-position:0 0;filter:drop-shadow(0 14px 16px rgba(58,42,106,.22))}
  .dx-clip.on{opacity:1}
  @keyframes dxcyc{from{background-position-x:0}to{background-position-x:100%}}
  .dx-me{display:flex;align-items:center;gap:12px}
  .dx-bust,.dx-fb,.dx-avc{display:block;background:url(dexter/b_smile.webp) 0 0/600% 100% no-repeat,#E4E1F0}
  .dx-bust{width:46px;height:46px;border-radius:15px;flex:none;box-shadow:inset 3px 3px 7px #CDCADB,inset -3px -3px 7px #fff}
  .dx-fb,.dx-avc{width:100%;height:100%;animation:dxcyc 2160ms steps(6,jump-none) infinite alternate}
  .dx-shadow{position:absolute;bottom:-8px;left:-70px;width:140px;height:18px;border-radius:50%;background:radial-gradient(rgba(58,42,106,.28),transparent 70%)}
  .dx-card{position:absolute;right:250px;bottom:60px;width:420px;max-width:calc(100vw - 290px);background:var(--bg,#ECEBF2);border-radius:24px;box-shadow:14px 14px 32px rgba(160,154,190,.6),-10px -10px 26px #fff;padding:20px;opacity:0;transform:translateX(14px) scale(.96);transform-origin:100% 60%;transition:opacity .22s ease,transform .42s cubic-bezier(.3,1.5,.5,1);pointer-events:none;font-family:Onest,system-ui,sans-serif}
  .dx-card.on{opacity:1;transform:none;pointer-events:auto}
  .dx-who{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
  .dx-who b{font:600 15px Onest,sans-serif;color:#262238}.dx-who small{display:block;font-size:12px;color:#6A6585}
  .dx-ib{display:flex;gap:8px}
  .dx-ib button{width:32px;height:32px;border-radius:10px;border:0;background:var(--bg,#ECEBF2);box-shadow:4px 4px 10px #CDCADB,-4px -4px 10px #fff;display:grid;place-items:center;color:#6A6585;cursor:pointer}
  .dx-ib button.on{color:#4101F7}
  .dx-ib svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
  .dx-bub{position:relative;min-height:70px;padding:15px 17px;border-radius:18px;box-shadow:inset 4px 4px 9px #D1CEDE,inset -4px -4px 9px #fff;font-size:15.5px;line-height:1.5;color:#262238}
  .dx-bub b{font-weight:600}
  .dx-bub:after{content:'';position:absolute;right:-9px;top:28px;width:18px;height:18px;background:#E9E8F0;transform:rotate(45deg);border-radius:3px}
  .dx-caret{display:inline-block;width:2px;height:1em;background:#4101F7;vertical-align:-2px;margin-left:2px;animation:dxb 1s steps(1) infinite}@keyframes dxb{50%{opacity:0}}
  .dx-bts{display:flex;gap:10px;margin-top:14px;flex-wrap:wrap}
  .dx-b1,.dx-b2{border:0;cursor:pointer;font:600 14px Onest,sans-serif;padding:10px 16px;border-radius:13px}
  .dx-b1{color:#fff;background:linear-gradient(135deg,#6601FD,#4101F7);box-shadow:6px 6px 14px rgba(65,1,247,.28),-6px -6px 14px #fff}
  .dx-b2{font-weight:500;color:#4A4560;background:var(--bg,#ECEBF2);box-shadow:4px 4px 10px #CDCADB,-4px -4px 10px #fff}
  .dx-b1:focus-visible,.dx-b2:focus-visible,.dx-ib button:focus-visible,.dx-fab:focus-visible{outline:2px solid #4101F7;outline-offset:2px}
  .dx-cf{position:absolute;width:9px;height:13px;border-radius:3px}
  .dx-note{position:absolute;font-size:26px;color:#4101F7;opacity:0}
  .dx-fab{position:fixed;right:22px;bottom:22px;z-index:59;width:64px;height:64px;border-radius:22px;border:0;cursor:pointer;background:var(--bg,#ECEBF2);box-shadow:8px 8px 18px #CDCADB,-8px -8px 18px #fff;overflow:hidden;padding:0;transition:transform .2s cubic-bezier(.3,1.5,.5,1)}
  .dx-fab:hover{transform:translateY(-3px)}
  .dx-fab img{width:100%;height:100%;object-fit:cover;display:block}.dx-fab .dx-fb{background-color:transparent}
  .dx-fab[hidden]{display:none}
  .dx-scrim{position:fixed;inset:0;z-index:70;background:rgba(38,34,56,.28);display:grid;place-items:center;padding:24px;overflow:auto;font-family:Onest,system-ui,sans-serif}
  .dx-plan{width:min(1180px,100%);background:var(--bg,#ECEBF2);border-radius:30px;box-shadow:0 30px 80px rgba(38,34,56,.3);padding:30px 34px 32px;color:#4A4560;font-variant-numeric:tabular-nums}
  .dx-ph{display:flex;align-items:center;gap:16px}
  .dx-av{width:58px;height:58px;border-radius:18px;box-shadow:4px 4px 10px #CDCADB,-4px -4px 10px #fff;overflow:hidden;position:relative;flex:none}
  .dx-av img{width:100%;height:100%;object-fit:cover;display:block}
  .dx-ph h2{font:700 30px Onest,sans-serif;color:#262238;letter-spacing:-.02em}.dx-ph h2 b{color:#F5906F}
  .dx-ph p{font-size:14.5px;color:#6A6585;margin-top:2px}
  .dx-pr{margin-left:auto;display:flex;gap:12px;align-items:center}
  .dx-sel{border:0;font:500 14px Onest,sans-serif;color:#4101F7;padding:10px 14px;border-radius:12px;background:var(--bg,#ECEBF2);box-shadow:inset 4px 4px 9px #D1CEDE,inset -4px -4px 9px #fff}
  .dx-x{width:40px;height:40px;border-radius:50%;border:0;cursor:pointer;background:var(--bg,#ECEBF2);box-shadow:4px 4px 10px #CDCADB,-4px -4px 10px #fff;color:#6A6585;font-size:16px}
  .dx-say{margin-top:20px;padding:15px 19px;border-radius:18px;box-shadow:inset 4px 4px 9px #D1CEDE,inset -4px -4px 9px #fff;font-size:15.5px;color:#262238;line-height:1.5}.dx-say b{color:#4101F7;font-weight:600}
  .dx-sec{font:600 16px Onest,sans-serif;color:#262238;margin:26px 0 14px;display:flex;align-items:baseline;gap:10px}.dx-sec small{font-weight:400;font-size:13px;color:#6A6585}
  .dx-tg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
  .dx-t{padding:20px;border-radius:20px;box-shadow:8px 8px 18px #CDCADB,-8px -8px 18px #fff;display:flex;gap:16px;align-items:center}
  .dx-ring{width:92px;height:92px;flex:none;position:relative}.dx-ring svg{width:92px;height:92px;transform:rotate(-90deg)}
  .dx-ring b{position:absolute;inset:0;display:grid;place-items:center;font:600 19px Onest,sans-serif;color:#262238}
  .dx-t small{font-size:12.5px;color:#6A6585}.dx-t .v{font:600 22px Onest,sans-serif;color:#262238;margin-top:4px;white-space:nowrap}.dx-t .v em{font-style:normal;font-size:14px;color:#6A6585;font-weight:500}
  .dx-t p{font-size:12.5px;color:#6A6585;margin-top:6px}
  .dx-rce{margin-top:20px;padding:16px 22px 28px;border-radius:20px;box-shadow:4px 4px 10px #CDCADB,-4px -4px 10px #fff}
  .dx-rce .r{display:flex;justify-content:space-between;align-items:baseline;gap:16px;flex-wrap:wrap}.dx-rce b{font:600 15px Onest,sans-serif;color:#262238}.dx-rce span{font-size:13px;color:#6A6585}
  .dx-bar{position:relative;height:14px;border-radius:7px;box-shadow:inset 4px 4px 9px #D1CEDE,inset -4px -4px 9px #fff;margin-top:14px}
  .dx-bar i{position:absolute;left:0;top:0;bottom:0;border-radius:7px;background:linear-gradient(90deg,#8F68FB,#4101F7);max-width:100%}
  .dx-bar s{position:absolute;top:-5px;bottom:-5px;width:2px;background:#262238}.dx-bar u{position:absolute;top:19px;font-size:11.5px;font-weight:600;color:#262238;text-decoration:none;transform:translateX(-50%)}
  .dx-wl{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}
  .dx-w{padding:18px 20px;border-radius:18px;border:0;cursor:pointer;text-align:left;font:inherit;color:inherit;background:var(--bg,#ECEBF2);box-shadow:4px 4px 10px #CDCADB,-4px -4px 10px #fff}
  .dx-w.on{box-shadow:inset 4px 4px 9px #D1CEDE,inset -4px -4px 9px #fff}
  .dx-w .n{font:600 30px Onest,sans-serif;color:#262238}.dx-w .n em{font-style:normal;font-size:13.5px;color:#6A6585;font-weight:500;margin-left:6px}
  .dx-w b{display:block;font-size:14px;color:#262238;font-weight:500;margin-top:2px}.dx-w i{display:block;font-style:normal;font-size:13px;color:#4101F7;font-weight:500;margin-top:8px}
  .dx-w.on b{color:#4101F7}
  .dx-list{margin-top:18px;border-radius:16px;box-shadow:inset 4px 4px 9px #D1CEDE,inset -4px -4px 9px #fff;padding:6px;max-height:340px;overflow:auto}
  .dx-list table{width:100%;border-collapse:collapse;font-size:13px}.dx-list th,.dx-list td{padding:10px;text-align:left;vertical-align:top;border-bottom:1px solid #DEDBE8}
  .dx-list th{font-size:11.5px;font-weight:500;color:#6A6585;position:sticky;top:0;background:#E9E8F0}
  .dx-list tr:last-child td{border-bottom:0}.dx-list td b{font-weight:600;color:#262238}.dx-list td small{display:block;color:#7D7894;font-size:11.5px}
  .dx-list a{color:#4101F7;text-decoration:none;font-weight:500;white-space:nowrap}
  .dx-list .re-ac{margin-top:6px}
  .dx-empty{padding:22px;text-align:center;color:#6A6585;font-size:13.5px}
  .dx-ft{display:flex;gap:14px;justify-content:flex-end;margin-top:24px}
  .dx-lead{border-radius:18px;box-shadow:4px 4px 10px #CDCADB,-4px -4px 10px #fff;padding:14px 16px}
  .dx-lt{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}.dx-lt b{font:600 17px Onest,sans-serif;color:#262238}.dx-lt small{display:block;font-size:12px;color:#6A6585;margin-top:2px}
  .dx-why{font-size:11.5px;font-weight:500;color:#4101F7;padding:5px 9px;border-radius:9px;box-shadow:inset 3px 3px 7px #D1CEDE,inset -3px -3px 7px #fff;white-space:nowrap}
  .dx-tel{display:flex;align-items:center;gap:10px;margin-top:10px;padding:9px 12px;border-radius:13px;box-shadow:inset 4px 4px 9px #D1CEDE,inset -4px -4px 9px #fff}
  .dx-tel svg{width:17px;height:17px;fill:none;stroke:#4101F7;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.dx-tel a{font:600 16px Onest,sans-serif;color:#262238;text-decoration:none;letter-spacing:.02em}
  .dx-tel button{margin-left:auto;border:0;background:none;cursor:pointer;font:500 12.5px Onest,sans-serif;color:#4101F7}
  .dx-kv{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:10px}.dx-kv small{display:block;font-size:11px;color:#6A6585}.dx-kv b{font-size:13px;font-weight:500;color:#262238}
  .dx-nt{margin-top:10px;font-size:13px;color:#4A4560;line-height:1.45}.dx-nt small{display:block;font-size:11px;color:#6A6585;margin-bottom:2px}
  .dx-ep{margin-top:8px;font-size:13px;color:#262238}.dx-ep small{font-size:11px;color:#6A6585;margin-right:6px}
  .dx-err{margin-top:10px;font-size:12.5px;color:#B4441B}
  .dx-phone{position:absolute;right:690px;bottom:66px;height:250px;aspect-ratio:806/1053;opacity:0;transform:translateY(30px) rotate(-8deg);transition:opacity .25s ease,transform .5s cubic-bezier(.3,1.4,.5,1);pointer-events:none;filter:drop-shadow(0 14px 18px rgba(58,42,106,.25))}
  .dx-phone.on{opacity:1;transform:rotate(-4deg)}
  .dx-phone img{width:100%;height:100%;display:block}
  .dx-ps{position:absolute;left:46.4%;top:1.9%;width:47.6%;height:94.2%;border-radius:14px;background:linear-gradient(165deg,#6601FD,#3A01B8 60%,#22007A);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;text-align:center;padding:10px 6px;font-family:Onest,system-ui,sans-serif;overflow:hidden}
  .dx-ps small{font-size:9px;letter-spacing:.02em;opacity:.8}.dx-ps b{font:600 12px Onest,sans-serif;line-height:1.2}.dx-ps span{font-size:10px;opacity:.9}.dx-ps i{font-style:normal;font:600 11px Onest,sans-serif;margin-top:6px;font-variant-numeric:tabular-nums}
  .dx-ps em{width:26px;height:26px;border-radius:50%;background:rgba(255,255,255,.18);display:grid;place-items:center;margin-bottom:4px;animation:dxring 1.4s ease-out infinite}
  .dx-ps em svg{width:13px;height:13px;fill:none;stroke:#fff;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
  @keyframes dxring{0%{box-shadow:0 0 0 0 rgba(255,255,255,.45)}100%{box-shadow:0 0 0 12px rgba(255,255,255,0)}}
  .dx-watch{position:absolute;left:-132px;top:-70px;width:104px;aspect-ratio:784/1053;opacity:0;transform:scale(.7) rotate(-14deg);transition:opacity .25s ease,transform .5s cubic-bezier(.3,1.5,.5,1);pointer-events:none;filter:drop-shadow(0 10px 14px rgba(58,42,106,.25))}
  .dx-watch.on{opacity:1;transform:rotate(-8deg)}
  .dx-watch img{width:100%;display:block}
  .dx-wf{position:absolute;left:34.8%;top:42.9%;width:60.8%;aspect-ratio:1;transform:translate(-50%,-50%);display:grid;place-items:center;color:#fff;font-family:Onest,system-ui,sans-serif;text-align:center}
  .dx-wf svg{position:absolute;inset:4%;width:92%;height:92%;transform:rotate(-90deg)}
  .dx-wf b{font:700 13px Onest,sans-serif;line-height:1}.dx-wf small{display:block;font-size:6.5px;opacity:.75;margin-top:2px}
  .dx-tab{position:fixed;z-index:71;height:190px;pointer-events:none;filter:drop-shadow(0 14px 18px rgba(58,42,106,.25))}
  .dx-lap{display:flex;align-items:center;gap:12px;margin-top:12px}.dx-lap img{width:92px;flex:none}
  .dx-lap div{flex:1;height:8px;border-radius:4px;box-shadow:inset 3px 3px 7px #D1CEDE,inset -3px -3px 7px #fff;overflow:hidden;position:relative}
  .dx-lap div i{position:absolute;top:0;bottom:0;width:40%;border-radius:4px;background:linear-gradient(90deg,#8F68FB,#4101F7);animation:dxload 1.2s ease-in-out infinite}
  @keyframes dxload{0%{left:-40%}100%{left:100%}}
  .dx-hp{display:block;width:86px;margin:10px auto 0}
  .dx-ib button img{width:24px;height:24px;object-fit:contain;transition:filter .2s,opacity .2s}
  .dx-ib button:not(.on) img{filter:grayscale(1);opacity:.45}
  @media (max-width:1250px){.dx-phone{display:none}}
  @media (prefers-reduced-motion:reduce){.dx-ps em,.dx-lap div i{animation:none}.dx-phone,.dx-watch{transition:none}}
  @media (prefers-reduced-motion:reduce){.dx-caret{animation:none}.dx-card{transition:none}.dx-fb,.dx-avc{animation:none}}
  @media (max-width:1000px){.dx-tg,.dx-wl{grid-template-columns:repeat(2,minmax(0,1fr))}}`;

  /* ── the rig: dex moves along the floor, lift goes up and down, sway shifts weight and nods, sq squashes and leans, fl faces left or right ── */
  let LOADED=Promise.resolve(),stage,dex,lift,sway,sq,fl,shadow,card,bub,bts,fab,RUN=0,X=0,ACTIVE=false,SOUND=ls('artium_dx_sound')==='1';
  const EO='cubic-bezier(.2,.8,.3,1)',EI='cubic-bezier(.6,0,.85,.4)',EIO='cubic-bezier(.45,0,.25,1)';
  const W=()=>stage.clientWidth,HOME=()=>W()-130;
  function mount(){
    const st=document.createElement('style');st.dataset.dk='1';st.textContent=css;document.head.appendChild(st);
    stage=document.createElement('div');stage.className='dx-stage';stage.setAttribute('aria-live','polite');
    stage.innerHTML=`<div class="dx-dex"><div class="dx-shadow"></div><div class="dx-lift"><div class="dx-sway"><div class="dx-sq"><div class="dx-fl"></div></div></div></div></div>
      <div class="dx-card" role="dialog" aria-label="Dexter"><div class="dx-who"><div class="dx-me"><i class="dx-bust" aria-hidden="true"></i><div><b>Dexter</b><small class="dx-sub">Your sales assistant.</small></div></div><div class="dx-ib">
      ${DOCK?'<button type="button" data-dx="qa" aria-label="Quick actions" title="Quick actions"><svg viewBox="0 0 24 24"><path d="M13 3L5 13h6l-1 8 8-10h-6z"/></svg></button>':''}<button type="button" data-dx="sound" aria-label="Dexter\u2019s voice" title="Dexter\u2019s voice: on or off"><img src="dexter/g_earbuds.webp" alt=""></button>
      <button type="button" data-dx="close" aria-label="Close" title="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div></div>
      <div class="dx-bub"></div><div class="dx-bts"></div><div class="dx-watch" aria-hidden="true"><img src="dexter/g_watch.webp" alt=""><div class="dx-wf"></div></div></div>
      <div class="dx-phone" aria-hidden="true"><img src="dexter/g_phone.webp" alt=""><div class="dx-ps"></div></div>`;
    document.body.appendChild(stage);
    dex=stage.querySelector('.dx-dex');lift=stage.querySelector('.dx-lift');sway=stage.querySelector('.dx-sway');sq=stage.querySelector('.dx-sq');fl=stage.querySelector('.dx-fl');
    shadow=stage.querySelector('.dx-shadow');card=stage.querySelector('.dx-card');bub=stage.querySelector('.dx-bub');bts=stage.querySelector('.dx-bts');
    POSES.forEach(k=>{const i=new Image();i.src='dexter/'+k+'.webp';i.alt='';i.dataset.k=k;fl.appendChild(i);});
    Object.keys(CLIP).forEach(k=>{const c=CLIP[k],h=330*c.h/c.hc,d=document.createElement('div');d.className='dx-clip';d.dataset.k='c:'+k;
      d.style.cssText=`height:${h.toFixed(1)}px;width:${(h*c.w/c.h).toFixed(1)}px;background-image:url(dexter/c_${k}.webp)`;fl.appendChild(d);});
    Object.keys(BUST).forEach(k=>{const i=new Image();i.src='dexter/b_'+k+'.webp';});
    /* he only walks on once his walk and his talking picture have arrived, so he never walks in invisible */
    LOADED=Promise.all(['c_walk','m_rest'].map(k=>{const i=new Image();i.src='dexter/'+k+'.webp';return(i.decode?i.decode():Promise.resolve()).catch(()=>{});}));
    if(DOCK){let hid=true;fab={get hidden(){return hid;},set hidden(v){hid=!!v;DOCK.away(window,hid&&has());}};
      if(has())DOCK.register(window,()=>{fab.hidden=true;play(hello);});DOCK.away(window,true);}
    else{fab=document.createElement('button');fab.type='button';fab.className='dx-fab';fab.hidden=true;fab.setAttribute('aria-label','Talk to Dexter');fab.title='Dexter';
    fab.innerHTML='<i class="dx-fb"></i>';document.body.appendChild(fab);
    fab.onclick=()=>{fab.hidden=true;play(hello);};}
    soundBtn();
    stage.addEventListener('click',e=>{const b=e.target.closest('[data-dx]');if(!b)return;const a=b.dataset.dx;
      if(a==='sound'){SOUND=!SOUND;ls('artium_dx_sound',SOUND?'1':'0');soundBtn();if(SOUND){ding();setTimeout(()=>speak('Hi. You will hear me now.'),250);}else hush();return;}
      if(a==='qa'){DOCK.menu();return;}
      if(a==='close'){ls('artium_dx_quiet',new Date().toISOString().slice(0,10));play(byeQuiet);return;}
      if(a==='copy'){const t=b.dataset.tel;try{navigator.clipboard.writeText(t);b.textContent='Copied';}catch(e){}return;}
      if(ACT[a])play(ACT[a]);});
  }
  function soundBtn(){const b=stage.querySelector('[data-dx="sound"]');b.classList.toggle('on',SOUND);b.setAttribute('aria-pressed',SOUND);b.title=SOUND?'Dexter\u2019s voice is on. Click to mute him.':'Dexter\u2019s voice is off. Click to hear him.';}
  let CURP='';function pose(k){if(k==='talk')k='m_rest';CURP=k;const a=ALIAS[k],key=a?'c:'+a[0]:k;
    fl.querySelectorAll('[data-k]').forEach(i=>{const on=i.dataset.k===key;i.classList.toggle('on',on);if(i.tagName!=='DIV')return;
      i.style.animation='none';i.style.backgroundPositionX='0';if(on&&!RM){void i.offsetWidth;i.style.animation=`dxcyc ${6*a[1]}ms steps(6,jump-none) ${k==='jump'?'1 forwards':'infinite'}`;}});}
  function mouth(k){fl.querySelectorAll('img').forEach(i=>i.classList.toggle('on',i.dataset.k===k));}
  function bust(c){const b=stage&&stage.querySelector('.dx-bust');if(!b||!BUST[c])return;b.style.backgroundImage=`url(dexter/b_${c}.webp)`;b.onanimationend=null;b.style.animation='none';
    if(RM){b.style.backgroundPositionX=c==='sad'?'100%':'0';return;}void b.offsetWidth;const[ms,it]=BUST[c];b.style.animation=`dxcyc ${6*ms}ms steps(6,jump-none) ${it}`;
    b.onanimationend=()=>{if(c==='sad')setTimeout(()=>{if(b.style.backgroundImage.includes('b_sad'))bust('smile');},700);else bust('smile');};}
  function face(left){fl.style.transform=left?'scaleX(-1)':'';}
  function stop(el){el.getAnimations().forEach(a=>a.cancel());}
  function reset(){[lift,sway,sq,shadow].forEach(stop);}
  function place(x){stop(dex);X=x;dex.style.transform='translateX('+x+'px)';}
  function move(x,ms,ease){const from=X;X=x;if(RM){place(x);return Promise.resolve();}stop(dex);dex.style.transform='translateX('+x+'px)';
    return dex.animate([{transform:'translateX('+from+'px)'},{transform:'translateX('+x+'px)'}],{duration:ms,easing:ease||'linear'}).finished.catch(()=>{});}
  function idle(){if(RM)return;stop(sq);stop(sway);stop(lift);stop(shadow);
    sq.animate([{transform:'scale(1,1)'},{transform:'scale(1.006,1.016)'}],{duration:1700,iterations:Infinity,direction:'alternate',easing:EIO});
    sway.animate([{transform:'translateX(-2px) rotate(-.5deg)'},{transform:'translateX(2px) rotate(.5deg)'}],{duration:2900,iterations:Infinity,direction:'alternate',easing:EIO});}
  const GAIT={walk:{p:360,h:2,lean:.8,sq:.005},jog:{p:210,h:3,lean:1.5,sq:.006},stroll:{p:495,h:1.5,lean:0,sq:.004},tiptoe:{p:420,h:4,lean:3,sq:.008}};   // the clips carry the bob; this only adds weight
  function gait(name,left){if(RM)return;const g=GAIT[name],d=left?-1:1;stop(sq);stop(sway);stop(lift);stop(shadow);
    lift.animate([{transform:'translateY(0)',easing:'cubic-bezier(.25,.6,.4,1)'},{transform:'translateY(-'+g.h+'px)',offset:.5,easing:'cubic-bezier(.6,0,.75,.4)'},{transform:'translateY(0)'}],{duration:g.p,iterations:Infinity});
    sq.animate([{transform:`rotate(${g.lean*d}deg) scale(${1+g.sq},${1-g.sq})`},{transform:`rotate(${g.lean*d}deg) scale(${1-g.sq/2},${1+g.sq/2})`,offset:.5},{transform:`rotate(${g.lean*d}deg) scale(${1+g.sq},${1-g.sq})`}],{duration:g.p,iterations:Infinity});
    shadow.animate([{transform:'scale(1)'},{transform:'scale(.88)',offset:.5},{transform:'scale(1)'}],{duration:g.p,iterations:Infinity});}
  function anticipate(left){if(RM)return Promise.resolve();stop(sq);const d=left?-1:1;
    return sq.animate([{transform:'scale(1,1)'},{transform:`rotate(${-3*d}deg) scale(1.04,.94)`}],{duration:160,easing:EO,fill:'forwards'}).finished.catch(()=>{});}
  async function arrive(x,left){stop(lift);stop(shadow);const d=left?-1:1;
    if(RM){place(x);return;}stop(sq);sq.animate([{transform:`rotate(${2*d}deg)`},{transform:`rotate(${-2*d}deg) scale(1.03,.96)`,offset:.55},{transform:'rotate(0) scale(1,1)'}],{duration:420,easing:EIO});
    await move(x+12*d,200,EO);await move(x,260,EIO);}
  async function swap(k,big){if(RM){pose(k);return;}stop(sq);const a=big?.06:.035;
    const an=sq.animate([{transform:'scale(1,1)'},{transform:`scale(${1+a},${1-a*1.5})`,offset:.35},{transform:`scale(${1-a*.6},${1+a})`,offset:.7},{transform:'scale(1,1)'}],{duration:big?460:380,easing:'ease-out'});
    await wait(big?150:125);pose(k);await an.finished.catch(()=>{});}
  function talk(on){if(RM)return;if(talk.a){talk.a.cancel();talk.a=null;}
    if(on)talk.a=sway.animate([{transform:'translateY(0) rotate(0)'},{transform:'translateY(-2px) rotate(.8deg)',offset:.4},{transform:'translateY(0) rotate(0)'}],{duration:300,iterations:Infinity,composite:'add',easing:EIO});}
  async function jump(id,h){if(RM){pose('jump');return;}stop(sq);stop(sway);stop(lift);stop(shadow);
    pose('jump');const D=720;   // the clip: stand, crouch, take off, in the air, land, settle (120 ms each)
    shadow.animate([{transform:'scale(1)',opacity:1},{transform:'scale(1)',opacity:1,offset:.33},{transform:'scale(.6)',opacity:.45,offset:.6},{transform:'scale(1)',opacity:1,offset:.83},{transform:'scale(1)',opacity:1}],{duration:D});
    await lift.animate([{transform:'translateY(0)'},{transform:'translateY(0)',offset:.33,easing:'cubic-bezier(.15,.7,.35,1)'},{transform:`translateY(-${h}px)`,offset:.6,easing:'cubic-bezier(.65,0,.85,.35)'},{transform:'translateY(0)',offset:.83},{transform:'translateY(0)'}],{duration:D}).finished.catch(()=>{});
    if(id!==RUN)return;await sq.animate([{transform:'scale(1,1)'},{transform:'scale(1.04,.95)',offset:.4},{transform:'scale(1,1)'}],{duration:260,easing:EIO}).finished.catch(()=>{});}
  function confetti(){if(RM)return;const C=['#4101F7','#6601FD','#DD30B1','#F5906F','#C9B8FD'];
    for(let i=0;i<46;i++){const d=document.createElement('div');d.className='dx-cf';d.style.background=C[i%5];d.style.left=X+'px';d.style.top='170px';stage.appendChild(d);
      const a=-Math.PI/2+(Math.random()-.5)*2.3,v=220+Math.random()*240,dx=Math.cos(a)*v,dy=Math.sin(a)*v;
      d.animate([{transform:'translate(0,0)',opacity:1},{transform:`translate(${dx*.8}px,${dy*.6}px) rotate(${(Math.random()-.5)*500}deg)`,opacity:1,offset:.35},{transform:`translate(${dx}px,${dy+420}px) rotate(${(Math.random()-.5)*1000}deg)`,opacity:0}],{duration:1600+Math.random()*700,easing:'cubic-bezier(.25,.6,.5,1)'}).onfinish=()=>d.remove();}}
  function note(){if(RM)return;const n=document.createElement('div');n.className='dx-note';n.textContent='♪';n.style.left=(X+20)+'px';n.style.bottom='330px';stage.appendChild(n);
    n.animate([{transform:'translate(0,0)',opacity:0},{transform:'translate(12px,-26px)',opacity:1,offset:.3},{transform:'translate(30px,-90px)',opacity:0}],{duration:1600,easing:'ease-out'}).onfinish=()=>n.remove();}
  /* sound: soft tones, off until switched on */
  let AC=null;function tone(f,d,t){if(!SOUND)return;try{AC=AC||new AudioContext();const o=AC.createOscillator(),g=AC.createGain();o.type=t||'sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,AC.currentTime);g.gain.exponentialRampToValueAtTime(.16,AC.currentTime+.02);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+d+.02);}catch(e){}}
  const chime=()=>{tone(660,.25);setTimeout(()=>tone(880,.35),120);},ding=()=>tone(990,.3),fanfare=()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,.4,'triangle'),i*110));
  /* his voice: the computer's own speech voice (an Indian English one where the computer has it), only while the earbuds button is on */
  const SY=window.speechSynthesis||null;let VOICE=null;
  function pickVoice(){if(!SY)return;const v=SY.getVoices();if(!v.length)return;const en=v.filter(x=>/^en/i.test(x.lang));
    VOICE=en.find(x=>/en[-_]IN/i.test(x.lang)&&/rishi|male|ravi|prabhat/i.test(x.name))||en.find(x=>/en[-_]IN/i.test(x.lang))||en.find(x=>/daniel|alex|aaron|google uk english male|male/i.test(x.name))||en[0]||null;}
  if(SY){pickVoice();try{SY.addEventListener('voiceschanged',pickVoice);}catch(e){}}
  function hush(){try{if(SY)SY.cancel();}catch(e){}}
  function speak(t){if(!SOUND||!SY)return false;hush();try{const u=new SpeechSynthesisUtterance(t.replace(/₹/g,'rupees ').replace(/\bNATC\b/g,'not answering'));if(VOICE){u.voice=VOICE;u.lang=VOICE.lang;}u.rate=1.04;u.pitch=1.3;SY.speak(u);return true;}catch(e){return false;}}
  async function say(html,buttons,id){if(stage)phone(null);
    await wait(card.classList.contains('on')?0:140);if(id!==RUN)return;card.classList.add('on');bts.innerHTML='';
    const tmp=document.createElement('div');tmp.innerHTML=html;const plain=tmp.textContent;
    const lips=/^m_/.test(CURP);let lastM=0;const voiced=speak(plain);   // with his voice on, the text types at about his speaking pace, so his mouth keeps time with it
    if(RM){bub.innerHTML=html;}else{talk(true);for(let i=1;i<=plain.length;i++){if(id!==RUN){talk(false);if(lips)mouth('m_rest');return;}bub.innerHTML=E(plain.slice(0,i))+'<span class="dx-caret"></span>';
      const ch=plain[i-1].toLowerCase();if(lips){const now=performance.now();if(/[,.?!]/.test(ch)){mouth('m_rest');lastM=now;}else if(/[a-z]/.test(ch)&&now-lastM>=75){mouth(VIS(ch));lastM=now;}}
      await wait(/[,.?!]/.test(plain[i-1])?(voiced?300:140):(voiced?58:26));}talk(false);if(lips)mouth('m_rest');bub.innerHTML=html;}
    if(buttons&&id===RUN){bts.innerHTML=buttons.map((b,i)=>`<button type="button" class="${i?'dx-b2':'dx-b1'}" data-dx="${b[1]}">${b[0]}</button>`).join('');const f=bts.querySelector('button');if(f)f.focus({preventScroll:true});}
  }
  function hide(){hush();card.classList.remove('on');noWatch();if(stage)phone(null);}
  /* gadgets: the phone during a call, the watch with this month's renewals, the tablet into Today's plan, the laptop while reading, the headphones for a break */
  let PT=null;
  function phone(x){const p=stage.querySelector('.dx-phone'),s=p.querySelector('.dx-ps');clearInterval(PT);if(!x){p.classList.remove('on');return;}
    const ph=x.phone||'',pp=ph.length===10?ph.slice(0,5)+' '+ph.slice(5):ph,t0=Date.now();
    s.innerHTML=`<em><svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg></em><small>Calling</small><b>${E(x.name)}</b><span>${E(pp)}</span><i>00:00</i>`;
    const tm=s.querySelector('i');PT=setInterval(()=>{const k=Math.floor((Date.now()-t0)/1000);tm.textContent=String(Math.floor(k/60)).padStart(2,'0')+':'+String(k%60).padStart(2,'0');},1000);p.classList.add('on');}
  function watch(p){const w=stage.querySelector('.dx-watch');if(!p||p.tRen==null){w.classList.remove('on');return;}
    const f=Math.max(0,Math.min(1,p.rnl.length/p.tRen)),C=2*Math.PI*44;
    w.querySelector('.dx-wf').innerHTML=`<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="7"/><circle cx="50" cy="50" r="44" fill="none" stroke="#8F68FB" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C*f} ${C}"/></svg><div><b>${p.rnl.length}/${p.tRen}</b><small>renewals</small></div>`;
    w.classList.add('on');}
  function noWatch(){const w=stage&&stage.querySelector('.dx-watch');if(w)w.classList.remove('on');}
  function tablet(){if(RM)return Promise.resolve();const r=dex.getBoundingClientRect(),t=document.createElement('img');t.src='dexter/g_tablet.webp';t.alt='';t.className='dx-tab';
    t.style.left=(r.left-150)+'px';t.style.top=(r.top-260)+'px';document.body.appendChild(t);
    const dx=innerWidth/2-(r.left-150+75),dy=innerHeight/2-(r.top-260+95);
    const a=t.animate([{transform:'translate(0,40px) scale(.6) rotate(-10deg)',opacity:0},{transform:'translate(0,0) scale(1) rotate(-6deg)',opacity:1,offset:.35},{transform:`translate(${dx}px,${dy}px) scale(3.2) rotate(0deg)`,opacity:0}],{duration:900,easing:'cubic-bezier(.4,0,.2,1)'});
    return new Promise(res=>{setTimeout(res,520);a.onfinish=()=>t.remove();});}
  function sub(t){const e=stage&&stage.querySelector('.dx-sub');if(e)e.textContent=t;}
  function play(fn){const id=++RUN;talk(false);hush();fn(id);}

  /* ── working hours and the greeting ── */
  function hours(now){const d=now.getDay(),h=now.getHours()+now.getMinutes()/60;
    if(d===1)return{open:false,why:'mon'};
    if(d===0)return{open:h>=8&&h<16,why:h<8?'early':'late'};
    return{open:h>=12&&h<21,why:h<12?'early':'late'};}
  function hi(){const h=new Date().getHours();return h<12?'Good morning':h<17?'Good afternoon':'Good evening';}
  function first(){try{const n=(window.ArtiumAuth.user||{}).name||'';return n.trim().split(/\s+/)[0]||'';}catch(e){return'';}}
  /* ── the numbers, read from the Renewals page ── */
  const ready=()=>{try{return!!loaded&&Array.isArray(DUE);}catch(e){return false;}};
  function myCentres(){try{const c=window.RowEdit&&RowEdit.centres?RowEdit.centres():[];return c.filter(x=>CENTRES.some(y=>y.name===x));}catch(e){return[];}}
  let PCEN=null;
  function plan(centre){
    const T=day0(new Date()),P={a:new Date(T.getFullYear(),T.getMonth(),1),b:new Date(T.getFullYear(),T.getMonth()+1,0)};
    const mine=x=>centre==='All'||x.centre===centre,open=x=>x.st!=='paid'&&x.st!=='lost';
    const C=DUE.filter(x=>mine(x)&&inP(x.end,P)),rnl=ALL.filter(x=>mine(x)&&x.tab==='rn'&&inP(x.date,P)),coll=rnl.reduce((s,x)=>s+x.paid,0);
    const key=T.getFullYear()+'-'+String(T.getMonth()+1).padStart(2,'0'),TM=(TARGETS&&TARGETS[key])||{};
    const tg=f=>{const cs=centre==='All'?CENTRES.map(c=>c.name):[centre];let s=0,any=false;cs.forEach(c=>{const v=TM[c]&&TM[c][f];if(v!=null){s+=+v;any=true;}});return any?s:null;};
    const tRen=tg('renewed'),tCol=tg('rncol'),tAtv=tRen&&tCol?tCol/tRen:null,atv=rnl.length?coll/rnl.length:null;
    const yest=new Date(T.getFullYear(),T.getMonth(),T.getDate()-1),ry=ALL.filter(x=>mine(x)&&x.tab==='rn'&&same(x.date,yest)).length;
    const since=new Date(T.getFullYear(),T.getMonth()-1,1);
    const G={
      pay:ITEMS.filter(x=>mine(x)&&open(x)&&same(x.ncd,T)),
      end:DUE.filter(x=>mine(x)&&open(x)&&same(x.end,T)&&!isExt(x)),
      ext:DUE.filter(x=>mine(x)&&open(x)&&isExt(x)&&same(endNow(x),T)),
      miss:ITEMS.filter(x=>mine(x)&&open(x)&&x.ncd<T&&x.ncd>=since)};
    const sum=L=>L.reduce((s,x)=>s+(x.exp||0),0);
    return{T,P,C,rnl,coll,tRen,tCol,tAtv,atv,ry,G,sum,rce:C.length?rnl.length/C.length:null};
  }
  /* ── moments ── */
  async function enter(id,k){ACTIVE=true;if(card.classList.contains('on')&&X===HOME()){await swap(k||'talk');idle();return true;}hide();reset();await Promise.race([LOADED,wait(4000)]);if(id!==RUN)return false;face(true);place(W()+220);pose('walk');gait('walk',true);bust('smile');
    await move(HOME()+12,1400,'cubic-bezier(.3,.1,.6,1)');if(id!==RUN)return false;await arrive(HOME(),true);if(id!==RUN)return false;await swap(k||'talk',true);idle();return true;}
  async function hello(id){
    const H=hours(new Date()),nm=first(),who=nm?', <b>'+E(nm)+'</b>':'';
    if(!(await enter(id)))return;chime();
    if(!H.open){const why=H.why==='mon'?'The centres are closed on Mondays, so enjoy the quiet.':H.why==='early'?'The centres open a little later today. I’ll have your plan ready.':'The centres are closed for the day. Lovely work today.';
      return say(hi()+who+'. '+why,[['See you soon','bye']],id);}
    let line='Ready for today’s renewals?';
    if(ready()){const c=PCEN||defaultCentre(),p=plan(c);setTimeout(()=>{if(id===RUN)watch(p);},350);if(p.ry>1)line=p.ry+' renewals came in yesterday. Fantastic work. Ready for today?';else if(p.ry===1)line='One renewal came in yesterday. Lovely. Ready for today?';if(p.ry)bust('laugh');}
    await say(hi()+who+'. '+line,[['I’m Ready','ready'],['Need More Time','later']],id);}

  async function later(id){noWatch();bust('smile');await swap('relief');idle();await say('No worries. I’ll be here whenever you’re ready.',null,id);await wait(1200);if(id!==RUN)return;exitStroll(id);}
  async function exitStroll(id){hide();await anticipate(false);if(id!==RUN)return;face(false);pose('stroll');gait('stroll');note();const t=setInterval(()=>{if(id===RUN)note();else clearInterval(t);},800);
    await move(W()+220,1950,'cubic-bezier(.4,0,.9,.9)');clearInterval(t);if(id===RUN){fab.hidden=!has();ACTIVE=false;sub('Your sales assistant.');}}
  async function bye(id){await say('See you soon.',null,id);await wait(700);if(id!==RUN)return;exitStroll(id);}
  async function byeQuiet(id){hide();await anticipate(false);if(id!==RUN)return;face(false);pose('walk');gait('walk');await move(W()+220,1400,'cubic-bezier(.4,0,.9,.9)');if(id===RUN){fab.hidden=!has();ACTIVE=false;sub('Your sales assistant.');}}
  async function goReady(id){
    if(!ready()){await swap('talk');idle();await say('Give me a moment. I’m still reading the sheets.',null,id);if(id===RUN)bub.insertAdjacentHTML('beforeend','<div class="dx-lap"><img src="dexter/g_laptop.webp" alt=""><div><i></i></div></div>');
      for(let i=0;i<60&&!ready();i++){await wait(500);if(id!==RUN)return;}if(!ready())return;}
    await say('Brilliant. Here’s your plan for today.',null,id);await wait(600);if(id!==RUN)return;hide();
    noWatch();const tb=tablet();await anticipate(true);if(id!==RUN)return;face(true);pose('jog');gait('jog',true);move(-260,1300,EI).then(()=>{if(id===RUN){fab.hidden=!has();ACTIVE=false;}});await tb;openPlan(true);}
  const ACT={ready:goReady,later,bye,done:cDone,natc:cNatc,callLater:cLater,upd:cUpd,next:cNext,brk:cBreak,showlead:id=>showLead(id,CUR),fixdate:cFix};
  async function celebrate(id,html){if(!(await enter(id,'greet')))return;bust('celebrate');const j=jump(id,70);setTimeout(()=>{if(id===RUN){confetti();fanfare();}},420);await j;if(id!==RUN)return;
    await swap('talk');idle();await say(html,[['Thanks, Dexter','bye']],id);}

  /* ── Phase 2: the call log, the call queue, reminders and suggestions ── */
  const hasSmart=()=>{try{return(window.ArtiumAuth.pages||[]).includes('smart');}catch(e){return false;}};
  let CALLS=[],CREADY=false,ME='',Q2=[],QI=0,CUR=null,SUGG=new Set();
  function loadCalls(){if(!(has()||hasSmart()))return;try{ArtiumAuth.call('dxCalls',{}).then(j=>{
    CALLS=(j.calls||[]).map(r=>({at:r[0],email:r[1],by:r[2],centre:r[3],tab:r[4],row:r[5],id:r[6],name:r[7],out:r[8],remind:r[9]}));ME=j.me||'';CREADY=true;reSmart();}).catch(()=>{});}catch(e){}}
  function reSmart(){try{if(Q==='smart')render();}catch(e){}}
  function lastCall(id){let b=null;CALLS.forEach(c=>{if(c.id===id&&(!b||c.at>b.at))b=c;});return b;}
  function todays(id){const t0=day0(new Date()).getTime();return CALLS.filter(c=>c.id===id&&c.at>=t0);}
  function okNow(x){if(!x||!x.id)return false;const L=todays(x.id);if(!L.length)return true;
    return L.length===1&&L[0].out==='natc'&&Date.now()-L[0].at>=3*3600e3;}   // a first NATC comes back once, three hours later
  async function logCall(x,out,remind){const tab=x.tab==='rn'?'Renewals':'Fresh Sales',row=x.r&&x.r[40];
    const rec={at:Date.now(),email:ME,by:(window.ArtiumAuth.user||{}).name||'',centre:x.centre,tab,row,id:x.id,name:x.name,out,remind:remind||0};CALLS.push(rec);reSmart();
    try{const j=await ArtiumAuth.call('dxLog',{out,centre:x.centre,tab,row,id:x.id,name:x.name,remind:remind||0});if(j&&j.by)rec.by=j.by;if(j&&j.remind)rec.remind=j.remind;return true;}
    catch(e){CALLS.splice(CALLS.indexOf(rec),1);reSmart();return String(e&&e.message||e);}}
  const closeAt=d=>{const c=new Date(d);c.setHours(d.getDay()===0?16:21,0,0,0);return c.getTime();};
  const hm=t=>new Date(t).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'}).replace(/\s?([ap])\.?m\.?/i,' $1m');
  const fn=x=>String(x.name||'').trim().split(/\s+/)[0];
  const openX=x=>x.st!=='paid'&&x.st!=='lost';
  /* visits: the latest note says the parent will visit on a weekday (or tomorrow), and that day is today, within a week of the note */
  const WD=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
  function stamp(line){const m=line.match(/^\s*(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/);if(!m)return null;const y=m[3].length===2?2000+ +m[3]:+m[3];return new Date(y,+m[2]-1,+m[1]);}
  function visitToday(x,T){const line=String(x.desc||'').split('\n')[0];if(!/\bvisit|come to the centre|come by the centre|drop by|walk in/i.test(line))return false;
    const s=stamp(line),gap=s?(T-s)/864e5:null;
    if(/\btomorrow\b/i.test(line))return gap===1;
    const w=WD.findIndex(d=>new RegExp('\\b'+d+'\\b','i').test(line));if(w<0||T.getDay()!==w)return false;
    return s?gap>=0&&gap<=7:false;}
  function queue(centre){if(!ready())return[];const p=plan(centre),T=p.T,mine=x=>centre==='All'||x.centre===centre,seen=new Set(),out=[];
    const add=(L,why)=>L.forEach(x=>{if(okNow(x)&&!seen.has(x.id)){seen.add(x.id);out.push({x,why});}});
    add(DUE.filter(x=>mine(x)&&openX(x)&&visitToday(x,T)),'Visit planned for today');
    add(p.G.pay,'Payment promised for today');add(p.G.miss.slice().sort((a,b)=>b.ncd-a.ncd),'Payment date missed');add(p.G.end,'Membership ends today');add(p.G.ext,'Extension ends today');
    try{const M={m:p.P,p:{a:new Date(T.getFullYear(),T.getMonth()-1,1),b:new Date(T.getFullYear(),T.getMonth(),0)}};
      [['pmp','Due last month'],['rl','Resume Later']].forEach(([k,why])=>{const l=SL_LISTS.find(z=>z.k===k);if(l)add(DUE.filter(x=>mine(x)&&openX(x)&&l.f(x,M)).sort((a,b)=>(b.end||0)-(a.end||0)),why);});}catch(e){}
    return out;}
  const canEd=x=>!!(window.RowEdit&&RowEdit.canEdit&&RowEdit.canEdit(x.centre)&&x.r&&x.r[40]);
  const TEL='<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>';
  function leadHtml(it,err){const x=it.x,ph=x.phone||'',pp=ph.length===10?ph.slice(0,5)+' '+ph.slice(5):ph,note=(window.slNote?slNote(x):String(x.desc||'').split('\n')[0]);
    return`<div class="dx-lead"><div class="dx-lt"><div><b>${E(x.name)}</b><small>${E(x.id)} · ${E(x.centre)}</small></div><span class="dx-why">${E(it.why)}</span></div>
      ${ph?`<div class="dx-tel">${TEL}<a href="tel:+91${E(ph)}">${E(pp)}</a><button type="button" data-dx="copy" data-tel="${E(ph)}">Copy</button></div>`:''}
      <div class="dx-kv"><div><small>Teacher</small><b>${E(x.teacher)||'–'}</b></div><div><small>Course</small><b>${E(x.course)||'–'}</b></div><div><small>Age group</small><b>${E(x.age)||'–'}</b></div></div>
      <div class="dx-nt"><small>Latest discussion</small>${note?E(note.slice(0,200)):'No note yet.'}</div>
      <div class="dx-ep"><small>Expected payment</small>${x.ncd?fd(x.ncd)+' '+x.ncd.getFullYear()+(x.exp?', '+rupee(x.exp):''):'Not set'}</div>${err?`<div class="dx-err">${E(err)}</div>`:''}</div>`;}
  async function showLead(id,it,err){if(!it)return cNext(id);CUR=it;card.classList.add('on');sub('Next call, '+(QI+1)+' of '+Q2.length+' today.');
    if(!err){await swap(it.why==='Payment date missed'||it.why==='Call back, as planned'?'nervous':'talk');idle();}if(id!==RUN)return;
    bub.innerHTML=leadHtml(it,err);phone(it.x);bts.innerHTML=[['Call Completed','done'],['NATC','natc'],['Call Later','callLater']].map((b,i)=>`<button type="button" class="${i?'dx-b2':'dx-b1'}" data-dx="${b[1]}">${b[0]}</button>`).join('');
    const f=bts.querySelector('button');if(f)f.focus({preventScroll:true});}
  function advance(){if(CUR&&Q2[QI]===CUR)QI++;CUR=null;}
  async function nextCall(id,fresh){
    if(fresh||!Q2.length){Q2=queue(PCEN||defaultCentre());QI=0;}
    while(QI<Q2.length&&!okNow(Q2[QI].x))QI++;
    if(QI>=Q2.length){CUR=null;sub('All done.');await swap('relief');idle();return say(Q2.length?'That’s everyone for now. Lovely work.':'No calls are waiting right now. A good time to look through the Smart Lists.',[['Thanks, Dexter','bye']],id);}
    const it=Q2[QI],nd=!it.x.ncd&&window.slNoteDate?slNoteDate(it.x):null;
    if(nd&&canEd(it.x)&&!SUGG.has(it.x.id)){SUGG.add(it.x.id);CUR=it;it.nd=nd;sub('A quick fix.');await swap('talk');idle();
      return say(`<b>${E(fn(it.x))}’s</b> note mentions <b>${fd(nd)}</b>, but the expected payment date is empty. Shall I add it?`,[['Add '+fd(nd),'fixdate'],['Not now','showlead']],id);}
    return showLead(id,it);}
  async function startCalling(id){if(!ready())return;if(!(await enter(id,'talk')))return;nextCall(id,true);}
  async function cDone(id){const it=CUR;if(!it)return;const r=await logCall(it.x,'done');if(id!==RUN)return;if(r!==true)return showLead(id,it,'The call could not be saved: '+r+'.');bust('clap');
    await swap('talk');idle();
    if(canEd(it.x))return say(`Nice work. Would you like to update <b>${E(fn(it.x))}’s</b> details?`,[['Yes, update','upd'],['No, next call','next']],id);
    advance();return nextCall(id);}
  async function cNatc(id){const it=CUR;if(!it)return;const r=await logCall(it.x,'natc');if(id!==RUN)return;if(r!==true)return showLead(id,it,'The call could not be saved: '+r+'.');bust('sad');advance();nextCall(id);}
  async function cLater(id){const it=CUR;if(!it)return;const now=Date.now();let at=Math.min(now+3*3600e3,closeAt(new Date())-30*60e3);if(at<now+20*60e3)at=now+20*60e3;
    const r=await logCall(it.x,'later',at);if(id!==RUN)return;if(r!==true)return showLead(id,it,'The call could not be saved: '+r+'.');
    advance();await swap('relief');idle();await say(`Got it. I’ll remind you about <b>${E(fn(it.x))}</b> once, around <b>${hm(at)}</b>.`,[['Show next call','next'],['Take a break','brk']],id);}
  async function cUpd(id){const it=CUR;advance();if(it){const m=String(window.RowEdit&&RowEdit.actions?RowEdit.actions(it.x):'').match(/data-re="([^"]+)"/);
      if(m){const b=document.createElement('button');b.type='button';b.hidden=true;b.dataset.re=m[1];document.body.appendChild(b);b.click();b.remove();}}
    await say('When you’re done, the next call is ready.',[['Next call','next'],['Take a break','brk']],id);}
  async function cNext(id){advance();nextCall(id);}
  async function cBreak(id){advance();sub('Focus time.');bust('smile');await say('Sure. Focus time. I’ll be right here when you’re ready.',null,id);if(id===RUN)bub.insertAdjacentHTML('beforeend','<img class="dx-hp" src="dexter/g_headphones.webp" alt="">');await wait(1400);if(id!==RUN)return;exitStroll(id);}
  async function cFix(id){const it=CUR;if(!it||!it.nd)return showLead(id,it);bts.innerHTML='';
    try{await RowEdit.quickSave(it.x,{pay:iso(it.nd)});try{build();render();}catch(e){}if(id!==RUN)return;await say(`Done. <b>${fd(it.nd)}</b> is now ${E(fn(it.x))}’s expected payment date.`,null,id);await wait(1100);}
    catch(e){if(id!==RUN)return;await say(E(String(e&&e.message||e)),null,id);await wait(1600);}
    if(id===RUN)showLead(id,it);}
  /* once a minute: a promised call-back that is due (always), or, at most every 30 minutes inside working hours, the next call */
  function dueBack(){const t0=day0(new Date()).getTime(),now=Date.now(),done=JSON.parse(ls('artium_dx_rem')||'{}');
    return CALLS.filter(c=>c.out==='later'&&c.remind&&c.remind<=now&&c.at>=t0&&(!ME||c.email===ME)&&!done[c.id+'|'+c.at]&&!CALLS.some(d=>d.id===c.id&&d.at>c.at));}
  function tick(){if(!stage||ACTIVE||document.getElementById('dx-scrim')||!seen()||!ready()||!CREADY)return;
    const b=dueBack()[0];
    if(b){const done=JSON.parse(ls('artium_dx_rem')||'{}');done[b.id+'|'+b.at]=1;ls('artium_dx_rem',JSON.stringify(done));
      const x=DUE.filter(d=>d.id===b.id).sort((p,q)=>(q.end||0)-(p.end||0))[0];if(!x)return;fab.hidden=true;
      play(async id=>{if(!(await enter(id,'nervous')))return;Q2=[{x,why:'Call back, as planned'}].concat(queue(PCEN||defaultCentre()).filter(i=>i.x.id!==x.id));QI=0;CUR=null;
        await say(`Time to call <b>${E(fn(x))}</b> back, as you planned.`,null,id);await wait(900);if(id===RUN)showLead(id,Q2[0]);});return;}
    const today=new Date().toISOString().slice(0,10);if(!hours(new Date()).open||ls('artium_dx_quiet')===today)return;
    const last=+(ls('artium_dx_pop')||0);if(Date.now()-last<30*60e3)return;
    const q=queue(PCEN||defaultCentre());if(!q.length)return;ls('artium_dx_pop',String(Date.now()));fab.hidden=true;play(id=>startCalling(id));}

  /* ── Today's plan ── */
  function defaultCentre(){const m=myCentres();if(m.length===1)return m[0];try{return selCentre&&selCentre!=='All'?selCentre:'All';}catch(e){return'All';}}
  let OPENG=null;
  const ring=(p)=>{const f=Math.max(0,Math.min(1,p||0))*264;return`<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="none" stroke="#DEDBE8" stroke-width="10"/><circle cx="50" cy="50" r="42" fill="none" stroke="url(#dxg)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${f} 264"/><defs><linearGradient id="dxg"><stop offset="0" stop-color="#8F68FB"/><stop offset="1" stop-color="#4101F7"/></linearGradient></defs></svg>`;};
  const pct=(a,b)=>b?Math.round(a/b*100):null;
  function openPlan(grow){
    const c=PCEN||defaultCentre();PCEN=c;OPENG=null;
    let s=document.getElementById('dx-scrim');if(!s){s=document.createElement('div');s.id='dx-scrim';s.className='dx-scrim';document.body.appendChild(s);
      s.addEventListener('click',e=>{if(e.target===s||e.target.closest('[data-dxp="x"]')){closePlan();return;}
        const g=e.target.closest('[data-dxg]');if(g){OPENG=OPENG===g.dataset.dxg?null:g.dataset.dxg;drawPlan();return;}
        if(e.target.closest('[data-dxp="start"]')){closePlan();fab.hidden=true;play(id=>startCalling(id));return;}
        if(e.target.closest('[data-dxp="smart"]')){closePlan();try{if(canSub('smart')){Q='smart';store('artium_rn_q',Q);render();window.scrollTo(0,0);}}catch(err){}}});
      s.addEventListener('change',e=>{if(e.target.id==='dx-cen'){PCEN=e.target.value;OPENG=null;drawPlan();}});
      document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.getElementById('dx-scrim'))closePlan();});}
    drawPlan();const x=s.querySelector('.dx-x');if(x)x.focus({preventScroll:true});
    if(grow&&!RM){const pl=s.querySelector('.dx-plan');if(pl)pl.animate([{transform:'scale(.55)',opacity:0},{transform:'scale(1.02)',opacity:1,offset:.7},{transform:'scale(1)',opacity:1}],{duration:520,easing:'cubic-bezier(.2,.8,.3,1)'});s.animate([{opacity:0},{opacity:1}],{duration:300});}
  }
  function closePlan(){const s=document.getElementById('dx-scrim');if(s)s.remove();fab.hidden=!has();}
  function drawPlan(){
    const s=document.getElementById('dx-scrim');if(!s)return;const c=PCEN,p=plan(c),T=p.T,mine=myCentres();
    const pick=mine.length===1?'':`<select class="dx-sel" id="dx-cen" aria-label="Centre"><option value="All"${c==='All'?' selected':''}>All centres</option>${CENTRES.map(x=>`<option${x.name===c?' selected':''}>${E(x.name)}</option>`).join('')}</select>`;
    const H=hours(new Date()),openTxt=T.getDay()===1?'The centres are closed today.':T.getDay()===0?'The centres are open from 8 am to 4 pm today.':'The centres are open from 1 pm to 9 pm today.';
    const left=p.tRen!=null?Math.max(0,p.tRen-p.rnl.length):null,G=p.G;
    let adv=[];if(left)adv.push(`You’re <b>${left} renewal${left===1?'':'s'}</b> away from this month’s target.`);else if(p.tRen!=null)adv.push('This month’s renewal target is <b>reached</b>. Wonderful.');
    if(G.pay.length)adv.push(`Start with the <b>${G.pay.length} payment${G.pay.length===1?'':'s'} promised for today</b>${G.miss.length?`, then the ${G.miss.length} missed earlier`:''}.`);
    else if(G.miss.length)adv.push(`Start with the <b>${G.miss.length} payment date${G.miss.length===1?'':'s'} missed</b> before today.`);
    else if(G.end.length+G.ext.length)adv.push(`Call the <b>${G.end.length+G.ext.length}</b> learners whose membership ends today.`);
    if(!adv.length)adv.push('Nothing urgent today. A good day to work through the Smart Lists.');
    const card=(lab,val,of,p0,note)=>`<div class="dx-t"><div class="dx-ring">${ring(p0)}<b>${p0==null?'–':Math.round(p0*100)+'%'}</b></div><div><small>${lab}</small><div class="v">${val}${of?` <em>of ${of}</em>`:''}</div><p>${note}</p></div></div>`;
    const rce=p.rce==null?null:Math.round(p.rce*100),need=p.C.length?Math.max(0,Math.ceil(.85*p.C.length)-p.rnl.length):0;
    const grp=(k,lab,n,amt,cta)=>`<button type="button" class="dx-w${OPENG===k?' on':''}" data-dxg="${k}" aria-expanded="${OPENG===k}"><div class="n">${n}${amt?`<em>${rupee(amt)}</em>`:''}</div><b>${lab}</b><i>${cta}</i></button>`;
    let list='';
    if(OPENG){const L=G[OPENG];list=`<div class="dx-list">${L.length?`<table><thead><tr><th>Learner</th><th>Teacher and course</th><th>Due</th><th>Promised</th><th>Latest discussion</th><th>Phone</th></tr></thead><tbody>${L.slice(0,80).map(x=>{
      const ac=window.RowEdit&&RowEdit.actions?RowEdit.actions(x):'';const desc=String(x.desc||'').split('\n')[0];
      return`<tr><td><b>${E(x.name)}</b><small>${E(x.id)}${c==='All'?' · '+E(x.centre):''}</small>${ac}</td><td>${E(x.teacher)}<small>${E(x.course)}</small></td><td>${fd(endNow(x))}</td><td>${x.ncd?fd(x.ncd)+(x.exp?'<small>'+rupee(x.exp)+'</small>':''):'<small>Not set</small>'}</td><td style="max-width:300px">${E(desc.slice(0,160))||'<small>No note yet.</small>'}</td><td>${x.phone?`<a href="tel:+91${E(x.phone)}">${E(x.phone)}</a>`:''}</td></tr>`;}).join('')}</tbody></table>`:'<div class="dx-empty">No one here today.</div>'}</div>`;}
    s.innerHTML=`<div class="dx-plan" role="dialog" aria-modal="true" aria-label="Today’s plan">
      <div class="dx-ph"><div class="dx-av"><i class="dx-avc"></i></div><div><h2>Today’s plan<b>.</b></h2><p>${DAYS[T.getDay()]}, ${T.getDate()} ${MONF[T.getMonth()]} ${T.getFullYear()}. ${openTxt}</p></div><div class="dx-pr">${pick}<button type="button" class="dx-x" data-dxp="x" aria-label="Close">✕</button></div></div>
      <div class="dx-say">${adv.join(' ')}</div>
      <div class="dx-sec">This month <small>1 to ${T.getDate()} ${MONF[T.getMonth()]}${c==='All'?', all centres':', '+E(c)}.</small></div>
      <div class="dx-tg">${card('Renewal target',p.rnl.length,p.tRen!=null?p.tRen:'',p.tRen?p.rnl.length/p.tRen:null,p.tRen==null?'No target set for this month.':left?left+' more to reach it.':'Target reached.')}
        ${card('Collection target',rupee(p.coll),p.tCol!=null?rupee(p.tCol):'',p.tCol?p.coll/p.tCol:null,p.tCol==null?'No target set for this month.':p.coll<p.tCol?rupee(p.tCol-p.coll)+' to go.':'Target reached.')}
        ${card('ATV',p.atv!=null?rupee(p.atv):'–',p.tAtv!=null?rupee(p.tAtv):'',p.tAtv&&p.atv?p.atv/p.tAtv:null,p.tAtv==null?'Target ATV comes from the two targets.':'Longer packages lift it most.')}</div>
      <div class="dx-rce"><div class="r"><b>Renewal collection efficiency, ${rce==null?'–':rce+'%'}.</b><span>${rce==null?'No renewals are due this month yet.':rce>=85?'Above the 85% goal. Keep it there.':'The goal is 85%. '+need+' more renewal'+(need===1?'':'s')+' gets you there.'}</span></div>
        <div class="dx-bar"><i style="width:${Math.min(100,rce||0)}%"></i><s style="left:85%"></s><u style="left:85%">85%</u></div></div>
      <div class="dx-sec">Today’s calls <small>Learners still not renewed.</small></div>
      <div class="dx-wl">${grp('pay','Payments promised for today',G.pay.length,p.sum(G.pay),'Call these first.')}${grp('end','Memberships ending today',G.end.length,0,'Call these.')}${grp('ext','Extensions ending today',G.ext.length,0,'Call these.')}${grp('miss','Payment dates missed before today',G.miss.length,p.sum(G.miss),'Call these.')}</div>
      ${list}
      <div class="dx-ft">${(()=>{try{return canSub('smart');}catch(e){return false;}})()?'<button type="button" class="dx-b2" data-dxp="smart">Open Smart Lists</button>':''}<button type="button" class="dx-b1" data-dxp="start">Start calling</button></div></div>`;
  }

  /* ── start: greet once a day, after the page has its data ── */
  /* the site loads pages ahead in hidden frames: Dexter waits until his page is actually on screen */
  function seen(){if(document.visibilityState!=='visible')return false;try{const f=window.frameElement;if(!f)return true;return !f.hidden&&getComputedStyle(f).visibility!=='hidden'&&f.offsetWidth>0;}catch(e){return true;}}
  function whenSeen(fn){if(seen())return fn();const t=setInterval(()=>{if(seen()){clearInterval(t);fn();}},400);}
  function start(){loadCalls();if(!has())return;mount();setInterval(tick,60e3);ls('artium_dx_pop',String(Math.max(+(ls('artium_dx_pop')||0),Date.now()-20*60e3)));
    const today=new Date().toISOString().slice(0,10),k='artium_dx_greet';
    if(ls(k)===today){fab.hidden=false;return;}
    whenSeen(()=>{ls(k,today);setTimeout(()=>{if(seen())play(hello);else whenSeen(()=>play(hello));},RM?200:900);});}
  window.Dexter={lastCall,callsReady:()=>CREADY,onData(){},open:()=>{if(stage){fab.hidden=true;play(hello);}},plan:()=>stage&&openPlan(),
    celebrate:html=>{if(stage)play(id=>celebrate(id,html));}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
