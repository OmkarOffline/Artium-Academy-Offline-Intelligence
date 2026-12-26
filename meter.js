/* ══ Home → Meter: the business in 30 seconds ══
   Three sections for the chosen centre: Today, This month and Hygiene and productivity. Everything except Today is the current month so far.
   Sources (each widget shows "Not available to you." if its source is not open to the person signed in):
   - Receipts (Fresh Sales, Renewals), handed over by the Home page: today's and this month's admissions, renewals and collections, the
     renewal pipeline (promised payment date this month, not renewed) and the renewal probabilities.
   - tracker (Daily Tracker): leads booked (the live lead list) and centre visits.
   - admissions (Admissions Pipeline): visitors marked Yes with an expected date this month and an amount, not converted yet.
   - mom (Month on Month), else riyazRail: exam fee receipts and instrument sales.
   - tmarks: teachers' renewal probabilities. assignments: the agent a renewal lead was assigned to.
   - tdisc: learners recommended and teacher discussions. Teachers (Offline Team): the "out of" for discussions.
   - checkinsData: check-ins made this month. examPrep: D90 and D150 check-ins and learners marked Exam ready.
   Run rates are month-end projections over teaching days (Tuesday to Sunday; Monday is the centres' weekly off). */
(function(){
{const st=document.createElement('style');st.textContent='\n.mtr{display:none}body.v-met .mtr{display:block;position:relative;color:var(--ink);font-family:\'Onest\',system-ui,sans-serif;font-variant-numeric:tabular-nums;animation:mtin .6s ease-out both}\n@keyframes mtin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}\n.mt-wrap{padding:0 0 56px}\n.mt-head h1{font-size:50px;font-weight:700;letter-spacing:-1.6px;line-height:1.1;margin:8px 0 0;color:var(--ink);overflow-wrap:break-word;min-width:0}.mt-head h1 em{font-style:normal;color:#F5906F}\n.mt-sub{font-size:15px;color:var(--ink3);margin:8px 0 0}\n.mt-seg{display:inline-flex;flex-wrap:wrap;gap:3px;background:rgba(38,34,56,0.054);box-shadow:0 0 0 1px rgba(38,34,56,0.108);border-radius:18px;padding:5px}\n.mt-head .mt-seg{margin-top:22px}\n.mt-seg button{all:unset;cursor:pointer;font:600 13.5px \'Onest\',sans-serif;color:var(--ink3);padding:9px 16px;border-radius:13px}\n.mt-seg button:hover{color:var(--ink)}.mt-seg button[aria-pressed="true"]{background:rgba(38,34,56,0.108);color:var(--ink)}\n.mt-seg button:focus-visible,.mt-card.tot:focus-visible,.mt-x:focus-visible{outline:2px solid #F5906F;outline-offset:2px}\n.mt-sec{margin-top:52px}.mt-sec.first{margin-top:40px}\n.mt-sh{display:flex;align-items:baseline;flex-wrap:wrap;gap:6px 12px;margin-bottom:18px}.mt-sh .n{font:800 12px \'Onest\',sans-serif;color:#F5906F}\n.mt-sh h2{font-size:26px;font-weight:700;letter-spacing:-.6px;margin:0;color:var(--ink)}.mt-sh p{font-size:14px;color:var(--ink3);margin:0 0 0 6px}\n.mt-card{background:rgba(38,34,56,0.036);border:1px solid rgba(38,34,56,0.108);border-radius:20px;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);min-width:0}\n.mt-lab{font-size:13px;color:var(--ink3)}.mt-val{font-weight:800;letter-spacing:-.03em;color:var(--ink);overflow-wrap:anywhere}.mt-hint{font-size:12px;color:var(--ink4);margin-top:3px}\n.mt-ld{color:var(--ink4);font-weight:600}.mt-na{font-size:14px;color:var(--ink4)}.mt-mu{color:var(--ink4)}\n.mt-today{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:12px}\n.mt-today .mt-card{padding:16px 16px 18px;text-align:left}.mt-today .mt-val{font-size:28px;margin-top:10px}\n.mt-card.tot{all:unset;box-sizing:border-box;cursor:pointer;display:block;padding:16px 16px 18px;border-radius:20px;background:linear-gradient(150deg,rgba(65,1,247,.55),rgba(221,48,177,.35));border:1px solid rgba(38,34,56,0.225);transition:transform .15s ease,box-shadow .15s ease}\n.mt-card.tot:hover{transform:translateY(-2px);box-shadow:0 18px 40px -20px rgba(221,48,177,.6)}\n.mt-card.tot .mt-val{font-size:28px;margin-top:10px}.mt-see{margin-top:8px;font:600 12.5px \'Onest\',sans-serif;color:var(--ink);opacity:.85}\n.mt-grid,.mt-hy{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:14px}\n.mt-grp,.mt-hy .mt-card{padding:22px 22px 24px}.s2{grid-column:span 2}.s3{grid-column:span 3}.s4{grid-column:span 4}\n.mt-card h3{font-size:17px;font-weight:700;color:#4101F7;margin:0 0 16px}\n.mt-m{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 16px}.mt-m.c3{grid-template-columns:repeat(3,minmax(0,1fr))}\n.mt-kv .mt-val{font-size:24px;margin-top:5px}.mt-kv.b .mt-val{font-size:30px}\n.mt-rank{margin-top:16px;border-top:1px solid rgba(38,34,56,0.108);padding-top:12px}.mt-rank .mt-lab{margin-bottom:6px}\n.mt-rank .r{display:flex;justify-content:space-between;gap:12px;font-size:14px;padding:5px 0;color:var(--ink2)}.mt-rank .r b{color:var(--ink);font-weight:700}\n.mt-bar{height:8px;border-radius:99px;background:rgba(38,34,56,0.09);margin-top:14px;overflow:hidden}.mt-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#8C6BFF,#F5906F)}\n.mt-bar+.mt-hint{margin-top:8px}\n.mt-foot{margin-top:40px;font-size:12.5px;color:var(--ink4)}.mt-empty{padding:40px 0;color:var(--ink3);font-size:15px}\n.mt-dw{position:fixed;inset:0;z-index:60;background:rgba(236,235,242,.62);display:flex;align-items:flex-start;justify-content:center;padding:60px 20px;overflow:auto}\n.mt-dlg{width:min(1120px,100%);background:#ECEBF2;border:1px solid rgba(38,34,56,0.108);border-radius:22px;padding:26px 28px;box-shadow:0 40px 80px -30px rgba(38,34,56,.18);color:var(--ink);font-family:\'Onest\',sans-serif;font-variant-numeric:tabular-nums}\n.mt-dlg h3{font-size:22px;font-weight:700;margin:0 0 4px}\n.mt-x{all:unset;cursor:pointer;float:right;font-size:13px;color:var(--ink3);border:1px solid rgba(38,34,56,0.108);border-radius:10px;padding:6px 12px}.mt-x:hover{color:var(--ink)}\n.mt-tg{display:flex;gap:12px;flex-wrap:wrap;margin-top:18px}\n.mt-tw{overflow-x:auto;margin-top:14px}\n.mt-dlg table{width:100%;border-collapse:collapse;min-width:820px}\n.mt-dlg th{text-align:left;font:600 12px \'Onest\',sans-serif;color:var(--ink3);padding:10px 12px 10px 0;border-bottom:1px solid rgba(38,34,56,0.108)}\n.mt-dlg td{vertical-align:top;padding:11px 12px 11px 0;border-top:1px solid rgba(38,34,56,0.072);font-size:14px;color:var(--ink2)}\n.mt-dlg td b{display:block;color:var(--ink);font-weight:600}.mt-dlg td small{display:block;margin-top:2px;color:var(--ink4);font-size:12px}\n.mt-dlg .r{text-align:right;padding-right:0}.mt-dlg td.r{font-weight:700;color:var(--ink)}\n.mt-dlg tfoot td{color:var(--ink);font-weight:700;border-top:1px solid rgba(38,34,56,0.27)}\n.mt-pill{display:inline-block;border-radius:99px;padding:3px 10px;font:600 12px \'Onest\',sans-serif}.mt-pill.fs{background:rgba(245,144,111,.16);color:#C9502A}.mt-pill.rn{background:rgba(102,1,253,0.16);color:#6B3FC7}\n@media (max-width:1200px){.mt-today{grid-template-columns:repeat(4,minmax(0,1fr))}.mt-grid .s2,.mt-hy .s2{grid-column:span 3}.mt-hy .s4{grid-column:span 6}}\n@media (max-width:760px){.mt-head h1{font-size:32px;letter-spacing:-1px}.mt-today{grid-template-columns:repeat(2,minmax(0,1fr))}.mt-card.tot{grid-column:span 2}\n  .mt-grid,.mt-hy{grid-template-columns:1fr}.mt-grid>*,.mt-hy>*{grid-column:auto!important}.mt-m.c3{grid-template-columns:repeat(2,minmax(0,1fr))}.mt-dlg{padding:20px 16px}.mt-dw{padding:20px 10px}}\n@media (prefers-reduced-motion:reduce){body.v-met .mtr{animation:none}.mt-card.tot{transition:none}}\n';document.head.appendChild(st);}
const CEN=['Alwarpet','Thoraipakkam','Borewell Road'],PFX={ALW:'Alwarpet',OMR:'Thoraipakkam',BWR:'Borewell Road'};
const MONS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],MFULL=['January','February','March','April','May','June','July','August','September','October','November','December'];
const NOW=new Date(),T0=new Date(NOW.getFullYear(),NOW.getMonth(),NOW.getDate());
const ymdN=d=>d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate(),TK=ymdN(T0),MA=Math.floor(TK/100)*100+1,MB=Math.floor(TK/100)*100+31;
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const YM=iso(T0).slice(0,7);
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function pd(s){if(!s)return null;s=String(s).trim();let a=s.match(/^(\d{1,2})-([A-Za-z]+)-(\d{2,4})$/);
  if(a){const m=MONS.findIndex(x=>x.toLowerCase()===a[2].slice(0,3).toLowerCase()),y=a[3].length===2?2000+ +a[3]:+a[3];if(m>=0)return new Date(y,m,+a[1]);}
  a=s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);if(a){const y=a[3].length===2?2000+ +a[3]:+a[3];return new Date(y,+a[2]-1,+a[1]);}
  const d=new Date(s);return isNaN(d)?null:new Date(d.getFullYear(),d.getMonth(),d.getDate());}
const ok=d=>d&&d.getFullYear()>=2020?d:null;
const num=s=>s?parseFloat(String(s).replace(/[^0-9.\-]/g,''))||0:0;
const ymdAny=v=>{if(v==null||v==='')return 0;if(typeof v==='number')return v;const s=String(v);if(/^\d{8}$/.test(s))return +s;const m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return +(m[1]+m[2]+m[3]);const d=pd(s);return d?ymdN(d):0;};
const inM=k=>k>=MA&&k<=MB,inMd=d=>!!d&&inM(ymdN(d)),isT=d=>!!d&&ymdN(d)===TK;
const N=v=>Math.round(v).toLocaleString('en-IN');
const R=v=>'₹'+Math.round(v).toLocaleString('en-IN');
const RS=v=>v>=1e7?'₹'+(v/1e7).toFixed(2).replace(/\.?0+$/,'')+' Cr':v>=1e5?'₹'+(v/1e5).toFixed(1).replace(/\.0$/,'')+'L':R(v);
const P=(a,b)=>b?Math.round(a/b*100)+'%':'–';
const tn=s=>String(s||'').trim().toLowerCase().replace(/\s+/g,' ');
// teaching days: every day but Monday
const dim=new Date(T0.getFullYear(),T0.getMonth()+1,0).getDate();
let TD_ALL=0,TD_GONE=0;for(let d=1;d<=dim;d++){const w=new Date(T0.getFullYear(),T0.getMonth(),d).getDay();if(w!==1){TD_ALL++;if(d<=T0.getDate())TD_GONE++;}}
const RR=v=>TD_GONE?v/TD_GONE*TD_ALL:0;

const S={c:'All',rows:null,cs:[],tr:undefined,adm:undefined,oth:undefined,tm:undefined,asg:undefined,td:undefined,ro:undefined,ck:undefined,ex:undefined,started:false,at:null,
  dlg:{c:'All',k:'All'}};
try{const v=localStorage.getItem('artium_meter_centre');if(v)S.c=v;S.view=localStorage.getItem('artium_meter_view')==='p'?'p':'m';}catch(e){}

/* ── Receipts → one object per row, with renewal state as on the Renewals page ── */
function receipts(res){
  const T=[];S.cs=[];
  CEN.forEach((c,i)=>{const r=res&&res[i];if(!r)return;S.cs.push(c);
    [['fs',r[0],17],['rn',r[1],16]].forEach(([tab,rows,col])=>rows.forEach((x,n)=>{
      const cc=String(x[2]||'').trim();if(cc&&cc!==c)return;const date=ok(pd(x[0]));if(!date)return;
      let mo=String(x[12]||'').trim();const mm=parseFloat(mo);if(mo&&isFinite(mm)&&/^[\d.\s]*(m|months?)?$/i.test(mo))mo=(+mm)+(mm===1?' month':' months');
      T.push({n,centre:c,tab,date,id:String(x[3]||'').trim().toUpperCase(),name:String(x[4]||'').trim()||'Learner',age:String(x[6]||'').trim(),course:String(x[8]||'').trim(),
        level:String(x[9]||'').trim(),dur:mo,amt:num(x[col]),end:ok(pd(x[23])),status:String(x[25]||'').trim(),teacher:String(x[29]||'').trim(),ncd:ok(pd(x[33])),exp:num(x[34])});}));});
  const by=new Map();T.forEach(t=>{if(t.id)(by.get(t.id)||by.set(t.id,[]).get(t.id)).push(t);});
  by.forEach(l=>{l.sort((a,b)=>a.date-b.date);l.forEach((t,i)=>{if(i>0)t.prev=l[i-1];});});
  T.forEach(t=>{const l=t.id?by.get(t.id):null,later=l?l.find(x=>x!==t&&x.tab==='rn'&&x.date>t.date):null;
    t.st=later||/^renewed$/i.test(t.status)?'paid':/will not renew|won'?t renew|discontinu|refund/i.test(t.status)?'lost':'due';});
  S.rows=T;if(S.c!=='All'&&!S.cs.includes(S.c))S.c='All';
  S.at=new Date();paint();
}
const mine=c=>S.c==='All'||c===S.c;

/* ── Loading the other sources, once, when Meter is first opened ── */
const call=(a,b)=>ArtiumAuth.call(a,b||{}).then(j=>{if(!j||j.error)throw new Error(j&&j.error||'no reply');return j;});
function start(){
  if(S.started)return;S.started=true;
  const set=(k,p)=>p.then(v=>{S[k]=v;paint();}).catch(()=>{S[k]=null;paint();});
  set('tr',call('tracker').then(j=>j.tracker||{}));
  set('adm',call('admissions').then(admPipe));
  set('oth',call('mom').then(j=>{const o={};CEN.forEach(c=>{const m=((j.mom||{})[c]||{}).months||{};const x=m[YM]||{};o[c]={ex:x.ex||[0,0],ins:x['in']||[0,0]};});return o;})
    .catch(()=>call('riyazRail').then(j=>{const o={};Object.keys(j.c||{}).forEach(c=>{o[c]={ex:j.c[c].ex||[0,0],ins:j.c[c].ins||[0,0]};});return o;})));
  set('tm',call('tmarks').then(j=>j.cur||{}));
  set('asg',call('assignments').then(j=>{S.asgH=j.hist||{};return j.cur||{};}).catch(e=>{S.asgH=null;throw e;}));   // hist: for Pipeline Activity's agent targets
  set('td',call('tdisc'));
  set('ro',ArtiumAuth.roster());
  set('ck',call('checkinsData').then(j=>j.done||{}));
  set('ex',call('examPrep'));
}
/* Admissions pipeline, as on the Admissions Pipeline page: visitors marked Yes with an expected date and amount, the expected date this month,
   who came this month or last month (or earlier with this month's date), not converted and not lost */
function admPipe(j){
  const LOST=/not interested|unsuitable|admission restricted|suggested to other|efac/i,out=[],F=[];
  CEN.forEach(c=>((j.visits||{})[c]||[]).forEach(r=>{const date=ok(pd(r[0]));if(!date)return;
    const ps=window.AdmVisit?AdmVisit.phones(r[2]):[];
    const x={r,centre:c,date,name:String(r[1]||'').trim(),phones:ps,phone:ps[0]||'',course:String(r[6]||'').trim(),status:String(r[9]||'').trim(),prob:String(r[12]||'').trim(),
      ed:ok(pd(r[13])),ea:num(r[14]),conv:/^y/i.test(String(r[15]||'').trim()),fs:[]};x.yes=/^y/i.test(x.prob);x.no=/^n/i.test(x.prob);out.push(x);}));
  CEN.forEach(c=>((j.fresh||{})[c]||[]).forEach(r=>{const date=ok(pd(r[0]));if(!date)return;
    F.push({centre:c,date,id:String(r[1]||'').trim(),name:String(r[2]||'').trim(),phone:String(r[3]||'').replace(/\D/g,'').slice(-10),course:String(r[4]||'').trim(),type:String(r[5]||'').trim(),amt:num(r[6])});}));
  try{if(window.AdmVisit)AdmVisit.match(out,F);}catch(e){}
  const a=new Date(T0.getFullYear(),T0.getMonth(),1),b=new Date(T0.getFullYear(),T0.getMonth()+1,0),from=new Date(a.getFullYear(),a.getMonth()-1,1);
  const inP=d=>d&&d>=a&&d<=b;
  const keep=out.filter(x=>{if(x.fs.length)x.conv=true;
    const st=x.conv?'paid':LOST.test(x.status)||x.no?'lost':'open';
    const recent=x.date>=from&&x.date<=b,inPer=x.date<=b&&(recent||(!!x.ed&&inP(x.ed)));
    return st==='open'&&x.yes&&x.ed&&x.ea>0&&inP(x.ed)&&inPer;});
  S.admAll=out;S.admOpen=keep;   // for Pipeline Activity (pact.js): every visitor, with the fresh sales matched to them, and the open pipeline
  return keep.map(x=>x.centre);
}

/* ── Figures ── */
function figures(){
  const L=(S.rows||[]).filter(x=>mine(x.centre));
  const fsT=L.filter(x=>x.tab==='fs'&&isT(x.date)),rnT=L.filter(x=>x.tab==='rn'&&isT(x.date));
  const fsM=L.filter(x=>x.tab==='fs'&&inMd(x.date)),rnM=L.filter(x=>x.tab==='rn'&&inMd(x.date));
  const sum=a=>a.reduce((s,x)=>s+x.amt,0);
  const F={fsT,rnT,fsTa:sum(fsT),rnTa:sum(rnT),fsM,rnM,fsMa:sum(fsM),rnMa:sum(rnM)};
  // renewal pipeline: a promised payment date this month with an expected amount, not renewed and not Will not renew
  F.rnPipe=L.filter(x=>x.ncd&&x.exp>0&&inMd(x.ncd)&&x.st!=='paid'&&x.st!=='lost').length;
  F.admPipe=S.adm?S.adm.filter(mine).length:null;
  // today's leads and visits (Daily Tracker)
  if(S.tr){let ld=0,vs=0;Object.keys(S.tr).forEach(c=>{if(!mine(c))return;const t=S.tr[c]||{};
    (t.leadList||[]).forEach(r=>{if(+r[0]===TK)ld++;});(t.visits||[]).forEach(r=>{if(+r[0]===TK)vs++;});});F.leads=ld;F.vis=vs;}
  // exam fees and instrument sales
  if(S.oth){F.ex=[0,0];F.ins=[0,0];Object.keys(S.oth).forEach(c=>{if(!mine(c))return;const o=S.oth[c];F.ex[0]+=o.ex[0];F.ex[1]+=o.ex[1];F.ins[0]+=o.ins[0];F.ins[1]+=o.ins[1];});}
  // renewal probability: the month's renewals due (package expiry this month), each with the teacher's latest mark
  if(S.tm){const due=L.filter(x=>x.end&&inMd(x.end)),mk=x=>S.tm['r|'+x.id+'|'+iso(x.end)]||null;
    const lv={High:[0,0],Medium:[0,0]},per={};let marked=0;
    due.forEach(x=>{const m=x.id?mk(x):null;if(!m)return;marked++;const p=m.p;if(!lv[p])return;const r=x.st==='paid'?1:0;lv[p][0]++;lv[p][1]+=r;
      const t=x.teacher||'No teacher',o=per[t]=per[t]||[0,0];o[0]++;o[1]+=r;});
    F.prob={due:due.length,marked,lv,top:Object.keys(per).filter(t=>per[t][0]>=5).map(t=>[t,per[t][1]/per[t][0],per[t]]).sort((a,b)=>b[1]-a[1]||b[2][0]-a[2][0]).slice(0,3)};}
  // recommendations and discussions this month
  if(S.td){const rec=(S.td.recs||[]).filter(x=>mine(x.centre)&&inM(ymdAny(x.at))),rt={};rec.forEach(x=>{rt[x.teacher]=(rt[x.teacher]||0)+1;});
    F.rec={n:rec.length,top:Object.keys(rt).map(t=>[t,rt[t]]).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,3)};
    const ds=(S.td.discs||[]).filter(d=>mine(d.centre)&&inM(ymdAny(d.date)));
    const cov=new Set(ds.map(d=>tn(d.teacher)));
    let total=null;if(S.ro){const ts=new Set();S.ro.forEach(t=>{const c=String(t.centre||'');if(S.c==='All'?S.cs.some(x=>c.indexOf(x)>=0):c.indexOf(S.c)>=0)ts.add(tn(t.name));});total=ts.size;
      cov.forEach(n=>ts.add(n));total=ts.size;}
    F.disc={n:ds.length,cov:cov.size,total};}
  // check-ins made this month
  if(S.ck){let n=0;Object.keys(S.ck).forEach(k=>{const c=k.split('|')[0];if(!mine(c))return;if(inM(ymdAny(String(S.ck[k].at||'').slice(0,10))))n++;});F.ck=n;}
  // exam journey: D90 and D150 check-ins recorded this month, and learners marked Exam ready this month
  if(S.ex){const cOf={};(S.ex.learners||[]).forEach(l=>{if(l&&l.id)cOf[String(l.id).toUpperCase()]=l.c||l.centre||'';});
    const cen=id=>{id=String(id||'').toUpperCase();return cOf[id]||PFX[id.slice(0,3)]||'';};
    let d90=0,d150=0,rdy=0;
    Object.keys(S.ex.q||{}).forEach(k=>{const q=S.ex.q[k]||{},c=cen(k.split('|')[0]);if(!mine(c))return;if(q.d90&&inM(ymdAny(q.d90.at)))d90++;if(q.d150&&inM(ymdAny(q.d150.at)))d150++;});
    Object.keys(S.ex.r||{}).forEach(k=>{const r=S.ex.r[k]||{},c=cen(k.split('|')[0]);if(!mine(c))return;if(inM(ymdAny(r.start||k.split('|')[1])))rdy++;});
    F.exj={d90,d150,rdy};}
  return F;
}

/* ── Drawing ── */
const NA='<div class="mt-na">Not available to you.</div>';
const ld=k=>S[k]===undefined;   // still loading
const V=(k,v)=>ld(k)?'<span class="mt-ld">…</span>':S[k]===null?'–':v;
const kv=(lab,val,hint,big)=>`<div class="mt-kv${big?' b':''}"><div class="mt-lab">${lab}</div><div class="mt-val">${val}</div>${hint?`<div class="mt-hint">${hint}</div>`:''}</div>`;
function paint(){
  const el=document.getElementById('mtr');if(!el)return;
  // Meter has two views for those who have Pipeline Activity (pact.js): the business in 30 seconds, and Pipeline Activity
  const canP=!!(window.PAct&&window.ArtiumAuth&&(ArtiumAuth.pages||[]).includes('pact'));
  const vw=canP&&S.view==='p'?'p':'m';
  const sw=canP?`<div class="mt-seg pa-sw" role="group" aria-label="Meter view"><button type="button" data-mtv="m" aria-pressed="${vw==='m'}">The business in 30 seconds</button><button type="button" data-mtv="p" aria-pressed="${vw==='p'}">Pipeline Activity</button></div>`:'';
  if(vw==='p'){el.innerHTML=`<div class="mt-wrap"><div class="mt-head"><h1>Pipeline Activity<em>.</em></h1><p class="mt-sub">Are we moving the pipelines, and are we on our way to 120% of target?</p>${sw}</div>${PAct.html()}</div>`;return;}
  if(!S.rows){el.innerHTML=`<div class="mt-wrap"><div class="mt-empty">Loading the numbers…</div></div>`;return;}
  const F=figures(),has=!!S.rows;
  const tog=(S.cs.length>1?['All'].concat(S.cs):S.cs).map(c=>`<button type="button" data-mtc="${esc(c)}" aria-pressed="${c===S.c||(S.cs.length===1)}">${c==='All'?'All centres':esc(c)}</button>`).join('');
  const t=S.at||new Date();
  const today=[
    ['Leads booked',V('tr',N(F.leads||0))],['Centre visits',V('tr',N(F.vis||0))],['Admissions',N(F.fsT.length)],['Renewals',N(F.rnT.length)],
    ['Fresh collections',R(F.fsTa)],['Renewal collections',R(F.rnTa)]];
  const coachA=F.fsMa+F.rnMa,coachN=F.fsM.length+F.rnM.length;
  const pipeTot=F.admPipe==null?null:F.admPipe+F.rnPipe;
  const grp=(cls,title,items,c3)=>`<div class="mt-card mt-grp ${cls}"><h3>${title}</h3><div class="mt-m${c3?' c3':''}">${items.join('')}</div></div>`;
  const rank=(lab,rows,f)=>rows.length?`<div class="mt-rank"><div class="mt-lab">${lab}</div>${rows.map(r=>`<div class="r"><span>${esc(r[0])}</span><b>${f(r)}</b></div>`).join('')}</div>`:`<div class="mt-rank"><div class="mt-lab">${lab}</div><div class="mt-hint">No one yet this month.</div></div>`;
  const pr=F.prob,rc=F.rec,dc=F.disc,ex=F.exj;
  el.innerHTML=`<div class="mt-wrap">
  <div class="mt-head"><h1>Meter. <em>The business, in 30 seconds.</em></h1>
    <p class="mt-sub">${MFULL[T0.getMonth()]} ${T0.getFullYear()}, up to today. Today’s figures are for ${T0.getDate()} ${MFULL[T0.getMonth()]} only. Updated ${t.toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'})}.</p>
    ${sw}<div class="mt-seg" role="group" aria-label="Centre">${tog}</div></div>

  <section class="mt-sec first"><div class="mt-sh"><span class="n">01</span><h2>Today</h2><p>How has today gone so far?</p></div>
    <div class="mt-today">${today.map(x=>`<div class="mt-card"><div class="mt-lab">${x[0]}</div><div class="mt-val">${x[1]}</div></div>`).join('')}
      <button type="button" class="mt-card tot" id="mt-pay"><div class="mt-lab">Total collections</div><div class="mt-val">${R(F.fsTa+F.rnTa)}</div><div class="mt-see">See today’s payments →</div></button></div></section>

  <section class="mt-sec"><div class="mt-sh"><span class="n">02</span><h2>This month</h2><p>How are we performing this month?</p></div>
    <div class="mt-grid">
      ${grp('s2','Admissions',[kv('Fresh collections',RS(F.fsMa),'',1),kv('Admissions',N(F.fsM.length),'',1),kv('Fresh ATV',F.fsM.length?R(F.fsMa/F.fsM.length):'–'),
        kv('Admission run rate',N(RR(F.fsM.length)),'by month end'),kv('Fresh collection run rate',RS(RR(F.fsMa)),'by month end'),kv('In pipeline',V('adm',N(F.admPipe||0)),'learners')])}
      ${grp('s2','Renewals',[kv('Renewal collections',RS(F.rnMa),'',1),kv('Renewals',N(F.rnM.length),'',1),kv('Renewal ATV',F.rnM.length?R(F.rnMa/F.rnM.length):'–'),
        kv('Renewal run rate',N(RR(F.rnM.length)),'by month end'),kv('Renewal collection run rate',RS(RR(F.rnMa)),'by month end'),kv('In pipeline',N(F.rnPipe),'learners')])}
      ${grp('s2','Coaching fee collections',[kv('Coaching fee collections',RS(coachA),'',1),kv('Transactions',N(coachN),'',1),kv('ATV',coachN?R(coachA/coachN):'–'),
        kv('Collection run rate',RS(RR(coachA)),'by month end'),kv('Transaction run rate',N(RR(coachN)),'by month end'),kv('In pipeline',V('adm',N(pipeTot||0)),'learners')])}
      ${grp('s3','Instrument sales',S.oth===null?[NA]:[kv('Instrument collections',V('oth',RS((F.ins||[0,0])[1])),'',1),kv('Instruments sold',V('oth',N((F.ins||[0,0])[0])),'',1),kv('Instrument ATV',V('oth',F.ins&&F.ins[0]?R(F.ins[1]/F.ins[0]):'–'))],1)}
      ${grp('s3','Exam fees',S.oth===null?[NA]:[kv('Exam fee collections',V('oth',RS((F.ex||[0,0])[1])),'',1),kv('Registrations',V('oth',N((F.ex||[0,0])[0])),'',1),kv('Exam fee ATV',V('oth',F.ex&&F.ex[0]?R(F.ex[1]/F.ex[0]):'–'))],1)}
    </div></section>

  <section class="mt-sec"><div class="mt-sh"><span class="n">03</span><h2>Hygiene and productivity</h2><p>Are we doing what drives next month?</p></div>
    <div class="mt-hy">
      <div class="mt-card s2"><h3>Teacher recommendations</h3>${S.td===null?NA:ld('td')?kv('Learners recommended by teachers','<span class="mt-ld">…</span>'):
        kv('Learners recommended by teachers',N(rc.n),'',1)+rank('Top teachers',rc.top,r=>N(r[1]))}</div>
      <div class="mt-card s2"><h3>Renewal probability</h3>${S.tm===null?NA:ld('tm')?kv('Due learners with a probability marked','<span class="mt-ld">…</span>'):
        kv('Due learners with a probability marked',P(pr.marked,pr.due),`${N(pr.marked)} of ${N(pr.due)} marked`,1)+
        `<div class="mt-m" style="margin-top:16px">${kv('High: marked, renewed',P(pr.lv.High[1],pr.lv.High[0]),`${N(pr.lv.High[1])} of ${N(pr.lv.High[0])}`)}${kv('Medium: marked, renewed',P(pr.lv.Medium[1],pr.lv.Medium[0]),`${N(pr.lv.Medium[1])} of ${N(pr.lv.Medium[0])}`)}</div>`+
        rank('Best conversion, High and Medium together (at least 5 marked)',pr.top,r=>Math.round(r[1]*100)+'%')}</div>
      <div class="mt-card s2"><h3>Teacher discussions</h3>${S.td===null?NA:ld('td')?kv('Discussions done','<span class="mt-ld">…</span>'):
        `<div class="mt-m">${kv('Discussions done',N(dc.n),'',1)}${kv('Teachers covered',dc.total!=null?`${N(dc.cov)} of ${N(dc.total)}`:N(dc.cov),'',1)}</div>`+
        (dc.total?`<div class="mt-bar"><i style="width:${Math.min(100,dc.cov/dc.total*100)}%"></i></div><div class="mt-hint">${N(dc.cov)} teacher${dc.cov===1?' has':'s have'} had at least one discussion this month.</div>`:'')}</div>
      <div class="mt-card s2"><h3>Learner check-ins</h3>${S.ck===null?NA:kv('Check-ins completed this month',V('ck',N(F.ck||0)),'',1)}</div>
      <div class="mt-card s4"><h3>Examination journey</h3>${S.ex===null?NA:`<div class="mt-m c3">${kv('D90 check-ins completed',V('ex',N(ex?ex.d90:0)),'',1)}${kv('D150 check-ins completed',V('ex',N(ex?ex.d150:0)),'',1)}${kv('Learners marked exam ready',V('ex',N(ex?ex.rdy:0)),'',1)}</div>`}</div>
    </div></section>
  <p class="mt-foot">Run rates are month-end projections over teaching days, Tuesday to Sunday. Pipelines count learners.</p>
  </div>${dlgHtml()}`;
}

/* ── Today's payments dialog ── */
function dlgHtml(){
  if(!S.open)return'';
  const all=(S.rows||[]).filter(x=>isT(x.date)&&x.amt>0).sort((a,b)=>a.centre.localeCompare(b.centre)||b.n-a.n);
  const D=S.dlg,L=all.filter(x=>(D.c==='All'||x.centre===D.c)&&(D.k==='All'||(D.k==='Fresh'?x.tab==='fs':x.tab==='rn')));
  const fs=all.filter(x=>x.tab==='fs'),rn=all.filter(x=>x.tab==='rn'),s=a=>a.reduce((t,x)=>t+x.amt,0);
  const agent=x=>{if(x.tab!=='rn')return'<span class="mt-mu">–</span>';if(S.asg===undefined)return'<span class="mt-mu">…</span>';if(S.asg===null)return'<span class="mt-mu">Not available</span>';
    const p=x.prev,k=p&&p.end?p.id+'|'+iso(p.end):'',a=k&&S.asg[k];return a&&a.agent?esc(a.agent):'<span class="mt-mu">Not assigned</span>';};
  const cs=(S.cs.length>1?['All'].concat(S.cs):S.cs);
  const seg=(key,opts)=>`<div class="mt-seg" role="group">${opts.map(o=>`<button type="button" data-mtd="${key}|${esc(o[0])}" aria-pressed="${D[key]===o[0]||(key==='c'&&S.cs.length===1)}">${esc(o[1])}</button>`).join('')}</div>`;
  return`<div class="mt-dw" id="mt-dw"><div class="mt-dlg" role="dialog" aria-modal="true" aria-label="Today’s payments">
    <button type="button" class="mt-x" data-mtclose>Close</button><h3>Today’s payments</h3>
    <div class="mt-lab">${T0.getDate()} ${MFULL[T0.getMonth()]}. ${N(all.length)} payment${all.length===1?'':'s'}, ${R(s(all))}: ${R(s(fs))} fresh and ${R(s(rn))} renewals.</div>
    <div class="mt-tg">${seg('c',cs.map(c=>[c,c==='All'?'All centres':c]))}${seg('k',[['All','All'],['Fresh','Fresh'],['Renewals','Renewals']])}</div>
    <div class="mt-tw">${L.length?`<table><thead><tr><th>Learner</th><th>Type</th><th>Course and level</th><th>Duration</th><th>Age group</th><th>Renewal agent</th><th class="r">Amount</th></tr></thead><tbody>
    ${L.map(x=>`<tr><td><b>${esc(x.name)}</b><small>${esc(x.centre)}</small></td><td><span class="mt-pill ${x.tab}">${x.tab==='fs'?'Fresh':'Renewal'}</span></td>
      <td>${esc(x.course)||'–'}<small>${esc(x.level)}</small></td><td>${esc(x.dur)||'–'}</td><td>${esc(x.age)||'–'}</td><td>${agent(x)}</td><td class="r">${R(x.amt)}</td></tr>`).join('')}</tbody>
    <tfoot><tr><td colspan="6">Total, ${N(L.length)} shown${L.length!==all.length?' of '+N(all.length):''}.</td><td class="r">${R(s(L))}</td></tr></tfoot></table>`:'<div class="mt-empty">No payments here yet today.</div>'}</div></div></div>`;
}

document.addEventListener('click',e=>{
  const v=e.target.closest('[data-mtv]');if(v){S.view=v.dataset.mtv;try{localStorage.setItem('artium_meter_view',S.view);}catch(x){}paint();return;}
  const c=e.target.closest('[data-mtc]');if(c){S.c=c.dataset.mtc;try{localStorage.setItem('artium_meter_centre',S.c);}catch(x){}paint();return;}
  if(e.target.closest('#mt-pay')){S.open=true;S.dlg.c=S.c;paint();const x=document.querySelector('.mt-x');if(x)x.focus();return;}
  const d=e.target.closest('[data-mtd]');if(d){const i=d.dataset.mtd.indexOf('|');S.dlg[d.dataset.mtd.slice(0,i)]=d.dataset.mtd.slice(i+1);paint();return;}
  if(e.target.closest('[data-mtclose]')||e.target.id==='mt-dw'){S.open=false;paint();const b=document.getElementById('mt-pay');if(b)b.focus();}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&S.open){S.open=false;paint();}});

/* Start loading when Meter is shown (now or later) */
const watch=()=>{if(document.body.classList.contains('v-met'))start();};
new MutationObserver(watch).observe(document.body,{attributes:true,attributeFilter:['class']});watch();
window.Meter={receipts,paint,S};
if(window.MTR_RES)receipts(window.MTR_RES);else paint();
})();
