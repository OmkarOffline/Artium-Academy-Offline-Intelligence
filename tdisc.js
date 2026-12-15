/* ══ Teachers → Teacher Discussions and Recommend Learners ══
   Loaded by tch.html, after its own script: it uses that page's data (ALL, DUE, VIS, TEACH, ME, PICK, ACS) and helpers.
   Data service: tdisc (read), tdiscSave, tdiscDone, tdiscTask, recSave, recRemove, recInformed.
   - A teacher sees only their own discussions and recommendations, read only apart from recommending their own learners.
   - A Centre Manager sees their own centres' teachers; the site owner sees everyone. They write discussions and send parent messages. */
(function(){
const LISTS=[['tal','Naturally Talented','Innately gifted. To be fast-tracked.'],['ris','Rising Fast','Progressing well. Needs more performance practice.'],
  ['sup','Needs Support','Can improve, but needs additional attention.'],['stl','Stalled','Not moving forward despite the teacher’s efforts.']];
const LN={};LISTS.forEach(l=>LN[l[0]]=l[1]);
const IC={tal:'<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>',ris:'<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  sup:'<path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/>',stl:'<rect x="5" y="5" width="5" height="14" rx="1.5"/><rect x="14" y="5" width="5" height="14" rx="1.5"/>',
  cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  up:'<path d="M18 15l-6-6-6 6"/>',dn:'<path d="M6 9l6 6 6-6"/>',plus:'<path d="M12 5v14M5 12h14"/>',ext:'<path d="M7 17L17 7M8 7h9v9"/>',srch:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',redo:'<path d="M15 14l5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/>',
  reset:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>'};
const ic=k=>`<svg class="tdi" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const AGES=['0 to 5','6 to 12','13 to 21','22 to 30','31 to 40','40+'];
const MIN_ISO=s=>{const d=fromIso(s);return d?d.getDate()+' '+MON[d.getMonth()]+' '+d.getFullYear():'';};
const shortD=s=>{const d=fromIso(s);return d?d.getDate()+' '+MON[d.getMonth()]:'';};
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const S={j:null,err:'',loading:false,busy:false,sel:null,draft:null,openDates:true,cen:null,msg:'',info:false,all:true,   // all: "All" teachers on Recommend Learners

  add:null,          // {list,q,pick,why,disc} the learner being added
  pm:null,           // the parent message window
  tw:null};          // the "Make a task" window

/* ── Styles ── */
const css=`
.tdi{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.td{--tal:#C2289B;--tals:#FCEAF6;--ris:#2557C7;--riss:#E7EEFB;--sup:#C9502A;--sups:#FFF1EA;--stl:#B02A5B;--stls:#FBE9F0}
.td .L-tal{--c:var(--tal);--cs:var(--tals)}.td .L-ris{--c:var(--ris);--cs:var(--riss)}.td .L-sup{--c:var(--sup);--cs:var(--sups)}.td .L-stl{--c:var(--stl);--cs:var(--stls)}
.td-bar{display:flex;align-items:flex-end;gap:14px;flex-wrap:wrap;margin-bottom:16px}
.td-seg{display:inline-flex;gap:4px;background:#EFEAF9;border-radius:22px;padding:6px}
.td-ct{position:relative;border:0;background:none;text-align:left;border-radius:17px;padding:10px 22px 12px;white-space:nowrap;font-family:var(--f);cursor:pointer}
.td-ct small{display:block;font:700 9.5px var(--f);letter-spacing:.14em;text-transform:uppercase;color:var(--ink3);margin-bottom:3px}.td-ct span{font:700 15px var(--f);color:var(--ink)}
.td-ct.on{background:#fff;box-shadow:0 1px 2px rgba(1,7,60,.06),0 14px 30px -18px rgba(201,80,42,.55)}.td-ct.on small{color:#A8431E}
.td-ct.on::after{content:"";position:absolute;left:18px;right:18px;bottom:0;height:3px;border-radius:3px 3px 0 0;background:linear-gradient(90deg,#C9502A,#F5906F)}
.td-dd{display:flex;flex-direction:column}.td-dd>label{font:700 10px var(--f);letter-spacing:.13em;text-transform:uppercase;color:var(--ink4);margin:0 0 6px 4px}
.td-dd select{height:56px;min-width:260px;padding:0 40px 0 18px;border-radius:17px;border:0;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%234A4466' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E") no-repeat right 14px center/18px;box-shadow:0 0 0 1.5px #E6DEFB;font:700 15px var(--f);color:var(--ink);appearance:none;-webkit-appearance:none;cursor:pointer}
.td-sp{flex:1}
.td-btn{display:inline-flex;align-items:center;gap:8px;border:0;border-radius:14px;padding:0 18px;height:44px;font:700 14px var(--f);color:#fff;background:linear-gradient(135deg,#4101F7,#6601FD);box-shadow:0 12px 24px -12px rgba(65,1,247,.7);white-space:nowrap;cursor:pointer}
.td-btn:disabled{opacity:.55;cursor:default}
.td-btn.gh{background:#fff;color:var(--v);box-shadow:0 0 0 1.5px #E2D6FF}
.td-btn.sm{height:34px;padding:0 13px;font-size:12.5px;border-radius:11px}
.td-sel{background:#fff;border-radius:24px;box-shadow:0 0 0 1.5px #E6DEFB,0 20px 40px -30px rgba(1,7,60,.35);margin-bottom:22px;overflow:hidden}
.td-selh{display:flex;align-items:center;gap:14px;padding:16px 22px;width:100%;border:0;background:none;text-align:left;cursor:pointer;font-family:var(--f)}
.td-selh .ic{width:40px;height:40px;border-radius:13px;display:grid;place-items:center;background:#F1EAFE;color:var(--v)}
.td-selh b{display:block;font:800 17px var(--f);color:var(--ink)}.td-selh small{font:500 13px var(--f);color:var(--ink3)}
.td-selh .chev{margin-left:auto;display:flex;align-items:center;gap:8px;font:700 13px var(--f);color:var(--v)}
.td-dl{border-top:1.5px solid #F1ECFB;padding:10px 12px 12px;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px}
.td-di{border:0;text-align:left;border-radius:16px;padding:12px 14px;background:#FBFAFF;cursor:pointer;font-family:var(--f)}
.td-di b{display:block;font:700 14.5px var(--f);color:var(--ink)}.td-di small{display:block;font:500 12.5px var(--f);color:var(--ink3);margin-top:3px}
.td-di.on{background:#F1EAFE;box-shadow:0 0 0 2px #4101F7}.td-di.new{background:none;border:1.5px dashed #C9B5FA;color:var(--v);font:700 13.5px var(--f)}
.td-sheet{background:#fff;border-radius:30px;box-shadow:0 1px 2px rgba(1,7,60,.05),0 40px 80px -50px rgba(1,7,60,.3);overflow:hidden;margin-bottom:24px}
.td-prof{position:relative;overflow:hidden;padding:30px 40px 28px;background:#FBF8FF;display:flex;gap:24px;align-items:center;flex-wrap:wrap}
.td-prof .bl{position:absolute;border-radius:50%;filter:blur(60px);pointer-events:none}
.td-pav{position:relative;width:80px;height:80px;border-radius:24px;display:grid;place-items:center;font:800 28px var(--f);color:#fff;background:linear-gradient(140deg,#4101F7,#DD30B1);box-shadow:0 18px 30px -16px rgba(65,1,247,.7)}
.td-pe{display:inline-flex;align-items:center;gap:9px;padding:7px 14px 7px 12px;border-radius:999px;background:rgba(255,255,255,.78);box-shadow:0 10px 30px -18px rgba(65,1,247,.5);font:700 11px var(--f);letter-spacing:.14em;color:#4a4466}
.td-pe i{width:7px;height:7px;border-radius:50%;background:#DD30B1}
.td-pn{font:800 32px var(--f);letter-spacing:-1px;margin-top:10px;background:linear-gradient(90deg,#4101F7,#B42BD0 60%,#DD30B1);-webkit-background-clip:text;background-clip:text;color:transparent;display:inline-block}
.td-chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.td-chip{display:inline-flex;align-items:center;padding:7px 13px;border-radius:999px;background:#fff;font:600 13px var(--f);color:var(--ink2);box-shadow:0 0 0 1px #EAE3FA}
.td-frz{position:relative;margin-left:auto;align-self:flex-start;display:flex;gap:10px;align-items:center;background:rgba(255,255,255,.85);border-radius:16px;padding:12px 16px;font:500 13px/1.4 var(--f);color:var(--ink3);max-width:300px}
.td-frz b{color:var(--ink);display:block;font-weight:700}
.td-frz .ic{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;background:#F1EAFE;color:var(--v);flex:none}
.td-date{display:flex;align-items:center;gap:10px;font:600 13px var(--f);color:var(--ink3);margin-top:12px}
.td-date input{height:36px;border:0;border-radius:10px;box-shadow:0 0 0 1.5px #E2D6FF;padding:0 10px;font:600 13.5px var(--f);color:var(--ink);background:#fff}
.td-sec{padding:30px 40px 32px;border-top:1.5px solid #F1ECFB}
.td-sh{display:flex;align-items:flex-start;gap:14px;margin-bottom:18px}
.td-sn{flex:none;width:34px;height:34px;border-radius:11px;display:grid;place-items:center;font:800 14px var(--f);color:#fff;background:linear-gradient(135deg,#4101F7,#B42BD0)}
.td-sh h3{font:800 22px var(--f);letter-spacing:-.4px;color:var(--ink)}
.td-sh p{font:500 14.5px var(--f);color:var(--ink3);margin-top:3px}
.td-sh .r{margin-left:auto;display:flex;gap:10px;align-items:center}
.td-lk{display:inline-flex;align-items:center;gap:6px;font:700 13px var(--f);color:var(--v);text-decoration:none;border:0;background:none;cursor:pointer}
.td-lk .tdi{width:14px;height:14px}
.td-pts{display:grid;gap:18px}
.td-pt{display:grid;grid-template-columns:260px 1fr;gap:22px;align-items:start}
.td-pt h4{font:700 16px var(--f);color:var(--ink)}.td-pt p{font:500 13px/1.45 var(--f);color:var(--ink3);margin-top:4px}
.td-ta{width:100%;border:0;border-radius:16px;background:#F8F5FF;padding:14px 16px;font:500 15px/1.55 var(--f);color:var(--ink);min-height:76px;resize:vertical;white-space:pre-wrap}
textarea.td-ta:focus,.td-in:focus{outline:2px solid #C9B5FA;background:#fff}
.td-ta.em{color:var(--ink4)}
.td-lab{font:800 10.5px var(--f);letter-spacing:.16em;text-transform:uppercase;color:var(--ink4);margin-bottom:8px;display:block}
.td-row{display:grid;grid-template-columns:1fr 170px 120px;gap:16px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)}
.td-row:last-child{border-bottom:0}.td-row b{font:600 15px var(--f);color:var(--ink)}.td-row>span{font:500 13px var(--f);color:var(--ink3)}
.td-row>*:last-child{justify-self:start}
.td-pill{display:inline-flex;align-items:center;gap:6px;padding:4px 11px;border-radius:999px;font:700 12px var(--f);white-space:nowrap}
.td-pill.ok{background:#E5F4EA;color:#2F7549}.td-pill.op{background:#EFEAF9;color:#5B4C8A}
.td-pill.tick{border:0;cursor:pointer}
.td-lists{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
.td-lcol{border-radius:20px;background:#FBFAFF;padding:16px;min-width:0}
.td-lh{display:flex;align-items:center;gap:10px;margin-bottom:6px}
.td-lh b{font:800 15px var(--f);color:var(--ink)}.td-lh em{margin-left:auto;font:800 18px var(--f);font-style:normal;color:var(--c)}
.td-lic{width:32px;height:32px;border-radius:10px;display:grid;place-items:center;background:var(--cs);color:var(--c);flex:none}
.td-lic .tdi{width:17px;height:17px}
.td-ld{font:500 12px/1.4 var(--f);color:var(--ink3);margin-bottom:8px}
.td-lr{padding:9px 0;border-top:1px solid #EEE9F8}
.td-lr b{display:block;font:700 14px var(--f);color:var(--ink)}.td-lr small{display:block;font:500 12px var(--f);color:var(--ink3)}
.td-tg{display:inline-block;margin-top:4px;font:700 10.5px var(--f);color:var(--v);background:#F1EAFE;border-radius:6px;padding:3px 7px}
.td-addl{margin-top:10px;width:100%;border:1.5px dashed #D5C8F6;background:none;border-radius:12px;padding:9px;font:700 13px var(--f);color:var(--v);cursor:pointer}
.td-empty{font:500 14px var(--f);color:var(--ink4);padding:6px 0}
.td-mblk{padding:22px 0 6px;border-top:1px solid var(--line)}.td-mblk:first-child{border:0;padding-top:0}
.td-mh{display:flex;align-items:baseline;gap:12px;margin-bottom:14px}.td-mh .rn{font:800 12px var(--f);letter-spacing:.12em;color:var(--v)}.td-mh h4{font:800 18px var(--f);color:var(--ink)}
.td-mtop{display:grid;grid-template-columns:240px minmax(0,1fr);gap:28px;align-items:start}
.td-hl{border-radius:22px;padding:20px 22px;background:linear-gradient(135deg,#F4EEFF,#FFF1F8)}
.td-hl small{display:block;font:700 10.5px var(--f);letter-spacing:.14em;text-transform:uppercase;color:var(--ink3)}
.td-hl b{display:block;font:800 44px/1.1 var(--f);letter-spacing:-1.5px;color:var(--ink);margin-top:8px}
.td-hl span{display:block;font:500 13.5px/1.45 var(--f);color:var(--ink3);margin-top:6px}
.td-hl .dl2{display:inline-flex;margin-top:12px;font:700 12.5px var(--f);padding:5px 10px;border-radius:999px}
.td-bars{display:flex;align-items:flex-end;gap:8px;height:180px}
.td-bc{flex:1;display:flex;flex-direction:column;align-items:center;gap:5px;height:100%;justify-content:flex-end;min-width:0}
.td-bc i{display:block;width:100%;border-radius:9px 9px 4px 4px;background:linear-gradient(180deg,#B9A3FF,#DCD0FF);min-height:3px}
.td-bc.cur i{background:linear-gradient(180deg,#4101F7,#8B5CFF)}
.td-bc b{font:700 13px var(--f);color:var(--ink)}.td-bc small{font:600 11px var(--f);color:var(--ink4)}.td-bc em{font:700 11.5px var(--f);font-style:normal}
.td-up{color:#2F7549}.td-dn{color:#B02A5B}.td-fl{color:var(--ink4)}
.td-note{font:500 12.5px var(--f);color:var(--ink4);margin-top:8px}
.td-cx{overflow-x:auto}
.td-cxt{border-collapse:separate;border-spacing:0;width:100%;min-width:620px}
.td-cxt th{font:700 10.5px var(--f);letter-spacing:.14em;text-transform:uppercase;color:var(--ink4);text-align:center;padding:10px 6px;white-space:nowrap;border-bottom:1.5px solid #EEE9F8}
.td-cxt th small{display:block;font:600 10px var(--f);letter-spacing:0;text-transform:none;color:var(--v);margin-top:3px}
.td-cxt th.cur{color:var(--v)}
.td-cxt td{white-space:nowrap;padding:0 4px;border-bottom:1px solid var(--line);height:66px;text-align:center;vertical-align:middle}
.td-cxt td.mt,.td-cxt th.mt{text-align:left;padding-left:2px}.td-cxt td.mt{font:700 15px var(--f);color:var(--ink)}
.td-pcb{display:inline-block;padding:7px 12px;border-radius:14px}
.td-pcb b{display:block;font:800 19px var(--f);letter-spacing:-.4px}.td-pcb small{display:block;font:500 12px var(--f);color:var(--ink4);margin-top:2px}
.td-pcb.lo b{color:#B02A5B}.td-pcb.mid b{color:#A8832B}.td-pcb.hi b{color:#3E8E5A}.td-pcb.top b{color:#3D52C4}
.td-pcb.now{background:#fff;box-shadow:0 0 0 1.5px #E2D6FF,0 10px 24px -14px rgba(65,1,247,.45)}
.td-cxt .na{color:var(--ink4);font:600 15px var(--f)}
.td-cxt tr.tot td{background:#FAF8FF;border-top:1.5px solid #D9D1EE;border-bottom:0}
.td-two{display:grid;grid-template-columns:1fr 1fr;gap:30px}
.td-in{width:100%;height:38px;border:0;border-radius:10px;background:#F8F5FF;padding:0 11px;font:500 14px var(--f);color:var(--ink)}
.td-ed{display:grid;grid-template-columns:1fr 180px 160px 30px;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}
.td-x{border:0;background:none;color:var(--ink4);cursor:pointer;display:grid;place-items:center;width:30px;height:30px;border-radius:9px}.td-x:hover{background:#F6F2FF;color:#B02A5B}
.td-fn{display:inline-flex;border-radius:999px;padding:4px 10px;font:700 12px var(--f);color:#2F6F8F;background:#E3F0F5}
.td-save{display:flex;align-items:center;gap:16px;justify-content:flex-end;padding:20px 40px;background:#FDFCFF;border-top:1.5px solid #F1ECFB}
.td-msg{font:600 13px var(--f);color:#B02A5B}.td-msg.ok{color:#2F7549}
.td-old{display:flex;gap:10px;align-items:center;padding:14px 40px;background:#F7F5FC;font:500 13.5px var(--f);color:var(--ink3);border-top:1.5px solid #F1ECFB}
.td-ib{border:0;background:#F1EAFE;color:var(--v);width:28px;height:28px;border-radius:9px;display:grid;place-items:center;cursor:pointer}
.td-ibx{border-radius:18px;background:#F8F5FF;padding:16px 18px;margin:-4px 0 18px;font:500 13.5px/1.55 var(--f);color:var(--ink2)}
.td-ibx b{color:var(--ink)}
/* add a learner */
.td-add{padding:28px 40px 30px;background:linear-gradient(135deg,#F7F2FF,#FFF4FA)}
.td-steps{display:grid;grid-template-columns:1.2fr 1.3fr .9fr auto;gap:22px;align-items:start}
.td-lpick{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.td-lp{display:flex;align-items:center;gap:10px;border:0;border-radius:14px;background:#fff;padding:10px 12px;box-shadow:0 0 0 1px #EAE3FA;cursor:pointer;text-align:left;font-family:var(--f)}
.td-lp b{font:700 13.5px var(--f);color:var(--ink)}.td-lp .td-lic{width:28px;height:28px;border-radius:9px}
.td-lp.on{box-shadow:0 0 0 2px var(--c)}
.td-inp{position:relative;height:48px;border-radius:14px;background:#fff;box-shadow:0 0 0 1.5px #E2D6FF;display:flex;align-items:center;gap:10px;padding:0 14px}
.td-inp:focus-within{box-shadow:0 0 0 2px #4101F7}
.td-inp input{flex:1;border:0;outline:0;background:none;font:600 15px var(--f);color:var(--ink);min-width:0}
.td-sug{margin-top:8px;background:#fff;border-radius:16px;box-shadow:0 0 0 1px #E6E0F3,0 18px 40px -18px rgba(18,14,43,.35);padding:6px;max-height:300px;overflow:auto}
.td-sg{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:11px;width:100%;border:0;background:none;text-align:left;cursor:pointer;font-family:var(--f)}
.td-sg:hover,.td-sg.on{background:#F1EAFE}
.td-sg b{display:block;font:700 14px var(--f);color:var(--ink)}.td-sg small{display:block;font:500 12px var(--f);color:var(--ink3)}
.td-sg em{margin-left:auto;font:600 11.5px var(--f);font-style:normal;color:var(--ink4);white-space:nowrap}
.td-picked{display:flex;align-items:center;gap:10px;margin-top:8px;border-radius:14px;background:#fff;padding:10px 12px;box-shadow:0 0 0 2px #4101F7}
.td-picked b{display:block;font:700 14px var(--f);color:var(--ink)}.td-picked small{display:block;font:500 12px var(--f);color:var(--ink3)}
.td-why{width:100%;min-height:96px;border:0;border-radius:14px;background:#fff;box-shadow:0 0 0 1px #E6E0F3;padding:12px 14px;font:500 14px/1.5 var(--f);color:var(--ink);resize:vertical}
.td-hint{margin-top:12px;font:500 12.5px var(--f);color:var(--ink3);display:flex;gap:8px;align-items:center}
.td-hint .tdi{width:15px;height:15px}
.td-lsec{padding:26px 40px;border-top:1.5px solid #F1ECFB}
.td-lsh{display:flex;align-items:center;gap:12px;margin-bottom:6px;flex-wrap:wrap}
.td-lsh h3{font:800 20px var(--f);color:var(--ink)}.td-lsh em{font:800 20px var(--f);font-style:normal;color:var(--c)}
.td-lsh p{margin-left:6px;font:500 14px var(--f);color:var(--ink3)}
.td table{width:100%}.td th{background:none}
.td-lt{width:100%;border-collapse:collapse;table-layout:fixed;min-width:860px}
.td-lt th{white-space:normal;font:700 10.5px var(--f);letter-spacing:.14em;text-transform:uppercase;color:var(--ink4);text-align:left;padding:12px 10px;border-bottom:1.5px solid #EEE9F8}
.td-lt td{white-space:normal;overflow-wrap:anywhere;padding:12px 10px;border-bottom:1px solid var(--line);font:500 14px var(--f);color:var(--ink2);vertical-align:middle}
.td-lt tr:last-child td{border-bottom:0}
.td-lt td b{font:700 14.5px var(--f);color:var(--ink)}.td-lt td small{display:block;font:500 12px var(--f);color:var(--ink4);margin-top:2px}
.td-lt .q{color:var(--ink);font-style:italic}
.td-rm{border:0;background:none;font:700 12.5px var(--f);color:var(--ink4);cursor:pointer}.td-rm:hover{color:#B02A5B}
.td-pmb{border:0;border-radius:9px;padding:6px 10px;font:700 12px var(--f);color:#A8431E;background:#FFF1EA;cursor:pointer;white-space:nowrap}
/* windows */
.td-bg{position:fixed;inset:0;z-index:80;background:rgba(1,6,76,.32);backdrop-filter:blur(3px);display:grid;place-items:center;padding:20px;font-family:var(--f)}
.td-bx{width:min(1180px,100%);max-height:calc(100vh - 40px);overflow:auto;background:#fff;border-radius:26px;box-shadow:0 40px 80px -30px rgba(1,7,60,.6);padding:26px 28px;display:grid;grid-template-columns:minmax(0,1fr) 430px;gap:28px;color:var(--ink2)}
.td-bx.sm{width:min(560px,100%);display:block}
.td-bx h2{font:800 23px var(--f);color:var(--ink);letter-spacing:-.4px}
.td-s{font:500 13.5px var(--f);color:var(--ink3);margin-top:6px}
.td-k{display:flex;flex-wrap:wrap;gap:6px;margin:14px 0 6px}
.td-k i{font-style:normal;font:600 12.5px var(--f);color:var(--ink2);background:#F6F3FD;border-radius:8px;padding:5px 10px}
.td-k i.c{color:var(--c);background:var(--cs);font-weight:700}
.td-pl{font:700 10.5px var(--f);letter-spacing:.12em;text-transform:uppercase;color:#6A6488;display:block;margin:18px 0 8px}
.td-sgm{display:inline-flex;gap:3px;background:#EFEAF9;border-radius:13px;padding:4px}
.td-sgm button{border:0;background:none;border-radius:10px;padding:7px 18px;font:600 13.5px var(--f);color:var(--ink3);cursor:pointer}
.td-sgm button.on{background:#fff;color:var(--ink);font-weight:700;box-shadow:0 4px 12px -6px rgba(65,1,247,.4)}
.td-chk{display:flex;gap:10px;align-items:flex-start;font:500 13.5px/1.45 var(--f);color:var(--ink);cursor:pointer}
.td-chk input{width:17px;height:17px;accent-color:#4101F7;margin-top:1px;flex:none}
.td-hbox{margin-top:18px;font:500 12.5px/1.5 var(--f);color:#6A6488;background:#F7F5FC;border-radius:12px;padding:10px 12px}
.td-sent{margin-top:16px;display:flex;align-items:center;gap:10px;border-radius:14px;padding:12px 14px;box-shadow:0 0 0 1px #EAE3FA;font:500 13.5px var(--f);color:var(--ink2)}
.td-mhd{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
.td-tb{display:flex;gap:6px;align-items:center;margin-bottom:8px;flex-wrap:wrap}
.td-tb button{display:inline-flex;align-items:center;gap:6px;border:0;border-radius:10px;background:#F4F1FB;padding:7px 11px;font:700 12.5px var(--f);color:var(--ink2);cursor:pointer}
.td-tb button:disabled{opacity:.4;cursor:default}.td-tb .tdi{width:15px;height:15px}.td-tb .rs{color:var(--v);background:#F1EAFE}
.td-edt{width:100%;min-height:420px;border:0;border-radius:16px;box-shadow:0 0 0 2px #4101F7;padding:14px 16px;font:400 13.6px/1.45 'Segoe UI',Helvetica,Arial,sans-serif;color:#111B21;resize:vertical}
.td-wa{background:#EFEAE2 radial-gradient(rgba(0,0,0,.04) 1px,transparent 1px) 0 0/14px 14px;border-radius:18px;padding:0 0 16px;overflow:hidden}
.td-wt{display:flex;align-items:center;gap:10px;background:#F0F2F5;padding:10px 14px;margin-bottom:12px}
.td-wt i{width:34px;height:34px;border-radius:50%;background:#CFD6DC}
.td-wt b{display:block;font:600 14px 'Segoe UI',Helvetica,Arial,sans-serif;color:#111B21}.td-wt small{font:400 12px Arial,sans-serif;color:#667781}
.td-wb{position:relative;margin:0 14px 0 30px;background:#D9FDD3;border-radius:10px 0 10px 10px;padding:9px 11px 20px;font:400 13.6px/1.42 'Segoe UI',Helvetica,Arial,sans-serif;color:#111B21;box-shadow:0 1px .5px rgba(11,20,26,.13);white-space:pre-wrap;word-wrap:break-word}
.td-wb .t{position:absolute;right:8px;bottom:4px;font-size:11px;color:#667781}
.td-bts{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}
.td-bts button{border:0;border-radius:12px;padding:12px;font:700 14px var(--f);cursor:pointer}
.td-bts .p{color:#fff;background:linear-gradient(135deg,#4101F7,#6601FD)}.td-bts .g{color:var(--v);background:#fff;box-shadow:0 0 0 1.5px #D9CCFB}
.td-f{margin-top:14px}.td-f label{display:block;font:700 10.5px var(--f);letter-spacing:.12em;text-transform:uppercase;color:#6A6488;margin-bottom:6px}
.td-f .td-in,.td-f select,.td-f textarea{width:100%;border:0;border-radius:11px;background:#F8F5FF;padding:9px 11px;font:500 14px var(--f);color:var(--ink)}
.td-f textarea{min-height:100px;resize:vertical}
.td-wf{display:flex;justify-content:flex-end;gap:10px;margin-top:18px;align-items:center}
@media(max-width:1100px){.td-lists{grid-template-columns:1fr 1fr}.td-steps{grid-template-columns:1fr 1fr}.td-bx{grid-template-columns:1fr}}
@media(max-width:760px){.td-pt,.td-mtop,.td-two{grid-template-columns:1fr}.td-lists,.td-steps{grid-template-columns:1fr}.td-sec,.td-add,.td-lsec,.td-prof{padding-left:20px;padding-right:20px}.td-row{grid-template-columns:1fr}.td-ed{grid-template-columns:1fr 30px}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

/* ── Data ── */
const J=()=>S.j||{discs:[],recs:[],tasks:{},sal:{},canEdit:false,kind:'teacher'};
const editor=()=>!!J().canEdit&&PICK;
async function load(){
  S.loading=true;S.err='';
  try{const j=await ArtiumAuth.call('tdisc',{});if(j&&j.error)throw new Error(j.error);S.j=j;}
  catch(e){S.err=/not-allowed/.test(e.message)?'You don’t have access to this page.':'Error: '+e.message+'.';}
  S.loading=false;if(Q==='disc'||Q==='rec')render();else if(Q==='active'&&typeof window.render==='function')window.render();
}
async function act(action,body){
  if(S.busy)return null;S.busy=true;
  try{const j=await ArtiumAuth.call(action,body);if(j&&j.error)throw new Error(j.error);if(j&&j.discs)S.j=j;return j;}
  catch(e){S.msg=/not-allowed/.test(e.message)?'You can’t change this.':e.message;return null;}
  finally{S.busy=false;}
}

/* The teacher's learners, for the search: one entry per Student ID, from its latest membership */
function learners(tname){
  const me=tn(tname),first=new Map();
  ALL.forEach(x=>{if(!x.id)return;const f=first.get(x.id);if(!f||x.date<f)first.set(x.id,x.date);});
  const by=new Map();
  ALL.forEach(x=>{if(!x.id)return;const p=by.get(x.id);if(!p||x.date>p.date)by.set(x.id,x);});
  const out=[];
  by.forEach((x,id)=>{if(tn(x.teacher)!==me)return;
    out.push({sid:id,name:x.name,centre:x.centre,course:x.course,level:x.level,age:x.age,gender:x.gender,joined:first.get(id)?iso(first.get(id)):'',active:!x.end||x.end>=TODAY});});
  return out.sort((a,b)=>(b.active-a.active)||a.name.localeCompare(b.name));
}
const recsOf=tname=>(J().recs||[]).filter(r=>tn(r.teacher)===tn(tname));
const centreRecs=()=>(J().recs||[]).filter(r=>r.centre===S.cen);   // "All": every recommendation at the chosen centre
const N0=v=>Number(v||0).toLocaleString('en-IN');
const discsOf=tname=>(J().discs||[]).filter(d=>tn(d.teacher)===tn(tname)).sort((a,b)=>b.date.localeCompare(a.date)||String(b.at||'').localeCompare(String(a.at||'')));
const after=(a,b)=>{if(!a||!b)return'';let m=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth();if(b.getDate()<a.getDate())m--;
  if(m<1){const d=Math.max(0,Math.round((b-a)/864e5));return d+(d===1?' day':' days');}const y=Math.floor(m/12),mm=m%12;
  return(y?y+(y===1?' year':' years'):'')+(y&&mm?' ':'')+(mm?mm+(mm===1?' month':' months'):'');};

/* ── The numbers for one teacher, as of a day ── */
function metrics(tname){
  const me=tn(tname),rows=ALL.filter(x=>tn(x.teacher)===me),asOf=TODAY;
  const mal=[];
  for(let i=12;i>=0;i--){const s=new Date(asOf.getFullYear(),asOf.getMonth()-i,1),e=new Date(s.getFullYear(),s.getMonth()+1,0),D=e<asOf?e:asOf;
    mal.push({y:s.getFullYear(),m:s.getMonth(),v:rows.filter(x=>x.date<=D).length-rows.filter(x=>x.end&&x.end<=D).length});}
  const M=mal.slice(1).map((x,i)=>Object.assign(x,{d:x.v-mal[i].v})).reverse();   // newest first, with the change against the month before
  const y=asOf.getFullYear(),m=asOf.getMonth();
  const P=[{a:new Date(y,m,1),b:new Date(y,m+1,0)},{a:new Date(y,m-3,1),b:new Date(y,m,0)},{a:new Date(y,m-6,1),b:new Date(y,m,0)},{a:new Date(y,m-12,1),b:new Date(y,m,0)},{a:new Date(2015,0,1),b:new Date(y,m+1,0)}];
  const ageOf=s=>AGES.includes(s)?s:(s||'Not recorded');
  const tab=(items,ok,dateOf,num)=>{   // {age:[[n,d] per period]}
    const T={};const put=(a,i,k,v)=>{const r=T[a]=T[a]||P.map(()=>[0,0]);r[i][k]+=v;};
    items.forEach(x=>P.forEach((p,i)=>{if(inP(dateOf(x),p)){put(ageOf(x.age),i,1,1);if(ok(x))put(ageOf(x.age),i,0,1);}}));
    if(num)num.forEach(x=>P.forEach((p,i)=>{if(inP(x.date,p))put(ageOf(x.age),i,0,1);}));
    return T;};
  const V=VIS.filter(v=>tn(v.teacher)===me);
  const dc=tab(V,v=>v.conv,v=>v.d);
  const due=DUE.filter(x=>tn(x.teacher)===me);
  const rr=tab(due,x=>x.st==='paid',x=>x.end);
  const rce=tab(due,()=>false,x=>x.end,ALL.filter(x=>x.tab==='rn'&&tn(x.teacher)===me));
  const prof=TEACH.find(t=>tn(t.name)===me)||ME||{};
  const lists={};LISTS.forEach(([k])=>lists[k]=recsOf(tname).filter(r=>r.list===k).map(r=>({sid:r.sid,name:r.name,course:r.course,level:r.level,age:r.age})));
  return{asOf:iso(asOf),mal:M,dc,rr,rce,lists,prof:{centres:prof.centres||[],course:prof.course||'',doj:prof.doj||''}};
}

/* ── Teacher picker (Centre Managers and the site owner) ── */
function pickerBar(extra,withAll){
  if(!PICK)return extra?`<div class="td-bar"><div class="td-sp"></div>${extra}</div>`:'';
  const cs=CENTRES.map(c=>c.name).filter(c=>!ACS||ACS.includes(c));
  const pool=TEACH.filter(t=>t.onTeam).length?TEACH.filter(t=>t.onTeam):TEACH;
  if(!S.cen||!cs.includes(S.cen))S.cen=(ME&&(ME.centres||[]).find(c=>cs.includes(c)))||cs[0];
  const here=pool.filter(t=>(t.centres||[]).includes(S.cen));
  const city=c=>(CENTRES.find(x=>x.name===c)||{}).city||'';
  return`<div class="td-bar"><div class="td-seg">${cs.map(c=>`<button type="button" class="td-ct${c===S.cen?' on':''}" data-tdcen="${esc(c)}"><small>${esc(city(c))}</small><span>${esc(c)}</span></button>`).join('')}</div>
    <div class="td-dd"><label for="tdt">Teacher</label><select id="tdt">${withAll?`<option value="__all"${S.all?' selected':''}>All · ${N0(centreRecs().length)} recommended</option>`:''}${here.length?'':'<option>No teachers at this centre</option>'}${here.map(t=>`<option value="${esc(t.name)}"${!(withAll&&S.all)&&ME&&tn(t.name)===tn(ME.name)?' selected':''}>${esc(t.name)}${t.course?' · '+esc(t.course):''}</option>`).join('')}</select></div>
    <div class="td-sp"></div>${extra||''}</div>`;
}
function syncTeacher(){   // keep the chosen teacher inside the chosen centre
  if(!PICK||!ME)return;
  const pool=TEACH.filter(t=>t.onTeam).length?TEACH.filter(t=>t.onTeam):TEACH;
  const cs=CENTRES.map(c=>c.name).filter(c=>!ACS||ACS.includes(c));
  if(!S.cen||!cs.includes(S.cen))S.cen=(ME.centres||[]).find(c=>cs.includes(c))||cs[0];
  if(!(ME.centres||[]).includes(S.cen)){const t=pool.find(x=>(x.centres||[]).includes(S.cen));if(t){ME=t;store('artium_tc_as',t.name);}}
}

/* ══ Teacher Discussions ══ */
function cur(){   // the discussion on screen
  const L=discsOf(ME.name);
  if(S.sel==='new'&&S.draft&&tn(S.draft.teacher)===tn(ME.name))return S.draft;
  let d=L.find(x=>x.id===S.sel);
  if(!d){d=L[0]||null;S.sel=d?d.id:null;S.draft=null;}
  if(d&&editor()&&!d.old&&(!S.draft||S.draft.id!==d.id))S.draft=JSON.parse(JSON.stringify(d));
  return d&&editor()&&!d.old?S.draft:d;
}
function newDraft(){S.sel='new';S.draft={id:'',teacher:ME.name,centre:(ME.centres||[])[0]||'',date:iso(TODAY),conduct:{att:'',dem:'',fb:''},batch:{size:'',merge:''},notes:'',plan:[],reqs:[]};S.msg='';}
function renderDisc(out){
  syncTeacher();
  const ed=editor(),L=discsOf(ME.name);
  const head=pickerBar(ed?`<button type="button" class="td-btn" data-tdnew>${ic('plus')}New discussion</button>`:'');
  const d=cur();
  const dates=L.length||S.sel==='new'?`<div class="td-sel"><button type="button" class="td-selh" data-tddates><span class="ic">${ic('cal')}</span><div><b>${d?(S.sel==='new'&&!d.id?'New discussion':'Discussion of '+dayName(d.date)):'Discussions'}</b><small>${PICK?esc(first(ME.name))+' has had':'You have had'} ${L.length} ${L.length===1?'discussion':'discussions'}. Pick a date to load one.</small></div><span class="chev">${S.openDates?'Hide dates'+ic('up'):'Show dates'+ic('dn')}</span></button>
    ${S.openDates?`<div class="td-dl">${S.sel==='new'&&!(d&&d.id)?`<button type="button" class="td-di on"><b>${esc(MIN_ISO(d.date)||'New')}</b><small>Not saved yet.</small></button>`:''}${L.map(x=>`<button type="button" class="td-di${S.sel===x.id?' on':''}" data-tdpick="${esc(x.id)}"><b>${esc(MIN_ISO(x.date))}</b><small>${x.old?'From Teacher Experience.':'With '+esc(first(x.byName||''))+'. '+(x.plan||[]).length+' action '+((x.plan||[]).length===1?'point':'points')+'.'}</small></button>`).join('')}</div>`:''}</div>`:'';
  if(!d){out.innerHTML=head+`<div class="td-sheet"><div class="td-sec" style="border:0"><div class="td-empty">${ed?'No discussions with '+esc(ME.name)+' yet. Press “New discussion” to start the first one.':PICK?'No discussions with '+esc(ME.name)+' yet.':'No discussions yet. They show up here after your Centre Manager records one.'}</div></div></div>`;return;}
  const live=!d.id;const snap=live?metrics(ME.name):d.snap;
  const canW=ed&&!d.old;
  const prof=(snap&&snap.prof)||{centres:ME.centres||[],course:ME.course||'',doj:ME.doj||''},doj=fromIso(prof.doj);
  let h=head+dates+`<div class="td-sheet">`;
  h+=`<div class="td-prof"><i class="bl" style="width:300px;height:300px;left:-90px;top:-150px;background:#F1B6FA;opacity:.55"></i><i class="bl" style="width:300px;height:300px;right:120px;top:-170px;background:#B9C8FF;opacity:.6"></i>
    <div class="td-pav">${esc(inits(ME.name))}</div><div style="position:relative"><span class="td-pe"><i></i>TEACHER PROFILE</span><br><span class="td-pn">${esc(ME.name)}</span>
    <div class="td-chips">${(prof.centres||[]).map(c=>`<span class="td-chip">${esc(c)}</span>`).join('')}${String(prof.course||'').split(/\s*[,/]\s*/).filter(String).map(c=>`<span class="td-chip">${esc(c)}</span>`).join('')}${doj?`<span class="td-chip">Joined ${esc(fmtD(doj))}</span><span class="td-chip">${esc(after(doj,fromIso(d.date)||TODAY))} at Artium</span>`:''}</div>
    ${canW?`<label class="td-date">Date of the discussion <input type="date" id="tddate" value="${esc(d.date)}" max="${iso(TODAY)}"></label>`:''}</div>
    ${d.old?'':`<div class="td-frz"><div class="ic">${ic('lock')}</div><div>${live?'<b>Not frozen yet.</b>The numbers and lists below are live. They are frozen when you save the discussion.':`<b>Frozen on ${esc(MIN_ISO(snap&&snap.asOf||d.date))}.</b>The numbers and lists below are as they were on the day of this discussion.`}</div></div>`}</div>`;
  if(d.old)h+=`<div class="td-old">${ic('info')}This conversation was logged on the old Teacher Experience page. It is shown here as it was, read only.</div>`;
  let no=0;const sec=(t,p,body,r)=>`<div class="td-sec"><div class="td-sh"><div class="td-sn">${++no}</div><div><h3>${t}</h3><p>${p}</p></div>${r?`<div class="r">${r}</div>`:''}</div>${body}</div>`;
  const who=PICK?first(ME.name):'you';
  // 1 Since last time
  if(!d.old){const prev=L.find(x=>x.id!==d.id&&x.date<=d.date&&(x.date<d.date||String(x.at||'')<String(d.at||'~')))||null;
    if(prev)h+=sec('Since last time.',`The action plan from ${esc(MIN_ISO(prev.date))}, and where it stands.`,(prev.plan||[]).length?(prev.plan||[]).map(x=>{const t=x.task&&J().tasks[x.task],done=t?t.status==='cmp':!!x.done;
      const right=t?`<span class="td-pill ${done?'ok':'op'}">${done?'Done':'Task '+(t.status==='inp'?'in progress':'to be picked')}</span>`:ed&&!prev.old?`<button type="button" class="td-pill tick ${done?'ok':'op'}" data-tddone="${esc(prev.id)}|${esc(x.id)}|${done?0:1}" title="${done?'Mark as open':'Mark as done'}">${done?'Done':'Open'}</button>`:`<span class="td-pill ${done?'ok':'op'}">${done?'Done':'Open'}</span>`;
      return`<div class="td-row"><b>${esc(x.text)}</b><span>${esc([x.who,x.due?'Due '+shortD(x.due):''].filter(String).join('. '))}${x.who||x.due?'.':''}</span>${right}</div>`;}).join(''):'<div class="td-empty">No action plan was recorded last time.</div>');}
  const field=(k1,k2,ph)=>{const v=k2?((d[k1]||{})[k2]||''):(d[k1]||'');return canW?`<textarea class="td-ta" data-tdf="${k1}${k2?'.'+k2:''}" placeholder="${esc(ph)}">${esc(v)}</textarea>`:`<div class="td-ta${v?'':' em'}">${v?esc(v):'Nothing recorded.'}</div>`;};
  if(!d.old){
    h+=sec('Conduct.',`How ${esc(who)} ${PICK?'shows':'show'} up for learners and the centre.`,`<div class="td-pts">
      <div class="td-pt"><div><h4>Attendance and punctuality.</h4><p>Leaves, late arrivals and classes started on time, as recorded in Keka.</p></div>${field('conduct','att','e.g. No unplanned leave this month. Late twice on Sundays.')}</div>
      <div class="td-pt"><div><h4>Overall demeanour and conduct.</h4><p>With learners, parents and the team.</p></div>${field('conduct','dem','e.g. Warm with learners and patient with beginners.')}</div>
      <div class="td-pt"><div><h4>Feedback from learners and parents.</h4><p>What families have said.</p></div>${field('conduct','fb','e.g. Two parents praised the monthly progress updates.')}</div></div>`,'<span class="td-note" style="margin:0">Attendance data is in Keka.</span>');
    h+=sec('Batch optimisation.',`Are the batches the right size, and can any be merged?`,`<div class="td-pts">
      <div class="td-pt"><div><h4>Latest average batch size.</h4><p>Check the latest figure in the batch tool.</p></div>${field('batch','size','e.g. 3.4 learners per batch, up from 3.1 last month.')}</div>
      <div class="td-pt"><div><h4>Opportunities to merge batches.</h4><p>Same course and level, compatible timings.</p></div>${field('batch','merge','e.g. Wednesday and Thursday 6 pm Preparatory can merge.')}</div></div>`,'<span class="td-note" style="margin:0">Batch numbers are in the batch tool.</span>');
    // 4 About learners: the frozen lists, plus anyone added during this discussion
    const lists={};LISTS.forEach(([k])=>{lists[k]=((snap&&snap.lists&&snap.lists[k])||[]).slice();});
    if(d.id)recsOf(ME.name).filter(r=>r.disc===d.id).forEach(r=>{LISTS.forEach(([k])=>{lists[k]=lists[k].filter(x=>x.sid!==r.sid);});lists[r.list].push({sid:r.sid,name:r.name,course:r.course,level:r.level,age:r.age,added:1});});
    h+=sec('About learners.',`Who ${PICK?esc(first(ME.name))+' has':'you have'} recommended, in four lists.${ed?' Anyone discussed but not added yet can be added here.':''}`,`<div class="td-lists">${LISTS.map(([k,t,ds])=>`<div class="td-lcol L-${k}"><div class="td-lh"><span class="td-lic">${ic(k)}</span><b>${t}</b><em>${lists[k].length}</em></div><div class="td-ld">${ds}</div>
      ${lists[k].length?lists[k].map(x=>`<div class="td-lr"><b>${esc(x.name)}</b><small>${esc([x.course,x.level,x.age].filter(String).join(' · '))}</small>${x.added?'<span class="td-tg">Added during this discussion</span>':''}</div>`).join(''):'<div class="td-empty" style="font-size:13px">Nobody yet.</div>'}
      ${ed?`<button type="button" class="td-addl" data-tdaddl="${k}">+ Add learner</button>`:''}</div>`).join('')}</div>${addRow('disc',d)}`);
    // 5 Metrics
    h+=sec('Metrics.',live?`${PICK?esc(first(ME.name))+'’s':'Your'} numbers as on today.`:`${PICK?esc(first(ME.name))+'’s':'Your'} numbers as on ${esc(MIN_ISO(snap&&snap.asOf||d.date))}.`,snap?metricsHtml(snap):'<div class="td-empty">No numbers were saved with this discussion.</div>',`<button type="button" class="td-ib" data-tdinfo aria-label="How these are counted">${ic('info')}</button>`);
  }
  // 6 Discussion record
  h+=sec('Discussion record.',`What was said, what we agreed, and what ${PICK?esc(first(ME.name))+' needs':'you need'} from us.`,recordHtml(d,canW));
  if(canW)h+=`<div class="td-save"><span class="td-msg${/saved/i.test(S.msg)?' ok':''}">${esc(S.msg||'')}</span>${d.id?`<span class="td-note" style="margin:0">Last saved ${esc(savedLine(d))}.</span>`:''}<button type="button" class="td-btn" data-tdsave${S.busy?' disabled':''}>${d.id?'Save discussion':'Save and freeze the numbers'}</button></div>`;
  h+='</div>';
  out.innerHTML=h;
}
const first=nm=>String(nm||'').trim().split(/\s+/)[0]||'';
const dayName=s=>{const d=fromIso(s);return d?['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][d.getDay()]+', '+d.getDate()+' '+MONTH_FULL[d.getMonth()]+' '+d.getFullYear():'';};
const savedLine=d=>{const t=new Date(d.editedAt||d.at||'');return isNaN(t)?'':fmtD(t)+' at '+t.toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'})+(d.byName?' by '+first(d.byName):'');};
function metricsHtml(s){
  const L=s.mal||[],nw=L[0];
  const net=L.length?L[0].v-(L[L.length-1].v-L[L.length-1].d):0,since=L.length?MON[L[L.length-1].m]+' '+L[L.length-1].y:'';
  const mx=Math.max(1,...L.map(x=>x.v)),mn=Math.min(...L.map(x=>x.v),0);
  let h=S.info?`<div class="td-ibx"><b>Monthly Active Learners</b>: memberships started by the last day of the month, less those ended by then (today for this month). <b>Demo to Conversion %</b>: trial classes taken in the period, and how many of those visitors joined. <b>Renewal %</b>: learners whose package fell due in the period, and how many have renewed. <b>Renewal Collection Efficiency %</b>: every renewal paid in the period (whenever it fell due), against the renewals due in the period. <b>Last 3M, 6M and 12M</b> are the completed months before this one. Age groups are as recorded in the receipts book.</div>`:'';
  h+=`<div class="td-mblk"><div class="td-mh"><span class="rn">I</span><h4>Monthly Active Learners.</h4></div><div class="td-mtop">
    <div class="td-hl"><small>${nw?esc(MONTH_FULL[nw.m]+' '+nw.y):''}${nw&&s.asOf&&fromIso(s.asOf).getMonth()===nw.m?', till date':''}</small><b>${nw?n(nw.v):'–'}</b><span>Target ${T_MAL}. Capacity ${CAP}.</span>${L.length?`<span class="dl2 ${net>0?'td-pill ok':net<0?'td-pill':'td-pill op'}" style="${net<0?'background:#FBE9F0;color:#B02A5B':''}">Net ${net>=0?'gain':'loss'} of ${Math.abs(net)} since ${esc(since)}</span>`:''}</div>
    <div><div class="td-bars">${L.map((x,i)=>`<div class="td-bc${i===0?' cur':''}"><b>${n(x.v)}</b><i style="height:${Math.max(3,Math.round((x.v-Math.min(0,mn))/mx*120))}px"></i><small>${MON[x.m]}</small><em class="${x.d>0?'td-up':x.d<0?'td-dn':'td-fl'}">${x.d>0?'+':''}${x.d}</em></div>`).join('')}</div>
    <div class="td-note">Newest month first. The figure under each bar is the gain or loss against the month before.</div></div></div></div>`;
  const mo=fromIso(s.asOf)||TODAY,curL=MONTH_FULL[mo.getMonth()]+' '+mo.getFullYear();
  const tbl=(no,t,T,line)=>{
    const ages=AGES.filter(a=>T[a]).concat(Object.keys(T).filter(a=>!AGES.includes(a)));
    const tot=[0,1,2,3,4].map(i=>{let a=0,b=0;ages.forEach(g=>{a+=T[g][i][0];b+=T[g][i][1];});return[a,b];});
    const cell=(c,i)=>{if(!c||!c[1])return'<td><span class="na">–</span></td>';const p=Math.round(c[0]/c[1]*100);return`<td><span class="td-pcb ${cBand(p)}${i===0?' now':''}"><b>${p}%</b><small>${n(c[0])} of ${n(c[1])}</small></span></td>`;};
    const hp=tot[0][1]?Math.round(tot[0][0]/tot[0][1]*100)+'%':'–';
    return`<div class="td-mblk"><div class="td-mh"><span class="rn">${no}</span><h4>${t}</h4></div><div class="td-mtop"><div class="td-hl"><small>${esc(curL)}, till date</small><b>${hp}</b><span>${line(tot[0])}</span></div>
      ${ages.length?`<div class="td-cx"><table class="td-cxt"><thead><tr><th class="mt">Age group</th><th class="cur">${esc(curL)}<small>till date</small></th><th>Last 3M</th><th>Last 6M</th><th>Last 12M</th><th>Lifetime</th></tr></thead>
      <tbody>${ages.map(g=>`<tr><td class="mt">${esc(g)}</td>${T[g].map(cell).join('')}</tr>`).join('')}<tr class="tot"><td class="mt">Total</td>${tot.map(cell).join('')}</tr></tbody></table></div>`:'<div class="td-empty">Nothing to show yet.</div>'}</div></div>`;};
  h+=tbl('II','Demo to Conversion %.',s.dc||{},t=>`${n(t[0])} of ${n(t[1])} trial classes converted.`);
  h+=tbl('III','Current month cohort’s Renewal %.',s.rr||{},t=>`${n(t[0])} of ${n(t[1])} learners due this month have renewed.`);
  h+=tbl('IV','Renewal Collection Efficiency %.',s.rce||{},t=>`${n(t[0])} renewals paid against ${n(t[1])} due.`);
  return h;
}
function recordHtml(d,canW){
  const tasks=J().tasks||{},ed=editor();
  const tstat=x=>{const t=x.task&&tasks[x.task];return t?`<span class="td-pill ${t.status==='cmp'?'ok':'op'}">${t.status==='cmp'?'Task done':'Task created'}</span>`:'';};
  let h=`<span class="td-lab">Notes</span>`+(canW?`<textarea class="td-ta" style="min-height:110px" data-tdf="notes" placeholder="What did you talk about?">${esc(d.notes||'')}</textarea>`:`<div class="td-ta${d.notes?'':' em'}">${d.notes?esc(d.notes):'No notes.'}</div>`);
  const plan=(d.plan||[]),reqs=(d.reqs||[]);
  const planV=x=>`<div class="td-row" style="grid-template-columns:1fr 150px 120px"><b>${esc(x.text)}</b><span>${esc([x.who,x.due?'Due '+shortD(x.due):''].filter(String).join('. '))}${x.who||x.due?'.':''}</span>${tstat(x)||(ed&&!d.old&&d.id?`<button type="button" class="td-btn sm gh" data-tdtask="plan|${esc(x.id)}">Make a task</button>`:x.done?'<span class="td-pill ok">Done</span>':'')}</div>`;
  const reqV=x=>`<div class="td-row" style="grid-template-columns:1fr 150px 120px"><b>${esc(x.text)}</b><span>${x.fn?`<span class="td-fn">${esc(x.fn)}</span>`:''}</span>${tstat(x)||(ed&&!d.old&&d.id?`<button type="button" class="td-btn sm gh" data-tdtask="req|${esc(x.id)}">Make a task</button>`:'')}</div>`;
  const planE=(x,i)=>`<div class="td-ed"><input class="td-in" data-tdp="${i}.text" value="${esc(x.text)}" placeholder="What will be done"><input class="td-in" data-tdp="${i}.who" value="${esc(x.who||'')}" placeholder="Who"><input class="td-in" type="date" data-tdp="${i}.due" value="${esc(x.due||'')}"><button type="button" class="td-x" data-tdrm="plan|${i}" aria-label="Remove">${ic('x')}</button>${x.task||x.id&&d.id?`<div style="grid-column:1/-1">${tstat(x)||(d.id&&x.id&&(d.plan||[]).some(y=>y.id===x.id)?`<button type="button" class="td-btn sm gh" data-tdtask="plan|${esc(x.id)}">Make a task</button>`:'')}</div>`:''}</div>`;
  const reqE=(x,i)=>`<div class="td-ed" style="grid-template-columns:1fr 200px 30px"><input class="td-in" data-tdq="${i}.text" value="${esc(x.text)}" placeholder="What ${esc(first(ME.name))} needs"><select class="td-in" data-tdq="${i}.fn"><option value="">Function</option>${(J().tags||[]).map(f=>`<option${x.fn===f?' selected':''}>${esc(f)}</option>`).join('')}</select><button type="button" class="td-x" data-tdrm="reqs|${i}" aria-label="Remove">${ic('x')}</button>${x.id&&d.id?`<div style="grid-column:1/-1">${tstat(x)||`<button type="button" class="td-btn sm gh" data-tdtask="req|${esc(x.id)}">Make a task</button>`}</div>`:''}</div>`;
  h+=`<div class="td-two" style="margin-top:24px${canW?';grid-template-columns:1fr':''}"><div><span class="td-lab">Action plan</span>${canW?plan.map(planE).join('')+`<button type="button" class="td-addl" style="width:auto;padding:9px 16px" data-tdadd="plan">+ Add to the action plan</button>`:plan.length?plan.map(planV).join(''):'<div class="td-empty">No action plan.</div>'}</div>
    <div><span class="td-lab">What ${PICK?esc(first(ME.name))+' needs':'you need'} from us</span>${canW?reqs.map(reqE).join('')+`<button type="button" class="td-addl" style="width:auto;padding:9px 16px" data-tdadd="reqs">+ Add request</button>`:reqs.length?reqs.map(reqV).join(''):'<div class="td-empty">No requests.</div>'}</div></div>`;
  if(canW&&!d.id)h+=`<div class="td-note">You can make tasks from the action plan and requests once the discussion is saved.</div>`;
  return h;
}

/* ── Adding a learner (Recommend Learners, and About learners in a discussion) ── */
function addRow(where,d){
  const A=S.add;if(!A||A.where!==where)return'';
  return`<div class="td-add" style="margin:18px -40px -32px;border-top:1.5px solid #F1ECFB">${addForm(true)}</div>`;
}
function addForm(inDisc){
  const A=S.add;
  const L=learners(ME.name),q=tn(A.q),hits=q?L.filter(x=>tn(x.name).includes(q)||tn(x.sid).includes(q)).slice(0,8):[];
  const rec=new Map(recsOf(ME.name).map(r=>[r.sid,r]));
  return`<div class="td-sh" style="margin-bottom:16px"><div class="td-sn">+</div><div><h3>Recommend a learner.</h3><p>Choose a list, find the learner, and say why in a line.</p></div>${inDisc?`<div class="r"><button type="button" class="td-lk" data-tdaddx>Cancel</button></div>`:''}</div>
    <div class="td-steps"><div><span class="td-lab">1. Choose a list</span><div class="td-lpick">${LISTS.map(([k,t])=>`<button type="button" class="td-lp L-${k}${A.list===k?' on':''}" data-tdlist="${k}"><span class="td-lic">${ic(k)}</span><b>${t}</b></button>`).join('')}</div></div>
    <div><span class="td-lab">2. Find the learner</span>${A.pick?`<div class="td-picked"><div style="flex:1"><b>${esc(A.pick.name)}</b><small>${esc([A.pick.course,A.pick.level,A.pick.age].filter(String).join(' · '))}</small></div><button type="button" class="td-x" data-tdunpick aria-label="Choose someone else">${ic('x')}</button></div>`
      :`<div class="td-inp">${ic('srch')}<input id="tdq" placeholder="Search ${PICK?esc(first(ME.name))+'’s':'your'} learners by name" value="${esc(A.q)}" autocomplete="off"></div><div id="tdsug">${sugHtml(hits,q,rec)}</div>`}</div>
    <div><span class="td-lab">3. Why? (optional)</span><textarea class="td-why" id="tdwhy" placeholder="e.g. Practises every day and played a full song in week six.">${esc(A.why)}</textarea></div>
    <div><span class="td-lab">&nbsp;</span><button type="button" class="td-btn" data-tdaddgo${!A.pick||S.busy?' disabled':''}>Add to ${esc(LN[A.list])}</button></div></div>
    <div class="td-hint">${ic('bell')}${PICK?'The Centre Manager is notified when a learner is added.':'Your Centre Manager is notified as soon as you add a learner.'} Only ${PICK?'this teacher’s':'your own'} learners show up in the search.${S.msg&&S.add?` <span class="td-msg">${esc(S.msg)}</span>`:''}</div>`;
}
function sugHtml(hits,q,rec){
  if(!q)return'';
  if(!hits.length)return`<div class="td-sug"><div class="td-empty" style="padding:10px">No learners match “${esc(S.add.q)}”.</div></div>`;
  return`<div class="td-sug">${hits.map((x,i)=>{const r=rec.get(x.sid);return`<button type="button" class="td-sg" data-tdsg="${i}"><div><b>${esc(x.name)}</b><small>${esc([x.course,x.level,x.age].filter(String).join(' · '))}</small></div><em>${r?'On '+esc(LN[r.list]):x.active?'Active':'Not active'}</em></button>`;}).join('')}</div>`;
}

/* ══ Recommend Learners ══ */
function renderRec(out){
  syncTeacher();
  if(!S.add||S.add.where!=='rec')S.add={where:'rec',list:'tal',q:'',pick:null,why:''};
  const ed=J().kind!=='teacher',canAdd=!PICK||J().canEdit;
  const ALLV=PICK&&S.all,R=ALLV?centreRecs():recsOf(ME.name);
  let h=pickerBar('',true)+`<div class="td-sheet">`+(canAdd?(ALLV?`<div class="td-add"><div class="td-sh"><div class="td-sn">+</div><div><h3>Recommend a learner.</h3><p>Choose a teacher above to recommend one of their learners.</p></div></div></div>`:`<div class="td-add">${addForm(false)}</div>`):'');
  h+=LISTS.map(([k,t,ds])=>{const pos=k==='tal'||k==='ris',L=R.filter(r=>r.list===k).sort((a,b)=>String(b.at).localeCompare(String(a.at)));
    return`<div class="td-lsec L-${k}"><div class="td-lsh"><span class="td-lic">${ic(k)}</span><h3>${t}</h3><em>${L.length}</em><p>${PICK?ds:ds.replace('the teacher’s','your')}</p></div>
    ${L.length?`<div style="overflow-x:auto"><table class="td-lt"><thead><tr><th style="width:${ALLV?16:20}%">Learner</th>${ALLV?'<th style="width:13%">Teacher</th>':''}<th style="width:10%">Course</th><th style="width:10%">Level</th><th style="width:9%">Age group</th><th style="width:12%">Recommended on</th><th style="width:21%">Why</th><th style="width:11%">${pos?'Parent informed':''}</th><th style="width:7%"></th></tr></thead><tbody>
    ${L.map(r=>{const at=new Date(r.at),j=fromIso(r.joined);return`<tr><td><b>${esc(r.name)}</b><small>${esc(r.centre)}</small></td>${ALLV?`<td>${esc(r.teacher)}</td>`:''}<td>${esc(r.course)||'–'}</td><td>${esc(r.level)||'–'}</td><td>${esc(r.age)||'–'}</td>
      <td>${isNaN(at)?'–':esc(fmtD(at))}${j&&!isNaN(at)?`<small>${esc(after(j,at))} after joining</small>`:''}</td><td class="q">${r.why?'“'+esc(r.why)+'”':'<span style="color:var(--ink4);font-style:normal">–</span>'}</td>
      <td>${pos?(r.informed?`<span style="font:600 12.5px var(--f);color:var(--v)">Informed on ${esc(shortD(r.informed))}.</span>`:ed&&J().canEdit?`<button type="button" class="td-pmb" data-tdpm="${esc(r.id)}">Parent message</button>`:'<span style="font:600 12.5px var(--f);color:var(--ink4)">Not yet.</span>'):''}</td>
      <td>${canAdd?`<button type="button" class="td-rm" data-tdrmrec="${esc(r.id)}">Remove</button>`:''}</td></tr>`;}).join('')}</tbody></table></div>`:`<div class="td-empty">Nobody on this list yet.</div>`}</div>`;}).join('');
  h+='</div>';
  out.innerHTML=h;
}

/* ══ Parent message (Centre Managers and the site owner) ══ */
const KID=a=>/^(0 to 5|6 to 12)$/i.test(String(a||'').trim());
const emo=c=>/guitar/i.test(c)?'🎸':/keyboard|piano/i.test(c)?'🎹':/drum/i.test(c)?'🥁':/vocal|pfm|carnatic|hindustani|sing/i.test(c)?'🎤':'🎶';
function pmText(P){
  const r=P.r,fn=first(r.name),c=r.centre,s=(J().sal||{})[r.teacher]||{sal:'',first:first(r.teacher)},T=(s.sal?s.sal.replace(/\.?$/,'.')+' ':'')+(s.first||first(r.teacher));
  const par=P.par,X=par?fn:'you',Xs=par?fn+'’s':'your',Xsc=par?fn+'’s':'Your',me=J().me||'';
  const course=(r.course||'music')+' '+emo(r.course);
  const line=P.why&&r.why?` In ${T}’s words: “${r.why.replace(/[.\s]+$/,'')}.”`:'';
  const hi=par?'Hi 😊':`Hi ${fn} 😊`,sign=`\n\nWarm regards,\n${me}\nArtium Academy, ${c}`;
  if(P.t==='tal')return`${hi}\n\nI have some lovely news to share from Artium Academy, ${c}!\n\n${Xsc} ${course} teacher, ${T}, has recognised ${X} as one of our *Naturally Talented* learners.${line} That’s a real gift, and it’s wonderful to see.\n\nWe’d love to help ${X} make the most of it, and we’ll keep you posted on chances for ${X} to learn faster and perform 🎶\n\nThank you for being part of ${Xs} music journey 🙏${sign}`;
  return`${hi}\n\nI wanted to share some happy news from Artium Academy, ${c}!\n\n${Xsc} ${course} teacher, ${T}, has noticed how well ${X} ${par?'has':'have'} been progressing, and has named ${X} one of our *Rising Fast* learners.${line}\n\nWe’d love to give ${X} more chances to perform and build on this progress 🎶\n\nThank you for being part of ${Xs} music journey 🙏${sign}`;
}
function pmOpen(id){const r=(J().recs||[]).find(x=>x.id===id);if(!r)return;const P={r,t:r.list,par:KID(r.age),why:!!r.why,view:'final',hist:[],h:-1};P.base=pmText(P);pmPush(P,P.base);S.pm=P;pmDraw();}
function pmPush(P,txt){P.hist=P.hist.slice(0,P.h+1);P.hist.push(txt);P.h=P.hist.length-1;}
const pmCur=P=>P.hist[P.h];
function pmRegen(){const P=S.pm,nb=pmText(P);if(pmCur(P)===P.base){P.base=nb;pmPush(P,nb);}else P.base=nb;pmDraw();}
function pmDraw(){
  let bg=document.getElementById('td-pm');const P=S.pm;
  if(!P){if(bg)bg.remove();return;}
  if(!bg){bg=document.createElement('div');bg.id='td-pm';bg.className='td-bg td';document.body.appendChild(bg);}
  const r=P.r,ph=((J().phones||{})[r.sid]||''),phs=ph.replace(/(\d{5})(\d{5})/,'$1 $2'),edited=pmCur(P)!==P.base;
  const wa=t=>esc(t).replace(/\*([^*\n]+)\*/g,'<b>$1</b>');
  bg.innerHTML=`<div class="td-bx L-${r.list}" role="dialog" aria-modal="true" aria-label="Parent message"><div>
    <h2>Parent message · ${esc(r.name)}</h2><div class="td-s">${esc(r.centre)} · Recommended by ${esc(r.teacher)} on ${esc(fmtD(new Date(r.at)))}.</div>
    <div class="td-k"><i class="c">${esc(LN[r.list])}</i><i>${esc([r.course,r.level].filter(String).join(' · '))}</i>${r.age?`<i>Age group ${esc(r.age)}</i>`:''}${ph?`<i>${esc(phs)}</i>`:''}</div>
    <span class="td-pl">Speak to</span><div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><div class="td-sgm"><button type="button" data-pmpar="0" class="${P.par?'':'on'}">Learner</button><button type="button" data-pmpar="1" class="${P.par?'on':''}">Parent</button></div><span class="td-s" style="margin:0">${KID(r.age)?'Parent, because the age group is '+esc(r.age)+'.':''}</span></div>
    ${r.why?`<span class="td-pl">Include the teacher’s line</span><label class="td-chk"><input type="checkbox" data-pmwhy${P.why?' checked':''}>“${esc(r.why)}”</label>`:''}
    <div class="td-hbox">The message goes only to Naturally Talented and Rising Fast learners. There is no message for Needs Support or Stalled. The teacher is named with their salutation from the Offline Team tab. Everything fills in from the recommendation, and you can edit the text before copying.${edited?' Changing the options above keeps your edits; Reset brings back the recommended text.':''}</div>
    <div class="td-sent">${r.informed?`Parent informed on ${esc(fmtD(fromIso(r.informed)))}${r.informedBy?' by '+esc(r.informedBy):''}.`:'Not sent yet. Once you press “Mark as sent”, the recommendation shows “Parent informed on” with today’s date, so the family isn’t messaged twice.'}</div>
    ${S.msg?`<div class="td-msg" style="margin-top:10px">${esc(S.msg)}</div>`:''}</div>
    <div><div class="td-mhd"><div class="td-sgm"><button type="button" data-pmv="edit" class="${P.view==='edit'?'on':''}">Edit</button><button type="button" data-pmv="final" class="${P.view==='final'?'on':''}">Final view</button></div><button type="button" class="td-lk" data-pmx>Close</button></div>
    ${P.view==='edit'?`<div class="td-tb"><button type="button" data-pmu${P.h>0?'':' disabled'}>${ic('undo')}Undo</button><button type="button" data-pmr${P.h<P.hist.length-1?'':' disabled'}>${ic('redo')}Redo</button><span class="td-sp"></span><button type="button" class="rs" data-pmreset${edited?'':' disabled'}>${ic('reset')}Reset to the recommended template</button></div>
      <textarea class="td-edt" id="pmta">${esc(pmCur(P))}</textarea><div class="td-note">${edited?'Edited. Reset brings back the recommended template, and Undo can bring your edits back after a reset, so nothing is lost.':'Type to edit. Words between asterisks show in bold on WhatsApp.'}</div>
      <div class="td-bts" style="grid-template-columns:1fr"><button type="button" class="p" data-pmv="final">See the final message</button></div>`
    :`<div class="td-wa"><div class="td-wt"><i></i><div><b>${esc(P.par?first(r.name)+'’s parent':r.name)}</b><small>${ph?'+91 '+esc(phs):''}</small></div></div><div class="td-wb">${wa(pmCur(P))}<span class="t">now</span></div></div>
      <div class="td-note">This is exactly what ${P.par?'the parent':'the learner'} will see. To change anything, go back to Edit.</div>
      <div class="td-bts"><button type="button" class="p" data-pmcp>${P.copied?'Copied':'Copy message'}</button><button type="button" class="g" data-pmsent${r.informed||S.busy?' disabled':''}>${r.informed?'Marked as sent':'Mark as sent'}</button></div>`}</div></div>`;
}
document.addEventListener('click',async e=>{
  const P=S.pm;if(!P||!e.target.closest('#td-pm'))return;const t=e.target;
  if(t.id==='td-pm'||t.closest('[data-pmx]')){S.pm=null;S.msg='';pmDraw();return;}
  const v=t.closest('[data-pmv]');if(v){P.view=v.dataset.pmv;pmDraw();return;}
  const pr=t.closest('[data-pmpar]');if(pr){P.par=pr.dataset.pmpar==='1';pmRegen();return;}
  if(t.closest('[data-pmu]')){if(P.h>0)P.h--;pmDraw();return;}
  if(t.closest('[data-pmr]')){if(P.h<P.hist.length-1)P.h++;pmDraw();return;}
  if(t.closest('[data-pmreset]')){pmPush(P,P.base);pmDraw();return;}
  if(t.closest('[data-pmcp]')){try{await navigator.clipboard.writeText(pmCur(P));P.copied=true;}catch(err){S.msg='Copying didn’t work here. Select the text in Edit and copy it.';}pmDraw();return;}
  if(t.closest('[data-pmsent]')&&!P.r.informed){const j=await act('recInformed',{id:P.r.id});if(j){P.r=(J().recs||[]).find(x=>x.id===P.r.id)||P.r;S.msg='';}pmDraw();render();return;}
});
document.addEventListener('change',e=>{const P=S.pm;if(!P)return;if(e.target.matches('[data-pmwhy]')){P.why=e.target.checked;pmRegen();}});
let pmT=null;
document.addEventListener('input',e=>{const P=S.pm;if(!P||e.target.id!=='pmta')return;clearTimeout(pmT);const val=e.target.value;
  // typing is one undo step per pause
  if(P.typing){P.hist[P.h]=val;}else{pmPush(P,val);P.typing=true;}
  pmT=setTimeout(()=>{P.typing=false;const pos=e.target.selectionStart;pmDraw();const ta=document.getElementById('pmta');if(ta){ta.focus();ta.setSelectionRange(pos,pos);}},700);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&S.pm){S.pm=null;pmDraw();}else if(e.key==='Escape'&&S.tw){S.tw=null;twDraw();}});

/* ══ Make a task (from the action plan or a request) ══ */
function twDraw(){
  let bg=document.getElementById('td-tw');const W=S.tw;
  if(!W){if(bg)bg.remove();return;}
  if(!bg){bg=document.createElement('div');bg.id='td-tw';bg.className='td-bg td';document.body.appendChild(bg);}
  const staff=(J().staff||[]).filter(s=>s.email),d=W.d,x=W.x;
  const cm=staff.find(s=>s.centre===d.centre&&/centre manager|centre head/i.test(s.role||''))||staff.find(s=>s.centre===d.centre);
  bg.innerHTML=`<div class="td-bx sm" role="dialog" aria-modal="true" aria-label="Make a task"><h2>Make a task</h2><div class="td-s">From the discussion with ${esc(d.teacher)} on ${esc(MIN_ISO(d.date))}.</div>
    <div class="td-f"><label for="twt">Task</label><input class="td-in" id="twt" value="${esc(x.text)}"></div>
    <div class="td-f"><label for="twd">Details</label><textarea id="twd">${esc(x.text+'\n\n'+(W.kind==='req'?'Requested by ':'From the action plan agreed with ')+d.teacher+' ('+d.centre+') on '+MIN_ISO(d.date)+'.')}</textarea></div>
    <div class="td-two" style="gap:12px"><div class="td-f"><label for="two">For</label><select id="two">${staff.map(s=>`<option value="${esc(s.email)}"${cm&&cm.email===s.email?' selected':''}>${esc(s.name)} · ${esc(s.role)}${s.centre?', '+esc(s.centre):''}</option>`).join('')}</select></div>
      <div class="td-f"><label for="twdue">Due</label><input class="td-in" type="date" id="twdue" min="${iso(TODAY)}" value="${esc(x.due||'')}"></div></div>
    <div class="td-note">The task goes on the Goals page under Tasks. When it’s marked done there, this discussion shows it too.</div>
    <div class="td-wf"><span class="td-msg" id="twm">${esc(W.err||'')}</span><button type="button" class="td-btn gh" data-twx>Cancel</button><button type="button" class="td-btn" data-twgo="1">Save and email now</button><button type="button" class="td-btn" data-twgo="0">Save task</button></div></div>`;
}
document.addEventListener('click',async e=>{
  const W=S.tw;if(!W||!e.target.closest('#td-tw'))return;const t=e.target;
  if(t.id==='td-tw'||t.closest('[data-twx]')){S.tw=null;twDraw();return;}
  const g=t.closest('[data-twgo]');if(!g)return;
  const title=document.getElementById('twt').value.trim();if(!title){W.err='Give the task a title.';twDraw();return;}
  const body={id:W.d.id,kind:W.kind,item:W.x.id,task:{title,desc:document.getElementById('twd').value,owner:{email:document.getElementById('two').value},centre:W.d.centre,due:document.getElementById('twdue').value,emailNow:g.dataset.twgo==='1'}};
  g.disabled=true;const j=await act('tdiscTask',body);
  if(j){S.tw=null;S.draft=null;twDraw();render();}else{W.err=S.msg;S.msg='';twDraw();}
});

/* ── Events ── */
document.addEventListener('click',async e=>{
  if(Q!=='disc'&&Q!=='rec')return;
  if(e.target.closest('#td-pm,#td-tw'))return;
  const t=e.target;
  const c=t.closest('[data-tdcen]');if(c){S.cen=c.dataset.tdcen;S.all=true;S.sel=null;S.draft=null;S.add=null;S.msg='';syncTeacher();render();return;}
  if(t.closest('[data-tdnew]')){newDraft();S.openDates=false;render();return;}
  if(t.closest('[data-tddates]')){S.openDates=!S.openDates;render();return;}
  const pk=t.closest('[data-tdpick]');if(pk){S.sel=pk.dataset.tdpick;S.draft=null;S.add=null;S.msg='';render();return;}
  if(t.closest('[data-tdinfo]')){S.info=!S.info;render();return;}
  const dn=t.closest('[data-tddone]');if(dn){const [id,item,v]=dn.dataset.tddone.split('|');await act('tdiscDone',{id,item,done:v==='1'});render();return;}
  const ad=t.closest('[data-tdadd]');if(ad&&S.draft){S.draft[ad.dataset.tdadd].push(ad.dataset.tdadd==='plan'?{id:'',text:'',who:'',due:''}:{id:'',text:'',fn:''});render();return;}
  const rm=t.closest('[data-tdrm]');if(rm&&S.draft){const [k,i]=rm.dataset.tdrm.split('|');S.draft[k].splice(+i,1);render();return;}
  const tk=t.closest('[data-tdtask]');if(tk){const [kind,id]=tk.dataset.tdtask.split('|');const d=discsOf(ME.name).find(x=>x.id===S.sel);if(!d)return;
    const x=(kind==='req'?d.reqs:d.plan).find(y=>y.id===id);if(!x)return;S.tw={d,kind,x};twDraw();return;}
  if(t.closest('[data-tdsave]')&&S.draft){
    const d=S.draft;
    if(![d.notes,d.conduct.att,d.conduct.dem,d.conduct.fb,d.batch.size,d.batch.merge].some(v=>String(v||'').trim())&&!d.plan.some(x=>x.text.trim())&&!d.reqs.some(x=>x.text.trim())){S.msg='Write something before saving.';render();return;}
    const body=Object.assign({},d,{teacher:ME.name});if(!d.id)body.snap=metrics(ME.name);
    const j=await act('tdiscSave',{disc:body});
    if(j){S.sel=j.saved||S.sel;S.draft=null;S.msg='Saved.';}render();return;}
  // learners
  const al=t.closest('[data-tdaddl]');if(al){S.add={where:'disc',list:al.dataset.tdaddl,q:'',pick:null,why:''};S.msg='';render();const i=document.getElementById('tdq');if(i)i.focus();return;}
  if(t.closest('[data-tdaddx]')){S.add=null;S.msg='';render();return;}
  const ls=t.closest('[data-tdlist]');if(ls&&S.add){S.add.list=ls.dataset.tdlist;keepWhy();render();return;}
  const sg=t.closest('[data-tdsg]');if(sg&&S.add){const q=tn(S.add.q),L=learners(ME.name).filter(x=>tn(x.name).includes(q)||tn(x.sid).includes(q)).slice(0,8);S.add.pick=L[+sg.dataset.tdsg]||null;keepWhy();render();return;}
  if(t.closest('[data-tdunpick]')&&S.add){S.add.pick=null;S.add.q='';keepWhy();render();const i=document.getElementById('tdq');if(i)i.focus();return;}
  if(t.closest('[data-tdaddgo]')&&S.add&&S.add.pick){keepWhy();const A=S.add,p=A.pick,cd=Q==='disc'?cur():null;
    const j=await act('recSave',{rec:Object.assign({},p,{list:A.list,why:A.why,teacher:ME.name,disc:cd&&cd.id?cd.id:''})});
    if(j){S.msg='';S.add=Q==='rec'?{where:'rec',list:A.list,q:'',pick:null,why:''}:null;}render();return;}
  const rr=t.closest('[data-tdrmrec]');if(rr){const r=(J().recs||[]).find(x=>x.id===rr.dataset.tdrmrec);rr.textContent='Removing…';await act('recRemove',{id:rr.dataset.tdrmrec});if(r)S.msg='';render();return;}
  const pm=t.closest('[data-tdpm]');if(pm){S.msg='';pmOpen(pm.dataset.tdpm);return;}
});
function keepWhy(){const w=document.getElementById('tdwhy');if(w&&S.add)S.add.why=w.value;}
document.addEventListener('change',e=>{
  if(Q!=='disc'&&Q!=='rec')return;const t=e.target;
  if(t.id==='tdt'){if(t.value==='__all'){S.all=true;}else{S.all=false;const x=TEACH.find(y=>y.name===t.value);if(x){ME=x;store('artium_tc_as',x.name);}}S.sel=null;S.draft=null;S.add=null;S.msg='';render();return;}
  if(t.id==='tddate'&&S.draft){S.draft.date=t.value||S.draft.date;}
});
document.addEventListener('input',e=>{
  if(Q!=='disc'&&Q!=='rec')return;const t=e.target;
  if(t.id==='tdq'&&S.add){S.add.q=t.value;const q=tn(t.value),L=learners(ME.name),hits=q?L.filter(x=>tn(x.name).includes(q)||tn(x.sid).includes(q)).slice(0,8):[];
    document.getElementById('tdsug').innerHTML=sugHtml(hits,q,new Map(recsOf(ME.name).map(r=>[r.sid,r])));return;}
  if(t.id==='tdwhy'&&S.add){S.add.why=t.value;return;}
  if(!S.draft)return;
  if(t.dataset.tdf){const [a,b]=t.dataset.tdf.split('.');if(b)S.draft[a][b]=t.value;else S.draft[a]=t.value;S.msg='';return;}
  if(t.dataset.tdp){const [i,k]=t.dataset.tdp.split('.');S.draft.plan[+i][k]=t.value;return;}
  if(t.dataset.tdq){const [i,k]=t.dataset.tdq.split('.');S.draft.reqs[+i][k]=t.value;return;}
});

function render(){const out=document.getElementById('out');if(!out)return;
  if(ERR&&!ME){out.innerHTML=`<section class="sec"><div class="empty">${esc(ERR)}</div></section>`;return;}
  if(!loaded||!ME||!S.j){out.innerHTML=`<section class="sec"><div class="empty">${esc(S.err||ERR||'Loading…')}</div></section>`;return;}
  const sy=window.scrollY;out.classList.add('td');
  if(Q==='disc')renderDisc(out);else renderRec(out);
  window.scrollTo(0,sy);}
if(['disc','rec'].some(canSub))load();
// for Teachers → Active Learners: each learner's list, and recommending several learners at once
const recOf=sid=>(S.j&&S.j.recs||[]).find(r=>r.sid===sid)||null;
const canRec=()=>!!S.j&&(!PICK||!!S.j.canEdit);
async function saveMany(sids,list,why){
  const want=new Set(sids),items=learners(ME.name).filter(x=>want.has(x.sid)&&!recOf(x.sid));
  if(!items.length)return{n:0};
  try{const j=await ArtiumAuth.call('recSaveMany',{items,list,why:String(why||'').slice(0,400),teacher:ME.name});if(j&&j.error)throw new Error(j.error);if(j&&j.recs)S.j=j;return{n:j&&j.saved!=null?j.saved:items.length};}
  catch(e){return{err:/not-allowed/.test(e.message)?'You can’t recommend these learners.':/unknown|bad-request/i.test(e.message)?'This needs the latest Code.gs. Paste it into the data service and deploy it.':e.message};}
}
window.TD={load,LISTS,recOf,canRec,saveMany,ic,render:()=>{if(typeof Q!=='undefined'&&(Q==='disc'||Q==='rec'))render();},needs:()=>!S.j&&!S.loading};
})();
