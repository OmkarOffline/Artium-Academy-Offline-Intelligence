/* ── Story slides, shared by the Weekly Offline Review and the Execs Call ──
   Purposes: Update (the update cards, drawn by the page itself), Highlight (text, photos and videos), Numbers, Learning,
   and the story slides told from a problem statement: a challenge or an initiative, each as an Introduction or a Follow-up update.
   A story slide keeps only which problem it tells and which parts it shows; the words, tasks and progress come live from the
   Problem Statements page, so a change there (or here, saved to the problem) shows on every slide at once. */
(function(){
const e=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dot=t=>{t=String(t||'').trim();return !t||/[.!?…"”)]$/.test(t)?t:t+'.';};   // every sentence ends with a full stop
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const dShort=s=>{const d=/^\d{4}-\d{2}-\d{2}$/.test(s)?new Date(s+'T00:00:00'):new Date(s);return isNaN(d)?'':d.getDate()+' '+MON[d.getMonth()];};
const dLong=s=>{const d=/^\d{4}-\d{2}-\d{2}$/.test(s)?new Date(s+'T00:00:00'):new Date(s);return isNaN(d)?'':d.getDate()+' '+MON[d.getMonth()]+' '+d.getFullYear();};
const first=n=>String(n||'').split(/\s+/)[0];

/* ── The slide kinds ── */
const KINDS={cin:['Challenge · introduction','A challenge, told from its problem statement.'],cfu:['Challenge · follow-up update','What moved since we introduced a challenge.'],
  iin:['Initiative · introduction','An initiative, told from its problem statement.'],ifu:['Initiative · follow-up update','What moved since we introduced an initiative.'],
  tm:['Highlight','Text with any mix of photos and videos.'],num:['Numbers','Up to four figures that matter.'],lrn:['Learning','Short reflections and lessons.']};
const STORY=['cin','cfu','iin','ifu'];
const PARTS={cin:[['obs','What we observed'],['root','Root cause'],['sol','The way forward'],['ask','The ask'],['aim','What we are aiming for'],['prog','Progress']],
  iin:[['gap','The gap'],['big','How big it is'],['whom','Who it hurts'],['sol','What we\'re doing'],['succ','What success looks like'],['aim','What we are aiming for'],['prog','Progress']],
  cfu:[['done','Since the last review'],['learn','What we\'ve learnt'],['now','Where we are now'],['next','What\'s next']],
  ifu:[['done','Since the last review'],['learn','What we\'ve learnt'],['now','Where we are now'],['next','What\'s next']]};
// when a story is too long for one slide, it continues on a second: these parts go on the first, the rest on the second
const PAGE1={cin:['obs','root','sol'],iin:['gap','big','whom','sol'],cfu:['done','learn'],ifu:['done','learn']};
const isStory=t=>STORY.includes(t);
const kindOfT=t=>t==='cin'||t==='cfu'?'p':'i';

/* ── Readiness: as on the Problem Statements page ── */
const SURE={conf:'Confirmed',likely:'Likely',inv:'Under investigation'};
function rdy(p){const K=p.kind==='i'?'i':'p',o=p.out||{},ev=p.ev||[],ar=p.areas||[];
  return[!!String(p.what||'').trim(),ev.length>0&&ev.some(x=>x.s!=='heard'),(p.why||[]).length>=2,(p.whom||[]).some(w=>w.who&&w.how),!!String(p.ifn||'').trim()||(p.cons||[]).length>0,
    ar.length>0&&ar.every(a=>a.note),!!p.root&&(p.sure==='conf'||(!!p.sure&&!!p.rby)),!!String(p.sol||'').trim(),!!o.what&&!!o.by,!!p.self||(p.asks||[]).length>0,!!String(p.succ||'').trim()].filter(Boolean).length;}

/* ── Working copies: wording changed on the slide page, before it is saved to the problem statement ── */
const WP={};
const probOf=(ctx,id)=>WP[id]||(ctx.P||[]).find(p=>p.id===id)||null;

/* ── Small pieces ── */
const ttl=t=>{t=dot(String(t||'').trim());const w=t.split(' ');if(w.length<3)return`<em>${e(t)}</em>`;const k=w.length>=5?2:1;return e(w.slice(0,-k).join(' '))+' <em>'+e(w.slice(-k).join(' '))+'</em>';};
const bar=(pct,cls)=>`<div class="sx-pg${cls?' '+cls:''}"><div class="t"><span>Progress</span><b>${pct==null?'No tasks yet':pct+'%'}</b></div><div class="sxbar"><i style="width:${pct||0}%"></i></div></div>`;
const aimHtml=o=>o&&(o.from||o.to)?`<div class="sx-aim"><small class="lb">What we are aiming for</small><div class="sxrow">${o.from?`<div><small>From</small><b>${e(o.from)}</b></div>`:''}${o.from&&o.to?'<span class="ar">→</span>':''}${o.to?`<div><small>To</small><b>${e(o.to)}</b></div>`:''}${o.by?`<div class="by"><small>By</small><b>${e(dLong(o.by))}</b></div>`:''}</div></div>`:'';
const asksHtml=p=>{const A=(p.asks||[]).filter(a=>a.team||a.what).slice(0,3);if(!A.length&&!p.self)return'';
  return`<div class="sx-ask"><small>The ask</small>${A.length?A.map(a=>`<p><b>${e(a.team)}${a.team?':':''}</b> ${e(dot(String(a.what||'').replace(/\.$/,'')+(a.by?', by '+dShort(a.by):'')))}</p>`).join(''):'<p>We can do this ourselves.</p>'}</div>`;};
const LOGO={v:'<img class="sx-logo" src="brand/lockup-violet.png" alt="Artium Academy">',w:'<img class="sx-logo" src="brand/lockup-white.png" alt="Artium Academy">'};
const foot=(ctx,dark)=>`<div class="sx-ft${dark?' dk':''}">${ctx.go||''}</div>`;
const emptyNote=(t,dark)=>`<div class="sx-none${dark?' dk':''}">${e(t)}</div>`;

/* ── Drawing a story slide ── */
function render(s,ctx){
  const T=s.tpl;
  if(!ctx.thumb)LASTCTX=ctx;
  if(T==='flw')return renderFlw(s,ctx);if(T==='agr')return renderAgr(s,ctx);
  if(isPurp(T))return renderPurp(s,ctx);
  if(T==='tm')return renderTm(s,ctx);if(T==='num')return renderNum(s,ctx);if(T==='lrn')return renderLrn(s,ctx);
  const p=probOf(ctx,s.ps);
  if(!p)return`<div class="sx sx-blank"><div><b>${e(KINDS[T][0])}</b><span>${s.ps?'This problem statement was deleted, or you can\'t see it. Choose another in Edit.':'Choose a problem statement for this slide in Edit.'}</span></div>${foot(ctx)}</div>`;
  const on=k=>(!s.parts||!s.parts.length||s.parts.includes(k))&&(!s.pg||(s.pg===1?PAGE1[T].includes(k):!PAGE1[T].includes(k)));
  const z=s.z||1,cont=s.pg===2?'<span class="sx-cont">(continued)</span>':'';
  if(T==='cin'){
    const o=p.out||{},tl=String(p.title||'').length;
    const obs=on('obs')&&(p.what||p.fig)?(p.fig?`${p.figl&&p.what?`<p class="sx-lead">${e(dot(p.what))}</p>`:''}<div class="sx-obs"><b>${e(p.fig)}</b><span>${e(dot(p.figl||p.what))}</span></div>`:`<p class="sx-obs-w">${e(dot(p.what))}</p>`):'';
    const root=on('root')&&p.root?`<div class="sx-rc"><small>Root cause</small><p>${e(dot(p.root))}</p></div>`:'';
    const sol=on('sol')&&p.sol?`<div class="sx-hope"><div class="lab"><i>☀</i>The way forward</div><p>${e(dot(p.sol))}</p></div>`:'';
    return`<div class="sx sx-cin" style="--z:${z}"><div class="dark"></div><div class="light"></div>${LOGO.v}
      <div class="L"><div class="chipE"><i>?</i>Introducing a challenge</div><h1 style="${tl>70?'font-size:44px':tl>48?'font-size:48px':''}">${e(dot(p.title))}${cont}</h1>
        <div class="sv">${obs}${root}</div></div>
      <div class="R"><div class="sv">${sol}${on('ask')?asksHtml(p):''}${on('aim')?aimHtml(o):''}</div>${on('prog')?bar(p.prog):''}</div>${foot(ctx,true)}</div>`;
  }
  if(T==='iin'){
    const o=p.out||{},gap=p.fig&&!p.figl?'':p.what;
    const big=on('big')&&p.fig?`<small class="gl2">How big it is</small><div class="sx-sev"><b>${e(p.fig)}</b><span>${e(dot(p.figl||p.what))}</span></div>`:'';
    const W=(p.whom||[]).filter(w=>w.who);
    const whom=on('whom')&&W.length?`<small class="gl2">Who it hurts</small><div class="sx-who">${W.slice(0,3).map(w=>`<div><b>${e(w.who)}</b><span>${e(dot(w.how))}</span></div>`).join('')}</div>`:'';
    const tl=String(p.title||'').length;
    return`<div class="sx sx-iin" style="--z:${z}"><div class="sun"></div><div class="glow"></div>${LOGO.v}
      <div class="L"><div class="chip"><i>☀</i>Introducing an initiative${cont}</div><div class="sv">${on('gap')&&gap?`<small class="gl">The gap</small><div class="gap">${e(dot(gap))}</div>`:''}${big}${whom}</div></div>
      <div class="R"><div class="lab"><i>✦</i>The initiative</div><h1 style="${tl>56?'font-size:44px':''}">${ttl(p.title)}</h1>
        <div class="sv">${on('sol')&&p.sol?`<div class="ex">${e(dot(p.sol))}</div>`:''}${on('succ')&&p.succ?`<div class="sc"><small>⚑ What success looks like</small><p>${e(dot(p.succ))}</p></div>`:''}${on('aim')?aimHtml(o):''}</div>${on('prog')?bar(p.prog,'in'):''}</div>${foot(ctx,true)}</div>`;
  }
  // follow-up updates
  const C=T==='cfu',o=p.out||{},since=ctx.since,until=ctx.until;
  const done=(p.tasks||[]).filter(t=>t.status==='cmp'&&t.completed&&(!since||new Date(t.completed)>=since)&&(!until||new Date(t.completed)<until)).slice(0,4);
  const next=(p.tasks||[]).filter(t=>t.status!=='cmp').sort((a,b)=>String(a.due||'9').localeCompare(String(b.due||'9'))).slice(0,3);
  const L=(p.learn||[]).filter(Boolean).slice(-3);
  const n=k=>`<i class="n">${k}</i>`;let k=0;
  const sec1=on('done')?`<div class="sec">${n(++k)}Since the last review</div>${done.length?`<ul class="done">${done.map(t=>`<li><i>✓</i><span>${e(dot(t.title))}</span><small>${e(t.owners.map(first).join(', '))}</small></li>`).join('')}</ul>`:emptyNote('Nothing completed since the last review.')}`:'';
  const sec2=on('learn')?(C?`<div class="lrn"><div class="sec">${n(++k)}What we've learnt</div>${L.length?`<ul>${L.map(x=>`<li>${e(dot(x))}</li>`).join('')}</ul>`:emptyNote('No learnings added yet.')}</div>`
    :`<div class="sxhero"><div class="sec">${n(++k)}What we've learnt</div>${L.length?`<ol>${L.map((x,j)=>`<li><b>${j+1}</b><span>${e(dot(x))}</span></li>`).join('')}</ol>`:emptyNote('No learnings added yet.')}</div>`):'';
  const sec3=on('now')?`<div class="card"><div class="sec">${n(++k)}Where we are now</div>${o.from||o.now||o.to?`<div class="nums">${o.from?`<div><small>From</small><b>${e(o.from)}</b></div><span class="ar">→</span>`:''}<div class="now"><small>Now</small><b>${e(o.now||'—')}</b></div>${o.to?`<span class="ar">→</span><div><small>Aim${o.by?' · '+e(dShort(o.by)):''}</small><b>${e(o.to)}</b></div>`:''}</div>`:''}${bar(p.prog)}</div>`:'';
  const sec4=on('next')?`<div class="sec" style="margin-top:28px">${n(++k)}What's next</div>${next.length?`<ul class="next">${next.map(t=>`<li><i></i><span>${e(dot(t.title))}</span><small>${e([t.owners.map(first).join(', '),t.due?dShort(t.due):''].filter(Boolean).join(' · '))}</small></li>`).join('')}</ul>`:emptyNote('No open tasks. Add one on the Problem Statements page.')}`:'';
  const tl=String(p.title||'').length;
  return`<div class="sx sx-fu ${C?'c':'i'}" style="--z:${z}"><div class="sxband"></div>${LOGO.w}
    <div class="hd"><div class="chip"><i>↻</i>Follow-up update · ${C?'Challenge':'Initiative'}</div><h1 style="${tl>60?'font-size:38px':''}">${e(dot(p.title))}${cont}</h1>${C&&p.sol?`<div class="wf">The way forward: <b>${e(dot(p.sol))}</b></div>`:!C&&p.what?`<div class="wf">The gap: <b>${e(dot(p.what))}</b></div>`:''}</div>
    <div class="L sv">${sec1}${sec2}</div><div class="R sv">${sec3}${sec4}</div>${foot(ctx)}</div>`;
}

/* ── Highlight: text with photos and videos, set at slight angles in white frames ── */
const SHP={l:16/9,s:1,q:3/4,p:9/16};
const ratio=m=>SHP[m.o]||((+m.w||16)/(+m.h||9));
// the best way to fit the photos and videos in a box: one row, one column, two rows, or the first one tall beside the rest
function layout(ms,W,H,g){
  const n=ms.length,a=ms.map(ratio);if(!n)return[];
  const cands=[];
  const row=(ix,x,y,w,h)=>{const sa=ix.reduce((t,i)=>t+a[i],0);let hh=Math.min(h,(w-g*(ix.length-1))/sa);let cx=x;return{h:hh,rects:ix.map(i=>{const r={i,x:cx,y,w:hh*a[i],h:hh};cx+=r.w+g;return r;}),w:hh*sa+g*(ix.length-1)};};
  const col=(ix,x,y,w,h)=>{const si=ix.reduce((t,i)=>t+1/a[i],0);let ww=Math.min(w,(h-g*(ix.length-1))/si);let cy=y;return{w:ww,rects:ix.map(i=>{const r={i,x,y:cy,w:ww,h:ww/a[i]};cy+=r.h+g;return r;}),h:ww*si+g*(ix.length-1)};};
  const all=[...Array(n).keys()];
  cands.push(row(all,0,0,W,H).rects);
  if(n<=3)cands.push(col(all,0,0,W,H).rects);
  for(let k=1;k<n;k++){const A=all.slice(0,k),B=all.slice(k);const sa=A.reduce((t,i)=>t+a[i],0),sb=B.reduce((t,i)=>t+a[i],0);
    let h1=(W-g*(A.length-1))/sa,h2=(W-g*(B.length-1))/sb;const sc=Math.min(1,(H-g)/(h1+h2));h1*=sc;h2*=sc;
    const r1=row(A,0,0,W,h1),r2=row(B,0,h1+g,W,h2);cands.push(r1.rects.concat(r2.rects));}
  if(n>=2){// the first one tall on the left, the others on the right as a column or two rows
    const rest=all.slice(1);
    for(let wl=0.3;wl<=0.7;wl+=0.05){const lw=Math.min(W*wl,H*a[0]),lh=lw/a[0];const rw=W-lw-g;if(rw<60)continue;
      const c=col(rest,lw+g,0,rw,H);cands.push([{i:0,x:0,y:0,w:lw,h:lh}].concat(c.rects));
      if(rest.length>=2)for(let k=1;k<rest.length;k++){const A=rest.slice(0,k),B=rest.slice(k),sa=A.reduce((t,i)=>t+a[i],0),sb=B.reduce((t,i)=>t+a[i],0);
        let h1=(rw-g*(A.length-1))/sa,h2=(rw-g*(B.length-1))/sb;const sc=Math.min(1,(H-g)/(h1+h2));h1*=sc;h2*=sc;
        cands.push([{i:0,x:0,y:0,w:lw,h:lh}].concat(row(A,lw+g,0,rw,h1).rects,row(B,lw+g,h1+g,rw,h2).rects));}}}
  let best=null,bs=-1;
  cands.forEach(rs=>{const x2=Math.max(...rs.map(r=>r.x+r.w)),y2=Math.max(...rs.map(r=>r.y+r.h));if(x2>W+1||y2>H+1)return;
    const area=rs.reduce((t,r)=>t+r.w*r.h,0),minA=Math.min(...rs.map(r=>r.w*r.h));const sc=area+minA*1.5;if(sc>bs){bs=sc;best=rs;}});
  best=best||cands[0];
  // centre the group in the box
  const x2=Math.max(...best.map(r=>r.x+r.w)),y2=Math.max(...best.map(r=>r.y+r.h)),dx=(W-x2)/2,dy=(H-y2)/2;
  return best.map(r=>Object.assign({},r,{x:r.x+dx,y:r.y+dy}));
}
const TILT=[-2,1.5,-1,2];
function mediaInner(m,k,ctx){
  const thumb=ctx.thumb,fit=m.fit==='contain'?' contain':'';
  if(m.kind==='yt'){if(thumb)return`<div class="md vthumb"><img src="https://i.ytimg.com/vi/${e(m.id)}/hqdefault.jpg" alt="" style="width:100%;height:100%;object-fit:cover"><div class="ph">${ctx.PLAY||''}</div></div>`;
    return`<div class="md"><iframe src="https://www.youtube-nocookie.com/embed/${e(m.id)}?rel=0&modestbranding=1&playsinline=1" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen title="YouTube video"></iframe></div>`;}
  if(m.kind==='ig'){const url=`https://www.instagram.com/${m.igk==='p'?'p':'reel'}/${e(m.id)}/`;
    if(thumb)return`<div class="md vthumb ig"><div class="ph">${ctx.PLAY||''}</div></div>`;
    return`<div class="md ig"><iframe src="${url}embed/" allow="autoplay; encrypted-media; fullscreen" allowfullscreen scrolling="no" title="Instagram"></iframe><a class="igo" href="${url}" target="_blank" rel="noopener">Open in Instagram ↗</a></div>`;}
  return ctx.tile(Object.assign({},m,{fit:m.fit==='screen'?'cover':m.fit}),k,m.kind,thumb);
}
function renderTm(s,ctx){
  const ms=(s.media||[]).filter(Boolean),scr=ms.find(m=>m.fit==='screen'),rest=ms.filter(m=>m!==scr);
  const BX={x:700,y:250,w:830,h:590},rs=layout(rest,BX.w,BX.h,28);
  const tiles=rs.map((r,j)=>{const m=rest[r.i];return`<div class="m${m.kind==='ig'?' igm':''}" style="left:${(BX.x+r.x).toFixed(1)}px;top:${(BX.y+r.y).toFixed(1)}px;width:${r.w.toFixed(1)}px;height:${r.h.toFixed(1)}px;transform:rotate(${TILT[j%4]}deg)">${mediaInner(m,ms.indexOf(m),ctx)}</div>`;}).join('');
  const lines=(s.lines||[]).length?`<ul class="sxt">${ctx.rich(s.lines)}</ul>`:'';
  const big=s.bn?`<div class="sxbig"><b>${e(s.bn)}</b><span>${e(s.bl||'')}</span></div>`:'';
  const card=big||lines||s.head?`<div class="glass${rest.length?'':' wide'}">${s.head?`<h3>${e(s.head)}</h3>`:''}${big}${lines}</div>`:'';
  const empty=!ms.length&&!card&&ctx.edit?emptyNote('Add text, photos or videos to this slide.'):'';
  return`<div class="sx sx-tm${scr?' scr':''}" style="--z:${s.z||1}">${scr?`<div class="bg">${mediaInner(scr,ms.indexOf(scr),ctx)}</div><div class="shade"></div>`:''}<i class="cf" style="left:560px;top:860px;background:#FF9ACB"></i><i class="cf" style="left:1300px;top:90px;background:#B9A4F7"></i><i class="cf" style="left:1050px;top:862px;background:#FFB27A;width:8px;height:12px"></i>
    ${scr?LOGO.w:LOGO.v}<div class="top"><div class="lab"><i>✦</i>Highlight${s.cont?' <span class="sx-cont">(continued)</span>':''}</div><h1>${ttl(s.title||'Highlight')}</h1></div>
    <div class="sv">${card}${empty}</div>${tiles}<div class="sx-foot">${e(ctx.foot||'')}</div>${foot(ctx,!!scr)}</div>`;
}
function renderNum(s,ctx){
  const F=(s.figs||[]).filter(f=>f.v||f.l),n=F.length;
  return`<div class="sx sx-num" style="--z:${s.z||1}">${LOGO.w}<div class="top"><div class="lab"><i>#</i>Numbers</div><h1>${ttl(s.title||'Numbers')}</h1></div>
    <div class="sv"><div class="figs n${n}">${F.map(f=>`<div class="nfg"><b>${e(f.v)}</b><span>${e(f.l)}</span>${f.n?`<p>${e(dot(f.n))}</p>`:''}</div>`).join('')||(ctx.edit?emptyNote('Add up to four figures.',true):'')}</div>
    ${(s.lines||[]).length?`<ul class="sxt">${ctx.rich(s.lines)}</ul>`:''}</div>${foot(ctx,true)}</div>`;
}
function renderLrn(s,ctx){
  return`<div class="sx sx-lrn" style="--z:${s.z||1}">${LOGO.v}<div class="top"><div class="lab"><i>✎</i>Learning${s.tag?' · '+e(s.tag):''}</div><h1>${ttl(s.title||'What we learnt')}</h1></div>
    <div class="sv">${(s.lines||[]).length?`<ul class="sxt">${ctx.rich(s.lines)}</ul>`:(ctx.edit?emptyNote('Write what was learnt, one point per line.'):'')}</div>${foot(ctx)}</div>`;
}

/* ── Fitting: smaller text first (down to 82%), then the story continues on a second slide ── */
let MEAS=null;const CACHE=new Map();
function overflow(html){
  if(!MEAS){const d=document.createElement('div');d.style.cssText='position:fixed;left:-30000px;top:0;width:1600px;height:900px;visibility:hidden;pointer-events:none';d.innerHTML='<div class="slide"></div>';document.body.appendChild(d);MEAS=d.firstChild;}
  MEAS.innerHTML=html;return [...MEAS.querySelectorAll('.sv')].some(x=>x.scrollHeight>x.clientHeight+2);
}
function split(s,ctx){
  const p=isStory(s.tpl)?probOf(ctx,s.ps):null;
  const key=JSON.stringify(s)+'|'+FIGV+'|'+(ctx.per||'')+'|'+(isMin(s.tpl)?JSON.stringify(ctx.minutes||null):'')+'|'+(p?JSON.stringify([p.upd,p.prog,(p.tasks||[]).map(t=>t.status+t.completed),p.title,p.what,p.root,p.sol,p.succ,p.learn,p.out,p.asks,p.whom,p.fig,p.figl]):'')+'|'+(ctx.since?+ctx.since:'');
  if(CACHE.has(key))return CACHE.get(key);
  if(isPurp(s.tpl)){const o=splitPurp(s,ctx);CACHE.set(key,o);return o;}
  if(isMin(s.tpl)){const o=splitMin(s,ctx);CACHE.set(key,o);return o;}
  const c=Object.assign({},ctx,{thumb:true});let out=null;
  for(const z of [1,.94,.88,.82]){const t=Object.assign({},s,{z});if(!overflow(render(t,c))){out=[t];break;}}
  if(!out){
    const best=t=>{for(const z of [1,.94,.88,.82,.76]){const x=Object.assign({},t,{z});if(!overflow(render(x,c)))return x;}return Object.assign({},t,{z:.76});};
    out=isStory(s.tpl)&&p?[best(Object.assign({},s,{pg:1})),best(Object.assign({},s,{pg:2}))]:[Object.assign({},s,{z:.82})];}
  CACHE.set(key,out);return out;
}

/* ── New slides ── */
function blank(tpl,ps){
  const s={id:'S'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),tpl,title:'',head:'',tag:'',lines:[],hide:false};
  if(isStory(tpl)){s.ps=ps||'';s.parts=PARTS[tpl].map(x=>x[0]);}
  if(tpl==='tm')s.media=[];if(tpl==='num')s.figs=[{v:'',l:'',n:''}];
  if(isPurp(tpl))blankPurp(s);
  return s;
}

/* ── Adding a slide: the purpose first, then (for a challenge or initiative) the version and the problem statement ── */
let PK=null;
const PURP=[['upd','Update','Update cards','linear-gradient(135deg,#F6E7FF,#E4ECFF)'],['tm','Highlight','Text, photos and videos','linear-gradient(135deg,#FBD3EE,#FFE0CF)'],['num','Numbers','Figures that matter','linear-gradient(160deg,#0B1240,#2a3a9a)'],
  ['ch','Challenge','From a problem statement','linear-gradient(100deg,#22093F 58%,#F1EEFF 58%)'],['in','Initiative','From an initiative','linear-gradient(100deg,#221B2C 50%,#F1ECFF 50%)'],['lrn','Learning','Mostly words','linear-gradient(135deg,#F3EEFF,#E4DBFF)']];
const XPURP=[['chl','Challenges','Day-to-day, with actions','linear-gradient(135deg,#22093F 55%,#FFB08A 55%)'],['inl','Initiatives','Improvements to try','linear-gradient(180deg,#22164A 0%,#9C3F6B 55%,#F8B38A 100%)']];
const PURP2=[['exf','Exams · the flow','Check-in to registration','linear-gradient(135deg,#E2EAFF,#C9D5FF)'],['exc','Exams · by course','Registrations and fees','linear-gradient(135deg,#EEF0FF,#D9E0FF)'],
  ['soc','Social media','Followers and best posts','linear-gradient(135deg,#FEDA75,#FA7E1E 40%,#D62976 75%,#962FBF)'],['ptm','PTM class','The monthly class','linear-gradient(135deg,#FFE6D3,#F3DCFF)'],
  ['eng','Learner Engagement','An activity, like a competition','linear-gradient(135deg,#DCE6FF,#FFE0EF)'],['adm','Admissions','Live, with insights','linear-gradient(135deg,#E2EAFF,#F3F5FF)'],['ren','Renewals','Live, with learnings','linear-gradient(135deg,#EFE6FF,#F6F1FF)'],['prd','Product updates','From the Product page','linear-gradient(135deg,#EEE7FF,#FFE9F6)']];
function picker(ctx){
  if(!PK)PK={pur:ctx.def||'upd',ver:'in',ps:'',q:''};
  const st=PK.pur==='ch'||PK.pur==='in',K=PK.pur==='ch'?'p':'i';
  let list='';
  if(st){const cs=ctx.centre?[ctx.centre]:null,q=PK.q.trim().toLowerCase();
    const L=(ctx.P||[]).filter(p=>(p.kind==='i'?'i':'p')===K&&(p.status||'open')!=='parked').filter(p=>!q||String(p.title).toLowerCase().includes(q))
      .map(p=>{const at=(p.centres||[]).concat((p.also||[]).map(a=>a.c));const mine=cs?at.includes(cs[0]):ctx.shared?(at.length!==1):true;return{p,mine};})
      .sort((a,b)=>(b.mine-a.mine)||a.p.p-b.p.p);
    list=`<div class="stp-q"><input class="in" id="stpq" placeholder="Search ${K==='i'?'initiatives':'problem statements'}…" value="${e(PK.q)}"></div><div class="stp-l">${L.length?L.map(({p})=>{const n=rdy(p);
      return`<button type="button" class="stp-p" data-stp="${e(p.id)}" aria-pressed="${PK.ps===p.id}"><span class="pp p${p.p}">P${p.p}</span><b>${e(dot(p.title))}</b><span class="rd ${n===11?'y':'n'}">${n===11?'✓ Ready to present':(11-n)+' part'+(11-n>1?'s':'')+' still thin'}</span></button>`;}).join('')
      :`<div class="stp-none">${(ctx.P||[]).length?'Nothing matches.':'No '+(K==='i'?'initiatives':'problem statements')+' yet. Write one on the Problem Statements page first.'}</div>`}</div>`;}
  return`<div class="ov" id="ov"><div class="dlg stp" role="dialog" aria-label="Add a slide"><h3>Add a slide</h3><p>The purpose sets the look. A challenge or an initiative is told from its problem statement.</p>
    <div class="stp-lb">Purpose</div><div class="stp-g">${(ctx.xtra?PURP.flatMap(p=>p[0]==='ch'?[p,XPURP[0]]:p[0]==='in'?[p,XPURP[1]]:[p]):PURP).map(([k,n,d,bg])=>`<button type="button" class="stp-pu" data-pur="${k}" aria-pressed="${PK.pur===k}"><i style="background:${bg}"></i><span><b>${n}</b><small>${d}</small></span></button>`).join('')}</div>
    <div class="stp-lb">Regular updates</div><div class="stp-g">${PURP2.map(([k,n,d,bg])=>`<button type="button" class="stp-pu" data-pur="${k}" aria-pressed="${PK.pur===k}"><i style="background:${bg}"></i><span><b>${n}</b><small>${d}</small></span></button>`).join('')}</div>
    ${st?`<div class="stp-lb">Version</div><div class="stp-v"><button type="button" data-ver="in" aria-pressed="${PK.ver==='in'}">Introduction</button><button type="button" data-ver="fu" aria-pressed="${PK.ver==='fu'}">Follow-up update</button></div>
      <div class="stp-lb">Which ${K==='i'?'initiative':'problem statement'}</div>${list}`:''}
    <div class="ft"><span class="stp-msg" id="stpmsg"></span><button class="btn" type="button" data-x>Cancel</button><button class="btn pri" type="button" data-stok>Add the slide</button></div></div></div>`;
}
// returns {tpl, ps} when "Add the slide" is pressed with a complete choice, 'redraw' when the picker changed, or null
function pickerClick(ev,ctx){
  const t=ev.target,b=t.closest('button');if(!PK)return null;
  if(b&&b.dataset.pur){PK.pur=b.dataset.pur;PK.ps='';return'redraw';}
  if(b&&b.dataset.ver){PK.ver=b.dataset.ver;return'redraw';}
  if(b&&b.dataset.stp){PK.ps=b.dataset.stp;return'redraw';}
  if(b&&b.dataset.stok!=null){const st=PK.pur==='ch'||PK.pur==='in';
    if(st&&!PK.ps){const m=document.getElementById('stpmsg');if(m)m.textContent='Choose one first.';return'stay';}
    const tpl=st?(PK.pur==='ch'?'c':'i')+(PK.ver==='in'?'in':'fu'):PK.pur;const out={tpl,ps:PK.ps};PK=null;return out;}
  return null;
}
function pickerInput(ev){if(ev.target.id==='stpq'&&PK){PK.q=ev.target.value;return true;}return false;}
function pickerReset(){PK=null;}

/* ── The edit form for these slides ── */
const fld=(lab,hint,inner)=>`<div class="fl">${lab}${hint?` <small>${hint}</small>`:''}${inner}</div>`;
function form(s,ctx){
  const T=s.tpl;
  if(isPurp(T))return formPurp(s,ctx);
  if(isMin(T))return`<div class="fc"><p class="sxf-note">${T==='flw'?'This slide is built from the follow-ups recorded in the last meeting\'s minutes, and shows where each one stands now, live from its task on Goals. Uncheck "In the slideshow" to leave it out this week.':'This slide is built from this week\'s Meeting Minutes.'}</p></div>`;
  if(T==='tm')return formTm(s,ctx);
  if(T==='num')return`<div class="fc"><label class="fl">Slide title<input class="in" data-f="title" value="${e(s.title)}" placeholder="e.g. Collections this week"></label>
    ${(s.figs||[]).map((f,k)=>`<div class="sxf-fig" data-g="${k}"><input class="in" data-gf="v" maxlength="16" value="${e(f.v)}" placeholder="${k?'Figure':'e.g. ₹18.4L'}"><input class="in" data-gf="l" maxlength="60" value="${e(f.l)}" placeholder="${k?'What it is':'e.g. Collected this week'}"><input class="in" data-gf="n" maxlength="140" value="${e(f.n)}" placeholder="A note (optional)"><button class="ic del" data-sx="delfig" title="Remove">✕</button></div>`).join('')}
    ${(s.figs||[]).length<4?'<button type="button" class="addc" data-sx="addfig">+ Add a figure</button>':''}
    ${fld('Points','Optional, under the figures.',ctx.rte('lines',s.lines,'e.g. Best week since August.'))}</div>`;
  if(T==='lrn')return`<div class="fc"><label class="fl">Slide title<input class="in" data-f="title" value="${e(s.title)}" placeholder="e.g. What we learnt this week"></label>
    <label class="fl">Tag<select data-f="tag">${ctx.tagOpts(s.tag)}</select></label>${fld('What we learnt','One point per line.',ctx.rte('lines',s.lines,'e.g. Parents reply more on WhatsApp than email.'))}</div>`;
  // a story slide
  const K=kindOfT(T),p=probOf(ctx,s.ps),src=(ctx.P||[]).find(x=>x.id===s.ps);
  const opts=(ctx.P||[]).filter(x=>(x.kind==='i'?'i':'p')===K).map(x=>`<option value="${e(x.id)}"${x.id===s.ps?' selected':''}>P${x.p} · ${e(x.title)}</option>`).join('');
  let h=`<div class="sxf"><div class="sxf-src"><b>From ${K==='i'?'initiative':'problem statement'}</b><select data-sx="ps"><option value="">Choose one…</option>${opts}</select>${p?`<button type="button" class="btn" data-sx="open">Open it ↗</button>`:''}</div>
    <div class="sxf-row"><div class="fl">Version<div class="stp-v"><button type="button" data-sx="ver" data-v="in" aria-pressed="${/in$/.test(T)}">Introduction</button><button type="button" data-sx="ver" data-v="fu" aria-pressed="${/fu$/.test(T)}">Follow-up update</button></div></div></div>`;
  if(!p)return h+'</div>';
  const on=k=>!s.parts||!s.parts.length||s.parts.includes(k);
  h+=`<div class="sxf-cols"><div><div class="fl">Parts on this slide</div>${PARTS[T].map(([k,l])=>`<label class="sxf-ck"><input type="checkbox" data-sxpart="${k}"${on(k)?' checked':''}>${e(l)}</label>`).join('')}
    ${/fu$/.test(T)?'<p class="sxf-note">"Since the last review" lists tasks completed since the last review, and "What\'s next" the open tasks, from the Problem Statements page.</p>':''}</div><div>`;
  if(!src||!src.canEdit)h+=`<div class="sxf-ro">Only the person who wrote it, or the site owner, can change its wording. ${p?'It is shown here as it is on the Problem Statements page.':''}</div>`;
  else{
    const W=p,o=W.out||{},inp=(k,v,ph,ml)=>`<input class="in" data-wp="${k}" value="${e(v)}" placeholder="${e(ph)}"${ml?` maxlength="${ml}"`:''}>`,ta=(k,v,ph)=>`<textarea class="in" data-wp="${k}" placeholder="${e(ph)}">${e(v)}</textarea>`;
    h+=`<div class="sxf-tell">✎ Changes here are saved to the ${K==='i'?'initiative':'problem statement'} itself, so the Problem Statements page and every slide showing it stay the same.</div>`;
    if(T==='cin'){h+=fld(K==='i'?'The initiative':'The problem','',inp('title',W.title,'',140))+fld('What we observed','',ta('what',W.what,''))
      +`<div class="sxf-2">${fld('Key figure','Optional.',inp('fig',W.fig||'','e.g. 45%',16))}${fld('What the figure shows','Optional.',inp('figl',W.figl||'','e.g. of new learners do not renew.',160))}</div>`
      +fld('Root cause','',inp('root',W.root||'',''))+fld('The way forward','',ta('sol',W.sol||'',''))
      +fld('The ask','',`<label class="sxf-ck"><input type="checkbox" data-wp="self"${W.self?' checked':''}>We can do this ourselves.</label>${(W.asks||[]).map((a,k)=>`<div class="sxf-3" data-ak="${k}"><input class="in" data-akf="team" value="${e(a.team)}" placeholder="Team"><input class="in" data-akf="what" value="${e(a.what)}" placeholder="What we need"><input class="in" type="date" data-akf="by" value="${e(a.by)}"><button class="ic del" data-sx="delask" title="Remove">✕</button></div>`).join('')}<button type="button" class="addc" data-sx="addask">+ Add an ask</button>`)
      +aimFields(o);}
    else if(T==='iin'){h+=fld('The initiative','',inp('title',W.title,'',140))+fld('The gap','',ta('what',W.what,''))
      +`<div class="sxf-2">${fld('How big it is: the figure','Optional.',inp('fig',W.fig||'','e.g. 9 in 10',16))}${fld('What the figure shows','',inp('figl',W.figl||'','e.g. parents who left had no idea how their child was doing.',160))}</div>`
      +fld('Who it hurts','',`${(W.whom||[]).map((w,k)=>`<div class="sxf-3 two" data-wh="${k}"><input class="in" data-whf="who" value="${e(w.who)}" placeholder="Who"><input class="in" data-whf="how" value="${e(w.how)}" placeholder="How it hurts them"><button class="ic del" data-sx="delwho" title="Remove">✕</button></div>`).join('')}<button type="button" class="addc" data-sx="addwho">+ Add someone</button>`)
      +fld('What we\'re doing','',ta('sol',W.sol||''))+fld('What success looks like','',ta('succ',W.succ||''))+aimFields(o);}
    else{h+=`<div class="sxf-2">${fld('From','',`<input class="in" data-wo="from" value="${e(o.from||'')}">`)}${fld('Now','Update it every week.',`<input class="in" data-wo="now" value="${e(o.now||'')}" placeholder="e.g. 61%">`)}</div><div class="sxf-2">${fld('Aim','',`<input class="in" data-wo="to" value="${e(o.to||'')}">`)}${fld('By','',`<input class="in" type="date" data-wo="by" value="${e(o.by||'')}">`)}</div>`
      +fld('What we\'ve learnt','The slide shows the latest three.',`${(W.learn||[]).map((x,k)=>`<div class="sxf-3 one" data-ln="${k}"><input class="in" data-lnf value="${e(x)}"><button class="ic del" data-sx="delln" title="Remove">✕</button></div>`).join('')}<button type="button" class="addc" data-sx="addln">+ Add a learning</button>`);}
    h+=`<div class="sxf-save"><span id="sxmsg">${WP[p.id]?'Not saved to the problem statement yet.':''}</span><button type="button" class="btn pri" data-sx="savewp"${WP[p.id]?'':' disabled'}>Save to the ${K==='i'?'initiative':'problem statement'}</button></div>`;
  }
  return h+'</div></div></div>';
}
const aimFields=o=>`<div class="sxf-2">${fld('Aim: from','',`<input class="in" data-wo="from" value="${e(o.from||'')}" placeholder="e.g. 55%">`)}${fld('To','',`<input class="in" data-wo="to" value="${e(o.to||'')}" placeholder="e.g. 70%">`)}</div><div class="sxf-2">${fld('By','',`<input class="in" type="date" data-wo="by" value="${e(o.by||'')}">`)}${fld('What it measures','',`<input class="in" data-wo="what" value="${e(o.what||'')}" placeholder="e.g. First-renewal retention, all centres.">`)}</div>`;
let MSRC='up',MKIND='image';
function formTm(s,ctx){
  const ms=s.media||[];
  const slot=(m,k)=>`<div class="slot full" data-k="${k}"><div class="pv">${m.kind==='image'?(ctx.src(m.id)?`<img src="${ctx.src(m.id)}" alt="">`:''):m.kind==='yt'?`<img src="https://i.ytimg.com/vi/${e(m.id)}/hqdefault.jpg" alt="">`:`<div class="vi">▶ ${m.kind==='ig'?'Instagram':'Video'}</div>`}</div>
    <div class="nm">${k+1}. ${e(m.name||({image:'Photo',video:'Video',yt:'YouTube video',ig:'Instagram '+(m.igk==='p'?'post':'reel')}[m.kind]))}</div>
    <select class="shp" data-mf="o" aria-label="Shape">${[['','Original'],['l','16:9'],['p','9:16'],['q','3:4'],['s','1:1']].map(([v,t])=>`<option value="${v}"${(SHP[m.o]?m.o:'')===v?' selected':''}>${t}</option>`).join('')}</select>
    <div class="ctl"><select data-mf="fit" aria-label="Fit"><option value="cover"${m.fit==='cover'||!m.fit?' selected':''}>Fill the frame</option><option value="contain"${m.fit==='contain'?' selected':''}>Fit inside</option><option value="screen"${m.fit==='screen'?' selected':''}>Fill the screen</option></select>
    <button class="ic" data-a="mleft" title="Move earlier"${k?'':' disabled'}>←</button><button class="ic" data-a="mright" title="Move later"${k<ms.length-1?'':' disabled'}>→</button><button class="ic del" data-a="unmedia" title="Remove">✕</button></div></div>`;
  const add=ms.length<4?(s._up?`<div class="slot"><div class="prog"><i style="width:${s._up.pct}%"></i></div><small>${e(s._up.text)}</small></div>`:`<div class="slot sxf-add"><div class="stp-v sm">${[['up','Computer'],['dr','Google Drive'],['yt','YouTube'],['ig','Instagram']].map(([k,l])=>`<button type="button" data-sx="msrc" data-v="${k}" aria-pressed="${MSRC===k}">${l}</button>`).join('')}</div>
    ${MSRC==='up'?`<button type="button" class="up" data-a="pick">+ Choose a photo or video</button><small>Photos are resized for the screen. Videos up to 300 MB.</small>`
      :MSRC==='dr'?`<div class="stp-v sm"><button type="button" data-sx="mkind" data-v="image" aria-pressed="${MKIND==='image'}">Photo</button><button type="button" data-sx="mkind" data-v="video" aria-pressed="${MKIND==='video'}">Video</button></div><div class="sxf-url"><input class="in" id="sxurl" placeholder="Paste the Google Drive link"><button type="button" class="btn" data-sx="addurl">Add</button></div><small>It must be on an Artium Academy account, shared with anyone at Artium who has the link.</small>`
      :`<div class="sxf-url"><input class="in" id="sxurl" placeholder="Paste the ${MSRC==='yt'?'YouTube':'Instagram'} link"><button type="button" class="btn" data-sx="addurl">Add</button></div><small>${MSRC==='yt'?'A video or a Short.':'A public reel or post. If Instagram won\'t play it inside the slide, an "Open in Instagram" button is shown on it.'}</small>`}<span class="sxf-err" id="sxerr"></span></div>`):'';
  return`<div class="nfg"><div class="fc"><label class="fl">Slide title<input class="in" data-f="title" value="${e(s.title)}" placeholder="e.g. Diwali showcase at Alwarpet"></label>
      <label class="fl">Text box heading <small>Optional.</small><input class="in" data-f="head" value="${e(s.head)}"></label>
      ${fld('Points','A word and a colon at the start, like "Turnout:", turns bold.',ctx.rte('lines',s.lines,'Turnout: 46 learners performed.'))}
      <div class="sxrow"><label class="fl" style="width:130px">Big number <small>Optional.</small><input class="in" data-f="bn" maxlength="12" value="${e(s.bn||'')}" placeholder="e.g. 46"></label><label class="fl" style="flex:1">Its label<input class="in" data-f="bl" maxlength="40" value="${e(s.bl||'')}" placeholder="e.g. learners on stage"></label></div></div>
    <div class="fl">Photos and videos <small>Up to 4, in any mix. "Fill the screen" puts one behind the whole slide.</small><div class="slots">${ms.map(slot).join('')}${add}</div></div></div>`;
}
const ytId=u=>{u=String(u).trim();const m=u.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/))([\w-]{11})/)||u.match(/^([\w-]{11})$/);return m?{id:m[1],short:/shorts\//.test(u)}:null;};
const igId=u=>{const m=String(u).trim().match(/instagram\.com\/(?:[\w.]+\/)?(reel|reels|p|tv)\/([\w-]{5,40})/);return m?{id:m[2],k:m[1]==='p'?'p':'reel'}:null;};

/* ── Typing and clicking in the form. api: { touch, refresh (the slide only), redraw (the whole form), call, problemsChanged, setImg, openProblem } ── */
const wp=(id,ctx)=>{if(!WP[id]){const p=(ctx.P||[]).find(x=>x.id===id);if(p)WP[id]=JSON.parse(JSON.stringify(p));}return WP[id];};
function onInput(ev,s,ctx,api){
  const t=ev.target,d=t.dataset;if(!s)return false;
  if(d.gf){const f=s.figs[+t.closest('[data-g]').dataset.g];f[d.gf]=t.value;api.touch();api.refresh();return true;}
  if(d.ins){s.ins=Object.assign({},s.ins||{});s.ins[d.ins]=t.value;api.touch();api.refresh();return true;}
  if(d.pyf){s.pays[+t.closest('[data-py]').dataset.py][d.pyf]=t.value;api.touch();api.refresh();return true;}
  if(d.sxpart){const k=d.sxpart,all=PARTS[s.tpl].map(x=>x[0]);let on=s.parts&&s.parts.length?s.parts.slice():all.slice();on=t.checked?all.filter(x=>on.includes(x)||x===k):on.filter(x=>x!==k);s.parts=on;api.touch();api.refresh();return true;}
  if(d.sx==='ps'){s.ps=t.value;if(s.ps)s.parts=PARTS[s.tpl].map(x=>x[0]);api.touch();api.redraw();return true;}
  const W=s.ps?wp(s.ps,ctx):null;if(!W)return false;
  let hit=true;
  if(d.wp){if(d.wp==='self')W.self=t.checked;else W[d.wp]=t.value;}
  else if(d.wo!=null){W.out=Object.assign({},W.out||{});W.out[d.wo]=t.value;}
  else if(d.akf){W.asks[+t.closest('[data-ak]').dataset.ak][d.akf]=t.value;}
  else if(d.whf){W.whom[+t.closest('[data-wh]').dataset.wh][d.whf]=t.value;}
  else if(d.lnf!=null){W.learn[+t.closest('[data-ln]').dataset.ln]=t.value;}
  else hit=false;
  if(!hit)return false;
  const b=document.querySelector('[data-sx="savewp"]'),m=document.getElementById('sxmsg');if(b)b.disabled=false;if(m)m.textContent='Not saved to the problem statement yet.';
  api.refresh();return true;
}
async function onClick(ev,s,ctx,api){
  const b=ev.target.closest('[data-sx]');if(!b||!s)return false;const a=b.dataset.sx;
  if(a==='addfig'){s.figs=(s.figs||[]).concat(s.tpl==='eng'?{v:'',l:''}:{v:'',l:'',n:''}).slice(0,s.tpl==='eng'?3:4);api.touch();api.redraw();return true;}
  if(a==='addpay'){s.pays=(s.pays||[]).concat({c:'',n:'',by:''}).slice(0,6);api.touch();api.redraw();return true;}
  if(a==='delpay'){s.pays.splice(+b.closest('[data-py]').dataset.py,1);api.touch();api.redraw();return true;}
  if(a==='delfig'){s.figs.splice(+b.closest('[data-g]').dataset.g,1);api.touch();api.redraw();return true;}
  if(a==='ver'){const v=b.dataset.v,K=s.tpl[0];const nt=K+(v==='in'?'in':'fu');if(nt!==s.tpl){s.tpl=nt;s.parts=PARTS[nt].map(x=>x[0]);api.touch();api.redraw();}return true;}
  if(a==='open'){api.openProblem(s.ps);return true;}
  if(a==='msrc'){MSRC=b.dataset.v;api.redraw();return true;}
  if(a==='mkind'){MKIND=b.dataset.v;api.redraw();return true;}
  if(a==='addurl'){const u=(document.getElementById('sxurl')||{}).value||'',er=document.getElementById('sxerr');const say=t=>{if(er)er.textContent=t;};
    if(!u.trim()){say('Paste a link first.');return true;}
    let m=null;
    if(MSRC==='yt'){const y=ytId(u);if(!y){say('That is not a YouTube link.');return true;}m={kind:'yt',id:y.id,w:y.short?9:16,h:y.short?16:9,name:'YouTube video',fit:'cover',o:y.short?'p':'l'};}
    else if(MSRC==='ig'){const g=igId(u);if(!g){say('That is not an Instagram reel or post link.');return true;}m={kind:'ig',id:g.id,igk:g.k,w:g.k==='p'?4:9,h:g.k==='p'?5:16,name:'Instagram '+(g.k==='p'?'post':'reel'),fit:'cover',o:g.k==='p'?'q':'p'};}
    else{b.disabled=true;say('Bringing it in from Drive…');
      try{const j=await api.call(api.driveAction,{url:u,kind:MKIND});if(j.error)throw new Error(j.error);
        if(j.data)api.setImg(j.id,'data:'+(j.mime||'image/jpeg')+';base64,'+j.data);
        m={kind:MKIND,id:j.id,w:+j.w||16,h:+j.h||9,name:j.name||'',fit:'cover',o:''};}
      catch(err){say('Couldn\'t add it: '+err.message+'.');b.disabled=false;return true;}}
    s.media=(s.media||[]).concat(m).slice(0,isPurp(s.tpl)?3:4);api.touch();api.redraw();return true;}
  // wording, saved to the problem statement
  const W=s.ps?wp(s.ps,ctx):null;
  const lists={addask:['asks',{team:'',what:'',by:''}],addwho:['whom',{who:'',how:''}],addln:['learn','']};
  if(lists[a]&&W){const[k,v]=lists[a];W[k]=(W[k]||[]).concat(typeof v==='object'?Object.assign({},v):v);api.redraw();const sv=document.querySelector('[data-sx="savewp"]');if(sv)sv.disabled=false;return true;}
  const dels={delask:['asks','ak'],delwho:['whom','wh'],delln:['learn','ln']};
  if(dels[a]&&W){const[k,at]=dels[a];W[k].splice(+b.closest('[data-'+at+']').dataset[at],1);api.redraw();const sv=document.querySelector('[data-sx="savewp"]');if(sv)sv.disabled=false;api.refresh();return true;}
  if(a==='savewp'&&W){b.disabled=true;const m=document.getElementById('sxmsg');if(m)m.textContent='Saving…';
    const clean=JSON.parse(JSON.stringify(W));['tasks','prog','canEdit','tl','ncom','last'].forEach(k=>delete clean[k]);
    clean.learn=(clean.learn||[]).filter(x=>String(x).trim());clean.asks=(clean.asks||[]).filter(x=>x.team||x.what);clean.whom=(clean.whom||[]).filter(x=>x.who||x.how);
    try{const j=await api.call('saveProblem',{problem:clean});if(j.error)throw new Error(j.error==='not-allowed'?'you can\'t change problem statements':j.error);
      delete WP[W.id];api.problemsChanged((j.problems||[]).map(p=>Object.assign({},p,{canEdit:!!p.canEdit})));CACHE.clear();api.redraw();
      const m2=document.getElementById('sxmsg');if(m2)m2.textContent='Saved to the problem statement.';}
    catch(err){if(m)m.textContent='Couldn\'t save: '+err.message+'.';b.disabled=false;}
    return true;}
  return false;
}
const dirtyWording=()=>Object.keys(WP).length>0;
const dropWording=()=>{Object.keys(WP).forEach(k=>delete WP[k]);};


/* ── Purpose slides: Exams (flow and by course), Social media, PTM class, Learner Engagement, Admissions, Renewals ──
   Exams, Admissions and Renewals take live figures from the data service; the rest is typed. */
const PKIND={exf:['Exams · the flow','From check-in to registration, live from the Examinations page.'],exc:['Exams · by course','Registrations and fees by course, live from the Examinations page.'],
  soc:['Social media','Followers, what we tried and the best posts.'],ptm:['Monthly Performance & PTM Class','What we tried, how it went and what parents told us.'],
  eng:['Learner Engagement','An activity: what we did, what we learnt and what is next.'],adm:['Sales Operations · Admissions','Live figures from the Daily Tracker and the Admissions page, with insights.'],
  ren:['Sales Operations · Renewals','Live figures from the Renewal Summary, with insights and learnings.']};
const PURPOSE=Object.keys(PKIND);
const isPurp=t=>PURPOSE.includes(t);
const CENTRES=['Alwarpet','Thoraipakkam','Borewell Road'];
const nf=v=>Math.round(+v||0).toLocaleString('en-IN');
const inr=v=>'₹ '+nf(v);
const cenOf=(s,ctx)=>s.cen||ctx.centre||'';
const cenLab=(s,ctx)=>cenOf(s,ctx)||'All centres';
const DEF={exf:'From check-in to registration',exc:'Registrations by course',soc:'Our social media game',ptm:'What the month\'s class taught us',eng:'Learner engagement',adm:'Admissions this {p}',ren:'Renewals this month'};
const ttlOf=(s,ctx)=>s.title||DEF[s.tpl].replace('{p}',ctx.perWord||'week');

// Live figures, kept per period, kind and centre
const FIG={};let FIGV=0;
function figs(ctx,kind,cen){
  if(!ctx.figCall)return{err:'Live figures are not available here.'};
  const k=(ctx.per||'')+'|'+kind+'|'+cen;
  if(FIG[k])return FIG[k];
  FIG[k]={loading:1};
  Promise.resolve().then(()=>ctx.figCall(kind,cen)).then(j=>{FIG[k]=j&&!j.error?{d:j}:{err:j&&j.error==='not-allowed'?'You can\'t see these figures.':(j&&j.error)||'No reply.'};})
    .catch(err=>{FIG[k]={err:err.message};}).then(()=>{FIGV++;CACHE.clear();if(ctx.figsReady)ctx.figsReady();});
  return FIG[k];
}
const figWait=(F,dark)=>F.err?`<div class="pf-err${dark?' dk':''}">The live figures could not be read: ${e(dot(F.err))}</div>`:`<div class="pf-wait">Reading the live figures…</div>`;

const pTop=(s,ctx,icon,lab,cls)=>`${LOGO.v}<div class="top"><div class="lab"><i>${icon}</i>${e(lab)}<span>${e(cenLab(s,ctx))}</span>${s.cont?' <span class="sx-cont">(continued)</span>':''}</div><h1>${ttl(ttlOf(s,ctx))}</h1></div>`;
const pFoot=t=>`<div class="pfoot">${e(dot(t))}</div>`;
const bul=(ls,ctx)=>(ls||[]).length?`<ul class="sxt">${ctx.rich(ls)}</ul>`:'';
const noneYet=(ctx,t)=>ctx.edit?`<div class="sx-none">${e(t)}</div>`:'';
function tiles(ms,ctx,BX){
  const rs=layout(ms,BX.w,BX.h,26);
  return rs.map((r,j)=>{const m=ms[r.i];return`<div class="m${m.kind==='ig'?' igm':''}" style="left:${(BX.x+r.x).toFixed(1)}px;top:${(BX.y+r.y).toFixed(1)}px;width:${r.w.toFixed(1)}px;height:${r.h.toFixed(1)}px;transform:rotate(${TILT[j%4]}deg)">${mediaInner(m,r.i,ctx)}</div>`;}).join('');
}

function renderExf(s,ctx){
  const F=figs(ctx,'ex',cenOf(s,ctx)),d=F.d;
  const card=(n,c1,c2,q,big,of,nt)=>`<div class="st" style="--c:${c1};--t:${c2}"><div class="n">${n}</div><div class="q">${q}</div><b>${big}</b><div class="of">${of}</div>${nt?`<div class="nt">${nt}</div>`:''}</div>`;
  const ar='<div class="ar"><i>→</i></div>';
  const flow=d?`<div class="flow">${card('1 · 90-day check-in','linear-gradient(90deg,#9AA8E8,#7B8FF0)','#3341B8','Learners who agreed to go for an exam.',nf(d.d90.yes),`of ${nf(d.d90.n)} checked in.`,'')}${ar}
    ${card('2 · Exam ready','linear-gradient(90deg,#7B8FF0,#4F5BE0)','#3341B8','Teacher says the learner is ready to record the exam video.',nf(d.ready.yes),`of ${nf(d.ready.n)} readiness checks.`,'From day 210 for instruments, day 300 for vocals.')}${ar}
    ${card('3 · Family says yes','linear-gradient(90deg,#4F5BE0,#6A3FE0)','#4B2FC0','Families who agreed to take the exam.',nf(d.fam.yes),`of ${nf(d.fam.n)} asked.`,'')}${ar}
    ${card('4 · Registered','linear-gradient(90deg,#6A3FE0,#DD30B1)','#9B2A86','Exam fee paid and registered.',nf(d.reg.n),`${inr(d.reg.amt)} collected.`,d.fam.unpaid?`${nf(d.fam.unpaid)} ${d.fam.unpaid===1?'family':'families'} who said yes still to pay.`:'')}</div>`:`<div class="flow f0">${figWait(F)}</div>`;
  const P=(s.pays||[]).filter(p=>p.c||p.n||p.by);
  const upd=`<div class="cm"><div class="sec">The update</div>${bul(s.lines,ctx)||noneYet(ctx,'Write the update, one point per line.')}</div>`;
  const pay=P.length?`<div class="pay"><div class="sec">Payments we are expecting</div>${P.map(p=>`<div class="l"><span>${e(p.c)}</span><b>${e(p.n)}</b>${p.by?`<em>by ${e(p.by)}</em>`:'<i></i>'}</div>`).join('')}</div>`:'';
  return`<div class="sx sxp sx-exf" style="--z:${s.z||1}">${pTop(s,ctx,'✓','Exams')}${flow}<div class="low sv${P.length?'':' one'}">${upd}${pay}</div>
    ${pFoot('This month so far, from the Examinations page. The update and expected payments are typed by the presenter')}${foot(ctx)}</div>`;
}
function renderExc(s,ctx){
  const F=figs(ctx,'ex',cenOf(s,ctx)),d=F.d;
  let body;
  if(!d)body=figWait(F);
  else{const C=Object.keys(d.courses).map(k=>Object.assign({k},d.courses[k])).sort((a,b)=>(b.t+b.a+b.yes)-(a.t+a.a+a.yes)||a.k.localeCompare(b.k));
    if(!C.length)body=`<div class="sx-none">No families said yes and no exam fees were paid this month yet.</div>`;
    else{const mx=Math.max(1,...C.map(c=>c.amt)),dash=v=>v?nf(v):'–',T=C.reduce((t,c)=>({yes:t.yes+c.yes,t:t.t+c.t,a:t.a+c.a,amt:t.amt+c.amt,unpaid:t.unpaid+c.unpaid}),{yes:0,t:0,a:0,amt:0,unpaid:0});
      body=`<table><tr><th rowspan="2" class="l">Course</th><th rowspan="2">Families said yes</th><th colspan="3" class="g sep">Registered</th><th colspan="2" class="g sep">Exam fees</th></tr>
        <tr><th class="sep">Trinity</th><th>ASM</th><th>Total</th><th class="sep">Collected</th><th>Families yet to pay</th></tr>
        ${C.map(c=>`<tr><td class="l">${e(c.k)}</td><td>${dash(c.yes)}</td><td class="sep">${dash(c.t)}</td><td>${dash(c.a)}</td><td class="tt">${dash(c.t+c.a)}</td><td class="sep">${c.amt?`<span class="bar" style="width:${Math.round(c.amt/mx*150)}px"></span>${inr(c.amt)}`:'–'}</td><td>${dash(c.unpaid)}</td></tr>`).join('')}
        <tr class="t"><td class="l">All courses</td><td>${nf(T.yes)}</td><td class="sep">${nf(T.t)}</td><td>${nf(T.a)}</td><td>${nf(T.t+T.a)}</td><td class="sep">${inr(T.amt)}</td><td>${nf(T.unpaid)}</td></tr></table>`;}}
  return`<div class="sx sxp sx-exc" style="--z:${s.z||1}">${pTop(s,ctx,'✓','Exams')}<div class="tb sv">${body}</div>
    ${pFoot('This month so far, from the Examinations page. Yet to pay counts the families who said yes this month but have not paid the exam fee')}${foot(ctx)}</div>`;
}
let SPK=0;
function renderSoc(s,ctx){
  const cen=cenOf(s,ctx),H=((ctx.social||{})[cen||ctx.sub]||[]).filter(x=>x[0]<(ctx.per||'9')),fol=s.fol===''||s.fol==null?null:+s.fol;
  const prev=H.length?H[H.length-1][1]:null,pts=H.slice(-7).map(x=>x[1]).concat(fol!=null?[fol]:[]);
  const dl=fol!=null&&prev!=null?fol-prev:null;
  let spark='';
  if(pts.length>=2){const mn=Math.min(...pts),mx=Math.max(...pts),W=504,Hh=90,sx=W/(pts.length-1),y=v=>mx===mn?45:78-(v-mn)/(mx-mn)*66;
    const L=pts.map((v,i)=>`${(i*sx).toFixed(1)},${y(v).toFixed(1)}`).join(' L'),u='sxs'+(++SPK);
    spark=`<svg width="504" height="90" viewBox="0 0 504 90"><defs><linearGradient id="${u}g" x1="0" x2="1"><stop offset="0" stop-color="#962FBF"/><stop offset="1" stop-color="#FA7E1E"/></linearGradient><linearGradient id="${u}a" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#D62976" stop-opacity=".18"/><stop offset="1" stop-color="#D62976" stop-opacity="0"/></linearGradient></defs><path d="M${L} L${W},90 L0,90Z" fill="url(#${u}a)"/><path d="M${L}" fill="none" stroke="url(#${u}g)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${W}" cy="${y(pts[pts.length-1]).toFixed(1)}" r="6" fill="#D62976"/></svg><div class="ax"><span>${pts.length-1} week${pts.length>2?'s':''} ago</span><span>${ctx.perWord==='month'?'Latest':'This week'}</span></div>`;}
  const fc=`<div class="fol"><div class="sec">Followers</div>${fol!=null?`<div class="n"><b>${nf(fol)}</b>${dl!=null?`<span>${dl>0?'+':dl<0?'−':''}${nf(Math.abs(dl))} since the last entry</span>`:''}</div>${spark||'<div class="nt">The trend builds up as followers are entered each week.</div>'}`:noneYet(ctx,'Type this week\'s followers in Edit.')}</div>`;
  const ms=(s.media||[]).filter(Boolean),top=ms.reduce((b,m,i)=>(+String(m.lk).replace(/\D/g,'')||0)>(b<0?-1:(+String(ms[b].lk).replace(/\D/g,'')||0))?i:b,-1);
  const posts=ms.length?`<div class="sec">Best posts this ${ctx.perWord||'week'}</div><div class="posts n${ms.length}">${ms.map((m,i)=>`<div class="po"><div class="im">${mediaInner(m,i,ctx)}</div>${m.lk||m.cm?`<div class="st">${m.lk?'♥ '+e(m.lk):''}${m.cm?` <em>· ${e(m.cm)} comments</em>`:''}${i===top&&ms.length>1&&m.lk?'<span class="crown">Top</span>':''}</div>`:''}${m.cap?`<p>${e(dot(m.cap))}</p>`:''}</div>`).join('')}</div>`:noneYet(ctx,'Add up to three of the week\'s best posts.');
  return`<div class="sx sxp sx-soc" style="--z:${s.z||1}">${pTop(s,ctx,'◎','Social media')}<div class="L sv">${fc}${(s.lines||[]).length?`<div class="tr"><div class="sec">What we tried, and how it went</div>${bul(s.lines,ctx)}</div>`:''}</div><div class="R">${posts}</div>
    ${pFoot('Followers and post figures are entered each week, so the trend builds up over time')}${foot(ctx)}</div>`;
}
const PTMS=[['l1','What we tried in class','a'],['l2','What went well','b'],['l3','What could have been better','c'],['l4','What parents told us','d']];
function renderPtm(s,ctx){
  const ms=(s.media||[]).filter(Boolean),wide=!ms.length,box=(k,i)=>{const P=PTMS[i];return`<div class="bx ${P[2]}"><div class="sec"><i>${i+1}</i>${P[1]}</div>${bul(s[P[0]],ctx)||noneYet(ctx,'Nothing written yet.')}</div>`;};
  const has=i=>(s[PTMS[i][0]]||[]).length||ctx.edit;
  let cols;
  if(s.pg===2)cols=`<div class="col sv">${box(0,3)}</div>`;
  else{const lay=s.pg===1?'gr1':s.lay||'st';
    const L=lay==='st'?[0,1,2]:lay==='gr1'?[0,2]:[0,2],R=lay==='st'?[3]:lay==='gr1'?[1]:[1,3];
    cols=`<div class="col sv">${L.filter(has).map(i=>box(0,i)).join('')}</div><div class="col sv">${R.filter(has).map(i=>box(0,i)).join('')}</div>`;}
  const tl=s.pg===2?'':tiles(ms,ctx,{x:1000,y:250,w:528,h:560});
  return`<div class="sx sxp sx-ptm${wide||s.pg===2?' wide':''}${s.pg===2?' p2':''}" style="--z:${s.z||1}">${pTop(s,ctx,'♪','Monthly Performance & PTM Class')}<div class="cols">${cols}</div>${tl}
    ${pFoot('Typed by the Centre Manager after the monthly class')}${foot(ctx)}</div>`;
}
function renderEng(s,ctx){
  const ms=(s.media||[]).filter(Boolean),F=(s.figs||[]).filter(f=>f.v||f.l);
  const sec=(k,cls,t)=>(s[k]||[]).length?`<div class="c ${cls}"><div class="sec">${t}</div>${bul(s[k],ctx)}</div>`:'';
  const R=[sec('l1','s w','What we did'),sec('l2','l','What we learnt'),sec('l3','n','Next time')].filter(Boolean);
  // What the activity was: formatted text, one point per line (slides saved before this kept it as one plain line in "what")
  const W=(s.wl||[]).length?s.wl:(s.what?[s.what]:[]);
  const what=W.length?`<div class="what"><ul class="sxt">${ctx.rich(W)}</ul></div>`:noneYet(ctx,'Say what the activity was.');
  const part=F.length?`<div class="part">${F.map(f=>`<div><b>${e(f.v)}</b><span>${e(f.l)}</span></div>`).join('')}</div>`:'';
  const rb=R.join('')||noneYet(ctx,'Write what we did, what we learnt and what is next.');
  // With photos: every word on the left, the photos large on the right. Without: the activity on the left, the sections on the right.
  if(ms.length)return`<div class="sx sxp sx-eng ph" style="--z:${s.z||1}">${pTop(s,ctx,'★','Learner Engagement')}
    <div class="L sv">${what}${part}${R.length?`<div class="R">${rb}</div>`:''}</div>
    ${tiles(ms,ctx,{x:870,y:196,w:658,h:640})}${pFoot('Typed by the Learner Engagement team')}${foot(ctx)}</div>`;
  return`<div class="sx sxp sx-eng" style="--z:${s.z||1}">${pTop(s,ctx,'★','Learner Engagement')}
    <div class="L">${what}${part}</div>
    <div class="R sv">${rb}</div>${pFoot('Typed by the Learner Engagement team')}${foot(ctx)}</div>`;
}
const chg=(a,b,unit,word)=>a===b?`<span class="d">Same as last ${word}</span>`:`<span class="d ${a>b?'up':'dn'}">${a>b?'↑':'↓'} ${nf(Math.abs(a-b))} ${a>b?'more':'fewer'} than last ${word} (${nf(b)})</span>`;
const insCell=(s,k,ctx)=>{const v=(s.ins||{})[k];return v?`<div class="c">${e(dot(v))}</div>`:`<div class="c none">No insight added yet.</div>`;};
const prow=(icon,area,fig,ins)=>`<div class="r"><div class="a"><i>${icon}</i>${area}</div><div class="f">${fig}</div>${ins}</div>`;
function renderAdm(s,ctx){
  const F=figs(ctx,'adm',cenOf(s,ctx)),d=F.d,w=ctx.perWord||'week';
  let body;
  if(!d)body=figWait(F);
  else{const pc=(a,b)=>b?Math.round(a/b*100):null,c0=pc(d.conv[0],d.trial[0]),c1=pc(d.conv[1],d.trial[1]);
    const st=Object.keys(d.fol.st).map(k=>[k||'No status yet',d.fol.st[k]]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]),more=st.slice(5).reduce((t,x)=>t+x[1],0);
    body=[prow('⌂','Centre visits',`<b>${nf(d.vis[0])}</b><small>visits</small>${chg(d.vis[0],d.vis[1],'',w)}`,insCell(s,'vis',ctx)),
      prow('♪','Trial class experience',`<b>${nf(d.trial[0])}</b><small>trial classes taken</small>`,insCell(s,'trial',ctx)),
      prow('%','Demo to conversion',c0==null?'<small>No trial classes yet.</small>':`<b>${c0}%</b><small>${nf(d.conv[0])} of ${nf(d.trial[0])} converted</small>${c1==null?'':c0===c1?`<span class="d">Same as last ${w}</span>`:`<span class="d ${c0>c1?'up':'dn'}">${c0>c1?'↑':'↓'} from ${c1}% last ${w}</span>`}`,insCell(s,'conv',ctx)),
      prow('↻','Post-visit follow-up',`<b>${nf(d.fol.n)}</b><small>visited, not converted</small>${st.length?`<div class="mini">${st.slice(0,5).map(x=>`<span><b>${nf(x[1])}</b> ${e(x[0])}</span>`).join('')}${more?`<span><b>${nf(more)}</b> other</span>`:''}</div>`:''}`,insCell(s,'fol',ctx)),
      prow('⇢','Admission pipeline',`<b>${nf(d.pipe.n)}</b><small>open leads</small>${d.pipe.prom?`<div class="mini"><span><b>${nf(d.pipe.prom)}</b> with a promised payment date</span></div>`:''}`,insCell(s,'pipe',ctx))].join('');}
  return`<div class="sx sxp sx-tbl sx-adm" style="--z:${s.z||1}">${pTop(s,ctx,'↗','Sales Operations · Admissions')}<div class="tbl sv"><div class="hd"><span>Key area</span><span>This ${w}</span><span>Insight</span></div>${body}</div>
    ${pFoot('Figures from the centre visit sheets and Fresh Sales. Open leads are visits in the last 60 days, not converted and not closed. Insights are typed by the Centre Manager')}${foot(ctx)}</div>`;
}
function renderRen(s,ctx){
  const F=figs(ctx,'ren',cenOf(s,ctx)),d=F.d;
  let body='';
  if(s.pg!==2){
    if(!d)body=figWait(F);
    else body=[prow('⇢','Due and renewed',`<b>${nf(d.ren)}</b><small>renewed of ${nf(d.due)} due so far</small><div class="mini">${d.pipe?`<span><b>${nf(d.pipe)}</b> in the pipeline</span>`:''}${d.oth?`<span><b>${nf(d.oth)}</b> other reasons stated</span>`:''}${d.ytc?`<span><b>${nf(d.ytc)}</b> yet to commit</span>`:''}${d.roll?`<span><b>${nf(d.roll)}</b> rolling over</span>`:''}</div>`,insCell(s,'due',ctx)),
      prow('✕','Will not renew',`<b>${nf(d.wnr)}</b><small>${d.wnr===1?'learner':'learners'}</small>`,insCell(s,'wnr',ctx)),
      prow('＋','Extensions and compensations',`<b>${nf(d.ext)}</b><small>extensions given</small>${d.comp?`<div class="mini"><span><b>${nf(d.comp)}</b> compensation classes due</span></div>`:''}`,insCell(s,'ext',ctx))].join('');}
  const lr=s.pg===1?'':`<div class="lrn sv"><div class="sec">Learnings from renewal conversations</div>${bul(s.lines,ctx)||noneYet(ctx,'Write what the renewal conversations taught us, one point per line.')}</div>`;
  return`<div class="sx sxp sx-tbl sx-ren${s.pg===2?' p2':''}" style="--z:${s.z||1}">${pTop(s,ctx,'↻','Sales Operations · Renewals')}${s.pg===2?'':`<div class="tbl"><div class="hd"><span>Key area</span><span>This month so far</span><span>Insight</span></div>${body}</div>`}${lr}
    ${pFoot('Figures from the Renewal Summary, for learners due this month so far. Insights and learnings are typed by the Centre Manager')}${foot(ctx)}</div>`;
}
function renderPurp(s,ctx){
  return({exf:renderExf,exc:renderExc,soc:renderSoc,ptm:renderPtm,eng:renderEng,adm:renderAdm,ren:renderRen})[s.tpl](s,ctx);
}
// Fitting a purpose slide: smaller text first; the PTM class and Renewals then carry on to a second slide
function splitPurp(s,ctx){
  const c=Object.assign({},ctx,{thumb:true}),fits=t=>!overflow(renderPurp(t,c));
  const Z=[1,.94,.88,.82];
  if(s.tpl==='ptm'){for(const z of Z)for(const lay of ['st','gr']){const t=Object.assign({},s,{z,lay});if(fits(t))return[t];}
    const a=Object.assign({},s,{pg:1}),b=Object.assign({},s,{pg:2,cont:true});
    const best=t=>{for(const z of Z.concat([.76])){const x=Object.assign({},t,{z});if(fits(x))return x;}return Object.assign({},t,{z:.76});};
    return[best(a),best(b)];}
  for(const z of Z){const t=Object.assign({},s,{z});if(fits(t))return[t];}
  if(s.tpl==='ren'){const best=t=>{for(const z of Z.concat([.76])){const x=Object.assign({},t,{z});if(fits(x))return x;}return Object.assign({},t,{z:.76});};
    return[Object.assign({},s,{pg:1,z:1}),best(Object.assign({},s,{pg:2,cont:true}))];}
  return[Object.assign({},s,{z:.82})];
}

// The edit form
const cenSel=(s,ctx)=>ctx.centre?'':`<label class="fl">Centre <small>${['exf','exc','adm','ren'].includes(s.tpl)?'Which centre the live figures are for. It is also named on the slide.':s.tpl==='soc'?'Whose followers and posts these are. It is also named on the slide.':'Named on the slide.'}</small><select data-f="cen"><option value="">All centres</option>${(ctx.centreList||CENTRES).map(c=>`<option${s.cen===c?' selected':''}>${e(c)}</option>`).join('')}</select></label>`;
const tIn=(s,ctx,ph)=>`<label class="fl">Slide title <small>Optional.</small><input class="in" data-f="title" value="${e(s.title)}" placeholder="${e(ph||ttlOf(s,ctx))}"></label>`;
function mediaSlots(s,ctx,max,post){
  const ms=s.media||[];
  const slot=(m,k)=>`<div class="slot full" data-k="${k}"><div class="pv">${m.kind==='image'?(ctx.src(m.id)?`<img src="${ctx.src(m.id)}" alt="">`:''):m.kind==='yt'?`<img src="https://i.ytimg.com/vi/${e(m.id)}/hqdefault.jpg" alt="">`:`<div class="vi">▶ ${m.kind==='ig'?'Instagram':'Video'}</div>`}</div>
    <div class="nm">${k+1}. ${e(m.name||({image:'Photo',video:'Video',yt:'YouTube video',ig:'Instagram '+(m.igk==='p'?'post':'reel')}[m.kind]))}</div>
    ${post?`<div class="sxf-post"><input class="in" data-mf="lk" maxlength="12" value="${e(m.lk||'')}" placeholder="Likes"><input class="in" data-mf="cm" maxlength="12" value="${e(m.cm||'')}" placeholder="Comments"></div><input class="in" data-mf="cap" maxlength="120" value="${e(m.cap||'')}" placeholder="A line about the post">`
      :`<select class="shp" data-mf="o" aria-label="Shape">${[['','Original'],['l','16:9'],['p','9:16'],['q','3:4'],['s','1:1']].map(([v,t])=>`<option value="${v}"${(SHP[m.o]?m.o:'')===v?' selected':''}>${t}</option>`).join('')}</select>`}
    <div class="ctl"><select data-mf="fit" aria-label="Fit"><option value="cover"${m.fit!=='contain'?' selected':''}>Fill the frame</option><option value="contain"${m.fit==='contain'?' selected':''}>Fit inside</option></select>
    <button class="ic" data-a="mleft" title="Move earlier"${k?'':' disabled'}>←</button><button class="ic" data-a="mright" title="Move later"${k<ms.length-1?'':' disabled'}>→</button><button class="ic del" data-a="unmedia" title="Remove">✕</button></div></div>`;
  const add=ms.length<max?(s._up?`<div class="slot"><div class="prog"><i style="width:${s._up.pct}%"></i></div><small>${e(s._up.text)}</small></div>`:`<div class="slot sxf-add"><div class="stp-v sm">${[['up','Computer'],['dr','Google Drive'],['yt','YouTube'],['ig','Instagram']].map(([k,l])=>`<button type="button" data-sx="msrc" data-v="${k}" aria-pressed="${MSRC===k}">${l}</button>`).join('')}</div>
    ${MSRC==='up'?`<button type="button" class="up" data-a="pick">+ Choose a photo or video</button><small>Photos are resized for the screen. Videos up to 300 MB.</small>`
      :MSRC==='dr'?`<div class="stp-v sm"><button type="button" data-sx="mkind" data-v="image" aria-pressed="${MKIND==='image'}">Photo</button><button type="button" data-sx="mkind" data-v="video" aria-pressed="${MKIND==='video'}">Video</button></div><div class="sxf-url"><input class="in" id="sxurl" placeholder="Paste the Google Drive link"><button type="button" class="btn" data-sx="addurl">Add</button></div><small>It must be on an Artium Academy account, shared with anyone at Artium who has the link.</small>`
      :`<div class="sxf-url"><input class="in" id="sxurl" placeholder="Paste the ${MSRC==='yt'?'YouTube':'Instagram'} link"><button type="button" class="btn" data-sx="addurl">Add</button></div><small>${MSRC==='yt'?'A video or a Short.':'A public reel or post. If Instagram won\'t play it inside the slide, an "Open in Instagram" button is shown on it.'}</small>`}<span class="sxf-err" id="sxerr"></span></div>`):'';
  return`<div class="slots">${ms.map(slot).join('')}${add}</div>`;
}
function formPurp(s,ctx){
  const T=s.tpl,live={exf:1,exc:1,adm:1,ren:1}[T]?`<div class="sxf-tell">◷ The figures on this slide come live from ${T==='adm'?'the centre visit sheets and Fresh Sales':T==='ren'?'the Renewal Summary':'the Examinations page'}, so they are always up to date. You only type the words.</div>`:'';
  const insF=(k,lab,ph)=>fld(lab,'Optional.',`<input class="in" data-ins="${k}" maxlength="300" value="${e((s.ins||{})[k]||'')}" placeholder="${e(ph)}">`);
  let h=`<div class="nfg"><div class="fc">${live}${tIn(s,ctx)}${cenSel(s,ctx)}`;
  if(T==='exf'){h+=fld('The update','One point per line.',ctx.rte('lines',s.lines,'e.g. Most of the drop is in vocals, where teachers want two more weeks.'))
    +fld('Payments we are expecting','Optional. Who, how many and by when.',`${(s.pays||[]).map((p,k)=>`<div class="sxf-3" data-py="${k}"><input class="in" data-pyf="c" maxlength="40" value="${e(p.c)}" placeholder="Centre, e.g. Alwarpet"><input class="in" data-pyf="n" maxlength="30" value="${e(p.n)}" placeholder="e.g. 3 families"><input class="in" data-pyf="by" maxlength="30" value="${e(p.by)}" placeholder="By, e.g. 12 Dec"><button class="ic del" data-sx="delpay" title="Remove">✕</button></div>`).join('')}${(s.pays||[]).length<6?'<button type="button" class="addc" data-sx="addpay">+ Add an expected payment</button>':''}`);}
  else if(T==='exc')h+='<p class="sxf-note">Nothing to type: the table is built from the Examinations page.</p>';
  else if(T==='soc')h+=`<label class="fl">Followers today <small>Type it every week; the trend line builds from these.</small><input class="in" data-f="fol" inputmode="numeric" value="${e(s.fol==null?'':s.fol)}" placeholder="e.g. 2486"></label>`
    +fld('What we tried, and how it went','One point per line.',ctx.rte('lines',s.lines,'e.g. Reels of first songs got 3 times the reach of photos.'));
  else if(T==='ptm')h+=PTMS.map(([k,l])=>fld(l,'One point per line.',ctx.rte(k,s[k],''))).join('');
  else if(T==='eng')h+=fld('What the activity was','One point per line. Dates, venue and who it was for.',ctx.rte('wl',(s.wl||[]).length?s.wl:(s.what?[s.what]:[]),'e.g. Dates: 26 and 27 December.'))
    +fld('Figures','Up to three, like Entries or Courses.',`${(s.figs||[]).map((f,k)=>`<div class="sxf-3 two" data-g="${k}"><input class="in" data-gf="v" maxlength="12" value="${e(f.v)}" placeholder="e.g. 64"><input class="in" data-gf="l" maxlength="30" value="${e(f.l)}" placeholder="e.g. Entries"><button class="ic del" data-sx="delfig" title="Remove">✕</button></div>`).join('')}${(s.figs||[]).length<3?'<button type="button" class="addc" data-sx="addfig">+ Add a figure</button>':''}`)
    +fld('What we did','One point per line.',ctx.rte('l1',s.l1,''))+fld('What we learnt','',ctx.rte('l2',s.l2,''))+fld('Next time','',ctx.rte('l3',s.l3,''));
  else if(T==='adm')h+=insF('vis','Insight: centre visits','e.g. Saturday walk-ins doubled after the school-gate flyers.')+insF('trial','Insight: trial class experience','')+insF('conv','Insight: demo to conversion','')+insF('fol','Insight: post-visit follow-up','')+insF('pipe','Insight: admission pipeline','');
  else if(T==='ren')h+=insF('due','Insight: due and renewed','e.g. Most of those yet to commit are waiting for exam results.')+insF('wnr','Insight: will not renew','e.g. Two are moving cities.')+insF('ext','Insight: extensions and compensations','')
    +fld('Learnings from renewal conversations','One point per line.',ctx.rte('lines',s.lines,'e.g. Parents renew faster when the teacher joins the call.'));
  h+='</div>';
  const mx={soc:3,ptm:3,eng:3}[T];
  if(mx)h+=`<div class="fl">${T==='soc'?'Best posts this week <small>Up to 3, with their likes and comments.</small>':'Photos and videos <small>Up to 3, in any mix.</small>'}${mediaSlots(s,ctx,mx,T==='soc')}</div>`;
  return h+'</div>';
}
function blankPurp(s){
  const T=s.tpl;s.cen='';
  if(T==='exf')s.pays=[];if(T==='soc'){s.fol='';s.media=[];}if(T==='ptm'){s.l1=[];s.l2=[];s.l3=[];s.l4=[];s.media=[];}
  if(T==='eng'){s.what='';s.figs=[{v:'',l:''}];s.l1=[];s.l2=[];s.l3=[];s.media=[];}if(T==='adm'||T==='ren')s.ins={};
  return s;
}

/* ── Meeting Minutes on slides: "Since last week" (the follow-ups from the meeting before, live from their tasks) and "What we agreed" ── */
const MK={flw:['Since last week','The follow-ups from the last meeting, live from their tasks.'],agr:['What we agreed','The resolutions and follow-ups of this meeting.']};
const isMin=t=>t==='flw'||t==='agr';
const todayIso=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const longDay=s=>{const d=new Date(String(s).slice(0,10)+'T00:00:00');return isNaN(d)?'':['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][d.getDay()]+' '+d.getDate()+' '+['January','February','March','April','May','June','July','August','September','October','November','December'][d.getMonth()];};
function fuState(x){
  if(x.status==='cmp')return{k:'ok',t:'✓ Done'+(x.completed?' on '+dShort(String(x.completed).slice(0,10)):'')};
  const t=todayIso();
  if(x.due&&x.due<t){const n=Math.round((new Date(t+'T00:00:00')-new Date(x.due+'T00:00:00'))/864e5);return{k:'late',t:'Overdue by '+n+' day'+(n>1?'s':'')};}
  return x.status==='inp'||x.prog>0?{k:'pr',t:'In progress'}:{k:'nw',t:'Not started'};
}
const hasRes=x=>!!(x.res||(x.images||[]).length||(x.files||[]).length||(x.links||[]).length);
const forOf=(x,ctx)=>{if(x.ps){const p=(ctx.P||[]).find(q=>q.id===x.ps);if(p)return'For: '+dot(p.title).replace(/\.$/,'');}return x.c||'All centres';};
let FLW=[];
function renderFlw(s,ctx){
  const M=(ctx.minutes||{}).prev,I=M?M.items:[];
  if(!ctx.thumb)FLW=I;
  const per=s.per||4,a=s.pg?(s.pg-1)*per:0,L=I.slice(a,a+per);
  const st=I.map(fuState),cnt=k=>st.filter(x=>x.k===k).length;
  const RICON='<svg viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>';
  const cards=L.map((x,j)=>{const S=fuState(x),k=a+j,rb=hasRes(x)?(ctx.thumb||ctx.edit?`<span class="rs" title="See result">${RICON}</span>`:`<button type="button" class="rs" data-flwres="${k}" title="See result" aria-label="See result">${RICON}</button>`):'';
    return`<div class="fc ${S.k}"><span class="n">${String(k+1).padStart(2,'0')}</span><h3>${e(dot(x.what))}</h3>
      <div class="bt"><div class="o">${(x.owners||[]).map(o=>`<span>${e(o)}</span>`).join('')}</div><div class="sr"><span class="s ${S.k}">${e(S.t)}</span>${rb}</div></div></div>`;}).join('');
  return`<div class="sx sxp sx-flw" style="--z:1">${LOGO.v}<div class="top"><div class="lab"><i>↻</i>Since last week<span>${M?'Follow-ups from '+e(longDay(M.held||M.week)):''}</span>${s.cont?' <span class="sx-cont">(continued)</span>':''}</div><h1>What we said we'd <em>do.</em></h1></div>
    ${M&&!s.cont?`<div class="sum"><div class="ok"><b>${cnt('ok')}</b><span>Done</span></div><div class="pr"><b>${cnt('pr')}</b><span>In progress</span></div><div class="nw"><b>${cnt('nw')}</b><span>Not started</span></div><div class="late"><b>${cnt('late')}</b><span>Overdue</span></div></div>`:''}
    ${M?`<div class="cards">${cards}</div>`:`<div class="list sv"><div class="sx-none">No follow-ups were recorded at the last meeting. They come from the Meeting Minutes page.</div></div>`}
    ${pFoot('Live from the tasks on Goals. The report icon opens what the owners added')}${foot(ctx)}</div>`;
}
function renderAgr(s,ctx){
  const A=(ctx.minutes||{}).agreed;
  const res=A?(A.res||[]).map(l=>String(l).replace(/^[-•]\s+/,'')).filter(String):[];
  return`<div class="sx sxp sx-agr" style="--z:${s.z||1}">${LOGO.v}<div class="top"><div class="lab"><i>✎</i>Minutes<span>${A?e(longDay(A.held)):''}</span></div><h1>What we <em>agreed.</em></h1></div>
    <div class="body sv">${res.length?`<div class="dec"><div class="sec">Resolutions</div><ul>${res.map(l=>`<li>${ctx.rich?ctx.rich([dot(l)]).replace(/^<li[^>]*>|<\/li>$/g,''):e(dot(l))}</li>`).join('')}</ul></div>`:''}
    ${A&&A.items.length?`<div class="fu"><div class="sec">Follow-ups</div><div class="hd"><span>What</span><span>Owners</span><span>Due</span></div>${A.items.map(x=>`<div class="r"><div>${e(dot(x.what))}<small>${e(forOf(x,ctx))}</small></div><div class="o">${(x.owners||[]).map(o=>`<span>${e(o)}</span>`).join('')}</div><div class="d">${x.due?e(dShort(x.due)):'–'}</div></div>`).join('')}</div>`:''}
    ${!A||(!res.length&&!A.items.length)?'<div class="sx-none">Nothing agreed yet. Add resolutions and follow-ups on the Meeting Minutes page.</div>':''}</div>
    ${pFoot((A&&A.by?'Minutes by '+A.by+'. ':'')+'Each follow-up is a task on Goals, and next week\'s review opens with them')}${foot(ctx)}</div>`;
}
function splitMin(s,ctx){
  if(s.tpl==='flw'){const n=(((ctx.minutes||{}).prev||{}).items||[]).length,per=4,out=[];for(let p=1;(p-1)*per<n;p++)out.push(Object.assign({},s,{z:1,pg:p,per,cont:p>1}));return out.length?out:[s];}   // four cards a slide; the rest carry on
  const c=Object.assign({},ctx,{thumb:true}),fits=t=>!overflow(isMin(t.tpl)&&t.tpl==='flw'?renderFlw(t,c):renderAgr(t,c));
  for(const z of [1,.94,.88]){const t=Object.assign({},s,{z});if(fits(t))return[t];}
  if(s.tpl==='flw'){const n=(((ctx.minutes||{}).prev||{}).items||[]).length,per=5,out=[];for(let p=1;(p-1)*per<n;p++)out.push(Object.assign({},s,{z:.94,pg:p,per,cont:p>1}));return out.length?out:[s];}
  return[Object.assign({},s,{z:.82})];
}
// The result window: what a follow-up's owners added, over the slide, with a way back; the task's files and links open inside it
const RIMG={};
function resImg(id){
  if(RIMG[id])return RIMG[id]==='x'?'':RIMG[id];
  RIMG[id]='…';
  Promise.resolve().then(()=>window.ArtiumAuth.call('minutesMedia',{id})).then(j=>{RIMG[id]=j&&j.data?'data:'+(j.mime||'image/jpeg')+';base64,'+j.data:'x';}).catch(()=>{RIMG[id]='x';})
    .then(()=>{document.querySelectorAll('#sxres [data-rimg="'+id+'"]').forEach(el=>{el.innerHTML=phInner(id);});});
  return'';
}
const phInner=id=>{const src=resImg(id);return src&&src!=='…'?`<img src="${src}" alt="">`:`<span>${RIMG[id]==='x'?'This photo couldn\'t be loaded.':'Loading the photo…'}</span>`;};
// Files and links shown inside the presentation: Google files in Google's own viewer, PDFs and photos through the site
function fKind(f){const u=String(f.url||''),n=String(f.name||'').toLowerCase(),m=String(f.mime||'');
  if(/docs\.google\.com\/spreadsheets/.test(u))return['SHEET','Google Sheet','sh'];
  if(/docs\.google\.com\/document/.test(u))return['DOC','Google Doc','dc'];
  if(/docs\.google\.com\/presentation/.test(u))return['SLIDES','Google Slides','sl'];
  if(/docs\.google\.com\/forms/.test(u))return['FORM','Google Form','dc'];
  if(m==='application/pdf'||/\.pdf$/.test(n))return['PDF','PDF','pd'];
  if(/^image\//.test(m)||f.image||/\.(jpe?g|png|gif|webp)$/.test(n))return['PHOTO','Photo','dr'];
  if(/sheet|excel|csv/.test(m)||/\.(xlsx?|csv)$/.test(n))return['XLS','Excel','sh'];
  if(/presentation|powerpoint/.test(m)||/\.pptx?$/.test(n))return['PPT','PowerPoint','sl'];
  if(/word/.test(m)||/\.docx?$/.test(n))return['DOC','Word','dc'];
  if(/drive\.google\.com/.test(u))return['DRIVE','Google Drive','dr'];
  if(f.id)return['FILE','File','dr'];
  return['LINK','Web page','dr'];}
const fMB=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
function fEmbed(f){const u=String(f.url||'');let m;
  if((m=u.match(/docs\.google\.com\/(document|spreadsheets|presentation)\/d\/([\w-]{10,})/)))return`https://docs.google.com/${m[1]}/d/${m[2]}/preview`;
  if(f.id)return`https://drive.google.com/file/d/${f.id}/preview`;
  if(/drive\.google\.com/.test(u)&&(m=u.match(/\/d\/([\w-]{10,})/)||u.match(/[?&]id=([\w-]{10,})/)))return`https://drive.google.com/file/d/${m[1]}/preview`;
  return'';}
const fOpen=f=>f.url||(f.id?`https://drive.google.com/file/d/${f.id}/view`:'#');
const FMED={};
function fMed(f){const id=f.id;if(FMED[id])return FMED[id];FMED[id]='…';
  Promise.resolve().then(()=>window.ArtiumAuth.call('fileMedia',{id})).then(j=>{
    if(!j||!j.data)throw 0;const b=atob(j.data),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);
    FMED[id]=URL.createObjectURL(new Blob([a],{type:j.mime||'application/octet-stream'}));}).catch(()=>{FMED[id]='x';}).then(fvPaint);
  return'…';}
let FV={L:[],i:0},FW=null;
function fvTabs(){return FV.L.map((f,i)=>{const k=fKind(f);return`<button type="button" class="fvtab${i===FV.i?' on':''}" data-fvi="${i}"><span class="fvb ${k[2]}">${k[0]}</span><span class="fvn"><b>${e(f.name||k[1])}</b><small>${e(k[1])}${f.size?', '+fMB(f.size):''}</small></span></button>`;}).join('');}
function fvPane(){const f=FV.L[FV.i];if(!f)return'';const k=fKind(f);
  if(f.id&&(k[0]==='PDF'||k[0]==='PHOTO')&&!(f.size>20*1048576)){const s=fMed(f);
    if(s==='…')return`<div class="fvmsg"><span>Loading ${e(f.name||'the file')}…</span></div>`;
    if(s!=='x')return k[0]==='PDF'?`<iframe src="${s}#view=FitH" title="${e(f.name)}"></iframe>`:`<div class="fimg"><img src="${s}" alt=""></div>`;}
  const src=fEmbed(f);
  if(src)return`<iframe src="${e(src)}" title="${e(f.name||k[1])}" allow="autoplay; fullscreen"></iframe>`;
  return`<div class="fvmsg"><b>This page can't be shown inside the presentation.</b><span>Open it in a new tab, then come back here.</span><a href="${e(fOpen(f))}" target="_blank" rel="noopener">Open in a new tab ↗</a></div>`;}
function fvWrap(){return FV.L.length?`<div class="fvw"><div class="fvt"><div class="fvt-l">${fvTabs()}</div><button type="button" class="fvo" data-fvx>${FVX_I}<span>Expand</span></button></div><div class="fvv">${fvPane()}</div></div>`:'';}
// Expand: the file covers the whole window, with Collapse at the top right to come back to the result
const FVX_I='<svg viewBox="0 0 24 24"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>',FVC_I='<svg viewBox="0 0 24 24"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg>';
function fvExpand(on){const h=document.getElementById('sxres'),w=h&&h.querySelector('.sxr'),b=h&&h.querySelector('[data-fvx]');if(!w)return;w.classList.toggle('fvx',on);
  if(b)b.innerHTML=on?FVC_I+'<span>Collapse</span>':FVX_I+'<span>Expand</span>';}
function fvPaint(){const h=document.getElementById('sxres');if(!h||!FV.L.length)return;const t=h.querySelector('.fvt-l'),v=h.querySelector('.fvv');
  if(t)t.innerHTML=fvTabs();if(v)v.innerHTML=fvPane();}
let RW=null;
function resHost(){let h=document.getElementById('sxres');if(!h){h=document.createElement('div');h.id='sxres';document.body.appendChild(h);
  h.addEventListener('click',ev=>{if(ev.target.closest('[data-resx]')){RW=null;FW=null;FV={L:[],i:0};h.innerHTML='';return;}
    if(ev.target.closest('[data-fvx]')){const w=h.querySelector('.sxr');fvExpand(!(w&&w.classList.contains('fvx')));return;}
    const t=ev.target.closest('[data-fvi]');if(t){FV.i=+t.dataset.fvi;fvPaint();}});}return h;}
function openResult(x,ctx,where){RW={x,ctx,where};FW=null;FV={L:(x.links||[]).map(l=>({url:l.url,name:l.name||l.url})).concat((x.images||[]).concat(x.files||[])),i:0};drawRes();}
// Files on a slide: the same window, with only the files
function openFiles(files,title){RW=null;FW={title};FV={L:[].concat(files||[]),i:0};const h=resHost();
  h.innerHTML=`<div class="sxr-ov"><div class="sxr" role="dialog" aria-label="Files on this slide"><div class="sxr-b"><span class="nm"><i>▤</i>Files on this slide${title?`<small>${e(dot(title))}</small>`:''}</span><button type="button" class="bk" data-resx>← Back to presentation</button></div>
    <div class="sxr-bd fo">${fvWrap()}</div></div></div>`;}
// Photos on a slide: a click opens them large in a window over the slide; the arrow keys (or the arrows on screen) move between them, Esc closes
let LB=null;
function lbHost(){let h=document.getElementById('sxlb');if(!h){h=document.createElement('div');h.id='sxlb';document.body.appendChild(h);
  h.addEventListener('click',ev=>{const b=ev.target.closest('[data-lb]');if(b){ev.stopPropagation();const d=b.dataset.lb;if(d==='x')lbClose();else lbGo(+d);return;}
    if(!ev.target.closest('img'))lbClose();});}return h;}
function lbOpen(srcs,i){LB={L:srcs,i:Math.max(0,i)};lbPaint();}
function lbClose(){LB=null;const h=document.getElementById('sxlb');if(h)h.innerHTML='';}
function lbGo(d){if(!LB||LB.L.length<2)return;LB.i=(LB.i+d+LB.L.length)%LB.L.length;lbPaint();}
function lbPaint(){const h=lbHost();if(!LB){h.innerHTML='';return;}const n=LB.L.length;
  h.innerHTML=`<div class="sxr-ov lb-ov" role="dialog" aria-label="Photo ${LB.i+1} of ${n}"><button type="button" class="lb-x" data-lb="x" aria-label="Close">✕</button>
    ${n>1?`<button type="button" class="lb-a l" data-lb="-1" aria-label="Previous photo">‹</button><button type="button" class="lb-a r" data-lb="1" aria-label="Next photo">›</button>`:''}
    <img src="${LB.L[LB.i]}" alt="Photo ${LB.i+1} of ${n}">${n>1?`<div class="lb-n">${LB.i+1} of ${n}</div>`:''}</div>`;}
document.addEventListener('click',ev=>{const im=ev.target.closest('.sx .md img');if(!im||im.closest('#sxlb,#sxres'))return;
  const sx=im.closest('.sx');if(!sx||sx.getBoundingClientRect().width<560)return;   // not on the small slides in the list
  const L=[...sx.querySelectorAll('.md img')].filter(x=>x.getAttribute('src'));ev.stopPropagation();ev.preventDefault();
  lbOpen(L.map(x=>x.getAttribute('src')),L.indexOf(im));},true);
window.addEventListener('keydown',ev=>{if(!LB)return;
  if(ev.key==='ArrowRight'||ev.key==='ArrowLeft'||ev.key==='Escape'||ev.key===' '||ev.key==='PageDown'||ev.key==='PageUp'){ev.preventDefault();ev.stopImmediatePropagation();
    if(ev.key==='Escape')lbClose();else if(ev.key==='ArrowLeft'||ev.key==='PageUp')lbGo(-1);else lbGo(1);}},true);
function drawRes(){
  const h=resHost();
  if(!RW){h.innerHTML='';return;}
  const x=RW.x,r=x.res||{},S=fuState(x),txt=(r.text||[]).filter(l=>l!=null),side=FV.L.length>0;
  const ph=(r.photos||[]).map(p=>`<div class="ph" data-rimg="${e(p.id)}">${phInner(p.id)}</div>`).join('');
  const left=`<h2>${ttl(x.what)}</h2><div class="meta">${(x.owners||[]).map(o=>`<span class="ow">${e(o)}</span>`).join('')}<span class="s ${S.k}">${e(S.t)}</span>${x.due?`<span class="du">Due ${e(dShort(x.due))}.</span>`:''}</div>
    ${r.fig||r.figl?`<div class="fig">${r.fig?`<b>${e(r.fig)}</b>`:''}${r.figl?`<span>${e(dot(r.figl))}</span>`:''}</div>`:''}
    ${txt.length?`<div class="rtx"><ul class="sxt">${RW.ctx.rich?RW.ctx.rich(txt):txt.map(l=>`<li>${e(l)}</li>`).join('')}</ul></div>`:''}
    ${!x.res?`<div class="none">No result written yet.${side?' The files and links on the task are beside this.':''}</div>`:''}
    ${ph?`<div class="phs">${ph}</div>`:''}`;
  h.innerHTML=`<div class="sxr-ov"><div class="sxr" role="dialog" aria-label="The result"><div class="sxr-b"><span class="nm"><i>▤</i>The result${RW.where?`<small>Opened from ${e(RW.where)}.</small>`:''}</span><button type="button" class="bk" data-resx>← Back to presentation</button></div>
    <div class="sxr-bd${side?'':' one'}"><div class="sxr-l">${left}</div>${side?fvWrap():''}</div></div></div>`;
}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-flwres]');if(!b)return;ev.stopPropagation();ev.preventDefault();const x=FLW[+b.dataset.flwres];if(x)openResult(x,LASTCTX||{},'Since last week');},true);
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&(RW||FW)&&document.querySelector('#sxres .sxr.fvx')){ev.stopPropagation();fvExpand(false);return;}
  if(ev.key==='Escape'&&(RW||FW)){ev.stopPropagation();RW=null;FW=null;FV={L:[],i:0};const h=document.getElementById('sxres');if(h)h.innerHTML='';}},true);
let LASTCTX=null;

/* ── Insights to use: the Daily Insights, read while building slides, added to the slide being edited ── */
const IKIND={obs:'Observation',con:'Concern',bri:'Bright spot',idea:'New idea',lrn:'Learning',res:'Result'};
let INS=null,INSCTX=null,INSAPI=null;
const insCanAdd=t=>isStory(t)||['upd','cii','num','lrn','tm','t1p','t2p','t1v','t2v','exf','soc','ren'].includes(t);
function insHost(){let h=document.getElementById('sxins');if(!h){h=document.createElement('div');h.id='sxins';document.body.appendChild(h);
  h.addEventListener('click',insClick);h.addEventListener('change',ev=>{if(ev.target.id==='sxinsa'){INS.area=ev.target.value;drawIns();}});}return h;}
async function openInsights(ctx,api){
  INSCTX=ctx;INSAPI=api;INS={items:null,err:'',days:7,scope:ctx.centre?'c':'all',area:'',added:new Set(),msg:''};drawIns();
  try{const j=await api.call('insights',{days:45});if(j.error)throw new Error(j.error==='not-allowed'?'you don\'t have access to the Daily Insights':j.error);INS.items=j.items||[];}
  catch(err){INS.err=err.message;}
  drawIns();
}
function drawIns(){
  const h=insHost();if(!INS){h.innerHTML='';return;}
  const ctx=INSCTX,s=INSAPI.cur(),ok=s&&insCanAdd(s.tpl);
  const from=new Date(Date.now()-INS.days*864e5),fromS=from.getFullYear()+'-'+String(from.getMonth()+1).padStart(2,'0')+'-'+String(from.getDate()).padStart(2,'0');
  const L=(INS.items||[]).filter(i=>i.day>=fromS&&(INS.scope==='all'||i.centre===ctx.centre)&&(!INS.area||i.area===INS.area));
  const areas=[...new Set((INS.items||[]).map(i=>i.area))].sort();
  let body;
  if(INS.err)body=`<div class="sxi-none">The insights could not be loaded (${e(INS.err)}).</div>`;
  else if(!INS.items)body='<div class="sxi-none">Loading the insights…</div>';
  else if(!L.length)body=`<div class="sxi-none">No insights${INS.scope==='c'?' from '+e(ctx.centre):''} in this period.</div>`;
  else{let last='';body=L.map(i=>{const d=new Date(i.day+'T00:00:00'),lab=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][d.getDay()]+' '+d.getDate()+' '+MON[d.getMonth()];
    const head=i.day!==last?`<div class="sxi-day">${e(lab)}</div>`:'';last=i.day;
    const tm=i.at?new Date(i.at).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'}):'';
    const done=INS.added.has(i.id);
    return head+`<div class="sxi-en"><div><div class="h"><b>${e(i.name)}</b><span>· ${e([INS.scope==='all'?i.centre:'',tm].filter(Boolean).join(' · '))}</span><span class="tg">${e(i.area)}</span>${i.kind&&IKIND[i.kind]?`<span class="kd ${i.kind}">${IKIND[i.kind]}</span>`:''}${(i.used||[]).length&&!done?'<span class="us">Used before</span>':''}</div><p>${e(dot(i.text))}</p></div>
      ${done?'<span class="sxi-done">✓ Added</span>':`<button type="button" class="sxi-add" data-insadd="${e(i.id)}"${ok?'':' disabled'}>＋ Add to this slide</button>`}</div>`;}).join('');}
  const seg=(k,cur,opts)=>`<div class="stp-v sm">${opts.map(([v,l])=>`<button type="button" data-ins${k}="${v}" aria-pressed="${String(cur)===String(v)}">${l}</button>`).join('')}</div>`;
  h.innerHTML=`<div class="sxi-ov" data-insx></div><div class="sxi" role="dialog" aria-label="Insights to use"><div class="sxi-h"><div class="t"><h2>Insights to use</h2><button type="button" class="sxi-x" data-insx aria-label="Close">✕</button></div>
    <p>${ok?`What ${INS.scope==='c'?e(ctx.centre):'the centres'} wrote. "Add to this slide" puts it on the slide you're editing${s&&isStory(s.tpl)?', in the problem statement\'s learnings':', as a point you can then reword'}.`:'Choose a slide with text first. This one has no place for a point.'}</p>
    <div class="sxi-f">${seg('days',INS.days,[[7,'Last 7 days'],[14,'Last 14 days'],[30,'Last 30 days']])}${ctx.centre?seg('scope',INS.scope,[['c',e(ctx.centre)],['all','All centres']]):''}
      <select id="sxinsa" class="sxi-sel"><option value="">All areas</option>${areas.map(a=>`<option${INS.area===a?' selected':''}>${e(a)}</option>`).join('')}</select></div>${INS.msg?`<div class="sxi-msg">${e(INS.msg)}</div>`:''}</div>
    <div class="sxi-l">${body}</div></div>`;
}
async function insClick(ev){
  const b=ev.target.closest('[data-insx],[data-insdays],[data-insscope],[data-insadd]');if(!b)return;const d=b.dataset;
  if(d.insx!=null){INS=null;drawIns();return;}
  if(d.insdays){INS.days=+d.insdays;drawIns();return;}
  if(d.insscope){INS.scope=d.insscope;drawIns();return;}
  if(d.insadd){const i=(INS.items||[]).find(x=>x.id===d.insadd),s=INSAPI.cur();if(!i||!s)return;b.disabled=true;INS.msg='';
    const line=dot(i.text);
    try{
      if(isStory(s.tpl)){const p=(INSCTX.P||[]).find(x=>x.id===s.ps);if(!p)throw new Error('choose a problem statement for this slide first');if(!p.canEdit)throw new Error('only the person who wrote that problem statement, or the site owner, can add to it');
        const c=JSON.parse(JSON.stringify(WP[p.id]||p));['tasks','prog','canEdit','tl','ncom','last'].forEach(k=>delete c[k]);c.learn=(c.learn||[]).filter(x=>String(x).trim()).concat(line);
        const j=await INSAPI.call('saveProblem',{problem:c});if(j.error)throw new Error(j.error==='not-allowed'?'you can\'t change problem statements':j.error);
        delete WP[p.id];INSAPI.problemsChanged(j.problems||[]);INSCTX.P=j.problems||INSCTX.P;CACHE.clear();}
      else if(s.tpl==='upd'){if(!(s.cards||[]).length)s.cards=[{title:'',tag:'',lines:[],done:null,of:null,unit:''}];const c=s.cards[s.cards.length-1];c.lines=(c.lines||[]).concat('- '+line);INSAPI.touch();}
      else if(s.tpl==='cii'){s.c2=(s.c2||[]).concat(line);INSAPI.touch();}
      else{s.lines=(s.lines||[]).concat(s.tpl==='num'?line:'- '+line);INSAPI.touch();}
      INS.added.add(i.id);INSAPI.redraw();drawIns();
      try{INSAPI.call('insightUsed',{id:i.id,where:INSAPI.where()});}catch(x){}
    }catch(err){INS.msg='Couldn\'t add it: '+err.message+'.';drawIns();}
  }
}
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&INS){INS=null;drawIns();}});

/* ── Styles ── */
const css=`
.sxi-ov{position:fixed;inset:0;z-index:90;background:rgba(1,7,60,.42);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
.sxi{position:fixed;left:50%;top:36px;bottom:36px;width:min(820px,calc(100% - 24px));transform:translateX(-50%);z-index:91;border-radius:28px;background:#fff;box-shadow:0 40px 90px -30px rgba(1,7,60,.6);display:flex;flex-direction:column;overflow:hidden;font-family:Onest,system-ui,sans-serif}
.sxi-h{padding:22px 28px 16px;border-bottom:1.5px solid #F1ECFB}.sxi-h .t{display:flex;align-items:center}
.sxi-h h2{font:800 26px Onest,sans-serif;letter-spacing:-.8px;color:#01073C;margin:0}
.sxi-x{margin-left:auto;width:40px;height:40px;border:0;border-radius:12px;background:#F4F1FB;font:800 15px Onest,sans-serif;color:#01073C;cursor:pointer}
.sxi-h p{font:500 14px/1.5 Onest,sans-serif;color:#6a6488;margin:4px 0 0}
.sxi-f{display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;align-items:center}
.sxi-sel{height:36px;border-radius:11px;border:1.5px solid #E2DAF5;padding:0 10px;font:600 13px Onest,sans-serif;color:#4a4466;background:#fff}
.sxi-msg{font:500 13px Onest,sans-serif;color:#B42318;margin-top:10px}
.sxi-l{flex:1;overflow:auto;padding:6px 28px 24px}
.sxi-day{font:800 12px Onest,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#6a6488;margin:18px 0 10px}
.sxi-en{display:grid;grid-template-columns:1fr auto;gap:16px;align-items:start;border-radius:18px;border:1.5px solid #F1ECFB;padding:14px 18px;margin-bottom:10px}
.sxi-en .h{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font:500 13px Onest,sans-serif;color:#6a6488}.sxi-en .h b{color:#01073C;font-weight:700}
.sxi-en p{font:500 16px/1.55 Onest,sans-serif;color:#1c1940;margin:6px 0 0}
.sxi-en .tg{font:700 11.5px Onest,sans-serif;padding:3px 9px;border-radius:999px;background:#EEE8FE;color:#4101F7}
.sxi-en .kd{font:700 11.5px Onest,sans-serif;padding:3px 9px;border-radius:999px;background:#E3ECFF;color:#2350C8}.sxi-en .kd.con{background:#FFF0DC;color:#8A5300}.sxi-en .kd.bri{background:#E7F6EE;color:#17714A}
.sxi-en .us{font:700 11.5px Onest,sans-serif;padding:3px 9px;border-radius:999px;background:#F2F1F6;color:#5C5772}
.sxi-add{height:36px;padding:0 14px;border:0;border-radius:11px;background:linear-gradient(135deg,#4101F7,#DD30B1);color:#fff;font:700 13px Onest,sans-serif;white-space:nowrap;cursor:pointer}.sxi-add:disabled{opacity:.45;cursor:default}
.sxi-done{display:inline-flex;align-items:center;height:36px;padding:0 14px;border-radius:11px;background:#EEF0FF;color:#3341B8;font:700 13px Onest,sans-serif;white-space:nowrap}
.sxi-none{font:500 15px/1.6 Onest,sans-serif;color:#8a83a6;padding:30px 4px;text-align:center}
.sx{position:absolute;inset:0;overflow:hidden;font-family:Onest,system-ui,sans-serif;color:#4a4466;z-index:1}
.sx h1{margin:0}.sx ul,.sx ol{margin:0;padding:0;list-style:none}.sx p{margin:0}
.sx .sx-logo{position:absolute;right:72px;top:56px;height:44px;z-index:5}
.sx .sx-ft{position:absolute;right:64px;bottom:28px;z-index:6;display:flex;align-items:center;gap:10px}
.sx .sx-cont{font:600 .45em Onest,sans-serif;opacity:.7;margin-left:12px;letter-spacing:0}
.sx .sx-none{font:500 italic calc(17px*var(--z,1)) Onest,sans-serif;color:#8a83a6}.sx .sx-none.dk{color:#b9a99a}
.sx .sv{overflow:hidden}
.sx-blank{display:grid;place-items:center;background:#FBF8FF}.sx-blank>div{text-align:center;max-width:720px}.sx-blank b{display:block;font:800 40px Onest,sans-serif;color:#01073C;letter-spacing:-1px}.sx-blank span{display:block;font:500 20px/1.5 Onest,sans-serif;color:#6a6488;margin-top:12px}
.sx-pg .t{display:flex;justify-content:space-between;font:600 15px Onest,sans-serif;color:#4a4466;margin-bottom:10px}.sx-pg .t b{color:#01073C}
.sx-pg .sxbar{height:10px;border-radius:10px;background:#E4E0F5;overflow:hidden}.sx-pg .sxbar i{display:block;height:100%;background:linear-gradient(90deg,#4101F7,#DD30B1);border-radius:10px}
.sx-pg.in .sxbar i{background:linear-gradient(90deg,#2F55D4,#7B5CFA,#DD30B1)}
.sx-aim{margin-top:calc(30px*var(--z,1))}.sx-aim .lb{display:block;font:800 11px Onest,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#2F55D4;margin-bottom:10px}
.sx-aim .sxrow{display:flex;align-items:flex-end;gap:16px}.sx-aim small{display:block;font:800 11px Onest,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#6275B8}
.sx-aim b{font:800 calc(46px*var(--z,1))/1 Onest,sans-serif;letter-spacing:-1.5px;color:#01073C}.sx-aim .ar{font:700 30px Onest,sans-serif;color:#8DA2E8;padding-bottom:6px}
.sx-aim .by{margin-left:14px}.sx-aim .by b{font-size:calc(24px*var(--z,1));letter-spacing:-.4px;color:#2F55D4}
.sx-ask{margin-top:calc(26px*var(--z,1));border-radius:18px;background:#fff;box-shadow:0 20px 40px -24px rgba(47,85,212,.45);padding:18px 22px}
.sx-ask small{display:block;font:800 11px Onest,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#7B5CFA;margin-bottom:8px}
.sx-ask p{font:600 calc(17px*var(--z,1))/1.45 Onest,sans-serif;color:#01073C}.sx-ask p+p{margin-top:6px}.sx-ask p b{color:#4101F7}
/* introducing a challenge */
.sx-cin{background:#F6F3FF}
.sx-cin .dark{position:absolute;inset:0;width:62%;z-index:1;background:radial-gradient(700px 500px at 0% 100%,rgba(255,110,60,.28),transparent 60%),radial-gradient(600px 420px at 85% 0%,rgba(120,60,255,.25),transparent 60%),linear-gradient(160deg,#160632 0%,#22093F 55%,#2C0B36 100%);clip-path:polygon(0 0,100% 0,86% 100%,0 100%)}
.sx-cin .light{position:absolute;inset:0;left:52%;background:radial-gradient(520px 420px at 100% 0%,rgba(120,160,255,.45),transparent 65%),radial-gradient(500px 380px at 60% 100%,rgba(221,48,177,.14),transparent 60%),#F7F5FF}
.sx-cin .L{position:absolute;z-index:2;left:72px;top:64px;width:840px;bottom:70px;display:flex;flex-direction:column;color:#fff}
.sx-cin .L .sv{flex:1;margin-top:20px}
.sx-cin .chipE,.sx-iin .chip,.sx-fu .chip{display:inline-flex;align-items:center;gap:10px;font:800 14px Onest,sans-serif;letter-spacing:.2em;text-transform:uppercase}
.sx-cin .chipE{color:#FFB08A}.sx-cin .chipE i,.sx-fu.c .chip i{width:30px;height:30px;border-radius:9px;background:rgba(255,122,69,.18);display:grid;place-items:center;font-style:normal;color:#FF8A57;font-size:16px;letter-spacing:0}
.sx-cin h1{font:800 54px/1.06 Onest,sans-serif;letter-spacing:-1.8px;margin-top:22px;color:#fff;max-width:820px}
.sx-cin .sx-lead{font:500 calc(21px*var(--z,1))/1.5 Onest,sans-serif;color:#E6E0FF;margin-top:22px;max-width:760px}
.sx-cin .sx-obs{display:flex;align-items:center;gap:26px;margin-top:calc(34px*var(--z,1))}
.sx-cin .sx-obs b{font:800 calc(124px*var(--z,1))/0.9 Onest,sans-serif;letter-spacing:-5px;background:linear-gradient(100deg,#FF8A57,#FF5E8E 70%);-webkit-background-clip:text;background-clip:text;color:transparent;flex:none}
.sx-cin .sx-obs span{font:500 calc(23px*var(--z,1))/1.45 Onest,sans-serif;color:#E6E0FF;max-width:430px}
.sx-cin .sx-obs-w{font:600 calc(28px*var(--z,1))/1.42 Onest,sans-serif;color:#F2EEFF;margin-top:calc(30px*var(--z,1));max-width:720px}
.sx-cin .sx-rc{margin-top:calc(54px*var(--z,1));width:690px;border-left:3px solid #FF7A45;padding:4px 0 4px 22px}
.sx-cin .sx-rc small{display:block;font:800 12px Onest,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFB08A;margin-bottom:8px}
.sx-cin .sx-rc p{font:600 calc(26px*var(--z,1))/1.42 Onest,sans-serif;color:#fff}
.sx-cin .R{position:absolute;right:72px;top:160px;bottom:150px;width:520px;z-index:2}.sx-cin .R .sv{height:100%}
.sx-cin .R .sx-pg{position:absolute;left:0;right:0;bottom:-78px}
.sx-hope .lab,.sx-iin .lab{display:flex;align-items:center;gap:10px;font:800 14px Onest,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#2F55D4}
.sx-hope .lab i,.sx-iin .lab i{width:30px;height:30px;border-radius:9px;background:#E2EAFF;display:grid;place-items:center;font-style:normal;font-size:16px;letter-spacing:0}
.sx-hope p{font:700 calc(30px*var(--z,1))/1.3 Onest,sans-serif;letter-spacing:-.6px;color:#01073C;margin-top:16px}
/* introducing an initiative */
.sx-iin{background:linear-gradient(160deg,#17141F 0%,#221B2C 55%,#2B2030 100%)}
.sx-iin::before{content:"";position:absolute;inset:0;background:radial-gradient(560px 400px at 0% 100%,rgba(255,170,90,.2),transparent 60%),radial-gradient(420px 300px at 40% 0%,rgba(150,120,200,.18),transparent 60%)}
.sx-iin .sun{position:absolute;left:700px;top:-260px;width:1500px;height:1500px;border-radius:50%;background:radial-gradient(closest-side at 70% 40%,#FFFFFF 0%,#FBF8FF 55%,#F1ECFF 80%,#E7E0FF 100%);box-shadow:0 0 0 18px rgba(255,255,255,.06),0 0 0 44px rgba(255,255,255,.04)}
.sx-iin .glow{position:absolute;right:-120px;top:-140px;width:700px;height:520px;background:radial-gradient(closest-side,rgba(255,176,138,.35),transparent)}
.sx-iin .L{position:absolute;left:72px;top:64px;width:600px;bottom:70px;color:#fff;z-index:2;display:flex;flex-direction:column}.sx-iin .L .sv{flex:1}
.sx-iin .chip{color:#FFC38A}.sx-iin .chip i{width:30px;height:30px;border-radius:9px;background:rgba(255,170,90,.16);display:grid;place-items:center;font-style:normal;font-size:15px;letter-spacing:0}
.sx-iin .gl{display:block;font:800 12.5px Onest,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#FFC38A;margin-top:40px}
.sx-iin .gl2{display:block;font:800 12px Onest,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#c9b9a8;margin-top:calc(34px*var(--z,1))}
.sx-iin .gap{font:700 calc(34px*var(--z,1))/1.22 Onest,sans-serif;letter-spacing:-.8px;margin-top:12px;color:#fff}
.sx-iin .sx-sev{display:flex;align-items:center;gap:20px;margin-top:12px}
.sx-iin .sx-sev b{font:800 calc(76px*var(--z,1))/0.95 Onest,sans-serif;letter-spacing:-3px;background:linear-gradient(100deg,#FFC38A,#FF9A8B);-webkit-background-clip:text;background-clip:text;color:transparent;flex:none;max-width:330px}
.sx-iin .sx-sev span{font:500 calc(18px*var(--z,1))/1.45 Onest,sans-serif;color:#e8dfd6}
.sx-iin .sx-who{margin-top:12px}.sx-iin .sx-who div{display:grid;grid-template-columns:120px 1fr;gap:12px;margin-bottom:12px;font:500 calc(17px*var(--z,1))/1.45 Onest,sans-serif;color:#e8dfd6}.sx-iin .sx-who b{color:#fff;font-weight:700}
.sx-iin .R{position:absolute;left:830px;top:130px;width:700px;bottom:80px;z-index:2;display:flex;flex-direction:column}.sx-iin .R .sv{flex:1}
.sx-iin h1{font:800 54px/1.02 Onest,sans-serif;letter-spacing:-2.2px;color:#01073C;margin-top:16px}
.sx-iin h1 em,.sx-tm h1 em,.sx-lrn h1 em{font-style:normal;background:linear-gradient(90deg,#2F55D4,#7B5CFA 55%,#DD30B1);-webkit-background-clip:text;background-clip:text;color:transparent}
.sx-iin .ex{font:500 calc(20px*var(--z,1))/1.5 Onest,sans-serif;color:#2a2650;margin-top:14px;max-width:640px}
.sx-iin .sc{margin-top:calc(24px*var(--z,1));border-radius:22px;background:linear-gradient(#fff,#fff) padding-box,linear-gradient(135deg,#2F55D4,#7B5CFA,#DD30B1) border-box;border:2.5px solid transparent;box-shadow:0 30px 60px -30px rgba(123,92,250,.6);padding:20px 26px;max-width:640px}
.sx-iin .sc small{display:block;font:800 12.5px Onest,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#7B5CFA;margin-bottom:6px}
.sx-iin .sc p{font:700 calc(24px*var(--z,1))/1.38 Onest,sans-serif;letter-spacing:-.4px;color:#01073C}
.sx-iin .sx-pg{max-width:640px;margin-top:16px}
/* follow-up updates */
.sx-fu{background:radial-gradient(600px 400px at 100% 100%,rgba(120,160,255,.35),transparent 60%),radial-gradient(500px 380px at 30% 110%,rgba(221,48,177,.12),transparent 60%),#F7F5FF}
.sx-fu .sxband{position:absolute;left:0;right:0;top:0;height:250px}
.sx-fu.c .sxband{background:radial-gradient(500px 300px at 0% 100%,rgba(255,110,60,.3),transparent 60%),radial-gradient(500px 300px at 90% 0%,rgba(120,60,255,.3),transparent 60%),linear-gradient(160deg,#160632,#2C0B36);clip-path:polygon(0 0,100% 0,100% 78%,0 100%)}
.sx-fu.i .sxband{background:radial-gradient(500px 300px at 0% 100%,rgba(70,140,255,.35),transparent 60%),radial-gradient(500px 300px at 90% 0%,rgba(123,92,250,.35),transparent 60%),linear-gradient(160deg,#071436,#13255E);border-radius:0 0 50% 50%/0 0 60px 60px}
.sx-fu .hd{position:absolute;left:72px;top:60px;width:1150px;color:#fff;z-index:2}
.sx-fu.c .chip{color:#FFB08A}.sx-fu.i .chip{color:#9DC1FF}.sx-fu.i .chip i{width:30px;height:30px;border-radius:9px;background:rgba(120,170,255,.18);display:grid;place-items:center;font-style:normal;color:#9DC1FF;font-size:15px;letter-spacing:0}
.sx-fu h1{font:800 46px/1.08 Onest,sans-serif;letter-spacing:-1.5px;margin-top:16px;color:#fff}
.sx-fu .wf{font:500 18px/1.4 Onest,sans-serif;color:#d4cbf5;margin-top:10px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.sx-fu .wf b{color:#fff;font-weight:700}
.sx-fu .L{position:absolute;left:72px;top:310px;width:720px;bottom:70px}.sx-fu .R{position:absolute;right:72px;top:310px;width:660px;bottom:70px}
.sx-fu .sec{display:flex;align-items:center;gap:10px;font:800 12px Onest,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#2F55D4;margin-bottom:14px}
.sx-fu .sec .n{width:24px;height:24px;border-radius:7px;background:#E2EAFF;color:#2F55D4;font:800 12px Onest,sans-serif;font-style:normal;display:grid;place-items:center;letter-spacing:0}
.sx-fu .done li,.sx-fu .next li{display:grid;grid-template-columns:30px 1fr auto;gap:12px;align-items:baseline;font:600 calc(19px*var(--z,1))/1.45 Onest,sans-serif;color:#01073C;margin-bottom:12px}
.sx-fu .done li>i{width:24px;height:24px;border-radius:7px;background:#4101F7;color:#fff;display:grid;place-items:center;font-style:normal;font-size:13px;transform:translateY(3px)}
.sx-fu .next li>i{width:24px;height:24px;border-radius:7px;box-shadow:inset 0 0 0 2px #CDBDF7;transform:translateY(3px)}
.sx-fu .next li{font-weight:500;color:#2a2650}
.sx-fu li small{font:600 14px Onest,sans-serif;color:#7a7196;white-space:nowrap}
.sx-fu .lrn{margin-top:26px;border-radius:24px;background:linear-gradient(135deg,#EEF3FF,#F6EEFF);padding:22px 26px;box-shadow:inset 4px 0 0 #7B5CFA}
.sx-fu .lrn .sec{color:#6A3FE0}
.sx-fu .lrn li{position:relative;padding-left:26px;font:600 calc(20px*var(--z,1))/1.5 Onest,sans-serif;color:#1c1940;margin-bottom:8px}
.sx-fu .lrn li::before{content:"✦";position:absolute;left:0;color:#7B5CFA;font-size:15px}
.sx-fu .sxhero{margin-top:26px;border-radius:28px;background:linear-gradient(#fff,#fff) padding-box,linear-gradient(135deg,#7B5CFA,#DD30B1,#F5906F) border-box;border:3px solid transparent;padding:24px 30px;box-shadow:0 34px 70px -40px rgba(123,92,250,.7)}
.sx-fu .sxhero .sec{color:#6A3FE0}
.sx-fu .sxhero li{display:grid;grid-template-columns:48px 1fr;gap:14px;align-items:baseline;font:700 calc(22px*var(--z,1))/1.4 Onest,sans-serif;letter-spacing:-.4px;color:#01073C;margin-top:14px}
.sx-fu .sxhero li b{font:800 30px Onest,sans-serif;background:linear-gradient(135deg,#7B5CFA,#DD30B1);-webkit-background-clip:text;background-clip:text;color:transparent}
.sx-fu .card{border-radius:24px;background:#fff;box-shadow:0 30px 60px -36px rgba(47,85,212,.55);padding:24px 28px}
.sx-fu .nums{display:flex;align-items:flex-end;gap:18px;margin:4px 0 26px}.sx-fu .nums small{display:block;font:800 11px Onest,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#6275B8;margin-bottom:4px}
.sx-fu .nums b{font:800 calc(46px*var(--z,1))/1 Onest,sans-serif;letter-spacing:-1.5px;color:#01073C}
.sx-fu .nums .now b{font-size:calc(64px*var(--z,1));background:linear-gradient(90deg,#4101F7,#DD30B1);-webkit-background-clip:text;background-clip:text;color:transparent}
.sx-fu .nums .ar{font:700 28px Onest,sans-serif;color:#8DA2E8;padding-bottom:8px}
/* highlight */
.sx-tm{background:radial-gradient(800px 560px at 0% 0%,#F3D9FF 0%,transparent 60%),radial-gradient(760px 560px at 100% 100%,#FFD3E6 0%,transparent 60%),radial-gradient(620px 480px at 88% 8%,#FFE0C7 0%,transparent 58%),radial-gradient(600px 460px at 40% 100%,#DCE4FF 0%,transparent 60%),#FFF9FB}
.sx-tm .cf{position:absolute;width:9px;height:9px;border-radius:3px;opacity:.85;transform:rotate(20deg)}
.sx-tm .top{position:absolute;left:72px;top:64px;right:300px;z-index:3}
.sx-tm .lab,.sx-num .lab,.sx-lrn .lab{display:inline-flex;align-items:center;gap:10px;font:800 14px Onest,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#B0268F}
.sx-tm .lab i{width:30px;height:30px;border-radius:9px;background:#FCE3F4;display:grid;place-items:center;font-style:normal;font-size:16px;color:#B0268F;letter-spacing:0}
.sx-tm h1{font:800 60px/1.04 Onest,sans-serif;letter-spacing:-2.2px;color:#01073C;margin-top:18px}
.sx-tm h1 em{background:linear-gradient(90deg,#4101F7,#DD30B1 60%,#F5906F);-webkit-background-clip:text;background-clip:text}
.sx-tm .sv{position:absolute;left:72px;top:280px;width:580px;bottom:80px;z-index:3}
.sx-tm .glass{border-radius:26px;background:rgba(255,255,255,.72);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.9),0 30px 60px -30px rgba(120,40,140,.4);padding:28px 32px}
.sx-tm .glass.wide{width:1300px}
.sx-tm .glass h3{font:800 calc(26px*var(--z,1)) Onest,sans-serif;letter-spacing:-.5px;color:#01073C;margin:0 0 14px}
.sx-tm .sxbig{display:flex;align-items:baseline;gap:14px;margin-bottom:18px}.sx-tm .sxbig b{font:800 calc(96px*var(--z,1))/0.9 Onest,sans-serif;letter-spacing:-4px;background:linear-gradient(100deg,#4101F7,#DD30B1);-webkit-background-clip:text;background-clip:text;color:transparent}
.sx-tm .sxbig span{font:600 calc(21px*var(--z,1)) Onest,sans-serif;color:#4a4466}
.sx .sxt li{position:relative;padding-left:24px;font:500 calc(20px*var(--z,1))/1.5 Onest,sans-serif;color:#2a2650;margin-bottom:12px}
.sx .sxt li.pln{padding-left:0}.sx .sxt li.sp{height:.6em;margin:0}
.sx .sxt li.bul::before{content:"";position:absolute;left:0;top:.62em;width:10px;height:10px;border-radius:3px;background:linear-gradient(135deg,#FFB27A,#FF9ACB)}
.sx .sxt li.h1{padding-left:0;font-weight:800;color:#01073C;font-size:calc(24px*var(--z,1))}
.sx .sxt b{color:#01073C}
.sx-tm .m{position:absolute;z-index:2;border-radius:22px;overflow:hidden;background:#EDE8F6;box-shadow:0 0 0 6px #fff,0 30px 60px -24px rgba(90,30,120,.45)}
.sx-tm .m .md{position:absolute;inset:0;width:100%;height:100%}
.sx-tm .m .md img,.sx-tm .m .md video,.sx-tm .m .md iframe{width:100%;height:100%;object-fit:cover;border:0;display:block}
.sx-tm .m .md.contain img{object-fit:contain;background:#fff}
.sx-tm .m .ph{position:absolute;inset:0;display:grid;place-items:center;font:600 16px Onest,sans-serif;color:#6a6488}
.sx-tm .md.ig{background:#fff}.sx-tm .md.ig iframe{background:#fff}
.sx-tm .md.vthumb.ig{background:linear-gradient(160deg,#ffb37d,#ff6fa8 45%,#7a4bff)}
.sx-tm .igo{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);font:700 13px Onest,sans-serif;color:#fff;background:rgba(1,7,60,.75);padding:8px 14px;border-radius:999px;text-decoration:none;white-space:nowrap}
.sx-tm .sx-foot{position:absolute;left:72px;bottom:32px;font:600 13px Onest,sans-serif;color:#8a83a6;z-index:3}
.sx-tm.scr .bg{position:absolute;inset:0;z-index:0}.sx-tm.scr .bg .md{position:absolute;inset:0}.sx-tm.scr .bg img,.sx-tm.scr .bg video,.sx-tm.scr .bg iframe{width:100%;height:100%;object-fit:cover;border:0}
.sx-tm.scr .shade{position:absolute;inset:0;z-index:1;background:linear-gradient(90deg,rgba(10,4,30,.72),rgba(10,4,30,.25) 60%,rgba(10,4,30,.1));pointer-events:none}
.sx-tm.scr h1{color:#fff}.sx-tm.scr .lab{color:#FFD3E8}.sx-tm.scr .sx-foot{color:#e2d3ff}
/* numbers */
.sx-num{background:radial-gradient(700px 480px at 100% 0%,rgba(65,1,247,.5),transparent 60%),radial-gradient(600px 400px at 0% 100%,rgba(47,85,212,.35),transparent 60%),linear-gradient(160deg,#0B1240,#14205E)}
.sx-num .top,.sx-lrn .top{position:absolute;left:72px;top:64px;right:300px}
.sx-num .lab{color:#9DB2FF}.sx-num .lab i,.sx-lrn .lab i{width:30px;height:30px;border-radius:9px;background:rgba(157,178,255,.16);display:grid;place-items:center;font-style:normal;font-size:16px;letter-spacing:0}
.sx-num h1{font:800 60px/1.04 Onest,sans-serif;letter-spacing:-2.2px;color:#fff;margin-top:18px}.sx-num h1 em{font-style:normal;color:#9DB2FF}
.sx-num .sv{position:absolute;left:72px;right:72px;top:260px;bottom:80px;display:flex;flex-direction:column;justify-content:center}
.sx-num .figs{display:grid;gap:28px}.sx-num .figs.n1{grid-template-columns:1fr}.sx-num .figs.n2{grid-template-columns:1fr 1fr}.sx-num .figs.n3{grid-template-columns:repeat(3,1fr)}.sx-num .figs.n4{grid-template-columns:repeat(4,1fr)}
.sx-num .nfg{border-radius:24px;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 1.5px rgba(157,178,255,.18);padding:28px 30px}
.sx-num .nfg b{display:block;font:800 calc(76px*var(--z,1))/1 Onest,sans-serif;letter-spacing:-3px;color:#fff}
.sx-num .figs.n1 .fg b{font-size:calc(140px*var(--z,1))}
.sx-num .nfg span{display:block;font:800 12.5px Onest,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#9DB2FF;margin-top:14px}
.sx-num .nfg p{font:500 calc(17px*var(--z,1))/1.45 Onest,sans-serif;color:#C9D3F5;margin-top:10px}
.sx-num .sxt{margin-top:30px}.sx-num .sxt li{color:#DCE3FF}.sx-num .sxt b{color:#fff}
/* learning */
.sx-lrn{background:radial-gradient(620px 440px at 100% 0%,rgba(123,92,250,.28),transparent 60%),radial-gradient(560px 400px at 0% 100%,rgba(221,48,177,.12),transparent 60%),#F8F6FF}
.sx-lrn .lab{color:#6A3FE0}.sx-lrn .lab i{background:#EDE5FF}
.sx-lrn h1{font:800 60px/1.04 Onest,sans-serif;letter-spacing:-2.2px;color:#01073C;margin-top:18px}
.sx-lrn .sv{position:absolute;left:72px;right:200px;top:290px;bottom:80px}
.sx-lrn .sxt li{font:600 calc(28px*var(--z,1))/1.45 Onest,sans-serif;color:#1c1940;margin-bottom:22px;padding-left:34px}
.sx-lrn .sxt li.bul::before{content:"✦";background:none;width:auto;height:auto;top:0;color:#7B5CFA;font-size:22px}
/* the slide picker and the form */
.dlg.stp{width:min(860px,100%)}
.stp-lb{font:700 12px Onest,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#6a6488;margin:18px 0 10px}
.stp-g{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.stp-pu{display:flex;gap:12px;align-items:center;text-align:left;border-radius:16px;border:1.5px solid #EEE8FC;background:#fff;padding:12px;cursor:pointer}
.stp-pu[aria-pressed="true"]{border-color:#7B5CFA;box-shadow:0 0 0 3px #EDE5FF}
.stp-pu i{width:54px;height:32px;border-radius:7px;flex:none}.stp-pu b{display:block;font:700 14.5px Onest,sans-serif;color:#01073C}.stp-pu small{font:500 12px Onest,sans-serif;color:#8a83a6}
.stp-v{display:inline-flex;gap:4px;background:#F4F1FB;border-radius:12px;padding:4px;flex-wrap:wrap}
.stp-v button{border:0;background:none;padding:8px 13px;border-radius:9px;font:700 13.5px Onest,sans-serif;color:#4a4466;cursor:pointer}
.stp-v button[aria-pressed="true"]{background:#fff;color:#4101F7;box-shadow:0 2px 6px rgba(65,1,247,.15)}
.stp-v.sm button{padding:6px 10px;font-size:12.5px}
.stp-l{max-height:280px;overflow:auto;display:flex;flex-direction:column;gap:8px;margin-top:10px}
.stp-p{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;border:1.5px solid #F1ECFB;background:#fff;text-align:left;cursor:pointer}
.stp-p[aria-pressed="true"]{background:#F7F3FF;border-color:#CDBDF7}
.stp-p b{flex:1;font:700 15px Onest,sans-serif;color:#01073C}
.stp-p .pp{display:inline-grid;place-items:center;height:24px;min-width:34px;border-radius:999px;font:800 12px Onest,sans-serif;color:#fff;background:#8F6BF8}.stp-p .pp.p0{background:linear-gradient(135deg,#4101F7,#DD30B1)}.stp-p .pp.p1{background:#4101F7}
.stp-p .rd{font:700 11.5px Onest,sans-serif;padding:4px 9px;border-radius:8px;white-space:nowrap}.stp-p .rd.y{background:#EEF0FF;color:#3341B8}.stp-p .rd.n{background:#F2F1F6;color:#5C5772}
.stp-none{font:500 14px/1.5 Onest,sans-serif;color:#8a83a6;padding:14px 4px}
.stp-msg{flex:1;font:500 13px Onest,sans-serif;color:#B42318}
.sxf-src{display:flex;align-items:center;gap:12px;border-radius:16px;background:#F7F3FF;padding:12px 14px;margin-bottom:14px}
.sxf-src b{font:800 10.5px Onest,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#7B5CFA;flex:none}
.sxf-src select{flex:1;min-width:0;height:40px;border-radius:11px;border:1.5px solid #E2DAF5;padding:0 10px;font:600 14px Onest,sans-serif;color:#01073C;background:#fff}
.sxf-row{margin-bottom:10px}
.sxf-cols{display:grid;grid-template-columns:260px 1fr;gap:28px;margin-top:8px}
.sxf-ck{display:flex;align-items:center;gap:10px;padding:6px 0;font:600 14px Onest,sans-serif;color:#01073C;cursor:pointer}.sxf-ck input{width:17px;height:17px;accent-color:#4101F7}
.sxf-note{font:500 12.5px/1.5 Onest,sans-serif;color:#8a83a6;margin-top:10px}
.sxf-ro{border-radius:14px;background:#F4F1FB;padding:12px 14px;font:500 13.5px/1.5 Onest,sans-serif;color:#4a4466}
.sxf-tell{border-radius:14px;background:#EEF3FF;padding:12px 14px;font:500 13.5px/1.5 Onest,sans-serif;color:#24418F;margin-bottom:14px}
.sxf .fl{margin-bottom:12px}.sxf-2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.sxf-3{display:grid;grid-template-columns:150px 1fr 150px 34px;gap:8px;margin-bottom:8px;align-items:center}.sxf-3.two{grid-template-columns:150px 1fr 34px}.sxf-3.one{grid-template-columns:1fr 34px}
.sxf-fig{display:grid;grid-template-columns:150px 1fr 1fr 34px;gap:8px;margin-bottom:8px;align-items:center}
.sxf-save{display:flex;align-items:center;gap:12px;justify-content:flex-end;margin-top:12px}.sxf-save span{flex:1;font:500 13px Onest,sans-serif;color:#6a6488}
.sxf-add{display:flex;flex-direction:column;gap:10px;align-items:flex-start;justify-content:center}
.sxf-url{display:flex;gap:8px;width:100%}.sxf-url .in{flex:1}
.sxf-err{font:500 12.5px Onest,sans-serif;color:#B42318}
/* purpose slides */
.sxp{background:#FBFAFF;--Z:var(--z,1)}
.sxp .top{position:absolute;left:72px;top:60px;right:320px;z-index:3}
.sxp .lab{display:inline-flex;align-items:center;gap:10px;font:800 14px Onest,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#2F55D4}
.sxp .lab i{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;font-style:normal;font-size:15px;letter-spacing:0;background:#E2EAFF}
.sxp .lab>span{font:600 15px Onest,sans-serif;letter-spacing:0;text-transform:none;color:#6a6488;margin-left:8px}
.sxp h1{font:800 54px/1.04 Onest,sans-serif;letter-spacing:-2px;color:#01073C;margin-top:16px}
.sxp h1 em{font-style:normal;background:linear-gradient(90deg,#4101F7,#DD30B1 60%,#F5906F);-webkit-background-clip:text;background-clip:text;color:transparent}
.sxp .sec{font:800 12px Onest,sans-serif;letter-spacing:.18em;text-transform:uppercase;margin-bottom:12px}
.sxp .pfoot{position:absolute;left:72px;right:300px;bottom:32px;font:600 13px Onest,sans-serif;color:#8a83a6;z-index:3}
.sxp .pf-wait,.sxp .pf-err{font:600 18px Onest,sans-serif;color:#8a83a6;padding:30px 0}.sxp .pf-err{color:#B42318}
.sxp .sxt li{font-size:calc(18px*var(--Z));margin-bottom:8px}
.sxp .sx-none{font-size:calc(16px*var(--Z))}
.sxp .m{position:absolute;z-index:2;border-radius:20px;overflow:hidden;background:#EDE8F6;box-shadow:0 0 0 6px #fff,0 30px 60px -24px rgba(90,30,120,.45)}
.sxp .m .md,.sxp .im .md{position:absolute;inset:0;width:100%;height:100%}
.sxp .m .md img,.sxp .m .md video,.sxp .m .md iframe,.sxp .im .md img,.sxp .im .md video,.sxp .im .md iframe{width:100%;height:100%;object-fit:cover;border:0;display:block}
.sxp .md.contain img{object-fit:contain;background:#fff}
.sxp .ph{position:absolute;inset:0;display:grid;place-items:center;font:600 15px Onest,sans-serif;color:#6a6488}
.sxp .md.ig{background:#fff}.sxp .md.vthumb.ig{background:linear-gradient(160deg,#ffb37d,#ff6fa8 45%,#7a4bff)}
.sxp .igo{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);font:700 12px Onest,sans-serif;color:#fff;background:rgba(1,7,60,.75);padding:7px 12px;border-radius:999px;text-decoration:none;white-space:nowrap}
/* exams */
.sx-exf,.sx-exc{background:radial-gradient(700px 480px at 100% 0%,rgba(155,182,255,.5),transparent 60%),radial-gradient(600px 420px at 0% 100%,rgba(241,182,250,.4),transparent 60%),#FBFAFF}
.sx-exf .flow{position:absolute;left:72px;right:72px;top:232px;display:grid;grid-template-columns:1fr 52px 1fr 52px 1fr 52px 1fr;align-items:stretch}
.sx-exf .flow.f0{display:block}
.sx-exf .st{border-radius:24px;background:#fff;box-shadow:0 30px 60px -36px rgba(47,85,212,.5);padding:22px 24px;position:relative;overflow:hidden}
.sx-exf .st::before{content:"";position:absolute;left:0;top:0;right:0;height:6px;background:var(--c)}
.sx-exf .st .n{font:800 12px Onest,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--t)}
.sx-exf .st .q{font:700 17px/1.35 Onest,sans-serif;color:#01073C;margin-top:8px;min-height:46px}
.sx-exf .st b{display:block;font:800 72px/1 Onest,sans-serif;letter-spacing:-3px;color:#01073C;margin-top:16px}
.sx-exf .st .of{font:600 15px Onest,sans-serif;color:#4a4466;margin-top:6px}
.sx-exf .st .nt{font:600 12.5px/1.4 Onest,sans-serif;color:#8a83a6;margin-top:10px}
.sx-exf .ar{display:flex;align-items:center;justify-content:center}.sx-exf .ar i{font-style:normal;font:800 26px Onest,sans-serif;color:#9AA8E8}
.sx-exf .low{position:absolute;left:72px;right:72px;top:560px;bottom:70px;display:grid;grid-template-columns:1fr 470px;gap:24px;align-items:start}
.sx-exf .low.one{grid-template-columns:1fr}
.sx-exf .cm{border-radius:24px;background:linear-gradient(135deg,#EEF3FF,#F6EEFF);padding:22px 28px;box-shadow:inset 4px 0 0 #7B5CFA}
.sx-exf .cm .sec{color:#6A3FE0}.sx-exf .cm .sxt li.bul::before,.sx-soc .tr .sxt li.bul::before{background:linear-gradient(135deg,#7B5CFA,#DD30B1)}.sx-eng .c .sxt li.bul::before{background:#9DB2FF}
.sx-exf .pay{border-radius:24px;background:#fff;box-shadow:0 30px 60px -36px rgba(47,85,212,.5);padding:22px 28px}
.sx-exf .pay .sec{color:#2F55D4}
.sx-exf .pay .l{display:grid;grid-template-columns:1fr auto auto;gap:14px;align-items:baseline;padding:9px 0;border-bottom:1px solid #F1ECFB;font:600 16px Onest,sans-serif;color:#4a4466}
.sx-exf .pay .l b{font:800 16px Onest,sans-serif;color:#01073C}.sx-exf .pay .l em{font-style:normal;font:700 13px Onest,sans-serif;color:#3341B8;background:#EEF0FF;padding:4px 8px;border-radius:7px}
.sx-exc .tb{position:absolute;left:72px;right:72px;top:228px;bottom:76px}
.sx-exc table{width:100%;border-collapse:collapse;border-radius:24px;overflow:hidden;background:#fff;box-shadow:0 30px 60px -36px rgba(47,85,212,.5)}
.sx-exc th{font:800 11.5px Onest,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#6275B8;text-align:right;padding:14px 22px;background:#F5F7FF;vertical-align:bottom}
.sx-exc th.l,.sx-exc td.l{text-align:left}.sx-exc th.g{text-align:center;border-bottom:1px solid #E2E8FF;padding:10px 22px 6px}
.sx-exc td{font:600 calc(18px*var(--Z)) Onest,sans-serif;color:#1c1940;text-align:right;padding:calc(12px*var(--Z)) 22px;border-top:1px solid #F1ECFB;white-space:nowrap}
.sx-exc td.l{font-weight:800;color:#01073C;white-space:normal}.sx-exc td.tt{font-weight:800;color:#01073C}
.sx-exc .bar{display:inline-block;vertical-align:middle;height:8px;border-radius:4px;background:linear-gradient(90deg,#7B8FF0,#6A3FE0);margin-right:10px}
.sx-exc tr.t td{background:#F6F3FF;font-weight:800;color:#01073C;border-top:2px solid #E3DAFF}
.sx-exc .sep{border-left:1.5px solid #EEF0FF}
/* social media */
.sx-soc{background:radial-gradient(700px 480px at 0% 0%,rgba(255,211,232,.7),transparent 60%),radial-gradient(600px 420px at 100% 100%,rgba(255,224,199,.6),transparent 60%),radial-gradient(500px 380px at 100% 0%,rgba(201,184,255,.5),transparent 60%),#FFFBFD}
.sx-soc .lab{color:#B0268F}.sx-soc .lab i{background:linear-gradient(135deg,#FEDA75,#FA7E1E,#D62976,#962FBF);color:#fff}
.sx-soc .L{position:absolute;left:72px;top:240px;width:560px;bottom:70px}
.sx-soc .fol{border-radius:26px;background:#fff;box-shadow:0 30px 60px -36px rgba(176,38,143,.45);padding:22px 28px}
.sx-soc .fol .sec,.sx-soc .R .sec{color:#B0268F}
.sx-soc .fol .n{display:flex;align-items:baseline;gap:14px}.sx-soc .fol .n b{font:800 72px/1 Onest,sans-serif;letter-spacing:-3px;color:#01073C}.sx-soc .fol .n span{font:700 15px Onest,sans-serif;color:#6A3FE0;background:#F1EAFE;padding:5px 10px;border-radius:8px}
.sx-soc .fol svg{display:block;margin-top:14px}.sx-soc .fol .ax{display:flex;justify-content:space-between;font:600 12px Onest,sans-serif;color:#8a83a6;margin-top:6px}
.sx-soc .fol .nt{font:600 13px Onest,sans-serif;color:#8a83a6;margin-top:10px}
.sx-soc .tr{margin-top:22px}.sx-soc .tr .sec{color:#6A3FE0}
.sx-soc .R{position:absolute;left:680px;right:72px;top:240px}
.sx-soc .posts{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
.sx-soc .po{border-radius:22px;background:#fff;box-shadow:0 0 0 6px #fff,0 30px 60px -28px rgba(90,30,120,.45);overflow:hidden}
.sx-soc .po:nth-child(1){transform:rotate(-1.5deg)}.sx-soc .po:nth-child(2){transform:rotate(1deg)}.sx-soc .po:nth-child(3){transform:rotate(-.5deg)}
.sx-soc .po .im{aspect-ratio:4/5;position:relative;background:#EDE8F6}
.sx-soc .po .st{display:flex;gap:6px;align-items:center;padding:12px 14px 4px;font:700 14px Onest,sans-serif;color:#01073C}
.sx-soc .po .st em{font-style:normal;color:#8a83a6;font-weight:600}
.sx-soc .po p{padding:2px 14px 14px;font:500 13.5px/1.45 Onest,sans-serif;color:#4a4466}
.sx-soc .crown{font:800 10.5px Onest,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#fff;background:linear-gradient(135deg,#FA7E1E,#D62976);padding:4px 8px;border-radius:7px;margin-left:auto}
/* PTM class */
.sx-ptm{background:radial-gradient(800px 520px at 0% 0%,#FFE6D3 0%,transparent 60%),radial-gradient(700px 520px at 100% 100%,#F3DCFF 0%,transparent 60%),radial-gradient(500px 380px at 100% 0%,#DCE4FF 0%,transparent 60%),#FFFBF8}
.sx-ptm .lab{color:#C9502A}.sx-ptm .lab i{background:#FFE4D6;color:#C9502A}
.sx-ptm .cols{position:absolute;left:72px;top:232px;width:880px;bottom:76px;display:grid;grid-template-columns:1fr 1fr;gap:18px}
.sx-ptm .cols{grid-template-rows:minmax(0,1fr)}
.sx-ptm.wide .cols{width:auto;right:72px}
.sx-ptm.p2 .cols{grid-template-columns:1fr}
.sx-ptm .col{display:flex;flex-direction:column;gap:18px;min-height:0}
.sx-ptm .bx{border-radius:22px;background:rgba(255,255,255,.9);box-shadow:0 30px 60px -36px rgba(120,40,100,.4);padding:calc(20px*var(--Z)) 22px;flex:none}
.sx-ptm .bx .sec{display:flex;align-items:center;gap:8px}.sx-ptm .bx .sec i{font-style:normal;width:24px;height:24px;border-radius:7px;display:grid;place-items:center;color:#fff;font-size:12px;letter-spacing:0}
.sx-ptm .bx .sxt li{font-weight:600;color:#1c1940}
.sx-ptm .bx.a .sec{color:#6A3FE0}.sx-ptm .bx.a .sec i{background:#7B5CFA}.sx-ptm .bx.a .sxt li.bul::before{background:#7B5CFA}
.sx-ptm .bx.b .sec{color:#17714A}.sx-ptm .bx.b .sec i{background:#2BA36B}.sx-ptm .bx.b .sxt li.bul::before{background:#2BA36B}
.sx-ptm .bx.c .sec{color:#A15C00}.sx-ptm .bx.c .sec i{background:#E3A008}.sx-ptm .bx.c .sxt li.bul::before{background:#E3A008}
.sx-ptm .bx.d .sec{color:#C9502A}.sx-ptm .bx.d .sec i{background:#F5906F}
.sx-ptm .bx.d .sxt li.bul::before{content:"“";background:none;top:-.15em;width:auto;height:auto;font:800 1.4em Onest,sans-serif;color:#F5906F}
/* learner engagement */
.sx-eng{background:radial-gradient(700px 480px at 100% 0%,rgba(157,193,255,.6),transparent 60%),radial-gradient(600px 420px at 0% 100%,rgba(255,211,232,.55),transparent 60%),#FAFBFF}
.sx-eng .L{position:absolute;left:72px;top:240px;width:560px}
.sx-eng .what{font:700 24px/1.4 Onest,sans-serif;color:#01073C;letter-spacing:-.4px}
.sx-eng .part{display:flex;gap:16px;margin-top:22px}
.sx-eng .part div{border-radius:20px;background:#fff;box-shadow:0 24px 50px -30px rgba(47,85,212,.45);padding:14px 20px}.sx-eng .part b{display:block;font:800 44px/1 Onest,sans-serif;letter-spacing:-1.5px;background:linear-gradient(90deg,#2F55D4,#DD30B1);-webkit-background-clip:text;background-clip:text;color:transparent}.sx-eng .part span{font:700 11.5px Onest,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#6275B8}
.sx-eng .R{position:absolute;left:690px;right:72px;top:240px;bottom:76px;display:grid;grid-template-columns:1fr 1fr;gap:20px;align-content:start}
.sx-eng .c{border-radius:24px;background:#fff;box-shadow:0 30px 60px -36px rgba(47,85,212,.5);padding:20px 24px}
.sx-eng .c.w{grid-column:1/3}
.sx-eng .c .sec{color:#2F55D4}.sx-eng .c.l .sec{color:#6A3FE0}.sx-eng .c.n .sec{color:#C9502A}
.sx .md img{cursor:zoom-in}
#sxlb .lb-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(1,5,46,.92);display:grid;place-items:center;cursor:zoom-out}
#sxlb img{width:min(88vw,1600px);height:86vh;object-fit:contain;cursor:default}
#sxlb .lb-x{position:absolute;top:22px;right:24px;width:46px;height:46px;border-radius:50%;border:0;background:rgba(255,255,255,.14);color:#fff;font:600 20px Onest,sans-serif;cursor:pointer}
#sxlb .lb-a{position:absolute;top:50%;transform:translateY(-50%);width:56px;height:56px;border-radius:50%;border:0;background:rgba(255,255,255,.16);color:#fff;font:400 34px/1 Onest,sans-serif;cursor:pointer}
#sxlb .lb-a.l{left:24px}#sxlb .lb-a.r{right:24px}
#sxlb button:hover{background:rgba(255,255,255,.28)}#sxlb button:focus-visible{outline:2px solid #F1B6FA;outline-offset:2px}
#sxlb .lb-n{position:absolute;bottom:22px;left:50%;transform:translateX(-50%);font:600 14px Onest,sans-serif;color:#CEC8EA}
.sx-eng .c .sxt li{font-weight:600;color:#1c1940}
.sx-eng .what .sxt li{font-weight:600;color:#01073C;font-size:calc(21px*var(--Z));margin-bottom:6px}.sx-eng .what .sxt li.h1{font-size:calc(24px*var(--Z));font-weight:800}.sx-eng .what .sxt li.bul::before{background:#9DB2FF}
.sx-eng.ph .L{left:44px;top:226px;bottom:50px;width:806px;padding:0 28px 26px;display:flex;flex-direction:column;gap:22px}
.sx-eng.ph .part{margin-top:0}
.sx-eng.ph .R{position:static;display:grid;grid-template-columns:1fr 1fr;gap:16px;align-content:start}
.sx-eng.ph .c{padding:18px 22px}
/* admissions and renewals */
.sx-tbl{background:radial-gradient(700px 460px at 100% 0%,rgba(155,182,255,.45),transparent 60%),#F8F9FF}
.sx-tbl .lab{color:#24418F}.sx-tbl .lab i{background:#E2EAFF;color:#24418F}
.sx-tbl .tbl{position:absolute;left:72px;right:72px;top:226px;display:flex;flex-direction:column;gap:10px}
.sx-adm .tbl{bottom:76px}
.sx-tbl .hd{display:grid;grid-template-columns:300px 440px 1fr;gap:22px;font:800 11.5px Onest,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#6275B8;padding:0 24px}
.sx-tbl .r{display:grid;grid-template-columns:300px 440px 1fr;gap:22px;align-items:center;border-radius:20px;background:#fff;box-shadow:0 20px 40px -30px rgba(47,85,212,.55);padding:calc(14px*var(--Z)) 24px;min-height:calc(88px*var(--Z));flex:none}
.sx-tbl .r .a{display:flex;align-items:center;gap:12px;font:800 19px/1.25 Onest,sans-serif;color:#01073C}
.sx-tbl .r .a i{flex:none;width:36px;height:36px;border-radius:11px;background:linear-gradient(135deg,#2F55D4,#7B8FF0);color:#fff;display:grid;place-items:center;font-style:normal;font-size:15px}
.sx-ren .r .a i{background:linear-gradient(135deg,#6A3FE0,#DD30B1)}
.sx-tbl .r .f{display:flex;align-items:baseline;gap:8px 16px;flex-wrap:wrap}
.sx-tbl .r .f>b{font:800 40px/1 Onest,sans-serif;letter-spacing:-1.5px;color:#01073C}
.sx-tbl .r .f small{font:600 14px/1.35 Onest,sans-serif;color:#4a4466}
.sx-tbl .r .f .d{font:700 12.5px Onest,sans-serif;padding:4px 9px;border-radius:8px;background:#EEF0FF;color:#3341B8}
.sx-tbl .r .f .d.up{background:#E7F6EE;color:#17714A}.sx-tbl .r .f .d.dn{background:#FDE8E8;color:#B42318}
.sx-tbl .r .f .mini{display:flex;gap:6px;flex-wrap:wrap;width:100%}.sx-tbl .r .f .mini span{font:700 12.5px Onest,sans-serif;padding:5px 9px;border-radius:8px;background:#F4F1FB;color:#4a4466;white-space:nowrap}.sx-tbl .r .f .mini b{font:800 14px Onest,sans-serif;color:#01073C}
.sx-tbl .r .c{font:600 calc(16.5px*var(--Z))/1.45 Onest,sans-serif;color:#1c1940;border-left:3px solid #C9D5FF;padding-left:16px}
.sx-tbl .r .c.none{color:#8a83a6;font-style:italic;font-weight:500}
.sx-ren .lrn{position:absolute;left:72px;right:72px;top:560px;max-height:270px;border-radius:22px;background:linear-gradient(135deg,#EEF3FF,#F6EEFF);box-shadow:inset 4px 0 0 #7B5CFA;padding:20px 26px}
.sx-ren.p2 .lrn{top:232px;max-height:598px}
.sx-ren .lrn .sec{color:#6A3FE0}.sx-ren .lrn .sxt li{font-weight:600;color:#1c1940;margin-bottom:6px}
.sx-ren .lrn .sxt li.bul::before{background:linear-gradient(135deg,#7B5CFA,#DD30B1)}
/* form */
.sxf-post{display:flex;gap:6px;margin:4px 0}.sxf-post .in{flex:1;min-width:0}
/* minutes slides */
.sx-flw,.sx-agr{background:radial-gradient(700px 480px at 100% 0%,rgba(155,182,255,.5),transparent 60%),radial-gradient(600px 420px at 0% 100%,rgba(241,182,250,.4),transparent 60%),#FBFAFF}
.sx-agr{background:radial-gradient(700px 480px at 100% 0%,rgba(201,184,255,.55),transparent 60%),radial-gradient(600px 420px at 0% 100%,rgba(255,211,232,.5),transparent 60%),#FBFAFF}
.sx-agr .lab{color:#6A3FE0}.sx-agr .lab i{background:#F1EAFE;color:#6A3FE0}
.sx-flw .sum{position:absolute;right:72px;top:150px;display:flex;gap:12px}
.sx-flw .sum div{border-radius:18px;background:#fff;box-shadow:0 20px 40px -26px rgba(47,85,212,.45);padding:12px 18px;text-align:center;min-width:120px}.sx-flw .sum b{display:block;font:800 34px Onest,sans-serif;color:#01073C;letter-spacing:-1px}.sx-flw .sum span{font:700 11px Onest,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#6a6488}
.sx-flw .sum .ok b{color:#17714A}.sx-flw .sum .pr b{color:#C07A0C}.sx-flw .sum .nw b{color:#D46A6A}.sx-flw .sum .late b{color:#B42318}
.sx-flw .cards{position:absolute;left:72px;right:72px;top:262px;height:420px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px}
.sx-flw .fc{position:relative;min-width:0;border-radius:24px;background:#fff;box-shadow:0 24px 48px -30px rgba(47,85,212,.55);padding:28px 24px 22px;display:flex;flex-direction:column;overflow:hidden}
.sx-flw .fc::before{content:"";position:absolute;left:0;top:0;right:0;height:6px}
.sx-flw .fc.ok::before{background:#2FA36B}.sx-flw .fc.pr::before{background:#F2B33D}.sx-flw .fc.nw::before{background:#F3A8A8}.sx-flw .fc.late::before{background:#D64545}
.sx-flw .fc h3{font:700 25px/1.3 Onest,sans-serif;letter-spacing:-.3px;color:#01073C;margin:0;display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden}
.sx-flw .fc .n{font:800 36px/1 Onest,sans-serif;letter-spacing:-1.3px;color:#D9D1F0;margin-bottom:14px}
.sx-flw .fc .w{font:600 14px Onest,sans-serif;color:#8a83a6;margin-top:8px}
.sx-flw .fc .bt{margin-top:auto;display:flex;flex-direction:column;gap:12px;padding-top:16px;border-top:1.5px solid #F3EFFB}
.sx-flw .fc .o{display:flex;flex-wrap:wrap;gap:6px}.sx-flw .fc .o span{margin:0}
.sx-flw .fc .sr{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:40px}
.sx-flw .fc .s{font-size:13.5px;padding:6px 11px;white-space:nowrap}
.sx-flw .fc .rs{width:40px;height:40px;margin:0;padding:0;border:1.5px solid #E6DEFB;border-radius:12px;background:#fff;color:#6A3FE0;display:grid;place-items:center;box-shadow:none;cursor:pointer;flex:none}
.sx-flw .fc .rs:hover{border-color:#4101F7;color:#4101F7;background:#FAF7FF}
.sx-flw .fc .rs svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.sx-flw .list{position:absolute;left:72px;right:72px;top:262px;bottom:76px;display:flex;flex-direction:column;gap:10px}
.sx-flw .hd,.sx-flw .r{display:grid;grid-template-columns:1fr 280px 110px 200px;gap:20px}
.sx-flw .hd{font:800 11px Onest,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#6275B8;padding:0 24px}
.sx-flw .r{align-items:center;border-radius:20px;background:#fff;box-shadow:0 20px 40px -30px rgba(47,85,212,.55);padding:calc(14px*var(--Z)) 24px;font:600 calc(18px*var(--Z))/1.4 Onest,sans-serif;color:#1c1940;flex:none}
.sx-flw .r small,.sx-agr .r small{display:block;font:600 13px Onest,sans-serif;color:#8a83a6;margin-top:2px}
.sx-flw .o span,.sx-agr .o span{display:inline-block;font:700 13.5px Onest,sans-serif;padding:5px 10px;border-radius:999px;background:#EEF0FF;color:#3341B8;margin:2px 4px 2px 0}
.sx-flw .d,.sx-agr .d{font:800 16px Onest,sans-serif;color:#01073C}
.sx-flw .s,.sxr .s{display:inline-block;font:700 14px Onest,sans-serif;padding:7px 12px;border-radius:10px}
.sx-flw .s.ok,.sxr .s.ok{background:#E7F6EE;color:#17714A}.sx-flw .s.pr,.sxr .s.pr{background:#FFF3D9;color:#94600A}.sx-flw .s.late,.sxr .s.late{background:#FDE8E8;color:#B42318}.sx-flw .s.nw,.sxr .s.nw{background:#FDECEC;color:#B54747}
.sx-flw .bar{height:6px;border-radius:3px;background:#EEE8FC;margin-top:6px;width:150px;overflow:hidden}.sx-flw .bar i{display:block;height:100%;background:linear-gradient(90deg,#7B5CFA,#DD30B1)}
.sx-flw .rs{display:inline-flex;align-items:center;gap:6px;margin-top:8px;font:700 13px Onest,sans-serif;color:#fff;background:linear-gradient(135deg,#4101F7,#DD30B1);padding:6px 12px;border-radius:999px;border:0;cursor:pointer;box-shadow:0 10px 20px -10px rgba(102,1,253,.8)}
.sx-agr .body{position:absolute;left:72px;right:72px;top:232px;bottom:76px;display:flex;flex-direction:column;gap:20px}
.sx-agr .dec{border-radius:24px;background:linear-gradient(135deg,#EEF3FF,#F6EEFF);box-shadow:inset 4px 0 0 #7B5CFA;padding:22px 28px;flex:none}
.sx-agr .dec .sec{color:#6A3FE0}.sx-agr .dec li{list-style:none;position:relative;padding-left:30px;font:600 calc(19px*var(--Z))/1.5 Onest,sans-serif;color:#1c1940;margin-bottom:8px}
.sx-agr .dec li::before{content:"✓";position:absolute;left:0;top:2px;width:22px;height:22px;border-radius:7px;background:#7B5CFA;color:#fff;font:800 12px/22px Onest,sans-serif;text-align:center}
.sx-agr .fu{border-radius:24px;background:#fff;box-shadow:0 30px 60px -36px rgba(60,30,120,.45);padding:22px 28px;flex:none}
.sx-agr .fu .sec{color:#2F55D4}
.sx-agr .hd,.sx-agr .r{display:grid;grid-template-columns:1fr 300px 110px;gap:20px}
.sx-agr .hd{font:800 11px Onest,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#8a83a6;padding-bottom:6px}.sx-agr .hd span:last-child,.sx-agr .d{text-align:right}
.sx-agr .r{align-items:center;padding:calc(11px*var(--Z)) 0;border-top:1.5px solid #F1ECFB;font:600 calc(18px*var(--Z))/1.4 Onest,sans-serif;color:#1c1940}
/* the result window */
.sxr-ov{position:fixed;inset:0;z-index:80;background:rgba(1,7,60,.38);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);font-family:Onest,system-ui,sans-serif}
.sxr{position:absolute;inset:28px 36px;border-radius:26px;overflow:hidden;background:#fff;box-shadow:0 40px 90px -30px rgba(1,7,60,.6);display:flex;flex-direction:column}
.sxr-b{height:62px;flex:none;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:0 12px 0 20px;background:linear-gradient(90deg,#F4EEFF,#FCEFFA);border-bottom:1px solid #EDE6FB}
.sxr-b .nm{display:flex;align-items:center;gap:12px;font:700 16px Onest,sans-serif;color:#01073C;white-space:nowrap;overflow:hidden}.sxr-b .nm i{width:32px;height:32px;border-radius:10px;background:linear-gradient(135deg,#4101F7,#DD30B1);display:grid;place-items:center;color:#fff;font-style:normal;flex:none}.sxr-b .nm small{font:500 13px Onest,sans-serif;color:#6a6488}
.sxr-b .bk{display:inline-flex;align-items:center;gap:8px;height:42px;padding:0 18px;border:0;border-radius:999px;background:linear-gradient(135deg,#4101F7,#DD30B1);color:#fff;font:700 14px Onest,sans-serif;cursor:pointer;flex:none}
.sxr-b .nm small{overflow:hidden;text-overflow:ellipsis}
.sxr-bd{flex:1;display:grid;grid-template-columns:420px minmax(0,1fr);min-height:0}
.sxr-bd.one{display:block;overflow:auto}.sxr-bd.fo{display:flex;flex-direction:column}.sxr-bd.fo .fvw{flex:1}
.sxr-l{padding:30px 30px 34px 34px;border-right:1px solid #F1ECFB;overflow:auto;min-height:0}
.sxr-bd.one .sxr-l{border:0;max-width:900px;margin:0 auto;padding:40px 48px 52px;overflow:visible}
.sxr-l h2{font:800 30px/1.15 Onest,sans-serif;letter-spacing:-.8px;color:#01073C;margin:0}.sxr-bd.one .sxr-l h2{font-size:40px;letter-spacing:-1.2px}
.sxr-l h2 em{font-style:normal;background:linear-gradient(90deg,#4101F7,#DD30B1 60%,#F5906F);-webkit-background-clip:text;background-clip:text;color:transparent}
.sxr .meta{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:12px}.sxr .meta .ow{font:700 12.5px Onest,sans-serif;padding:4px 10px;border-radius:999px;background:#EEF0FF;color:#3341B8}.sxr .meta .s{font-size:12.5px;padding:4px 10px;border-radius:999px}.sxr .meta .du{font:600 13px Onest,sans-serif;color:#6a6488;margin-left:4px}
.sxr .fig{border-radius:18px;background:#FBFAFF;border:1.5px solid #EEE8FC;padding:16px 20px;margin-top:22px}.sxr .fig b{display:block;font:800 48px/1 Onest,sans-serif;letter-spacing:-1.8px;background:linear-gradient(100deg,#4101F7,#DD30B1);-webkit-background-clip:text;background-clip:text;color:transparent}.sxr .fig span{display:block;font:600 14.5px/1.4 Onest,sans-serif;color:#4a4466;margin-top:6px}
.sxr .rtx{margin-top:20px}.sxr .rtx .sxt li{position:relative;padding-left:20px;font:500 16px/1.55 Onest,sans-serif;color:#1c1940;margin-bottom:9px;list-style:none}.sxr .rtx .sxt li.pln{padding-left:0}.sxr .rtx .sxt li.bul::before{content:"";position:absolute;left:0;top:.55em;width:8px;height:8px;border-radius:3px;background:linear-gradient(135deg,#7B5CFA,#DD30B1)}.sxr .rtx .sxt li.h1{padding-left:0;font-weight:800;color:#01073C;font-size:18px}.sxr .rtx .sxt li.sp{height:.6em}
.sxr .rtx ul{margin:0;padding:0}
.sxr .phs{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:20px}.sxr-bd.one .phs{grid-template-columns:repeat(3,1fr)}
.sxr .ph{border-radius:16px;overflow:hidden;border:1.5px solid #EEE8FC;background:#FBFAFF;min-height:110px;display:grid;place-items:center}.sxr .ph img{display:block;width:100%;height:auto}.sxr .ph span{font:600 13px Onest,sans-serif;color:#8a83a6;padding:10px;text-align:center}
.sxr .none{font:500 15px/1.5 Onest,sans-serif;color:#8a83a6;margin-top:18px}
.fvw{display:flex;flex-direction:column;min-height:0;background:#FBFAFF}
.fvt{display:flex;align-items:center;gap:12px;padding:14px 18px;border-bottom:1px solid #F1ECFB;background:#fff}
.fvt-l{display:flex;gap:8px;flex:1;min-width:0;overflow-x:auto;scrollbar-width:thin}
.fvtab{display:flex;align-items:center;gap:10px;padding:7px 14px 7px 8px;border-radius:14px;border:1.5px solid #EEE8FC;background:#fff;max-width:280px;cursor:pointer;text-align:left;font-family:Onest,sans-serif;flex:none}
.fvtab:hover{border-color:#D6C8FC}.fvtab.on{border-color:#4101F7;box-shadow:0 0 0 1px #4101F7;background:#FAF7FF}
.fvn{min-width:0}.fvn b{display:block;font:700 13.5px Onest,sans-serif;color:#01073C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fvn small{display:block;font:500 11.5px Onest,sans-serif;color:#8a83a6}
.fvb{min-width:30px;height:30px;padding:0 6px;border-radius:9px;display:grid;place-items:center;flex:none;font:800 9.5px Onest,sans-serif;letter-spacing:.02em}
.fvb.sh{background:#EFE8FF;color:#4101F7}.fvb.dc{background:#E9EEFF;color:#2F4FD9}.fvb.sl{background:#FDEBE3;color:#B9502A}.fvb.pd{background:#F8E6F6;color:#9A1F95}.fvb.dr{background:#F1EDF9;color:#4A4466}
.fvo{flex:none;display:inline-flex;align-items:center;gap:8px;height:38px;padding:0 15px;border:0;border-radius:11px;background:#F4F1FB;color:#4101F7;font:700 13.5px Onest,sans-serif;cursor:pointer}.fvo:hover{background:#EDE5FF}
.fvo svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2.3;stroke-linecap:round;stroke-linejoin:round}
.sxr.fvx .fvw{position:absolute;inset:0;z-index:3}.sxr.fvx .fvt{padding:12px 14px 12px 18px}.sxr.fvx .fvo{background:linear-gradient(135deg,#4101F7,#DD30B1);color:#fff;box-shadow:0 12px 24px -12px rgba(102,1,253,.8)}.sxr.fvx .fvv{margin:12px 14px 14px}
.fvv{position:relative;flex:1;margin:16px 18px 18px;border-radius:16px;overflow:hidden;box-shadow:0 0 0 1px #ECE6FA,0 20px 40px -30px rgba(1,7,60,.35);background:#fff;min-height:0}
.fvv iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.fvv .fimg{position:absolute;inset:0;display:grid;place-items:center;background:#F7F5FC;padding:16px}.fvv .fimg img{max-width:100%;max-height:100%;object-fit:contain;border-radius:8px}
.fvmsg{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;padding:30px;font:500 15px Onest,sans-serif;color:#6a6488}.fvmsg b{font:800 20px Onest,sans-serif;color:#01073C}
.fvmsg a{margin-top:10px;display:inline-flex;align-items:center;height:42px;padding:0 18px;border-radius:999px;background:linear-gradient(135deg,#4101F7,#DD30B1);color:#fff;font:700 14px Onest,sans-serif;text-decoration:none}
`;
document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');

/* ── Presenting, shared by the Weekly Offline Review and the Execs Call ──
   1. Points one at a time: on a slide with several points, each click shows the next one.
   2. Speaker view: a speaker opens it on their phone; it follows the shared screen and shows their notes, what comes next and a timer. */

// The points of a slide, in the order they are shown. Each point is a list of elements shown together
// (a small label goes with what follows it). A slide with fewer than two points shows everything at once.
function points(root){
  if(!root)return[];
  const q=(s,r)=>[...(r||root).querySelectorAll(s)],one=(s,r)=>q(s,r).map(x=>[x]);
  const lis=(r)=>{const out=[];let pend=[];(r?q(':scope > li',r):[]).forEach(li=>{if(li.classList.contains('sp'))return;if(li.classList.contains('h1')){pend.push(li);return;}out.push(pend.concat([li]));pend=[];});if(pend.length)out.push(pend);return out;};
  const kids=(r,lab)=>{const out=[];let pend=[];if(!r)return out;[...r.children].forEach(c=>{if(c.matches(lab)){pend.push(c);return;}out.push(pend.concat([c]));pend=[];});if(pend.length)out.push(pend);return out;};
  const has=s=>!!root.querySelector(s);
  let g=[];
  if(has('.ci')){const c=q('.ci .ic2');g=[[root.querySelector('.ci .band')],c[0]?[c[0]]:[],c[1]?[root.querySelector('.ci .arw'),c[1]].filter(Boolean):[]].filter(x=>x.length&&x[0]);}
  else if(has('.s-b > .flow')){const cs=q('.s-b > .flow .u');g=cs.length>1?cs.map(x=>[x]):cs.length?lis(cs[0].querySelector('ul')):[];}
  else if(has('.s-b > .tx')){g=lis(root.querySelector('.s-b > .tx > ul'));}
  else if(has('.sx-cin')||has('.sx-iin')||has('.sx-fu')){q('.sv').forEach(v=>g=g.concat(kids(v,'.sec,small')));if(has('.sx-pg'))g.push([root.querySelector('.sx-pg')]);}
  else if(has('.sx-tm')||has('.sx-lrn')){g=lis(root.querySelector('.sxt'));}
  else if(has('.sx-num')){g=one('.figs > .nfg').concat(lis(root.querySelector('.sv > .sxt')));}
  else if(has('.sx-exf')){g=kids(root.querySelector('.sx-exf > .flow:not(.f0)'),'.ar').concat(one('.sx-exf .low > *'));}
  else if(has('.sx-soc')){g=one('.sx-soc .L > *');const po=q('.sx-soc .R .po'),sec=root.querySelector('.sx-soc .R > .sec');po.forEach((p,k)=>g.push(k||!sec?[p]:[sec,p]));}
  else if(has('.sx-ptm')){const bx=q('.sx-ptm .bx');bx.sort((a,b)=>(+((a.querySelector('.sec i')||{}).textContent)||0)-(+((b.querySelector('.sec i')||{}).textContent)||0));g=bx.map(x=>[x]);}
  else if(has('.sx-eng')){g=one('.sx-eng .L > :not(.R)').concat(one('.sx-eng .R > .c'));}
  else if(has('.sx-adm')||has('.sx-ren')){g=one('.tbl > .r').concat(one('.sx-ren > .lrn'));}
  else if(has('.sx-flw')){g=one('.sx-flw .list > .r');}
  else if(has('.sx-agr')){g=one('.sx-agr .dec li');const r=q('.sx-agr .fu .r');r.forEach((x,k)=>g.push(k?[x]:q('.sx-agr .fu > .sec,.sx-agr .fu > .hd').concat([x])));}
  g=g.filter(x=>x.length&&!x.every(el=>el.classList.contains('sx-none')));
  return g.length>1?g:[];
}
// Show the first n points; the newest one comes in gently
function showPoints(G,n,anim){
  G.forEach((grp,k)=>grp.forEach(el=>{el.classList.toggle('pt-h',k>=n);el.classList.remove('pt-in');if(anim&&k===n-1){void el.offsetWidth;el.classList.add('pt-in');}}));
}
// Speaker view's copy of the slide: every point shown, the ones still to come faded
function dimPoints(G,n){G.forEach((grp,k)=>grp.forEach(el=>el.classList.toggle('pt-dim',k>=n)));}
const ptText=grp=>{const t=grp.filter(el=>!el.matches('.ar,.arw')).map(el=>{const w=document.createTreeWalker(el,4),o=[];while(w.nextNode())o.push(w.currentNode.nodeValue);return o.join(' ').replace(/\s+/g,' ').replace(/\s+([.,;:!?])/g,'$1').trim();}).filter(String).join(' · ');return t.length>120?t.slice(0,117).replace(/\s+\S*$/,'')+'…':t;};

// The presenting screen tells the data service where it is, so phones can follow
let PUBT=0,PUBS=null,PUBST=false,HB=0;
function presPub(deck,state,opt){
  opt=opt||{};if(opt.start)PUBST=true;
  PUBS={deck,state};clearTimeout(PUBT);clearInterval(HB);
  const send=()=>{if(!PUBS)return;const b=Object.assign({},PUBS,PUBST?{start:true}:{});PUBST=false;if(state.end)PUBS=null;Promise.resolve().then(()=>window.ArtiumAuth.call('presSet',b)).catch(()=>{});};
  PUBT=setTimeout(send,opt.now?0:250);
  if(!state.end)HB=setInterval(send,60000);
}

// ── Speaker view ──
// a: what the page provides: deck, title, per(), ensure(per), seq() → [{pid,pname,sid,k,label,notes,html()}], pages(), mine(), close()
let SV=null;
const fmtT=ms=>{const s=Math.max(0,Math.floor(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0');};
function spkOpen(a){
  spkClose(true);
  let mine='';try{mine=localStorage.getItem('artium_spk_'+a.deck)||'';}catch(e){}
  SV={a,st:null,off:0,key:'',busy:false,mine,poll:0,tick:0,err:''};
  let h=document.getElementById('spkv');if(!h){h=document.createElement('div');h.id='spkv';document.body.appendChild(h);
    h.addEventListener('click',e=>{if(e.target.closest('[data-spkx]'))spkClose();});
    h.addEventListener('change',e=>{if(e.target.id==='spkme'&&SV){SV.mine=e.target.value;try{localStorage.setItem('artium_spk_'+SV.a.deck,SV.mine);}catch(x){}spkDraw(true);}});}
  document.documentElement.classList.add('spk-on');
  h.innerHTML=`<div class="spk"><div class="spk-h"><div><small>Speaker view</small><b>${e(a.title)}</b></div><div class="tm" id="spktm">–</div></div><div id="spkb"><div class="spk-wait"><b>Connecting…</b></div></div></div>`;
  spkPoll();SV.poll=setInterval(spkPoll,2500);SV.tick=setInterval(spkTick,1000);
  try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(w=>{if(SV)SV.wl=w;}).catch(()=>{});}catch(x){}
}
function spkClose(quiet){
  if(!SV)return;clearInterval(SV.poll);clearInterval(SV.tick);try{SV.wl&&SV.wl.release();}catch(x){}
  const a=SV.a;SV=null;const h=document.getElementById('spkv');if(h)h.innerHTML='';
  document.documentElement.classList.remove('spk-on');if(!quiet&&a.close)a.close();
}
const spkLive=()=>!!(SV&&SV.st&&!SV.st.end&&Date.now()+SV.off-(SV.st.at||0)<3*60e3);
function spkTick(){const t=document.getElementById('spktm');if(t)t.textContent=spkLive()?fmtT(Date.now()+SV.off-SV.st.start):'–';}
async function spkPoll(){
  if(!SV||SV.busy)return;SV.busy=true;
  try{const j=await window.ArtiumAuth.call('presGet',{deck:SV.a.deck});if(!SV)return;
    if(j.error)throw new Error(j.error==='not-allowed'?'You don\'t have access to this presentation.':j.error);
    SV.st=j.state||null;SV.off=(+j.now||Date.now())-Date.now();SV.err='';
    if(spkLive()&&SV.st.per&&SV.st.per!==SV.a.per()){spkDraw(true,'Opening '+(SV.a.deck==='execs'?'this month\'s':'this week\'s')+' slides…');await SV.a.ensure(SV.st.per);}
  }catch(x){if(SV)SV.err=x.message||'Could not reach the data service.';}
  if(SV){SV.busy=false;spkDraw();}
}
// Called by the page when its slides change (new data, live figures arriving)
function spkRedraw(){if(SV)spkDraw(true);}
function spkDraw(force,msg){
  if(!SV)return;const b=document.getElementById('spkb');if(!b)return;spkTick();
  const a=SV.a,st=SV.st;
  if(msg){b.innerHTML=`<div class="spk-wait"><b>${e(msg)}</b></div>`;SV.key='';return;}
  if(!spkLive()){SV.key='';
    b.innerHTML=`<div class="spk-wait"><i class="spk-dot"></i><b>Waiting for the presentation to start.</b><span>Nobody is presenting the ${e(a.title)} right now. This screen follows the shared screen as soon as someone presses Present all.</span>${SV.err?`<span class="er">${e(SV.err)}</span>`:''}</div>${spkMine(null,-1)}<button type="button" class="spk-x" data-spkx>Leave Speaker view</button>`;return;}
  const S=a.seq();let i=S.findIndex(x=>x.pid===st.pid&&x.sid===st.sid&&x.k===(st.k||0));if(i<0)i=Math.min(S.length-1,st.pos||0);
  const x=S[i];
  if(!x){b.innerHTML=`<div class="spk-wait"><b>Loading the slides…</b></div>`;SV.key='';return;}
  const key=i+'|'+x.pid+'|'+x.sid+'|'+x.k;
  // the slide itself is drawn again only when it changes, so videos and photos don't flicker
  if(force||key!==SV.key||!document.getElementById('spkm')){
    b.innerHTML=`<div class="spk-live"><i></i>Following the shared screen<span>Slide ${i+1} of ${S.length}</span></div>
      <div class="spk-mini" id="spkmw"><div class="slide" id="spkm">${x.html()}</div></div><div class="spk-pt" id="spkpt"></div>
      <div class="spk-sec">${x.pname?e(x.pname)+' · ':''}${e(x.label)}</div><div id="spkrest"></div>`;
    SV.key=key;spkFit();
  }
  const G=points(document.getElementById('spkm')),pts=G.length,pt=Math.min(pts,st.pt||0);
  dimPoints(G,pt);
  document.getElementById('spkpt').innerHTML=pts?`<span>Point ${pt} of ${pts}</span><span class="d">${G.map((_,k)=>`<i class="${k<pt?'on':''}"></i>`).join('')}</span>`:'';
  const N=x.notes||[];
  const notes=N.length?`<ul class="spk-n">${N.map((l,k)=>`<li class="${pts&&pt&&k===pt-1?'on':''}">${e(l)}</li>`).join('')}</ul>`:`<p class="spk-none">No notes for this slide. Add them in Edit, under Notes for the speaker.</p>`;
  const nx=S[i+1];
  const next=pts&&pt<pts?`<div class="spk-nx"><small>Next click</small><b>Point ${pt+1}: ${e(ptText(G[pt]))}</b></div>`
    :nx?`<div class="spk-nx"><small>Up next</small><b>${nx.pname&&nx.pid!==x.pid?e(nx.pname)+' · ':''}${e(nx.label)}</b></div>`:`<div class="spk-nx"><small>Up next</small><b>This is the last slide.</b></div>`;
  document.getElementById('spkrest').innerHTML=`<div class="spk-h2">Your notes</div>${notes}${next}${spkMine(S,i)}<button type="button" class="spk-x" data-spkx>Leave Speaker view</button>`;
}
// Which section is mine, and how far away it is
function spkMine(S,i){
  const a=SV.a,P=a.pages();if(!P.length)return'';
  let me=SV.mine;if(!me||!P.some(p=>p.id===me))me=a.mine()||'';
  let tell='';
  if(me&&S){const nm=(P.find(p=>p.id===me)||{}).name||'';
    if(S[i]&&S[i].pid===me)tell=`<b class="now">Your section, ${e(nm)}, is on screen now.</b>`;
    else{const k=S.findIndex((x,j)=>j>i&&x.pid===me);
      tell=k>i?`<b>Your section, ${e(nm)}, starts in ${k-i} slide${k-i>1?'s':''}.</b>`:S.some(x=>x.pid===me)?`<b>Your section, ${e(nm)}, is done.</b>`:`<b>${e(nm)} has no slides this time.</b>`;}}
  return`<div class="spk-me">${tell}<label>My section<select id="spkme"><option value="">Choose…</option>${P.map(p=>`<option value="${e(p.id)}"${p.id===me?' selected':''}>${e(p.name)}</option>`).join('')}</select></label></div>`;
}
function spkFit(){const w=document.getElementById('spkmw'),m=document.getElementById('spkm');if(!w||!m)return;const s=w.clientWidth/1600;w.style.height=(900*s)+'px';m.style.transform=`scale(${s})`;}
addEventListener('resize',()=>{if(SV)spkFit();});

document.head.insertAdjacentHTML('beforeend',`<style>
.pt-h{opacity:0!important;pointer-events:none}
.pt-in{animation:ptIn .55s cubic-bezier(.2,.8,.2,1) both}
@keyframes ptIn{from{opacity:0;translate:0 22px}to{opacity:1;translate:0 0}}
.pt-dim{opacity:.22}
@media (prefers-reduced-motion:reduce){.pt-in{animation:none}}
html.spk-on,html.spk-on body{overflow:hidden}
#spkv .spk{position:fixed;inset:0;z-index:90;overflow:auto;background:#FBF8FF;padding:16px 16px 40px;font-family:Onest,sans-serif;color:#01073C;-webkit-overflow-scrolling:touch}
#spkv .spk>*{max-width:640px;margin-left:auto;margin-right:auto}
.spk-h{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:6px 2px 14px}
.spk-h small{display:block;font:700 11px Onest,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#7B5CFA}.spk-h b{display:block;font:800 19px/1.2 Onest,sans-serif;letter-spacing:-.4px;margin-top:3px}
.spk-h .tm{font:800 26px Onest,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:-.5px;color:#4101F7;background:#fff;border:1.5px solid #ECE4FD;border-radius:14px;padding:6px 14px;flex:none}
.spk-live{display:flex;align-items:center;gap:8px;font:700 13px Onest,sans-serif;color:#4101F7;margin-bottom:10px}.spk-live i{width:9px;height:9px;border-radius:50%;background:#4101F7;box-shadow:0 0 0 4px rgba(65,1,247,.15);animation:spkp 1.6s ease-in-out infinite}.spk-live span{margin-left:auto;color:#6a6488;font-weight:600}
@keyframes spkp{50%{box-shadow:0 0 0 7px rgba(65,1,247,.05)}}
.spk-mini{position:relative;width:100%;border-radius:12px;overflow:hidden;box-shadow:0 18px 40px -22px rgba(1,7,60,.45);background:#fff}
.spk-mini .slide{position:absolute;left:0;top:0;width:1600px;height:900px;transform-origin:0 0;pointer-events:none}
.spk-pt{display:flex;align-items:center;gap:10px;font:700 13px Onest,sans-serif;color:#4a4466;margin:10px 2px 0;min-height:18px}.spk-pt .d{display:flex;gap:5px}.spk-pt .d i{width:18px;height:5px;border-radius:4px;background:#E2DAF5}.spk-pt .d i.on{background:linear-gradient(90deg,#4101F7,#DD30B1)}
.spk-sec{font:600 13px Onest,sans-serif;color:#6a6488;margin:8px 2px 0}
.spk-h2{font:700 11px Onest,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#7B5CFA;margin:20px 2px 8px}
.spk-n{list-style:none;margin:0;padding:16px 18px;background:#fff;border:1.5px solid #ECE4FD;border-radius:16px}
.spk-n li{font:500 18px/1.5 Onest,sans-serif;color:#4a4466;padding:4px 0}.spk-n li.on{font-weight:800;color:#01073C}
.spk-none{font:500 15px/1.5 Onest,sans-serif;color:#8a83a6;background:#fff;border:1.5px dashed #E2DAF5;border-radius:16px;padding:14px 16px;margin:0}
.spk-nx{margin-top:14px;background:#F3EEFF;border-radius:16px;padding:14px 16px}.spk-nx small{display:block;font:700 11px Onest,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#7B5CFA}.spk-nx b{display:block;font:700 16px/1.4 Onest,sans-serif;margin-top:4px}
.spk-me{margin-top:14px;background:#fff;border:1.5px solid #ECE4FD;border-radius:16px;padding:14px 16px}.spk-me b{display:block;font:700 16px/1.4 Onest,sans-serif;margin-bottom:10px}.spk-me b.now{color:#4101F7}
.spk-me label{display:flex;align-items:center;gap:10px;font:600 13px Onest,sans-serif;color:#6a6488}.spk-me select{flex:1;height:38px;border-radius:10px;border:1.5px solid #E2DAF5;background:#fff;font:600 14px Onest,sans-serif;color:#01073C;padding:0 8px}
.spk-wait{background:#fff;border:1.5px solid #ECE4FD;border-radius:18px;padding:26px 20px;text-align:center}.spk-wait b{display:block;font:800 19px/1.3 Onest,sans-serif}.spk-wait span{display:block;font:500 15px/1.5 Onest,sans-serif;color:#6a6488;margin-top:8px}.spk-wait .er{color:#B42318}
.spk-dot{display:inline-block;width:12px;height:12px;border-radius:50%;background:#C9B5FA;margin-bottom:12px;animation:spkp 1.6s ease-in-out infinite}
.spk-x{display:block;margin:22px auto 0;height:44px;padding:0 22px;border:1.5px solid #E2DAF5;border-radius:999px;background:#fff;font:700 14px Onest,sans-serif;color:#4a4466;cursor:pointer}
</style>`);

window.Story={KINDS,PARTS,isStory,isPurp,isMin,openResult,openFiles,fKind,fMB,is:t=>!!KINDS[t]||isPurp(t)||isMin(t),render,split,blank,picker,pickerClick,pickerInput,pickerReset,form,onInput,onClick,rdy,WP,dirtyWording,dropWording,clear:()=>CACHE.clear(),ytId,igId,openInsights,points,showPoints,presPub,spkOpen,spkClose,spkRedraw,spkOn:()=>!!SV};
})();
