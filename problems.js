/* Goals page → Problem statements.
   The problems we must solve, each with a priority from P0 (most urgent) to P4. Everyone with the Goals page reads them; the editors write them.
   Loaded by goals.html after its own script: it adds a third view to the Goals / Tasks switch (KIND === 'problems'). */
(function(){
const css=`
body.psmode{background:#FBF8FF}
body.psmode .page{position:relative;z-index:1}
.psclouds{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;display:none}
body.psmode .psclouds{display:block}
.psclouds i{position:absolute;border-radius:50%;filter:blur(70px)}
.psclouds .k1{width:640px;height:640px;left:-160px;top:-300px;background:#F1B6FA;opacity:.7}
.psclouds .k2{width:600px;height:600px;right:-140px;top:-240px;background:#9BB6FF;opacity:.6}
.psclouds .k3{width:480px;height:480px;right:28%;top:60px;background:#FFC9B0;opacity:.45}
body.psmode .page-header::before{display:none}
body.psmode .page-header{align-items:flex-start}
body.psmode .page-header .subtitle{display:block}
body.psmode .page-header .updated{color:#6a6488}
body.psmode .page-header .eyebrow{display:inline-flex!important;align-items:center;gap:10px;background:rgba(255,255,255,.75);border-radius:999px;padding:9px 16px 9px 14px;font:700 12.5px var(--psf);letter-spacing:.14em;color:#4a4466;box-shadow:0 10px 30px -18px rgba(65,1,247,.5);margin-bottom:0}
body.psmode .page-header .eyebrow::before{content:"";width:8px;height:8px;border-radius:50%;background:#3DDC97}
body.psmode .page-header h1{font:800 64px/1 var(--psf);letter-spacing:-2.4px;color:#01073C;margin-top:22px;background:none;-webkit-text-fill-color:#01073C;padding-bottom:0}
body.psmode .page-header h1 em{font-style:normal;-webkit-text-fill-color:transparent;background:linear-gradient(90deg,#4101F7 0%,#DD30B1 60%,#F5906F 100%);-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:3px}
body.psmode .page-header .subtitle{font:500 18px var(--psf);color:#4a4466;margin-top:12px}
body.psmode #newgoal{height:50px!important;padding:0 22px!important;border:0;border-radius:999px;background:linear-gradient(135deg,#4101F7,#DD30B1);font:700 14.5px var(--psf);box-shadow:0 14px 28px -12px rgba(102,1,253,.7)}
body.psmode .kind{margin-top:8px;background:rgba(239,234,249,.85);border:0;border-radius:22px;padding:6px;box-shadow:none}
body.psmode .kind button{font:700 15px var(--psf);color:#01073C;border-radius:17px;padding:10px 22px 12px;position:relative}
body.psmode .kind button small{font:700 9.5px var(--psf);letter-spacing:.14em;color:#6a6488}
body.psmode .kind button[aria-pressed="true"]{background:#fff;color:#01073C;box-shadow:0 14px 30px -18px rgba(201,80,42,.55)}
body.psmode .kind button[aria-pressed="true"] small{color:#A8431E}
body.psmode .kind button[aria-pressed="true"]::after{content:"";position:absolute;left:18px;right:18px;bottom:0;height:3px;border-radius:3px 3px 0 0;background:linear-gradient(90deg,#C9502A,#F5906F)}
#psv{--psf:Onest,system-ui,sans-serif;--ink:#01073C;--ink2:#4a4466;--ink3:#6a6488;--ink4:#8a83a6;--v:#4101F7;--sh:0 2px 4px rgba(1,7,60,.04),0 34px 60px -36px rgba(65,1,247,.45);font-family:var(--psf);color:var(--ink2)}
:root{--psf:Onest,system-ui,sans-serif}
#psv .ctl{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:4px 0 26px}
#psv .pspill{display:flex;align-items:center;gap:6px;background:#fff;border-radius:999px;padding:5px 5px 5px 16px;box-shadow:0 0 0 1.5px #E6DEFB,0 12px 26px -18px rgba(65,1,247,.5);font:600 13px var(--psf);color:var(--ink3);flex-wrap:wrap}
#psv .pspill button{border:0;background:none;padding:8px 14px;border-radius:999px;color:var(--ink);font:600 13px var(--psf);cursor:pointer}
#psv .pspill button[aria-pressed="true"]{background:#F1EAFE;color:var(--v);font-weight:700}
.ppb{display:inline-flex;align-items:center;gap:8px;border-radius:999px;padding:6px 14px 6px 6px;font:700 13px var(--psf);white-space:nowrap}
.ppb b{display:grid;place-items:center;height:26px;min-width:38px;padding:0 8px;border-radius:999px;font:800 13px var(--psf);color:#fff}
.ppb.p0{background:#2B0256;color:#fff}.ppb.p0 b{background:linear-gradient(135deg,#4101F7,#DD30B1)}
.ppb.p1{background:#EDE5FF;color:#3A0FB8}.ppb.p1 b{background:#4101F7}
.ppb.p2{background:#F1EAFE;color:#5B3FC0}.ppb.p2 b{background:#8F6BF8}
.ppb.p3{background:#F4F1FB;color:#6a6488}.ppb.p3 b{background:#C3B2F7}
.ppb.p4{background:#F6F5F8;color:#7a7196}.ppb.p4 b{background:#D9D4E4;color:#4a4466}
.pst{display:inline-flex;align-items:center;gap:7px;border-radius:999px;padding:7px 13px;font:600 12.5px var(--psf);background:rgba(255,255,255,.85);color:#4a4466;box-shadow:0 0 0 1.5px #E6DEFB;white-space:nowrap}
.pst i{width:8px;height:8px;border-radius:50%;background:#2F4DB8}.pst.prog i{background:#DD30B1}.pst.solved i{background:#1F9D63}.pst.parked i{background:#A9A3BA}
.ptg{display:inline-flex;align-items:center;padding:6px 12px;border-radius:999px;background:#EEE8FE;color:#4101F7;font:700 12.5px var(--psf)}
#psv .tags{display:flex;gap:7px;flex-wrap:wrap}
#psv .lane{display:flex;align-items:center;gap:14px;margin:6px 4px 16px}
#psv .lane>span.n{font:600 14px var(--psf);color:var(--ink3)}
#psv .lane h2{font:800 22px var(--psf);letter-spacing:-.5px;color:var(--ink)}
#psv .big2{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:34px}
#psv .grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-bottom:34px}
#psv .pc{border-radius:30px;background:rgba(255,255,255,.92);box-shadow:var(--sh);padding:28px 32px 26px;display:flex;flex-direction:column;gap:18px;cursor:pointer;text-align:left;border:0;font:inherit;transition:transform .15s}
#psv .pc:hover,#psv .sc:hover{transform:translateY(-2px)}
#psv .pc .row,#psv .sc .row{display:flex;gap:8px;align-items:center}#psv .row .sp{flex:1}
#psv .pc .loc{font:600 13px var(--psf);color:var(--ink3)}
#psv .pc h3{font:800 31px/1.12 var(--psf);letter-spacing:-1px;color:var(--ink)}
#psv .stat{display:flex;align-items:center;gap:16px}
#psv .stat b{font:800 58px/1 var(--psf);letter-spacing:-2px;background:linear-gradient(90deg,#4101F7 0%,#DD30B1 60%,#F5906F 100%);-webkit-background-clip:text;background-clip:text;color:transparent;flex:none}
#psv .stat span{font:500 16px/1.4 var(--psf);color:var(--ink2)}
#psv .risk{padding:14px 18px;border-radius:16px;background:#FFF4EE;box-shadow:inset 3px 0 0 #E0673A;margin-top:auto}
#psv .risk small{display:block;font:800 10.5px var(--psf);letter-spacing:.16em;text-transform:uppercase;color:#B4532C;margin-bottom:3px}
#psv .risk p{font:600 15px/1.45 var(--psf);color:var(--ink)}
#psv .sc{border-radius:24px;background:rgba(255,255,255,.88);box-shadow:var(--sh);padding:22px 24px;display:flex;flex-direction:column;gap:10px;cursor:pointer;text-align:left;border:0;font:inherit;transition:transform .15s}
#psv .sc h4{font:700 19px/1.25 var(--psf);letter-spacing:-.4px;color:var(--ink);margin-top:4px}
#psv .sc p{font:500 14px/1.45 var(--psf);color:var(--ink3)}
#psv .sc p b{color:var(--v);font-weight:800}
#psv .sc .rk{font:600 13px/1.4 var(--psf);color:var(--ink);background:#FFF4EE;border-radius:12px;padding:10px 12px;box-shadow:inset 3px 0 0 #E0673A;margin-top:auto}
#psv .sc .rk b{color:#B4532C;font-weight:800;letter-spacing:.06em;font-size:10.5px;text-transform:uppercase;margin-right:6px}
#psv .empty{border-radius:24px;background:rgba(255,255,255,.8);padding:40px;text-align:center;font:500 16px/1.6 var(--psf);color:var(--ink3);box-shadow:var(--sh)}
/* one problem, opened: a document read from top to bottom */
#psv .back{display:inline-flex;align-items:center;gap:8px;font:700 14px var(--psf);color:var(--v);margin-bottom:20px;border:0;background:none;cursor:pointer;padding:0}
#psv .dtop{width:min(900px,100%);margin:0 auto;display:flex;justify-content:space-between;align-items:center}
#psv .dtop .acts{display:flex;gap:8px}
#psv .bt{height:42px;padding:0 18px;border-radius:12px;border:1.5px solid #E2DAF5;background:#fff;font:700 14px var(--psf);color:var(--ink2);cursor:pointer;display:inline-flex;align-items:center;gap:7px}
#psv .doc{width:min(900px,100%);margin:0 auto;border-radius:32px;background:rgba(255,255,255,.94);box-shadow:var(--sh);padding:52px 64px 48px}
#psv .doc .meta{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
#psv .doc .meta .tx{font:600 13.5px var(--psf);color:var(--ink3)}
#psv .doc h1{font:800 48px/1.06 var(--psf);letter-spacing:-1.8px;color:var(--ink);margin-top:20px}
#psv .part{padding-top:34px;margin-top:34px;border-top:1.5px solid #F1ECFB}
#psv .part h3{display:flex;align-items:center;gap:12px;font:800 22px var(--psf);letter-spacing:-.5px;color:var(--ink);margin-bottom:14px}
#psv .part h3 i{display:grid;place-items:center;width:30px;height:30px;border-radius:10px;background:#F1EAFE;font:800 13px var(--psf);font-style:normal;color:var(--v)}
#psv .part.ifp h3 i{background:#FFE6DA;color:#B4532C}
#psv .part p,#psv .part li{font:400 17px/1.65 var(--psf);color:var(--ink2)}
#psv .part .none{font:500 15px var(--psf);color:var(--ink4);font-style:italic}
#psv .fig{display:flex;align-items:baseline;gap:14px}
#psv .fig b{font:800 44px/1 var(--psf);letter-spacing:-1.4px;color:var(--v);flex:none}
#psv .fig span{font:500 17px/1.5 var(--psf);color:var(--ink2)}
#psv .steps{list-style:none;counter-reset:s;position:relative}
#psv .steps li{counter-increment:s;position:relative;padding:0 0 12px 40px}
#psv .steps li::before{content:counter(s);position:absolute;left:0;top:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:inset 0 0 0 1.5px #CDBDF7;display:grid;place-items:center;font:700 12px var(--psf);color:var(--v)}
#psv .steps li:not(:last-child)::after{content:"";position:absolute;left:11.5px;top:30px;bottom:2px;width:1.5px;background:#E6DEFB}
#psv .steps li:last-child{color:var(--ink);font-weight:600}
#psv .persons{display:flex;flex-direction:column;gap:10px}
#psv .persons div{display:flex;gap:14px;align-items:baseline}
#psv .persons b{flex:none;width:150px;font:700 16px var(--psf);color:var(--ink)}
#psv .ifn{border-radius:18px;background:#FFF4EE;padding:20px 24px;box-shadow:inset 4px 0 0 #E0673A}
#psv .ifn p.lead{font:700 19px/1.5 var(--psf);color:var(--ink)}
#psv .ifn ul{list-style:none;margin-top:10px}
#psv .ifn li{position:relative;padding-left:22px;font:500 16.5px/1.6 var(--psf)}
#psv .ifn li::before{content:"";position:absolute;left:2px;top:11px;width:8px;height:8px;border-radius:2px;background:#E0673A}
#psv .areas2{display:flex;flex-direction:column;gap:12px}
#psv .areas2>div{display:flex;gap:14px;align-items:baseline}
#psv .areas2 .ptg{flex:none;min-width:160px;justify-content:center}
#psv .areas2 span.nt{font:400 16.5px/1.55 var(--psf);color:var(--ink2)}
#psv .hist2{margin-top:38px;padding-top:18px;border-top:1.5px solid #F1ECFB;font:500 13.5px/1.6 var(--psf);color:var(--ink4)}
#psv .hist2 b{color:var(--ink3)}
/* the dialog for writing a problem statement */
.psov{position:fixed;inset:0;z-index:80;background:rgba(1,7,60,.38);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);overflow-y:auto;padding:40px 16px}
.psdlg{--ink:#01073C;--ink2:#4a4466;--ink3:#6a6488;--ink4:#8a83a6;--v:#4101F7;font-family:var(--psf);width:min(860px,100%);margin:0 auto;border-radius:30px;background:#fff;box-shadow:0 40px 90px -30px rgba(1,7,60,.55);overflow:hidden}
.psdlg .dh{padding:32px 44px 22px;border-bottom:1.5px solid #F1ECFB}
.psdlg .dh h2{font:800 30px var(--psf);letter-spacing:-1px;color:var(--ink)}
.psdlg .dh p{font:500 14.5px/1.5 var(--psf);color:var(--ink3);margin-top:6px}
.psdlg .db{padding:6px 44px 10px}
.psdlg .f{padding:24px 0;border-bottom:1.5px solid #F4F0FC}.psdlg .f:last-child{border-bottom:0}
.psdlg .f h3{display:flex;align-items:center;gap:12px;font:800 18px var(--psf);letter-spacing:-.3px;color:var(--ink)}
.psdlg .f h3 i{display:grid;place-items:center;width:28px;height:28px;border-radius:9px;background:#F1EAFE;font:800 12.5px var(--psf);font-style:normal;color:var(--v)}
.psdlg .f.ifp h3 i{background:#FFE6DA;color:#B4532C}
.psdlg .hint{font:500 13.5px/1.5 var(--psf);color:var(--ink4);margin:6px 0 12px 40px}
.psdlg .hint.u{margin:8px 0 0}
.psdlg input,.psdlg textarea{width:100%;height:44px;border:1.5px solid #E2DAF5;border-radius:13px;padding:0 15px;font:500 15.5px var(--psf);color:var(--ink);background:#FDFCFF;outline:none}
.psdlg textarea{height:auto;min-height:74px;padding:12px 15px;line-height:1.5;resize:vertical}
.psdlg input:focus,.psdlg textarea:focus{border-color:var(--v);box-shadow:0 0 0 4px rgba(65,1,247,.1);background:#fff}
.psdlg input::placeholder,.psdlg textarea::placeholder{color:#B3ACCB}
.psdlg input.big{height:56px;font:700 20px var(--psf);letter-spacing:-.3px}
.psdlg input.figi{font:800 20px var(--psf);color:var(--v)}
.psdlg .lbl{font:700 13px var(--psf);color:var(--ink2);margin-bottom:8px}.psdlg .lbl em{font-style:normal;font-weight:500;color:var(--ink4)}
.psdlg .r2{display:grid;grid-template-columns:150px 1fr;gap:12px}
.psdlg .r3{display:grid;grid-template-columns:1fr 1fr;gap:22px}
.psdlg .seg2{display:flex;gap:6px;flex-wrap:wrap}
.psdlg .seg2 button{display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 14px;border-radius:11px;border:1.5px solid #E6DEFB;font:600 13.5px var(--psf);color:var(--ink2);background:#fff;cursor:pointer}
.psdlg .seg2 button[aria-pressed="true"]{border-color:var(--v);background:#F4EEFF;color:var(--v)}
.psdlg .seg2 button b{font:800 12px var(--psf)}
.psdlg .lst{display:flex;flex-direction:column;gap:8px}
.psdlg .lst>div{display:flex;gap:10px;align-items:center}
.psdlg .lst .n{flex:none;width:24px;height:24px;border-radius:50%;box-shadow:inset 0 0 0 1.5px #CDBDF7;display:grid;place-items:center;font:700 12px var(--psf);color:var(--v)}
.psdlg .lst .n.c{box-shadow:none;background:#FFE6DA;color:#B4532C;border-radius:6px;width:20px;height:20px}
.psdlg .lst input{height:42px}
.psdlg .x{flex:none;border:0;background:none;color:#B9B1CF;font:600 16px var(--psf);width:24px;cursor:pointer}
.psdlg .add{display:inline-flex;margin-top:10px;border:0;background:none;padding:0;font:700 13.5px var(--psf);color:var(--v);cursor:pointer}
.psdlg .who2{display:grid;grid-template-columns:170px 1fr 24px;gap:10px;align-items:center;margin-bottom:8px}
.psdlg .who2 input{height:42px}
.psdlg .tagp{display:flex;flex-wrap:wrap;gap:7px}
.psdlg .tagp button{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 13px;border-radius:999px;border:1.5px solid #E6DEFB;font:600 13px var(--psf);color:var(--ink2);background:#fff;cursor:pointer}
.psdlg .tagp button[aria-pressed="true"]{background:#F1EAFE;border-color:#F1EAFE;color:var(--v)}
.psdlg .tagp button[aria-pressed="true"]::before{content:"✓";font-weight:800}
.psdlg .anotes{margin-top:14px;display:flex;flex-direction:column;gap:8px}
.psdlg .anotes>div{display:grid;grid-template-columns:170px 1fr;gap:10px;align-items:center}
.psdlg .anotes .ptg{justify-content:center}
.psdlg .anotes input{height:42px}
.psdlg .df{display:flex;align-items:center;gap:10px;padding:18px 44px;border-top:1.5px solid #F1ECFB;background:#FCFAFF;position:sticky;bottom:0}
.psdlg .df .msg{flex:1;font:500 13.5px/1.4 var(--psf);color:var(--ink4)}.psdlg .df .msg.err{color:#B42318}
.psdlg .bt{height:46px;padding:0 22px;border-radius:13px;border:1.5px solid #E2DAF5;background:#fff;font:700 14.5px var(--psf);color:var(--ink2);cursor:pointer}
.psdlg .bt.pri{border:0;background:linear-gradient(135deg,#4101F7,#DD30B1);color:#fff;box-shadow:0 12px 24px -12px rgba(102,1,253,.7)}
.psdlg .bt:disabled{opacity:.6;cursor:default}
@media (max-width:1100px){#psv .grid3{grid-template-columns:1fr 1fr}}
@media (max-width:820px){#psv .big2,#psv .grid3{grid-template-columns:1fr}#psv .doc{padding:32px 22px}#psv .doc h1{font-size:34px}body.psmode .page-header h1{font-size:44px}
  .psdlg .dh,.psdlg .db,.psdlg .df{padding-left:20px;padding-right:20px}.psdlg .r3,.psdlg .r2{grid-template-columns:1fr}.psdlg .who2,.psdlg .anotes>div{grid-template-columns:1fr}.psdlg .hint{margin-left:0}#psv .persons div,#psv .areas2>div{flex-direction:column;gap:4px}}
`;
document.head.insertAdjacentHTML('beforeend','<link href="https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700;800&display=swap" rel="stylesheet"><style>'+css+'</style>');
document.body.insertAdjacentHTML('afterbegin','<div class="psclouds" aria-hidden="true"><i class="k1"></i><i class="k2"></i><i class="k3"></i></div>');

const PN=['Most urgent','High','Medium','Low','Lowest'];
const ST={open:'Open',prog:'In progress',solved:'Solved',parked:'Parked'};
const AREAS0=['Revenue','Academics','Learner Experience','Finance','Hiring','Marketing','Operations','People Management','Product / Tech','Social Media','Design & Content','Teacher Experience'];
const e=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dot=t=>{t=String(t||'').trim();return !t||/[.!?…"”)]$/.test(t)?t:t+'.';};   // every sentence ends with a full stop
const fmtD=s=>{const d=new Date(s);return isNaN(d)?'':d.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});};
let PS=null,PCAN=false,PCENTRES=['Alwarpet','Thoraipakkam','Borewell Road'],PAREAS=AREAS0,POPEN=null,PSORT='p',PSHOW='live',PLOADING=false,PERR='';
try{PSORT=localStorage.getItem('artium_ps_sort')||'p';PSHOW=localStorage.getItem('artium_ps_show')||'live';}catch(x){}
const view=document.createElement('div');view.id='psv';view.hidden=true;
document.getElementById('tasksv').insertAdjacentElement('afterend',view);
// the Goals / Tasks switch gets a third button
document.getElementById('kind').insertAdjacentHTML('beforeend','<button type="button" data-k="problems" aria-pressed="false">Problem statements<small id="pscount">What we must solve</small></button>');
try{if(localStorage.getItem('artium_goals_kind')==='problems')KIND='problems';}catch(x){}

const H=document.querySelector('.page-header'),EB=H.querySelector('.eyebrow'),H1=H.querySelector('h1');
const was={eb:EB.textContent,h1:H1.innerHTML};
const prevRender=render;
render=function(){
  prevRender();
  const on=KIND==='problems';
  document.body.classList.toggle('psmode',on);
  view.hidden=!on;
  if(!on){EB.textContent=was.eb;H1.innerHTML=was.h1;return;}
  ['#fbox','.bar','#chips','.vbar','#t','#det','#tasksv'].forEach(q=>{const el=document.querySelector(q);if(el)el.hidden=true;});
  EB.textContent='Planner · Goals';H1.innerHTML='Problem <em>statements.</em>';
  document.getElementById('subtitle').textContent='What we must solve, in order of how urgent it is.';
  const nb=document.getElementById('newgoal');nb.hidden=!PCAN;nb.lastChild.textContent='New problem statement';
  if(!PS&&!PLOADING&&!PERR)loadPS();
  drawPS();
};
async function loadPS(){
  PLOADING=true;PERR='';
  try{const j=await ArtiumAuth.call('problems',{});take(j);}catch(err){PERR=err.message;}
  PLOADING=false;if(KIND==='problems')render();
}
function take(j){PS=j.problems||[];PCAN=!!j.canEdit;PCENTRES=j.centres||PCENTRES;PAREAS=j.areas||PAREAS;
  const n=PS.filter(p=>p.status==='open'||p.status==='prog').length,c=document.getElementById('pscount');if(c)c.textContent=n?n+' open':'What we must solve';}
// the site's refresh button reloads these too
const prevLoad=load;load=async function(keep){await prevLoad(keep);if(KIND==='problems'){PS=null;await loadPS();}};window.load=load;

const where=p=>(p.centres&&p.centres.length?p.centres.join(', '):'All centres');
const shown=()=>(PS||[]).filter(p=>PSHOW==='all'?true:PSHOW==='live'?(p.status==='open'||p.status==='prog'):p.status===PSHOW).sort((a,b)=>a.p-b.p||String(b.upd).localeCompare(String(a.upd)));
const pbadge=p=>`<span class="ppb p${p}"><b>P${p}</b>${PN[p]}</span>`;
const stbadge=s=>`<span class="pst ${s}"><i></i>${ST[s]||ST.open}</span>`;
function bigCard(p){
  return`<button type="button" class="pc" data-ps="${e(p.id)}"><div class="row">${stbadge(p.status)}<span class="sp"></span><span class="loc">${e(where(p))}</span></div>
    <h3>${e(p.title)}</h3>
    ${p.fig?`<div class="stat"><b>${e(p.fig)}</b><span>${e(dot(p.what))}</span></div>`:p.what?`<div class="stat"><span style="font-size:17px">${e(dot(p.what))}</span></div>`:''}
    ${(p.areas||[]).length?`<div class="tags">${p.areas.map(a=>`<span class="ptg">${e(a.tag)}</span>`).join('')}</div>`:''}
    ${p.ifn?`<div class="risk"><small>If we don't solve it</small><p>${e(dot(p.ifn))}</p></div>`:''}</button>`;
}
function smallCard(p){
  return`<button type="button" class="sc" data-ps="${e(p.id)}"><div class="row">${pbadge(p.p)}<span class="sp"></span>${stbadge(p.status)}</div>
    <h4>${e(p.title)}</h4>${p.what||p.fig?`<p>${p.fig?`<b>${e(p.fig)}</b> `:''}${e(dot(p.what))}</p>`:''}
    ${p.ifn?`<div class="rk"><b>If not solved</b>${e(dot(p.ifn))}</div>`:''}</button>`;
}
function drawPS(){
  if(KIND!=='problems')return;
  if(POPEN){const p=(PS||[]).find(x=>x.id===POPEN);if(p){view.innerHTML=docHtml(p);return;}POPEN=null;}
  const seg=(k,cur,opts)=>opts.map(([v,l])=>`<button type="button" data-${k}="${v}" aria-pressed="${v===cur}">${l}</button>`).join('');
  let h=`<div class="ctl"><div class="pspill">Sort by${seg('psort',PSORT,[['p','Priority'],['area','Business area'],['centre','Centre']])}</div>
    <div class="pspill">Show${seg('pshow',PSHOW,[['live','Open and in progress'],['solved','Solved'],['parked','Parked'],['all','All']])}</div></div>`;
  if(PERR)h+=`<div class="empty">The problem statements could not be loaded (${e(PERR)}).</div>`;
  else if(!PS)h+=`<div class="empty">Loading the problem statements…</div>`;
  else{
    const L=shown();
    if(!L.length)h+=`<div class="empty">${PS.length?'No problem statements to show here.':'No problem statements yet.'+(PCAN?' Press "New problem statement" to write the first one.':'')}</div>`;
    else if(PSORT==='p'){
      [0,1,2,3,4].forEach(k=>{const g=L.filter(p=>p.p===k);if(!g.length)return;
        h+=`<div class="lane">${pbadge(k)}<span class="n">${g.length} problem${g.length>1?'s':''}</span></div>`
          +(k===0?`<div class="big2">${g.map(bigCard).join('')}</div>`:`<div class="grid3">${g.map(smallCard).join('')}</div>`);});
    }else{
      const groups=PSORT==='area'?PAREAS.map(a=>[a,L.filter(p=>(p.areas||[]).some(x=>x.tag===a))]).concat([['No business area',L.filter(p=>!(p.areas||[]).length)]])
        :[['All centres',L.filter(p=>!(p.centres||[]).length)]].concat(PCENTRES.map(c=>[c,L.filter(p=>(p.centres||[]).includes(c))]));
      groups.forEach(([n,g])=>{if(!g.length)return;h+=`<div class="lane"><h2>${e(n)}</h2><span class="n">${g.length} problem${g.length>1?'s':''}</span></div><div class="grid3">${g.map(smallCard).join('')}</div>`;});
    }
  }
  view.innerHTML=h;
}
function docHtml(p){
  const none='<p class="none">Not written yet.</p>';
  const loc=[where(p),p.courses||'All courses',p.teams].filter(Boolean).join(' · ');
  return`<div class="dtop"><button type="button" class="back" data-psback>← All problem statements</button>${PCAN?`<span class="acts"><button type="button" class="bt" data-psedit="${e(p.id)}">Edit</button><button type="button" class="bt" data-psdel="${e(p.id)}">Delete</button></span>`:''}</div>
  <div class="doc"><div class="meta">${pbadge(p.p)}${stbadge(p.status)}<span class="tx">${e(loc)}</span></div>
    <h1>${e(p.title)}</h1>
    <div class="part"><h3><i>1</i>What's happening</h3>${p.fig||p.what?`<div class="fig">${p.fig?`<b>${e(p.fig)}</b>`:''}<span>${e(dot(p.what))}</span></div>`:none}</div>
    <div class="part"><h3><i>2</i>Why it is a problem</h3>${(p.why||[]).length?`<ol class="steps">${p.why.map(x=>`<li>${e(dot(x))}</li>`).join('')}</ol>`:none}</div>
    <div class="part"><h3><i>3</i>For whom</h3>${(p.whom||[]).length?`<div class="persons">${p.whom.map(w=>`<div><b>${e(w.who)}</b><p>${e(dot(w.how))}</p></div>`).join('')}</div>`:none}</div>
    <div class="part ifp"><h3><i>4</i>If we don't solve it</h3>${p.ifn||(p.cons||[]).length?`<div class="ifn">${p.ifn?`<p class="lead">${e(dot(p.ifn))}</p>`:''}${(p.cons||[]).length?`<ul${p.ifn?'':' style="margin-top:0"'}>${p.cons.map(x=>`<li>${e(dot(x))}</li>`).join('')}</ul>`:''}</div>`:none}</div>
    <div class="part"><h3><i>5</i>Business areas impacted</h3>${(p.areas||[]).length?`<div class="areas2">${p.areas.map(a=>`<div><span class="ptg">${e(a.tag)}</span><span class="nt">${e(dot(a.note))}</span></div>`).join('')}</div>`:none}</div>
    ${(p.hist||[]).length?`<div class="hist2"><b>Priority history:</b> ${p.hist.map((x,i)=>`P${x.p} ${i?'from':'since'} ${fmtD(x.at)}, set by ${e(x.by)}`).join(' · ')}.</div>`:''}
  </div>`;
}
view.addEventListener('click',async ev=>{
  const t=ev.target;
  const s=t.closest('[data-psort]');if(s){PSORT=s.dataset.psort;try{localStorage.setItem('artium_ps_sort',PSORT);}catch(x){}drawPS();return;}
  const w=t.closest('[data-pshow]');if(w){PSHOW=w.dataset.pshow;try{localStorage.setItem('artium_ps_show',PSHOW);}catch(x){}drawPS();return;}
  const c=t.closest('[data-ps]');if(c){POPEN=c.dataset.ps;drawPS();window.scrollTo({top:0,behavior:'smooth'});return;}
  if(t.closest('[data-psback]')){POPEN=null;drawPS();return;}
  const ed=t.closest('[data-psedit]');if(ed){openForm((PS||[]).find(x=>x.id===ed.dataset.psedit));return;}
  const dl=t.closest('[data-psdel]');if(dl){const p=(PS||[]).find(x=>x.id===dl.dataset.psdel);if(!p||!confirm('Delete the problem statement "'+p.title+'"? This cannot be undone.'))return;
    dl.disabled=true;try{const j=await ArtiumAuth.call('deleteProblem',{id:p.id});if(j.error)throw new Error(j.error);take(j);POPEN=null;render();}catch(err){alert('Couldn\'t delete: '+err.message);dl.disabled=false;}}
});
// "New problem statement": the same button as New goal and New task
document.getElementById('newgoal').addEventListener('click',ev=>{if(KIND!=='problems')return;ev.stopImmediatePropagation();openForm(null);},true);

/* ── The dialog: write or edit a problem statement ── */
let F=null;
function openForm(p){
  F=p?JSON.parse(JSON.stringify(p)):{title:'',p:null,status:'open',centres:[],courses:'',teams:'',fig:'',what:'',why:[''],whom:[{who:'',how:''}],ifn:'',cons:[''],areas:[]};
  if(!F.why.length)F.why=[''];if(!F.whom.length)F.whom=[{who:'',how:''}];if(!F.cons.length)F.cons=[''];
  drawForm();setTimeout(()=>{const i=document.querySelector('.psdlg [data-f="title"]');if(i)i.focus();},30);
}
function drawForm(msg,err){
  const host=document.getElementById('psdlghost')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'psdlghost'}));
  const seg=(k,cur,opts)=>opts.map(([v,l])=>`<button type="button" data-${k}="${v}" aria-pressed="${v===cur}">${l}</button>`).join('');
  const lst=(k,ph,cls)=>F[k].map((v,i)=>`<div><span class="n${cls?' c':''}">${cls?'•':i+1}</span><input data-l="${k}" data-i="${i}" value="${e(v)}" placeholder="${i?'':ph}"><button type="button" class="x" data-rm="${k}" data-i="${i}" title="Remove">✕</button></div>`).join('');
  host.innerHTML=`<div class="psov" id="psov"><div class="psdlg" role="dialog" aria-label="${F.id?'Edit problem statement':'New problem statement'}">
   <div class="dh"><h2>${F.id?'Edit problem statement':'New problem statement'}</h2><p>Write it the way you would explain it to someone new. Each part below appears on the page in the same order.</p></div>
   <div class="db">
    <div class="f"><div class="lbl">The problem</div><input class="big" data-f="title" maxlength="140" value="${e(F.title)}" placeholder="e.g. Poor retention at the first renewal stage"><div class="hint u">Name the problem in a few words. Keep numbers for "What's happening".</div></div>
    <div class="f"><div class="r3"><div><div class="lbl">Priority</div><div class="seg2">${[0,1,2,3,4].map(k=>`<button type="button" data-fp="${k}" aria-pressed="${F.p===k}"><b>P${k}</b>${F.p===k?PN[k]:''}</button>`).join('')}</div></div>
      <div><div class="lbl">Status</div><div class="seg2">${seg('fs',F.status,Object.entries(ST))}</div></div></div>
     <div style="margin-top:20px"><div class="lbl">Where it hits</div><div class="seg2"><button type="button" data-fc="" aria-pressed="${!F.centres.length}">All centres</button>${PCENTRES.map(c=>`<button type="button" data-fc="${e(c)}" aria-pressed="${F.centres.includes(c)}">${e(c)}</button>`).join('')}</div>
      <div class="r3" style="margin-top:10px"><input data-f="courses" value="${e(F.courses)}" placeholder="Courses (blank for all courses)"><input data-f="teams" value="${e(F.teams)}" placeholder="Teams, e.g. Centre Managers, Teachers"></div></div></div>
    <div class="f"><h3><i>1</i>What's happening</h3><div class="hint">The facts as they are today. Put the key figure on its own, if there is one.</div>
     <div class="r2"><div><div class="lbl">Figure <em>(optional)</em></div><input class="figi" data-f="fig" maxlength="16" value="${e(F.fig)}" placeholder="e.g. 45%"></div>
      <div><div class="lbl">What it means</div><input data-f="what" value="${e(F.what)}" placeholder="e.g. of our new learners do not renew at their first renewal."></div></div></div>
    <div class="f"><h3><i>2</i>Why it is a problem</h3><div class="hint">One step per line, each leading to the next. The last step is the outcome.</div>
     <div class="lst">${lst('why','e.g. Fewer learners stay active each month.')}</div><button type="button" class="add" data-add="why">+ Add a step</button></div>
    <div class="f"><h3><i>3</i>For whom</h3><div class="hint">Who is hurt by it, and how.</div>
     ${F.whom.map((w,i)=>`<div class="who2"><input data-w="who" data-i="${i}" value="${e(w.who)}" placeholder="${i?'':'e.g. The learner'}"><input data-w="how" data-i="${i}" value="${e(w.how)}" placeholder="${i?'':'e.g. They leave without getting what they came for.'}"><button type="button" class="x" data-rm="whom" data-i="${i}" title="Remove">✕</button></div>`).join('')}
     <button type="button" class="add" data-add="whom">+ Add someone</button></div>
    <div class="f ifp"><h3><i>4</i>If we don't solve it</h3><div class="hint">First, what keeps happening. Then the consequences, one per line.</div>
     <textarea data-f="ifn" placeholder="e.g. We keep acquiring learners and losing them.">${e(F.ifn)}</textarea>
     <div class="lst" style="margin-top:10px">${lst('cons','e.g. Profitability does not improve.',1)}</div><button type="button" class="add" data-add="cons">+ Add a consequence</button></div>
    <div class="f"><h3><i>5</i>Business areas impacted</h3><div class="hint">Pick the areas it hits, then say how, in one line each.</div>
     <div class="tagp">${PAREAS.map(a=>`<button type="button" data-fa="${e(a)}" aria-pressed="${F.areas.some(x=>x.tag===a)}">${e(a)}</button>`).join('')}</div>
     ${F.areas.length?`<div class="anotes">${F.areas.map((a,i)=>`<div><span class="ptg">${e(a.tag)}</span><input data-an="${i}" value="${e(a.note)}" placeholder="How does it hit ${e(a.tag)}?"></div>`).join('')}</div>`:''}</div>
   </div>
   <div class="df"><span class="msg${err?' err':''}" id="psmsg">${e(msg||'Only the problem and its priority are needed to save. You can fill in the rest later.')}</span><button type="button" class="bt" data-fx>Cancel</button><button type="button" class="bt pri" data-fok>${F.id?'Save changes':'Save problem statement'}</button></div>
  </div></div>`;
}
function keepFocus(fn){const a=document.activeElement,sel=a&&a.closest&&a.closest('.psdlg')?[...document.querySelectorAll('.psdlg input,.psdlg textarea')].indexOf(a):-1;fn();if(sel>=0){const b=document.querySelectorAll('.psdlg input,.psdlg textarea')[sel];if(b)b.focus();}}
document.addEventListener('input',ev=>{const t=ev.target;if(!F||!t.closest||!t.closest('.psdlg'))return;
  if(t.dataset.f)F[t.dataset.f]=t.value;
  else if(t.dataset.l)F[t.dataset.l][+t.dataset.i]=t.value;
  else if(t.dataset.w)F.whom[+t.dataset.i][t.dataset.w]=t.value;
  else if(t.dataset.an!=null)F.areas[+t.dataset.an].note=t.value;});
document.addEventListener('keydown',ev=>{if(!F)return;
  if(ev.key==='Escape'){closeForm();return;}
  const t=ev.target;if(ev.key==='Enter'&&t.dataset&&t.dataset.l){ev.preventDefault();const k=t.dataset.l,i=+t.dataset.i;F[k].splice(i+1,0,'');drawForm();const n=document.querySelector(`.psdlg [data-l="${k}"][data-i="${i+1}"]`);if(n)n.focus();}});
document.addEventListener('click',async ev=>{
  if(!F)return;const t=ev.target;if(!t.closest('#psdlghost'))return;
  if(t.id==='psov'||t.closest('[data-fx]')){closeForm();return;}
  const b=t.closest('button');if(!b)return;
  if(b.dataset.fp!=null){F.p=+b.dataset.fp;drawForm();return;}
  if(b.dataset.fs){F.status=b.dataset.fs;drawForm();return;}
  if(b.dataset.fc!=null){const c=b.dataset.fc;if(!c)F.centres=[];else if(F.centres.includes(c))F.centres=F.centres.filter(x=>x!==c);else F.centres=F.centres.concat(c);
    if(F.centres.length===PCENTRES.length)F.centres=[];drawForm();return;}
  if(b.dataset.fa){const a=b.dataset.fa;if(F.areas.some(x=>x.tag===a))F.areas=F.areas.filter(x=>x.tag!==a);else F.areas=F.areas.concat({tag:a,note:''});
    F.areas.sort((x,y)=>PAREAS.indexOf(x.tag)-PAREAS.indexOf(y.tag));drawForm();return;}
  if(b.dataset.add){const k=b.dataset.add;F[k].push(k==='whom'?{who:'',how:''}:'');drawForm();const q=k==='whom'?`.psdlg [data-w="who"][data-i="${F[k].length-1}"]`:`.psdlg [data-l="${k}"][data-i="${F[k].length-1}"]`,n=document.querySelector(q);if(n)n.focus();return;}
  if(b.dataset.rm){const k=b.dataset.rm;F[k].splice(+b.dataset.i,1);if(!F[k].length)F[k].push(k==='whom'?{who:'',how:''}:'');drawForm();return;}
  if(b.dataset.fok!=null){
    if(!String(F.title).trim()){drawForm('Write the problem first.',1);return;}
    if(F.p==null){drawForm('Choose a priority, from P0 to P4.',1);return;}
    b.disabled=true;b.textContent='Saving…';
    const clean=Object.assign({},F,{why:F.why.filter(x=>x.trim()),cons:F.cons.filter(x=>x.trim()),whom:F.whom.filter(w=>w.who.trim()||w.how.trim())});
    try{const j=await ArtiumAuth.call('saveProblem',{problem:clean});if(j.error)throw new Error(j.error==='not-allowed'?'you can\'t write problem statements':j.error);
      take(j);const id=F.id||(()=>{const m=(PS||[]).filter(x=>x.title===clean.title.trim()).sort((a,b)=>String(b.upd).localeCompare(String(a.upd)))[0];return m&&m.id;})();
      closeForm();POPEN=id||null;render();window.scrollTo({top:0,behavior:'smooth'});}
    catch(err){drawForm('Couldn\'t save: '+err.message+'.',1);}
  }
});
function closeForm(){F=null;const h=document.getElementById('psdlghost');if(h)h.innerHTML='';}
// a page that is open in Problem statements when the site refreshes waits while the dialog is open
const prevBusy=window.artiumBusy;window.artiumBusy=()=>!!F||(prevBusy?prevBusy():false);
if(KIND==='problems')render();
})();
