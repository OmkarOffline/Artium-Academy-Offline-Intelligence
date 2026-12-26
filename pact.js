/* ══ Home → Meter → Pipeline Activity ══
   Are we moving the pipelines, and are we on our way to 120% of target? Three views for the chosen centre:
   - Day: (today only) today's sales and pipeline additions against what is needed, where we stand, the day's movement, by agent, key movements.
   - Summary (any period): where we stand in the month the period ends in, daily pace, pipeline movement, by agent.
   - Day by day (any period up to two months): added, removed and converted for each day, the running total against the 120% pace,
     and the field changes, folded away until opened.
   Sources: pact (the site's edits, sorted into movements by the data service, with targets and staff names), and from Meter
   (meter.js): the receipts (fresh sales and renewals), the Admissions Pipeline visitors and the renewal agent assignments.
   Added and removed come from edits made on ORBIT, logged since 19 November 2026. Teachers are never listed as agents. */
(function(){
{const st=document.createElement('style');st.textContent=`
.mt-head .pa-sw{margin-top:22px;display:flex;width:max-content;max-width:100%}.pa-sw+.mt-seg,.pa-bar{margin-top:12px}
.pa-bar{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.pa-per{all:unset;cursor:pointer;box-sizing:border-box;display:inline-flex;align-items:center;gap:10px;background:rgba(38,34,56,0.054);box-shadow:0 0 0 1px rgba(38,34,56,0.108);border-radius:18px;padding:5px 6px 5px 16px;font:600 13.5px 'Onest',sans-serif;color:var(--ink)}
.pa-per small{font:500 12.5px 'Onest',sans-serif;color:var(--ink3)}.pa-per span{background:rgba(38,34,56,0.09);border-radius:12px;padding:8px 12px}
.pa-per[aria-expanded="true"]{box-shadow:0 0 0 1px rgba(245,144,111,.7)}
.pa-ar{all:unset;cursor:pointer;color:var(--ink3);padding:8px 10px;border-radius:10px;font-size:15px}.pa-ar:hover{color:var(--ink);background:rgba(38,34,56,0.072)}
.pa-per:focus-visible,.pa-ar:focus-visible,.pa-tg:focus-visible,.pa-pop button:focus-visible,.pa-dayb:focus-visible{outline:2px solid #F5906F;outline-offset:2px}
.pa-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.pa-card{padding:22px 22px 24px}.pa-card h3{font-size:17px;font-weight:700;color:#4101F7;margin:0}
.pa-ph{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap}
.pa-size{font-size:13px;color:var(--ink3)}.pa-size b{color:var(--ink);font-weight:700}
.pa-big{font-size:40px;font-weight:800;letter-spacing:-.03em;margin-top:10px;color:var(--ink)}.pa-big span{font-size:18px;font-weight:600;color:var(--ink3);letter-spacing:0}
.pa-track{position:relative;height:22px;border-radius:99px;background:rgba(38,34,56,0.063);margin:22px 0 34px;display:flex}
.pa-track i{display:block;height:100%}.pa-track .d{background:linear-gradient(90deg,#6601FD,#B9A4FF);border-radius:99px 0 0 99px}
.pa-track .p{background:repeating-linear-gradient(135deg,rgba(102,1,253,0.385) 0 6px,rgba(102,1,253,0.154) 6px 12px)}
.pa-mk{position:absolute;top:-6px;bottom:-6px;width:2px;background:#F4F1FB}.pa-mk.s{background:#F5906F}
.pa-mk em{position:absolute;top:32px;left:50%;transform:translateX(-50%);white-space:nowrap;font:600 12px 'Onest',sans-serif;font-style:normal;color:var(--ink)}.pa-mk.s em{color:#F5906F}
.pa-st{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}
.pa-st>div,.pa-k3>div{border-radius:14px;padding:11px 13px;background:rgba(38,34,56,0.036);border:1px solid rgba(38,34,56,0.072);min-width:0}
.pa-l{font-size:12.5px;color:var(--ink3)}.pa-v{font-size:24px;font-weight:800;margin-top:3px;letter-spacing:-.02em;color:var(--ink)}.pa-h{font-size:11.5px;color:var(--ink4);margin-top:2px}
.pa-st .em{border-color:rgba(245,144,111,.35);background:rgba(245,144,111,.08)}.pa-st .em .pa-v{color:#C9502A}
.pa-need{margin-top:16px;border-top:1px solid rgba(38,34,56,0.108);padding-top:16px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.pa-need.four{grid-template-columns:repeat(4,minmax(0,1fr));margin:0;border:0;padding:0}
.pa-need>div{border-radius:14px;padding:14px 16px;background:linear-gradient(150deg,rgba(65,1,247,.32),rgba(221,48,177,.18));border:1px solid rgba(38,34,56,0.144)}
.pa-need .pa-l{font-size:13px;color:var(--ink2)}.pa-need .pa-v{font-size:30px;margin-top:4px}.pa-need .pa-v small{font-size:14px;font-weight:600;color:var(--ink2)}
.pa-need .pa-h{font-size:12.5px;color:var(--ink2);margin-top:4px}.pa-be{color:#C9502A;font-weight:700}.pa-ok{color:#6B3FC7;font-weight:700}
.pa-k3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:18px}
.pa-k3>div{padding:14px 16px}.pa-k3 .pa-v{font-size:34px;letter-spacing:-.03em}
.pa-k3 .add{background:rgba(102,1,253,0.112);border-color:rgba(102,1,253,0.28)}.pa-k3 .add .pa-v{color:#6B3FC7}
.pa-k3 .rem{background:rgba(245,144,111,.10);border-color:rgba(245,144,111,.3)}.pa-k3 .rem .pa-v{color:#C9502A}
.pa-k3 .cv{background:linear-gradient(150deg,rgba(65,1,247,.5),rgba(221,48,177,.32));border-color:rgba(38,34,56,0.198)}
.pa-tg{all:unset;cursor:pointer;box-sizing:border-box;width:100%;margin-top:16px;border-top:1px solid rgba(38,34,56,0.108);padding-top:14px;display:flex;justify-content:space-between;align-items:center;gap:12px;font:600 13.5px 'Onest',sans-serif;color:#4101F7}
.pa-tg small{font:500 12.5px 'Onest',sans-serif;color:var(--ink4);text-align:right}.pa-tg:hover{color:#D7CBFF}
.pa-tg.box{border:1px dashed rgba(102,1,253,0.21);border-radius:12px;padding:12px 14px;margin-top:12px}
.pa-ch{padding-top:8px}.pa-ch .r{display:grid;grid-template-columns:1fr 120px 40px;gap:12px;align-items:center;font-size:14px;padding:6px 0;color:var(--ink2)}
.pa-ch .r b{text-align:right;color:var(--ink)}.pa-mb{height:6px;border-radius:99px;background:rgba(38,34,56,0.072);overflow:hidden}.pa-mb i{display:block;height:100%;background:linear-gradient(90deg,#8C6BFF,#B9A4FF)}
.pa-pace{display:flex;align-items:flex-end;gap:3px;height:150px;position:relative;margin-top:30px}
.pa-pace .c{all:unset;cursor:pointer;flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:6px;height:100%;justify-content:flex-end}
.pa-pace .c i{display:block;width:100%;max-width:34px;border-radius:6px 6px 2px 2px;background:linear-gradient(180deg,#B9A4FF,#6601FD)}
.pa-pace.y .c i{background:linear-gradient(180deg,#F3A6DE,#DD30B1)}
.pa-pace .c.off i{background:rgba(38,34,56,0.072)}.pa-pace .c.fut i{background:transparent!important;border:1px dashed rgba(38,34,56,0.144)}
.pa-pace .c span{font-size:11px;color:var(--ink4)}.pa-pace .c:hover span{color:var(--ink)}
.pa-nl{position:absolute;left:0;right:0;border-top:2px dashed #F5906F;pointer-events:none}.pa-nl em{position:absolute;right:0;top:-22px;font:600 12px 'Onest',sans-serif;font-style:normal;color:#F5906F}
.pa-al{position:absolute;left:0;right:0;border-top:1px dashed rgba(38,34,56,0.405);pointer-events:none}.pa-al em{position:absolute;right:0;top:5px;font:600 11.5px 'Onest',sans-serif;font-style:normal;color:var(--ink3)}
.pa-lg{display:flex;gap:16px;flex-wrap:wrap;font-size:12.5px;color:var(--ink4);margin-top:14px;align-items:center}.pa-lg i{display:inline-block;width:14px;height:14px;border-radius:4px;vertical-align:-2px;margin-right:6px}
.pa-tbl{width:100%;border-collapse:collapse}
.pa-tbl th{text-align:left;font:600 12.5px 'Onest',sans-serif;color:var(--ink3);padding:10px 10px 10px 0;border-bottom:1px solid rgba(38,34,56,0.108)}
.pa-tbl td{padding:13px 10px 13px 0;border-top:1px solid rgba(38,34,56,0.063);font-size:14px;color:var(--ink2);vertical-align:top}
.pa-tbl .r{text-align:right}.pa-tbl td b{color:var(--ink);font-weight:600}.pa-tbl td small{display:block;color:var(--ink4);font-size:12px;margin-top:2px}
.pa-agt th.g{text-align:center;font:700 13px 'Onest',sans-serif;border-bottom:0;padding:10px 0 8px;border-radius:12px 12px 0 0}
.pa-agt .ga{background:rgba(102,1,253,0.096);color:#6B3FC7}.pa-agt .gr{background:rgba(232,91,195,.10);color:#B1286A}
.pa-agt td.a,.pa-agt th.a{background:rgba(102,1,253,0.04);text-align:right;padding-right:14px}.pa-agt td.rn,.pa-agt th.rn{background:rgba(232,91,195,.04);text-align:right;padding-right:14px}
.pa-agt td.a,.pa-agt td.rn{font-weight:700;color:var(--ink)}.pa-agt td.a.lt,.pa-agt td.rn.lt{font-weight:500;color:var(--ink2)}
.pa-agt .sp{width:10px;background:transparent!important;padding:0;border:0}.pa-agt tr.mu td{color:var(--ink4)}.pa-agt tr.mu td.a,.pa-agt tr.mu td.rn{color:var(--ink3);font-weight:500}
.pa-split{display:flex;height:8px;border-radius:99px;overflow:hidden;background:rgba(38,34,56,0.072);flex:1;min-width:0}.pa-split i{display:block;height:100%}
.pa-split .x{background:#8C6BFF}.pa-split .y{background:#E85BC3}.pa-ab{display:flex;align-items:center;gap:10px}
.pa-pill{display:inline-block;border-radius:99px;padding:3px 10px;font:600 12px 'Onest',sans-serif;white-space:nowrap}
.pa-pill.add{background:rgba(102,1,253,0.16);color:#6B3FC7}.pa-pill.rem{background:rgba(245,144,111,.16);color:#C9502A}.pa-pill.cv{background:rgba(232,91,195,.2);color:#B1286A}
.pa-grid{overflow-x:auto}.pa-grid table{border-collapse:collapse;table-layout:fixed;width:100%}
.pa-grid th,.pa-grid td{padding:4px 0;text-align:center;font-size:13px;border:0}
.pa-grid thead th{font-size:11.5px;color:var(--ink4);font-weight:600;padding-bottom:10px;line-height:1.35}
.pa-dayb{all:unset;cursor:pointer;display:block;border-radius:8px;padding:2px 0}.pa-dayb:hover{color:var(--ink);background:rgba(38,34,56,0.054)}
.pa-grid .lh{text-align:left!important;padding-right:12px!important;white-space:nowrap;color:var(--ink2);font-size:13.5px;width:290px;overflow:hidden;text-overflow:ellipsis}
.pa-grid tr.gh td{text-align:left;font:700 14px 'Onest',sans-serif;padding-top:20px;padding-bottom:8px}.pa-grid tr.gh.a td{color:#6B3FC7}.pa-grid tr.gh.r td{color:#B1286A}
.pa-grid tr.key .lh{color:var(--ink);font-weight:600}
.pa-grid td.c i{display:inline-flex;align-items:center;justify-content:center;width:calc(100% - 4px);height:28px;border-radius:7px;font-style:normal;font-weight:600;color:var(--ink)}
.pa-grid td.c i.z{color:#6F6890}.pa-grid td.c i.fu{color:#4F4870}
.pa-grid td.off i{color:var(--ink4);background:repeating-linear-gradient(135deg,rgba(38,34,56,0.045) 0 4px,transparent 4px 8px)}
.pa-grid td.c i.ru{background:rgba(38,34,56,0.054);font-weight:700}.pa-grid td.c i.be{color:#C9502A}.pa-grid td.c i.pc{color:#C9502A;font-weight:600;font-size:11.5px}
.pa-grid tr.pace .lh{color:#C9502A;font-weight:600}
.pa-grid .t{font-weight:800;color:var(--ink);text-align:right!important;width:64px;padding-left:8px}
.pa-grid tr.fold td{padding:6px 0}
.pa-add{margin-top:16px;border-top:1px solid rgba(38,34,56,0.108);padding-top:14px;display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}
.pa-add .pa-l{font-size:13.5px;color:var(--ink2)}.pa-add b{font:800 20px 'Onest',sans-serif;color:var(--ink)}.pa-add .pa-h{font-size:12.5px;color:var(--ink3);margin:0}
.pa-key{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:16px}
.pa-key>div{border:1px solid rgba(38,34,56,0.108);border-radius:12px;padding:10px 12px;display:grid;grid-template-columns:auto 1fr;column-gap:8px;align-items:center}
.pa-key i{width:18px;height:0;border-top:2px dashed rgba(38,34,56,0.5)}.pa-key .tg i{border-top:2px solid #B9A4FF}.pa-key .st i{border-top:2px dashed #F5906F}
.pa-key span{font-size:12.5px;color:var(--ink3)}.pa-key b{grid-column:1/-1;font:800 22px 'Onest',sans-serif;color:var(--ink);margin-top:4px}.pa-key b small{font-size:12.5px;font-weight:600;color:var(--ink3)}
.pa-key .tg b{color:#D7CBFF}.pa-key .st b{color:#F5906F}
.pa-pace.big{height:190px;margin-top:4px}
.pa-rl em{position:absolute;right:0;bottom:3px;font:600 12px 'Onest',sans-serif;font-style:normal;background:#1B1631;padding:2px 8px;border-radius:6px;white-space:nowrap}.pa-rl em b{font-weight:800}
.pa-rl.av em{color:var(--ink2);top:3px;bottom:auto}.pa-rl.tg em{color:#D7CBFF}.pa-rl.st em{color:#F5906F}
.pa-rl{position:absolute;left:0;right:0;pointer-events:none;z-index:2}.pa-rl.av{border-top:1px dashed rgba(38,34,56,0.495)}.pa-rl.tg{border-top:2px solid #B9A4FF}.pa-rl.st{border-top:2px dashed #F5906F}
.pa-sf{all:unset;cursor:pointer;margin-left:auto;font:600 13px 'Onest',sans-serif;color:#4101F7;border:1px solid rgba(102,1,253,0.21);border-radius:99px;padding:6px 14px}
.pa-mvs{display:flex;gap:40px;font-size:14px;color:var(--ink2)}.pa-mvs b{color:var(--ink)}
.pa-perf tr.mu td b{color:var(--ink3)}.pa-perf th.pg{text-align:center;border-bottom:1px solid rgba(243,166,222,.35);color:#B1286A;padding-bottom:6px}.pa-perf th.pm,.pa-perf td.pm{background:rgba(232,91,195,.04)}.pa-perf th.po,.pa-perf td.po{background:rgba(232,91,195,.08)}.pa-perf td{vertical-align:middle}.pa-perf td b{font-size:16px;font-weight:700}.pa-perf td b.em{color:#F5906F}
.pa-perf th.r,.pa-perf td.r{text-align:right;padding-right:18px}
.pa-perf tr.tot td{border-top:1px solid rgba(38,34,56,0.18);background:rgba(38,34,56,0.027)}
.pa-track.sm{height:12px;margin:6px 0 6px}.pa-track.sm .pa-mk{top:-4px;bottom:-4px}
.pa-track.sm.r .d{background:linear-gradient(90deg,#DD30B1,#F3A6DE)}.pa-track.sm.r .p{background:repeating-linear-gradient(135deg,rgba(243,166,222,.55) 0 6px,rgba(243,166,222,.2) 6px 12px)}
.pa-perf td.bar small{white-space:normal}
.pa-note{font-size:12.5px;color:var(--ink4);margin-top:14px}.pa-empty{padding:28px 0;color:var(--ink3);font-size:15px}
.pa-pw{position:fixed;inset:0;z-index:60;background:rgba(236,235,242,.45)}
.pa-lk{all:unset;cursor:pointer;box-sizing:border-box;border-bottom:1px dashed rgba(38,34,56,0.36)}.pa-lk:hover b{color:#B1286A}.pa-lk:focus-visible{outline:2px solid #F5906F;outline-offset:3px}
.pa-ld{position:fixed;z-index:61;left:50%;top:6vh;transform:translateX(-50%);width:min(1060px,94vw);max-height:86vh;display:flex;flex-direction:column;background:#ECEBF2;border:1px solid rgba(38,34,56,0.144);border-radius:22px;box-shadow:0 40px 80px -30px rgba(38,34,56,.18);padding:22px 24px;color:var(--ink);font-family:'Onest',sans-serif}
.pa-ldh{display:flex;justify-content:space-between;gap:16px;align-items:flex-start}.pa-ldh h3{margin:0;font:700 20px 'Onest',sans-serif}.pa-ldh p{margin:4px 0 0;font-size:14px;color:var(--ink3)}
.pa-lx{all:unset;cursor:pointer;font-size:26px;line-height:1;color:var(--ink3);padding:2px 8px}.pa-lx:hover{color:var(--ink)}.pa-lx:focus-visible{outline:2px solid #F5906F}
.pa-lc{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 4px}.pa-lc button{all:unset;cursor:pointer;box-sizing:border-box;padding:7px 14px;border-radius:999px;border:1px solid rgba(38,34,56,0.162);font:500 13px 'Onest',sans-serif;color:var(--ink2)}.pa-lc button[aria-pressed=true]{background:#4101F7;border-color:#6601FD;color:#fff}.pa-lc button:focus-visible{outline:2px solid #F5906F}
.pa-ldb{overflow:auto;margin-top:12px}.pa-ldb .pa-tbl td,.pa-ldb .pa-tbl th{padding-right:14px}
.pa-pop{position:fixed;z-index:61;max-height:calc(100vh - 24px);overflow:auto;background:#ECEBF2;border:1px solid rgba(38,34,56,0.144);border-radius:22px;box-shadow:0 40px 80px -30px rgba(38,34,56,.18);padding:20px;display:grid;grid-template-columns:170px 290px 300px;gap:22px;color:var(--ink);font-family:'Onest',sans-serif}
.pa-pop.one{grid-template-columns:300px}
.pa-pop h4{font:700 13px 'Onest',sans-serif;color:var(--ink3);margin:0 0 12px}
.pa-pop button{all:unset;cursor:pointer;box-sizing:border-box}
.pa-pre button{display:block;width:100%;font:600 14px 'Onest',sans-serif;color:var(--ink2);padding:9px 12px;border-radius:10px}.pa-pre button:hover{background:rgba(38,34,56,0.054)}.pa-pre button[aria-pressed="true"]{background:rgba(38,34,56,0.09);color:var(--ink)}
.pa-yr{display:flex;justify-content:space-between;align-items:center;font:700 15px 'Onest',sans-serif;margin-bottom:12px}.pa-yr button{color:var(--ink3);padding:4px 10px;border:1px solid rgba(38,34,56,0.108);border-radius:9px}
.pa-ms{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.pa-ms button{text-align:center;font:600 14px 'Onest',sans-serif;padding:13px 0;border-radius:12px;background:rgba(38,34,56,0.036);border:1px solid rgba(38,34,56,0.072);color:var(--ink2)}
.pa-ms button:hover{border-color:rgba(38,34,56,0.27)}.pa-ms button[aria-pressed="true"]{background:linear-gradient(120deg,rgba(65,1,247,.8),rgba(221,48,177,.6));color:#fff;border-color:transparent}.pa-ms button:disabled{color:#5E577D;cursor:default}
.pa-cal{display:grid;grid-template-columns:repeat(7,1fr);gap:3px 0;text-align:center;font-size:13px}.pa-cal .w{font-size:11.5px;color:var(--ink4);padding-bottom:6px}
.pa-cal button{padding:8px 0;color:var(--ink2);text-align:center}.pa-cal button:hover{background:rgba(38,34,56,0.072);border-radius:10px}
.pa-cal button.in{background:rgba(102,1,253,0.16);border-radius:0}.pa-cal button.e{background:#6601FD;color:#fff;border-radius:10px}.pa-cal button:disabled{color:#5E577D;cursor:default;background:none}
.pa-fr{display:flex;gap:8px;margin-top:14px}.pa-fr div{flex:1;border:1px solid rgba(38,34,56,0.108);border-radius:12px;padding:8px 12px}.pa-fr small{display:block;font-size:11.5px;color:var(--ink4)}.pa-fr b{font:600 14px 'Onest',sans-serif}
.pa-ap{display:flex;justify-content:flex-end;gap:8px;margin-top:14px}.pa-ap button{font:600 13.5px 'Onest',sans-serif;padding:9px 16px;border-radius:12px;border:1px solid rgba(38,34,56,0.108);color:var(--ink3)}
.pa-ap button.p{background:#F4F1FB;color:var(--ink);border-color:transparent}.pa-ap button:disabled{opacity:.4;cursor:default}
@media (max-width:1100px){.pa-two{grid-template-columns:1fr}.pa-need.four{grid-template-columns:repeat(2,minmax(0,1fr))}.pa-pop{grid-template-columns:1fr;max-height:80vh;overflow:auto}}
`;document.head.appendChild(st);}

const CEN=['Alwarpet','Thoraipakkam','Borewell Road'];
const MONS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],MFULL=['January','February','March','April','May','June','July','August','September','October','November','December'];
const DSH=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],DLONG=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const N=v=>Math.round(v).toLocaleString('en-IN'),R=v=>'₹'+Math.round(v).toLocaleString('en-IN'),F1=v=>(Math.round(v*10)/10).toFixed(1);
const NOW=new Date(),T0=new Date(NOW.getFullYear(),NOW.getMonth(),NOW.getDate());
const ymd=d=>d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate(),TK=ymd(T0);
const fromYmd=k=>new Date(Math.floor(k/10000),Math.floor(k/100)%100-1,k%100);
const addD=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const mStart=d=>new Date(d.getFullYear(),d.getMonth(),1),mEnd=d=>new Date(d.getFullYear(),d.getMonth()+1,0);
const isOff=d=>d.getDay()===1;   // Monday: the centres' weekly off
const dLab=d=>`${d.getDate()} ${MONS[d.getMonth()]}`,dLabY=d=>`${d.getDate()} ${MONS[d.getMonth()]} ${d.getFullYear()}`;
const days=(a,b)=>{const o=[];for(let d=a;d<=b;d=addD(d,1))o.push(d);return o;};
const tdays=(a,b)=>days(a,b).filter(d=>!isOff(d));
const sameM=(a,b)=>a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth();

const P={view:'sum',c:'All',from:mStart(T0),to:T0,day:T0,pop:null,sel:null,fold:{},data:undefined,started:false,allKey:false,lst:null,L:{}};
try{const v=localStorage.getItem('artium_pact_view');if(['day','sum','dbd'].includes(v))P.view=v;const c=localStorage.getItem('artium_meter_centre');if(c)P.c=c;}catch(e){}
const M=()=>window.Meter&&Meter.S||{};
const repaint=()=>{if(window.Meter&&Meter.paint)Meter.paint();};
const cs=()=>{const s=M().cs;return s&&s.length?s:CEN;};
const mine=c=>P.c==='All'||c===P.c;

function start(){
  if(P.started)return;P.started=true;
  ArtiumAuth.call('pact',{}).then(j=>{if(!j||j.error)throw new Error(j&&j.error||'no reply');P.data=j;repaint();}).catch(()=>{P.data=null;repaint();});
}

/* ── Building the figures ── */
const KA={vis:'New centre visits registered',fu:'Follow-up status changed',ncd:'Next call date changed',prob:'Probability changed',ed:'Expected date of conversion changed',amt:'Expected amount changed',note:'Notes added',del:'Rows deleted',oth:'Other fields'};
const KR={st:'Renewal status changed',pd:'Expected payment date changed',ramt:'Expected amount changed',note:'Latest discussion added',oth:'Other fields'};
function staffName(email){const s=P.data&&P.data.staff&&P.data.staff[email];if(s&&s.n)return s.n;const l=String(email||'').split('@')[0].split(/[._-]/)[0];return l?l.charAt(0).toUpperCase()+l.slice(1):'Someone';}
function staffSub(email){const s=P.data&&P.data.staff&&P.data.staff[email];return s?[s.r,s.c].filter(Boolean).join(', '):'';}
// a name from the Renewal Assignments sheet, matched to a staff member where possible
function agentKey(name){const n=String(name||'').trim().toLowerCase();if(!n)return'';const st=P.data&&P.data.staff||{};
  for(const e in st){const f=String(st[e].n||'').toLowerCase();if(f&&(f===n||f.split(/\s+/)[0]===n.split(/\s+/)[0]))return e;}return'name:'+name.trim();}
function ev(a,b){const E=(P.data&&P.data.ev)||[];return E.filter(e=>e[0]>=a&&e[0]<=b&&mine(e[2]));}
// fresh sales and renewals (receipts), each with the agent credited
function sales(a,b){
  const S=M(),rows=(S.rows||[]).filter(x=>mine(x.centre)),out=[];
  const E=(P.data&&P.data.ev)||[];
  const vis={};(S.admAll||[]).forEach(x=>{(x.fs||[]).forEach(f=>{if(f&&f.id)vis[String(f.id).toUpperCase()]=x;});});
  rows.forEach(x=>{const k=ymd(x.date);if(k<a||k>b)return;
    let who='';
    if(x.tab==='fs'){const v=x.id&&vis[x.id];if(v&&v.r){const key=v.centre+'|a|'+v.r[18];let last=null;E.forEach(e=>{if(e[6]===key&&e[0]<=k+1)last=e;});if(last)who=last[5];}}
    else if(S.asg){const p=x.prev,kk=p&&p.end?p.id+'|'+isoD(p.end):'',as=kk&&S.asg[kk];if(as&&as.agent)who=agentKey(as.agent);}
    out.push({k,tab:x.tab,centre:x.centre,name:x.name,amt:x.amt,who});});
  return out;
}
const isoD=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function target(d){const t=P.data&&P.data.targets&&P.data.targets[isoD(d).slice(0,7)];if(!t)return null;let c=0,r=0,hc=0,hr=0;
  cs().forEach(x=>{if(!mine(x)||!t[x])return;if(t[x].conv!=null){c+=t[x].conv;hc=1;}if(t[x].renewed!=null){r+=t[x].renewed;hr=1;}});return{conv:hc?c:null,renewed:hr?r:null};}
// the pipelines as they stand now (same rules as Meter: expected this month, not paid, not lost)
function pipeNow(){const S=M(),o={a:null,aa:0,r:0,ra:0};
  if(S.admOpen){const L=S.admOpen.filter(x=>mine(x.centre));o.a=L.length;o.aa=L.reduce((s,x)=>s+(x.ea||0),0);}
  const R_=(S.rows||[]).filter(x=>mine(x.centre)&&x.ncd&&x.exp>0&&sameM(x.ncd,T0)&&x.st!=='paid'&&x.st!=='lost');o.r=R_.length;o.ra=R_.reduce((s,x)=>s+x.exp,0);return o;}
// where a pipeline stands in month m (as of now when it is this month)
function stand(m,pipe){
  const a=ymd(mStart(m)),b=ymd(mEnd(m)),cur=sameM(m,T0),fut=mStart(m)>T0,tg=target(m),T=tg?(pipe==='a'?tg.conv:tg.renewed):null;
  const sl=sales(a,b).filter(x=>x.tab===(pipe==='a'?'fs':'rn')),done=sl.length,doneT=sl.filter(x=>x.k===TK).length;
  const o={cur,fut,T,done,doneT};if(!cur)return o;
  const pn=pipeNow();o.pipe=pipe==='a'?pn.a:pn.r;o.pamt=pipe==='a'?pn.aa:pn.ra;
  const left=tdays(T0,mEnd(m)).length,gone=tdays(mStart(m),addD(T0,-1)).length;o.left=left;o.gone=gone;
  if(T!=null){o.S=Math.ceil(T*1.2);const before=done-doneT,reach=done+(o.pipe||0);o.reach=reach;
    o.need=left?Math.max(0,o.S-before)/left:0;o.needT=left?Math.max(0,T-before)/left:0;o.pace=gone?before/gone:0;
    const adds=ev(a,ymd(addD(T0,-1))).filter(e=>e[3]===pipe&&e[4]==='add').length;
    o.addNeed=left?Math.max(0,o.S-reach)/left:0;o.addPace=gone?adds/gone:0;o.addsT=ev(TK,TK).filter(e=>e[3]===pipe&&e[4]==='add').length;}
  return o;
}

/* ── Drawing ── */
const sec=(n,t,p,body)=>`<section class="mt-sec"><div class="mt-sh"><span class="n">${n}</span><h2>${t}</h2>${p?`<p>${p}</p>`:''}</div>${body}</section>`;
const per=()=>P.view==='day'?(P.day.getTime()===T0.getTime()?'Today, ':'')+`${DSH[P.day.getDay()]}, ${dLabY(P.day)}`:
  (P.from.getDate()===1&&P.to.getTime()===mEnd(P.from).getTime()?`${MFULL[P.from.getMonth()]} ${P.from.getFullYear()}`:
   P.from.getDate()===1&&sameM(P.from,P.to)&&P.to.getTime()===T0.getTime()?`${MFULL[P.from.getMonth()]} ${P.from.getFullYear()}, so far`:
   P.from.getTime()===P.to.getTime()?dLabY(P.from):`${dLab(P.from)} to ${dLabY(P.to)}`);
function cmp(need,cur){return cur>=need?`<span class="pa-ok">On pace</span> at ${F1(cur)} a day so far.`:`So far ${F1(cur)} a day, <span class="pa-be">${F1(need-cur)} a day short</span>.`;}
function standCard(m,pipe){
  const o=stand(m,pipe),nm=pipe==='a'?'Admissions':'Renewals',unit=pipe==='a'?'fresh sales':'renewals',mon=`${MFULL[m.getMonth()]}`;
  if(o.fut)return`<div class="mt-card pa-card"><h3>${nm}</h3><div class="pa-empty">${mon} has not started yet.</div></div>`;
  if(o.T==null)return`<div class="mt-card pa-card"><div class="pa-ph"><h3>${nm}</h3><span class="pa-size">No ${unit} target is set for ${mon} in the Targets page.</span></div><div class="pa-big">${N(o.done)} <span>${unit} done.</span></div></div>`;
  const S=Math.ceil(o.T*1.2);
  if(!o.cur){const sc=Math.max(S,o.done)*1.04;return`<div class="mt-card pa-card"><div class="pa-ph"><h3>${nm}</h3><span class="pa-size">Target for ${mon} <b>${N(o.T)}</b>. 120%: <b>${N(S)}</b>.</span></div>
    <div class="pa-big">${N(o.done)} <span>${unit} of ${N(o.T)}, ${Math.round(o.done/o.T*100)}% of target.</span></div>
    <div class="pa-track"><i class="d" style="width:${o.done/sc*100}%"></i><div class="pa-mk" style="left:${o.T/sc*100}%"><em>Target ${N(o.T)}</em></div><div class="pa-mk s" style="left:${S/sc*100}%"><em>120% ${N(S)}</em></div></div>
    <div class="pa-note" style="margin-top:0">${mon} is closed.</div></div>`;}
  const pp=o.pipe==null?0:o.pipe,sc=Math.max(S,o.done+pp)*1.04;
  const pv=o.pipe==null?'–':N(o.pipe),reach=o.pipe==null?null:o.done+o.pipe;
  return`<div class="mt-card pa-card"><div class="pa-ph"><h3>${nm}</h3></div>
  <div class="pa-big">${N(o.done)} <span>${unit} done of ${N(o.T)}.</span></div>
  <div class="pa-track"><i class="d" style="width:${o.done/sc*100}%"></i><i class="p" style="width:${pp/sc*100}%"></i>
    <div class="pa-mk" style="left:${o.T/sc*100}%"><em>Target ${N(o.T)}</em></div><div class="pa-mk s" style="left:${S/sc*100}%"><em>120% ${N(S)}</em></div></div>
  <div class="pa-st"><div><div class="pa-l">Done</div><div class="pa-v">${N(o.done)}</div><div class="pa-h">${pipe==='a'?'Fresh sales.':'Renewals.'}</div></div>
    <div><div class="pa-l">In pipeline</div><div class="pa-v">${pv}</div><div class="pa-h">${o.pipe==null?'Not available to you.':R(o.pamt)+' expected this month.'}</div></div>
    <div><div class="pa-l">Done and pipeline</div><div class="pa-v">${reach==null?'–':N(reach)}</div><div class="pa-h">If the pipeline lands.</div></div>
    <div class="em"><div class="pa-l">Away from target</div><div class="pa-v">${reach==null?'–':N(Math.max(0,o.T-reach))}</div><div class="pa-h">After the pipeline.</div></div>
    <div class="em"><div class="pa-l">Away from 120%</div><div class="pa-v">${reach==null?'–':N(Math.max(0,S-reach))}</div><div class="pa-h">After the pipeline.</div></div></div>
  </div>`;
}
function paceCard(m,pipe){
  const o=stand(m,pipe),a=mStart(m),b=mEnd(m),sl=sales(ymd(a),ymd(b)).filter(x=>x.tab===(pipe==='a'?'fs':'rn')),per={};sl.forEach(x=>{per[x.k]=(per[x.k]||0)+1;});
  const D=days(a,b),vals=D.map(d=>per[ymd(d)]||0),gone=o.cur?o.gone+(isOff(T0)?0:1):tdays(a,b).length,avg=gone?vals.filter((v,i)=>ymd(D[i])<=TK).reduce((s,v)=>s+v,0)/gone:0;
  const need=o.cur&&o.need!=null?o.need:null,needT=o.cur&&o.needT!=null?o.needT:null,mx=Math.max(1,need?need*1.12:0,...vals),H=150;
  const ln=(v,c,t)=>`<div class="pa-rl ${c}" style="bottom:${v/mx*H+28}px"><em>${t} <b>${F1(v)} a day</b></em></div>`;
  return`<div class="mt-card pa-card"><div class="pa-ph"><h3>${pipe==='a'?'Fresh sales':'Renewals'} each day</h3>${need==null?`<span class="pa-size">${MFULL[m.getMonth()]}: ${N(sl.length)} in all, <b>${F1(avg)} a day</b>.</span>`:''}</div>
  <div class="pa-pace big ${pipe==='r'?'y':''}">${need!=null?ln(need,'st','To reach 120%')+ln(needT,'tg','To reach target'):''}${ln(avg,'av','Average so far')}
    ${D.map((d,i)=>{const k=ymd(d),fut=k>TK,off=isOff(d);return`<button type="button" class="c ${off&&!vals[i]?'off':''} ${fut?'fut':''}" data-paday="${k}"><i style="height:${off&&!vals[i]?3:fut?(need?need/mx*H:3):Math.max(3,vals[i]/mx*H)}px"></i><span>${d.getDate()}</span></button>`;}).join('')}
  </div></div>`;
}
function moveCard(pipe,a,b,label){
  const E=ev(a,b).filter(e=>e[3]===pipe),add=E.filter(e=>e[4]==='add').length,rem=E.filter(e=>e[4]==='rem').length,cv=sales(a,b).filter(x=>x.tab===(pipe==='a'?'fs':'rn')).length;
  const K=pipe==='a'?KA:KR,cnt={};E.forEach(e=>{if(K[e[4]])cnt[e[4]]=(cnt[e[4]]||0)+1;});const nf=Object.values(cnt).reduce((s,v)=>s+v,0),fk='mv'+pipe,open=P.fold[fk];
  const rows=Object.keys(K).filter(k=>cnt[k]).sort((x,y)=>cnt[y]-cnt[x]),mx=Math.max(1,...rows.map(k=>cnt[k]));
  const pn=pipeNow(),now=pipe==='a'?pn.a:pn.r;
  return`<div class="mt-card pa-card"><div class="pa-ph"><h3>${pipe==='a'?'Admissions pipeline':'Renewals pipeline'}</h3>${now!=null?`<span class="pa-size">In pipeline now <b>${N(now)}</b>.</span>`:''}</div>
  <div class="pa-k3"><div class="add"><div class="pa-l">Added to pipeline</div><div class="pa-v">${N(add)}</div></div><div class="rem"><div class="pa-l">Removed from pipeline</div><div class="pa-v">${N(rem)}</div></div>
    <div class="cv"><div class="pa-l">${pipe==='a'?'Converted':'Renewed'}</div><div class="pa-v">${N(cv)}</div><div class="pa-h">${pipe==='a'?'Fresh sales.':'Renewal payments.'}</div></div></div>
  <button type="button" class="pa-tg" data-pafold="${fk}" aria-expanded="${!!open}"><span>${open?'Hide':'Show'} field changes ${open?'▾':'▸'}</span><small>${nf?N(nf)+' change'+(nf===1?'':'s')+' '+label+'.':'No field changes '+label+'.'}</small></button>
  ${open?`<div class="pa-ch">${rows.length?rows.map(k=>`<div class="r"><span>${K[k]}</span><div class="pa-mb"><i style="width:${cnt[k]/mx*100}%"></i></div><b>${N(cnt[k])}</b></div>`).join(''):'<div class="pa-note">Nothing changed.</div>'}</div>`:''}</div>`;
}
function agentTable(a,b){
  const A={},get=k=>A[k]=A[k]||{k,aa:0,ar:0,ac:0,ra:0,rr:0,rc:0,ua:new Set(),ur:new Set(),na:0,nr:0};
  ev(a,b).forEach(e=>{const o=get(e[5]),p=e[3];
    if(e[4]==='add')p==='a'?o.aa++:o.ra++;else if(e[4]==='rem')p==='a'?o.ar++:o.rr++;
    else{(p==='a'?o.ua:o.ur).add(e[6]);if(e[4]==='note')p==='a'?o.na++:o.nr++;}});
  sales(a,b).forEach(x=>{const o=get(x.who||'');x.tab==='fs'?o.ac++:o.rc++;});
  const L=Object.values(A).filter(o=>o.k).map(o=>Object.assign(o,{ta:o.aa+o.ar+o.ac,tr:o.ra+o.rr+o.rc})).filter(o=>o.ta+o.tr+o.ua.size+o.ur.size>0).sort((x,y)=>(y.ta+y.tr)-(x.ta+x.tr)||staffName(x.k).localeCompare(staffName(y.k)));
  const un=A['']||null,mx=Math.max(1,...L.map(o=>o.ta+o.tr)),open=P.fold.agt;
  if(!L.length&&!un)return`<div class="mt-card pa-card"><div class="pa-empty">No pipeline activity in this period.</div></div>`;
  const nm=k=>k.startsWith('name:')?esc(k.slice(5)):esc(staffName(k)),sub=k=>k.startsWith('name:')?'Renewal agent':esc(staffSub(k));
  const ext=open?'<th class="a">Records updated</th><th class="a">Notes added</th>':'',extR=open?'<th class="rn">Records updated</th><th class="rn">Latest discussions</th>':'',cols=open?5:3;
  const row=(o,mu)=>`<tr class="${mu?'mu':''}"><td>${mu?'<b>Not credited</b><small>No agent found for these sales.</small>':`<b>${nm(o.k)}</b>${sub(o.k)?`<small>${sub(o.k)}.</small>`:''}`}</td>
    <td class="a">${mu?'–':o.aa}</td><td class="a">${mu?'–':o.ar}</td><td class="a">${o.ac}</td>${open?`<td class="a lt">${mu?'–':o.ua.size}</td><td class="a lt">${mu?'–':o.na}</td>`:''}<td class="sp"></td>
    <td class="rn">${mu?'–':o.ra}</td><td class="rn">${mu?'–':o.rr}</td><td class="rn">${o.rc}</td>${open?`<td class="rn lt">${mu?'–':o.ur.size}</td><td class="rn lt">${mu?'–':o.nr}</td>`:''}<td class="sp"></td>
    <td>${mu?'':`<div class="pa-ab"><div class="pa-split" style="max-width:${(o.ta+o.tr)/mx*100}%;${o.ta+o.tr?'':'visibility:hidden'}"><i class="x" style="width:${o.ta+o.tr?o.ta/(o.ta+o.tr)*100:0}%"></i><i class="y" style="flex:1"></i></div><b style="font-weight:800;color:var(--ink)">${o.ta+o.tr}</b></div><small>${o.ta} admissions, ${o.tr} renewals.</small>`}</td></tr>`;
  return`<div class="mt-card pa-card"><div style="overflow-x:auto"><table class="pa-tbl pa-agt"><thead><tr><th></th><th colspan="${cols}" class="g ga">Admissions pipeline</th><th class="sp"></th><th colspan="${cols}" class="g gr">Renewals pipeline</th><th class="sp"></th><th></th></tr>
  <tr><th>Agent</th><th class="a">Added</th><th class="a">Removed</th><th class="a">Converted</th>${ext}<th class="sp"></th><th class="rn">Added</th><th class="rn">Removed</th><th class="rn">Renewed</th>${extR}<th class="sp"></th><th style="width:22%">Share of the work</th></tr></thead>
  <tbody>${L.map(o=>row(o)).join('')}${un&&(un.ac||un.rc)?row(Object.assign(un,{ta:0,tr:0}),1):''}</tbody></table></div>
  <button type="button" class="pa-tg box" data-pafold="agt" aria-expanded="${!!open}"><span>${open?'Hide':'Show'} records updated and notes added ${open?'▾':'▸'}</span><small>${open?'Shown.':'Hidden by default.'}</small></button>
  <div class="pa-lg"><span><i style="background:#8C6BFF"></i>Admissions.</span><span><i style="background:#E85BC3"></i>Renewals.</span><span>Staff only. Teachers are not listed. A fresh sale is credited to whoever last worked on that visitor in the pipeline; a renewal, to its assigned renewal agent.</span></div></div>`;
}
function keyMoves(k){
  const E=ev(k,k).filter(e=>e[4]==='add'||e[4]==='rem').map(e=>({t:e[1],kind:e[4],name:e[7],pipe:e[3],centre:e[2],by:staffName(e[5]),x:e[4]==='add'?(e[8]?R(e[8]):''):esc(e[9]||'')})).reverse();
  const S=sales(k,k).map(x=>({t:'',kind:'cv',name:x.name,pipe:x.tab==='fs'?'a':'r',centre:x.centre,by:x.who?(x.who.startsWith('name:')?x.who.slice(5):staffName(x.who)):'Not credited',x:R(x.amt)}));
  const L=S.concat(E),show=P.allKey?L:L.slice(0,10);
  if(!L.length)return`<div class="mt-card pa-card"><div class="pa-empty">No one entered or left a pipeline, and no payments yet.</div></div>`;
  return`<div class="mt-card pa-card"><table class="pa-tbl"><thead><tr><th>Time</th><th>Movement</th><th>Learner or visitor</th><th>Pipeline</th><th>Centre</th><th>By</th><th class="r">Amount or reason</th></tr></thead><tbody>
  ${show.map(m=>`<tr><td>${m.t||'<span style="color:#8E87AE">Paid</span>'}</td><td><span class="pa-pill ${m.kind}">${m.kind==='add'?'Added':m.kind==='rem'?'Removed':m.pipe==='a'?'Converted':'Renewed'}</span></td><td><b>${esc(m.name)}</b></td><td>${m.pipe==='a'?'Admissions':'Renewals'}</td><td>${esc(m.centre)}</td><td>${esc(m.by)}</td><td class="r">${m.x}</td></tr>`).join('')}</tbody></table>
  ${L.length>10?`<button type="button" class="pa-tg" data-paall>${P.allKey?'Show fewer ▴':`See all ${N(L.length)} key movements ▸`}<small></small></button>`:''}</div>`;
}
function todayNeed(){
  const a=stand(T0,'a'),r=stand(T0,'r');if(a.T==null&&r.T==null)return'';
  const tile=(lab,got,need)=>need==null?'':`<div><div class="pa-l">${lab}</div><div class="pa-v">${N(got)} <small>of ${N(Math.ceil(need))} needed today.</small></div><div class="pa-h">${got>=Math.ceil(need)?'<span class="pa-ok">Done for the day.</span>':`<span class="pa-be">${N(Math.ceil(need)-got)} more</span> to stay on course for 120%.`}</div></div>`;
  if(isOff(T0))return sec('01','Today against what is needed','Monday: the centres are closed today.','');
  return sec('01','Today against what is needed',`${DLONG[T0.getDay()]} ${dLab(T0)}, updated ${new Date().toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'})}.`,
    `<div class="mt-card pa-card"><div class="pa-need four">${tile('Fresh sales today',a.doneT,a.T!=null?a.need:null)}${tile('Added to Admissions pipeline today',a.addsT||0,a.T!=null?a.addNeed:null)}${tile('Renewals today',r.doneT,r.T!=null?r.need:null)}${tile('Added to Renewals pipeline today',r.addsT||0,r.T!=null?r.addNeed:null)}</div></div>`);
}
function grid(a,b){
  const D=days(fromYmd(a),fromYmd(b));if(D.length>62)return`<div class="mt-card pa-card"><div class="pa-empty">Day by day shows up to two months at a time. Pick a shorter period.</div></div>`;
  const E=ev(a,b),sl=sales(a,b),one=sameM(D[0],D[D.length-1]),m=D[0];
  const cnt=(f)=>D.map(d=>{const k=ymd(d);return f(k);});
  const by=(pipe,kind)=>cnt(k=>E.filter(e=>e[0]===k&&e[3]===pipe&&e[4]===kind).length);
  const sal=tab=>cnt(k=>sl.filter(x=>x.k===k&&x.tab===tab).length);
  const head=`<tr><th class="lh"></th>${D.map(d=>`<th><button type="button" class="pa-dayb" data-paday="${ymd(d)}" title="Open ${dLab(d)}">${d.getDate()}<br>${DSH[d.getDay()]}</button></th>`).join('')}<th class="t">Total</th></tr>`;
  const cell=(v,mx,d,key)=>{const k=ymd(d);if(isOff(d))return`<td class="c off"><i>${v?v:'–'}</i></td>`;if(k>TK)return`<td class="c"><i class="fu">·</i></td>`;
    return`<td class="c"><i class="${v?'':'z'}" style="${v?`background:rgba(${key?'140,107,255':'185,164,255'},${(key?.14:.08)+(key?.6:.45)*v/mx})`:''}">${v}</i></td>`;};
  const row=(lab,arr,key)=>{const mx=Math.max(1,...arr);return`<tr class="${key?'key':''}"><td class="lh" title="${esc(lab)}">${lab}</td>${arr.map((v,i)=>cell(v,mx,D[i],key)).join('')}<td class="t">${N(arr.reduce((s,v)=>s+v,0))}</td></tr>`;};
  const span=D.length+2;
  const runRows=(tab,lab,pipe)=>{if(!one)return'';const tg=target(m),T=tg?(pipe==='a'?tg.conv:tg.renewed):null;
    const before=sales(ymd(mStart(m)),ymd(addD(D[0],-1))).filter(x=>x.tab===tab).length,daily=sal(tab),td=tdays(mStart(m),mEnd(m));let c=before;
    const S=T!=null?Math.ceil(T*1.2):null,due=d=>S==null?null:Math.round(S*(td.filter(x=>x<=d).length)/td.length);
    let h=`<tr class="key"><td class="lh">${lab}, running total</td>${D.map((d,i)=>{c+=daily[i];if(isOff(d))return`<td class="c off"><i>${daily[i]?N(c):'–'}</i></td>`;if(ymd(d)>TK)return`<td class="c"><i class="fu">·</i></td>`;
      return`<td class="c"><i class="ru ${S!=null&&c<due(d)?'be':''}">${N(c)}</i></td>`;}).join('')}<td class="t">${N(c)}</td></tr>`;
    if(S!=null)h+=`<tr class="pace"><td class="lh">120% pace, running</td>${D.map(d=>isOff(d)?`<td class="c off"><i>–</i></td>`:`<td class="c"><i class="pc">${N(due(d))}</i></td>`).join('')}<td class="t" style="color:#F5B49B">${N(S)}</td></tr>`;
    return h;};
  const fold=(pipe,K)=>{const fk='g'+pipe,open=P.fold[fk],ks=Object.keys(K);
    const tch=cnt(k=>new Set(E.filter(e=>e[0]===k&&e[3]===pipe&&K[e[4]]).map(e=>e[6])).size);
    return`<tr class="fold"><td colspan="${span}"><button type="button" class="pa-tg box" data-pafold="${fk}" aria-expanded="${!!open}" style="margin:6px 0 2px"><span>${open?'Hide':'Show'} field changes ${open?'▾':'▸'}</span><small>${ks.length} rows: ${ks.map(k=>K[k].toLowerCase().replace(/ (changed|added|registered)$/,'')).join(', ')}.</small></button></td></tr>`+
      (open?ks.map(k=>row(K[k],by(pipe,k))).join('')+row(pipe==='a'?'Visitors touched':'Learners touched',tch):'');};
  return`<div class="mt-card pa-card pa-grid"><table><colgroup><col style="width:290px">${D.map(()=>'<col>').join('')}<col style="width:64px"></colgroup><thead>${head}</thead><tbody>
  <tr class="gh a"><td colspan="${span}">Admissions pipeline</td></tr>${row('Added to pipeline',by('a','add'),1)}${row('Removed from pipeline',by('a','rem'),1)}${row('Converted',sal('fs'),1)}${runRows('fs','Fresh sales','a')}${fold('a',KA)}
  <tr class="gh r"><td colspan="${span}">Renewals pipeline</td></tr>${row('Added to pipeline',by('r','add'),1)}${row('Removed from pipeline',by('r','rem'),1)}${row('Renewed',sal('rn'),1)}${runRows('rn','Renewals','r')}${fold('r',KR)}
  </tbody></table><div class="pa-lg"><span><i style="background:rgba(140,107,255,.7)"></i>Added, removed and converted.</span><span><i style="background:rgba(185,164,255,.45)"></i>Field changes.</span><span><i style="background:repeating-linear-gradient(135deg,rgba(244,241,251,.12) 0 4px,transparent 4px 8px)"></i>Monday, centres closed.</span>${one?'<span>Ember numbers in a running total are behind the 120% pace.</span>':'<span>Pick a period within one month to see the running total against target.</span>'}</div></div>`;
}
function pop(){
  if(!P.pop)return'';const s=P.sel;
  const cal=(single)=>{const m=s.cm,first=mStart(m),lead=(first.getDay()+5)%7,D=days(first,mEnd(m));   // weeks start on Tuesday, Monday last
    const isE=d=>single?d.getTime()===P.day.getTime():(s.a&&d.getTime()===s.a.getTime())||(s.b&&d.getTime()===s.b.getTime()),isIn=d=>!single&&s.a&&s.b&&d>s.a&&d<s.b;
    return`<div class="pa-yr"><button type="button" data-pacm="-1" aria-label="Previous month">‹</button>${MFULL[m.getMonth()]} ${m.getFullYear()}<button type="button" data-pacm="1" aria-label="Next month">›</button></div>
    <div class="pa-cal">${['Tu','We','Th','Fr','Sa','Su','Mo'].map(x=>`<span class="w">${x}</span>`).join('')}${'<span></span>'.repeat(lead)}${D.map(d=>`<button type="button" data-pacd="${ymd(d)}" class="${isE(d)?'e':isIn(d)?'in':''}" ${d>T0?'disabled':''}>${d.getDate()}</button>`).join('')}</div>`;};
  if(P.pop==='day')return`<div class="pa-pw" data-paclose></div><div class="pa-pop one" style="${s.pos}" role="dialog" aria-label="Pick a day"><div><h4>Pick a day</h4>${cal(true)}</div></div>`;
  const pre=[['today','Today'],['yest','Yesterday'],['week','This week'],['l7','Last 7 days'],['month','This month'],['lmonth','Last month']];
  return`<div class="pa-pw" data-paclose></div><div class="pa-pop" style="${s.pos}" role="dialog" aria-label="Pick a period">
  <div class="pa-pre"><h4>Quick picks</h4>${pre.map(p=>`<button type="button" data-papre="${p[0]}">${p[1]}</button>`).join('')}</div>
  <div><h4>Pick a month</h4><div class="pa-yr"><button type="button" data-pay="-1" aria-label="Previous year">‹</button>${s.y}<button type="button" data-pay="1" aria-label="Next year">›</button></div>
    <div class="pa-ms">${MONS.map((x,i)=>{const d=new Date(s.y,i,1);return`<button type="button" data-pam="${i}" aria-pressed="${!!(s.a&&s.b&&s.a.getTime()===d.getTime()&&s.b.getTime()===Math.min(mEnd(d),T0))}" ${d>T0?'disabled':''}>${x}</button>`;}).join('')}</div>
    <div class="pa-note">One tap picks the whole month.</div></div>
  <div><h4>Or choose dates</h4>${cal(false)}<div class="pa-fr"><div><small>From</small><b>${s.a?dLabY(s.a):'Pick a day'}</b></div><div><small>To</small><b>${s.b?dLabY(s.b):'Pick a day'}</b></div></div>
    <div class="pa-ap"><button type="button" data-paclose>Cancel</button><button type="button" class="p" data-paapply ${s.a&&s.b?'':'disabled'}>Apply</button></div></div></div>`;
}
function html(){
  start();
  const S=M();
  const csl=cs(),tog=(csl.length>1?['All'].concat(csl):csl).map(c=>`<button type="button" data-pac="${esc(c)}" aria-pressed="${c===P.c||csl.length===1}">${c==='All'?'All centres':esc(c)}</button>`).join('');
  if(P.c!=='All'&&!csl.includes(P.c))P.c='All';
  const vw=[['day','Day'],['sum','Summary'],['dbd','Day by day']].map(v=>`<button type="button" data-pav="${v[0]}" aria-pressed="${P.view===v[0]}">${v[1]}</button>`).join('');
  const bar=`<div class="pa-bar"><div class="mt-seg" role="group" aria-label="Centre">${tog}</div><div class="mt-seg" role="group" aria-label="View">${vw}</div>
    ${P.view==='day'?`<button type="button" class="pa-ar" data-pastep="-1" aria-label="Previous day">‹</button>`:''}<button type="button" class="pa-per" id="pa-per" aria-expanded="${!!P.pop}"><small>${P.view==='day'?'Date':'Period'}</small><span>${esc(per())} ▾</span></button>${P.view==='day'?`<button type="button" class="pa-ar" data-pastep="1" aria-label="Next day" ${P.day>=T0?'disabled style="opacity:.3"':''}>›</button>`:''}</div>`;
  let body='';
  if(P.data===undefined||!S.rows)body=`<div class="pa-empty" style="margin-top:30px">Loading the pipeline activity…</div>`;
  else if(P.data===null)body=`<div class="pa-empty" style="margin-top:30px">Pipeline Activity could not be loaded. Please refresh the page.</div>`;
  else if(P.view==='day'){const k=ymd(P.day),isT=k===TK,lab=isT?'today':'that day';let n=1;const nn=()=>String(n++).padStart(2,'0');
    body=(isT?todayNeed().replace('<span class="n">01</span>',`<span class="n">${nn()}</span>`):'')+
      (isT?sec(nn(),'Where we stand',`${MFULL[T0.getMonth()]} so far, including today.`,`<div class="pa-two">${standCard(T0,'a')}${standCard(T0,'r')}</div>`):'')+
      sec(nn(),isT?'Pipeline movement today':`Pipeline movement on ${DLONG[P.day.getDay()]} ${dLab(P.day)}`,isOff(P.day)?'Monday, centres closed.':'Field changes are folded away.',`<div class="pa-two">${moveCard('a',k,k,lab)}${moveCard('r',k,k,lab)}</div>`)+
      sec(nn(),'By agent',`${isT?'Today':dLabY(P.day)}, pipeline by pipeline.`,agentTable(k,k))+
      sec(nn(),'Key movements','Who came in, who left, who paid.',keyMoves(k));}
  else if(P.view==='sum'){const a=ymd(P.from),b=ymd(P.to),m=P.to,cur=sameM(m,T0);
    body=sec('01','Where we stand',cur?`${MFULL[m.getMonth()]}, as of now. Fresh sales and renewals done today count as done.`:`${MFULL[m.getMonth()]} ${m.getFullYear()}.`,`<div class="pa-two">${standCard(m,'a')}${standCard(m,'r')}</div>`)+
      sec('02','Daily pace',cur?'What came in each day against what is now needed each day.':'What came in each day.',`<div class="pa-two">${paceCard(m,'a')}${paceCard(m,'r')}</div>`)+
      (P.fold.mvs?`<section class="mt-sec"><div class="mt-sh"><span class="n">03</span><h2>Pipeline movement</h2><p>${esc(per())}.</p><button type="button" class="pa-sf" data-pafold="mvs">Show ▸</button></div><div class="mt-card pa-card pa-mvs"><span><b>Admissions:</b> ${mvLine('a',a,b)}</span><span><b>Renewals:</b> ${mvLine('r',a,b)}</span></div></section>`:
      `<section class="mt-sec"><div class="mt-sh"><span class="n">03</span><h2>Pipeline movement</h2><p>${esc(per())}.</p><button type="button" class="pa-sf" data-pafold="mvs">Hide ▾</button></div><div class="pa-two">${moveCard('a',a,b,'in this period')}${moveCard('r',a,b,'in this period')}</div></section>`)+
      sec('04','Agent-wise performance',esc(per())+'. What each agent has done, what is in their pipeline, and how far they are from their target.',agentPerf(a,b,m));}
  else body=sec('01','Day by day',esc(per())+'. Click a day to open it.',grid(ymd(P.from),ymd(P.to)));
  const fromN=P.data&&P.data.from?fromYmd(+P.data.from.replace(/-/g,'')):null;
  return`<div class="pa-wrap">${bar}${body}${P.view==='sum'?'':`<p class="mt-foot">Targets come from the Targets page; 120% of target is rounded up. Converted and Renewed come from the Fresh Sales and Renewals tabs. Added and removed come from edits made on ORBIT${fromN?`, logged since ${dLabY(fromN)}`:''}; edits typed straight into the sheets are not seen.</p>`}</div>${pop()}${lstPop()}`;
}
// one line per pipeline for the folded Pipeline movement section
function mvLine(pipe,a,b){const E=ev(a,b).filter(e=>e[3]===pipe),add=E.filter(e=>e[4]==='add').length,rem=E.filter(e=>e[4]==='rem').length,cv=sales(a,b).filter(x=>x.tab===(pipe==='a'?'fs':'rn')).length;
  return`${N(add)} added, ${N(rem)} removed, ${N(cv)} ${pipe==='a'?'converted':'renewed'}.`;}
const dOf=s=>{const m=String(s||'').match(/^(\d{4})-(\d{2})-(\d{2})/);return m?new Date(+m[1],+m[2]-1,+m[3]):null;};
// split a whole number in the given ratio, so the parts add up to the whole
function splitBy(total,w){const sw=w.reduce((s,x)=>s+x,0);if(!sw)return w.map(()=>0);const raw=w.map(x=>total*x/sw),f=raw.map(Math.floor);let left=total-f.reduce((s,x)=>s+x,0);
  raw.map((x,i)=>[x-f[i],i]).sort((p,q)=>q[0]-p[0]).forEach(([,i])=>{if(left>0){f[i]++;left--;}});return f;}
// Agent-wise performance for the Summary: Admissions by Centre Manager, Renewals by renewal agent
// who owns each centre's admissions target (in full)
const ADM_OWNER={'Borewell Road':'Dipali','Thoraipakkam':'Padma Priya','Alwarpet':'Abinaya'};
function perfData(a,b,m){
  const S=M(),cur=sameM(m,T0),tg=P.data&&P.data.targets&&P.data.targets[isoD(m).slice(0,7)]||{},st=P.data&&P.data.staff||{},C=cs().filter(mine);
  const A0=new Date(+String(a).slice(0,4),+String(a).slice(4,6)-1,+String(a).slice(6)),B0=new Date(+String(b).slice(0,4),+String(b).slice(4,6)-1,+String(b).slice(6));
  /* Admissions: each centre's fresh sales target goes to its owner in full (set by Omkar, 16 Dec 2026) */
  const CM={};C.forEach(c=>{const nm=ADM_OWNER[c];if(nm)CM[c]=[agentKey(nm)];});
  const fs=sales(a,b).filter(x=>x.tab==='fs'),rem=ev(a,b).filter(e=>e[3]==='a'&&e[4]==='rem'),open=cur&&S.admOpen?S.admOpen:null;
  const ad={};const ga=(k,nm,sub)=>ad[k]=ad[k]||{k,nm,sub,T:0,d:0,p:0,pm:0,rm:0,cs:[],tg:false,pl:[]};
  C.forEach(c=>{const L=CM[c]&&CM[c].length?CM[c]:['nocm:'+c],n=L.length,T=tg[c]&&tg[c].conv!=null?tg[c].conv:null;
    const d=fs.filter(x=>x.centre===c).length,p=open?open.filter(x=>x.centre===c).length:0,rm=rem.filter(e=>e[2]===c).length;
    const pl=open?open.filter(x=>x.centre===c):[],isM=x=>x.date>=A0&&x.date<=B0,sp=v=>splitBy(v,L.map(()=>1));const sT=T==null?null:sp(T),sd=sp(d),sp_=sp(p),spm=sp(pl.filter(isM).length),sr=sp(rm);
    L.forEach((k,i)=>{const o=k.startsWith('nocm:')?ga(k,c,'No owner is set for this centre.'):ga(k,k.startsWith('name:')?k.slice(5):staffName(k),k.startsWith('name:')?'':staffSub(k));
      if(sT){o.T+=sT[i];o.tg=true;}o.d+=sd[i];o.p+=sp_[i];o.pm+=spm[i];o.rm+=sr[i];o.cs.push(c);if(i===0)pl.forEach(x=>o.pl.push({nm:x.name||'Visitor',c:x.centre,course:x.course,d1:x.date,d2:x.ed,amt:x.ea,m:isM(x),why:isM(x)?'Visited in this period.':'Visited on '+dLabY(x.date)+'. Expected date is this month.'}));});});
  /* Renewals: each centre's renewal target is split in the ratio of leads assigned to each agent in the period, as on Renewals → Agent-wise performance */
  const rows=S.rows||[],lead=new Map();rows.forEach(x=>{if(x.id&&x.end)lead.set(x.id+'|'+isoD(x.end),x);});
  const paidOn=x=>{if(x.st!=='paid')return null;const l=rows.filter(t=>t.id===x.id&&t.tab==='rn'&&t.date>x.date).sort((p,q)=>p.date-q.date)[0];return l?l.date:null;};
  // a lead counts for the agent who holds it now (or held it when it was paid). "This month" = assigned to them in the period; "Overall" = every lead they hold.
  const seen=new Set(),H=S.asgH||{},rn={},gr=(k,nm)=>rn[k]=rn[k]||{k,nm,sub:st[k]?staffSub(k):'Renewal agent',asg:{},n:0,T:0,d:0,p:0,pm:0,rm:0,tg:false,pl:[]};
  const pEnd=cur?mEnd(m):B0,prevA=new Date(A0.getFullYear(),A0.getMonth()-1,1);
  /* Leads nobody was assigned (earlier months' due learners) are credited to whoever added them to the renewal pipeline, from the edit log. They count in Overall, never in This month or the target split. */
  const OWNER_EM='omkar@artiumacademy.com',LA={},AD={};
  ((P.data&&P.data.ev)||[]).forEach(e=>{if(e[3]==='r'&&e[4]==='add'&&e[10]&&e[5]&&e[5]!==OWNER_EM&&st[e[5]]){const d=fromYmd(e[0]);if(d&&d<=B0)(AD[String(e[10]).trim().toUpperCase()]=AD[String(e[10]).trim().toUpperCase()]||[]).push({email:e[5],d,agent:st[e[5]].n});}});
  Object.keys(AD).forEach(sid=>{const ad=AD[sid].sort((p,q)=>p.d-q.d),last=ad[ad.length-1];
    const cand=[...lead.entries()].filter(([k,x])=>x.id===sid&&!H[k]&&C.includes(x.centre));if(!cand.length)return;
    const lim=new Date(last.d.getFullYear(),last.d.getMonth(),last.d.getDate()+45),ok_=cand.filter(([,x])=>x.end&&x.end<=lim),pick=(ok_.length?ok_:cand).sort((p,q)=>(q[1].end||0)-(p[1].end||0))[0];
    LA[pick[0]]=[{agent:last.agent,email:last.email,d:last.d,log:1}];});
  const HH=Object.assign({},H);Object.keys(LA).forEach(k=>{HH[k]=LA[k];});
  Object.keys(HH).forEach(k=>{const x=lead.get(k);if(!x||!C.includes(x.centre))return;
    const L=HH[k].map(h=>h.log?h:Object.assign({},h,{d:dOf(h.on)})).filter(h=>h.d);if(!L.length)return;
    const pd=paidOn(x);let eff=L[L.length-1];if(pd){const bb=L.filter(h=>h.d<=pd);if(bb.length)eff=bb[bb.length-1];}
    if(!eff.email||eff.d>B0)return;
    const inM=eff.d>=A0&&!eff.log,o=gr(eff.email,st[eff.email]&&st[eff.email].n||eff.agent||eff.email);
    if(inM){o.asg[x.centre]=(o.asg[x.centre]||0)+1;o.n++;}
    if(x.st==='paid'){if(pd&&pd>=A0&&pd<=B0&&pd>=eff.d)o.d++;}
    else if(x.st==='lost'){if(inM||(x.end&&x.end>=prevA&&x.end<=B0))o.rm++;}
    else if(x.ncd&&x.exp>0&&x.ncd>=A0&&x.ncd<=pEnd){o.p++;if(inM)o.pm++;seen.add(x);o.pl.push({nm:x.name,id:x.id,c:x.centre,course:x.course,d2:x.ncd,amt:x.exp,m:inM,why:eff.log?'Added to the pipeline by '+(eff.agent||eff.email)+' on '+dLabY(eff.d)+', from the edit log.':'Assigned to '+(eff.agent||eff.email)+' on '+dLabY(eff.d)+(eff.by?' by '+staffName(eff.by):'')+'.'});}});
  Object.keys(rn).forEach(k=>{const o=rn[k];if(!o.n&&!o.d&&!o.p)delete rn[k];});
  const RL=Object.values(rn);
  const un=cur?(S.rows||[]).filter(x=>mine(x.centre)&&x.ncd&&x.exp>0&&sameM(x.ncd,T0)&&x.st!=='paid'&&x.st!=='lost'&&!seen.has(x)).map(x=>({nm:x.name,id:x.id,c:x.centre,course:x.course,d2:x.ncd,amt:x.exp,m:false,why:'Nobody is assigned this lead, and no ORBIT edit shows who added it to the pipeline.'})):[];
  C.forEach(c=>{const T=tg[c]&&tg[c].renewed!=null?tg[c].renewed:null;if(T==null)return;const W=RL.map(o=>o.asg[c]||0);if(!W.some(Boolean))return;
    splitBy(T,W).forEach((v,i)=>{if(W[i]){RL[i].T+=v;RL[i].tg=true;}});});
  const all=x=>x.reduce((s,o)=>[s[0]+o.T,s[1]+o.d,s[2]+o.p,s[3]+o.rm],[0,0,0,0]);
  return{cur,un,adm:Object.values(ad).sort((x,y)=>y.T-x.T||x.nm.localeCompare(y.nm)),ren:RL.sort((x,y)=>y.n-x.n||x.nm.localeCompare(y.nm)),asgOk:S.asgH!==undefined&&S.asgH!==null,asgLoading:S.asgH===undefined};
}
function agentPerf(a,b,m){
  const D=perfData(a,b,m),cur=D.cur,_u=0,sA=stand(m,'a'),sR=stand(m,'r'),pn=cur?pipeNow():null;
  const tbl=(L,pipe,whole)=>{
    const pv=pipe==='a'?(cur&&M().admOpen?null:'–'):null,R=pipe==='r';
    const lk=(o,isT,col,n)=>{if(n==null)return'<b>–</b>';return n>0?`<button type="button" class="pa-lk" data-palist="${pipe}|${isT?'*':(o.k||'un')}|${col}" title="See the leads behind this number"><b>${N(n)}</b></button>`:`<b>${N(n)}</b>`;};
    const row=(o,isT)=>{const T=o.tg||isT&&o.T?o.T:null,S=T!=null?Math.ceil(T*1.2):null,d=o.d,p=o.p,rm=o.rm;
      const noP=pipe==='a'&&pv==='–';const sc=Math.max(S||0,d+p,1)*1.04,away=T!=null?Math.max(0,T-d-p):null,base=d+p+rm,cv=base&&!o.mu?Math.round(d/base*100):null;
      const why=isT?'Done, then pipeline. Target and 120% marked.':o.why||'';
      return`<tr class="${isT?'tot':''}${o.mu?' mu':''}"><td><b>${esc(o.nm)}</b>${o.sub?`<small>${esc(o.sub)}${/\.$/.test(o.sub)?'':'.'}</small>`:''}</td>
      <td class="r">${T!=null?`<b>${N(T)}</b><small>120%: ${N(S)}.</small>`:'<b>–</b><small>No target.</small>'}</td>
      <td class="r"><b>${N(d)}</b><small>${T?Math.round(d/T*100)+'% of target.':pipe==='a'?'Fresh sales.':'Renewals.'}</small></td>
      ${R?`<td class="r pm">${lk(o,isT,'pm',o.mu?null:o.pm)}<small>${o.mu?'':'Assigned this month.'}</small></td><td class="r po">${lk(o,isT,'p',p)}<small>All leads held.</small></td>`:
      `<td class="r pm">${noP?'<b>–</b>':lk(o,isT,'pm',o.pm)}<small>${noP?(cur?'Not available to you.':'Month is closed.'):'Visited this month.'}</small></td><td class="r po">${noP?'<b>–</b>':lk(o,isT,'p',p)}<small>${noP?'':'All open visitors.'}</small></td>`}
      <td class="bar">${T!=null?`<div class="pa-track sm ${pipe}"><i class="d" style="width:${d/sc*100}%"></i><i class="p" style="width:${(noP?0:p)/sc*100}%"></i><div class="pa-mk" style="left:${T/sc*100}%"></div><div class="pa-mk s" style="left:${S/sc*100}%"></div></div>`:''}<small>${esc(why)}</small></td>
      <td class="r">${away!=null?`<b class="${away?'em':''}">${N(away)}</b><small>${noP?'Short of target.':N(Math.max(0,T-d))+' before the pipeline.'}</small>`:'<b>–</b>'}</td>
      <td class="r">${cv!=null?`<b>${cv}%</b><small>${N(d)} of ${N(base)}; ${N(rm)} removed.</small>`:(o.mu?'<b>–</b>':'<b>–</b><small>Nothing entered yet.</small>')}</td></tr>`;};
    const t=L.reduce((s,o)=>{s.T+=o.tg?o.T:0;s.d+=o.d;s.p+=o.p;s.pm+=o.pm||0;s.rm+=o.rm;return s;},{nm:'All agents',sub:per()+'.',T:0,d:0,p:0,pm:0,rm:0,tg:true});
    const ex=[];
    if(R){const dn=(sR.done||0)-t.d,pp=D.un.length;if(dn>0||pp>0)ex.push({k:'un',pl:D.un,nm:'Not assigned',sub:'Renewals on leads no agent holds.',T:0,d:Math.max(0,dn),p:pp,pm:0,rm:0,tg:false,mu:1,why:'Not counted against any agent.'});}
    const tot=Object.assign({},t);ex.forEach(o=>{tot.d+=o.d;tot.p+=o.p;});if(whole!=null)tot.T=whole;
    tot.pl=L.concat(ex).reduce((z,o)=>z.concat(o.pl||[]),[]);L.concat(ex).forEach(o=>{P.L[pipe+'|'+(o.k||'un')]={nm:o.nm,pl:o.pl||[]};});P.L[pipe+'|*']={nm:'All agents',pl:tot.pl};
    const h2=`<tr><th></th><th></th><th></th><th colspan="2" class="pg">Pipeline</th><th></th><th></th><th></th></tr>`;
    return`<table class="pa-tbl pa-perf"><thead>${h2}<tr><th>Agent</th><th class="r">Target</th><th class="r">Done</th><th class="r pm">This month</th><th class="r po">Overall</th><th style="width:20%">Progress towards target</th><th class="r">Away from target</th><th class="r">Pipeline conversion</th></tr></thead><tbody>
    ${L.map(o=>row(o)).join('')}${ex.map(o=>row(o)).join('')}${row(tot,true)}</tbody></table>`;};
  D.adm.forEach(o=>{o.why=o.k.startsWith('nocm:')?'':'Target from '+o.cs.join(' and ')+'.';});
  D.ren.forEach(o=>{o.why=`${N(o.n)} lead${o.n===1?'':'s'} assigned in the period.`;});
  const ra=D.ren.reduce((s,o)=>s+o.n,0);D.ren.forEach(o=>{if(ra)o.why=o.why.replace(/\.$/,`, ${Math.round(o.n/ra*100)}% of all.`);});
  const card=(pipe,body)=>`<div class="mt-card pa-card"><div class="pa-ph"><h3>${pipe==='a'?'Admissions':'Renewals'}</h3><span class="pa-size">${pipe==='a'?'Each centre’s fresh sales target goes to its owner in full.':'Each centre’s renewal target is split in the ratio of leads assigned to each agent in the period. Done, Overall pipeline and the rest count every lead the agent holds, and leads nobody was assigned are credited to whoever added them to the pipeline.'}</span></div>${body}</div>`;
  const aB=D.adm.length?tbl(D.adm,'a',sA.T):'<div class="pa-empty">No centres in view.</div>';
  const rB=D.asgLoading?'<div class="pa-empty">Loading the renewal assignments…</div>':!D.asgOk?'<div class="pa-empty">Renewal assignments are not available to you.</div>':D.ren.length?tbl(D.ren,'r',sR.T):'<div class="pa-empty">No renewal leads were assigned in this period.</div>';
  const open=P.fold.agtx;
  return card('a',aB)+`<div style="height:18px"></div>`+card('r',rB)+
  `<button type="button" class="pa-tg box" data-pafold="agtx" aria-expanded="${!!open}"><span>${open?'Hide':'Show'} pipeline activity by agent: added, removed, records updated and notes ${open?'▾':'▸'}</span><small>${open?'':'Hidden by default.'}</small></button>${open?`<div style="height:14px"></div>${agentTable(a,b)}`:''}`;
}
function lstPop(){
  if(!P.lst)return'';const [pipe,key,col]=P.lst.k.split('|'),e=P.L[pipe+'|'+key];if(!e)return'';
  const base=col==='pm'?e.pl.filter(x=>x.m):e.pl,cen=[...new Set(base.map(x=>x.c))].sort(),sel=cen.includes(P.lst.c)?P.lst.c:'All',L=base.filter(x=>sel==='All'||x.c===sel).slice().sort((x,y)=>(x.d2||0)-(y.d2||0)||String(x.nm).localeCompare(String(y.nm))),R_=pipe==='r';
  const dl=d=>d?dLabY(d):'–';
  const ttl=(R_?'Renewals':'Admissions')+' pipeline, '+(col==='pm'?'this month':'overall');
  const pw=document.querySelector('.pa-wrap'),op=pw&&pw.offsetParent,rt=op&&op!==document.body&&op!==document.documentElement?op.getBoundingClientRect().top:-window.scrollY,top=Math.max(12,Math.round(window.innerHeight*.06)-rt);   // the page area may be the containing block, so place it from the viewport
  return`<div class="pa-pw" data-palx></div><div class="pa-ld" style="position:absolute;top:${top}px" role="dialog" aria-label="${esc(ttl)}"><div class="pa-ldh"><div><h3>${esc(e.nm)}</h3><p>${esc(ttl)}. ${N(L.length)} ${R_?'lead':'visitor'}${L.length===1?'':'s'}${sel==='All'?'':' at '+esc(sel)}.</p></div><button type="button" class="pa-lx" data-palx aria-label="Close">×</button></div>
  ${cen.length>1?`<div class="pa-lc"><button type="button" data-palc="All" aria-pressed="${sel==='All'}">All centres ${N(base.length)}</button>${cen.map(c=>`<button type="button" data-palc="${esc(c)}" aria-pressed="${sel===c}">${esc(c)} ${N(base.filter(x=>x.c===c).length)}</button>`).join('')}</div>`:''}
  <div class="pa-ldb"><table class="pa-tbl"><thead><tr><th>${R_?'Learner':'Visitor'}</th><th>Centre</th><th>Course</th>${R_?'':'<th>Visited on</th>'}<th>${R_?'Expected payment date':'Expected date'}</th><th class="r">Expected amount</th><th>${R_?'Why it sits here':'Why it is here'}</th></tr></thead><tbody>
  ${L.length?L.map(x=>`<tr><td><b>${esc(x.nm)}</b>${x.id?`<small>${esc(x.id)}</small>`:''}</td><td>${esc(x.c)}</td><td>${esc(x.course||'–')}</td>${R_?'':`<td>${dl(x.d1)}</td>`}<td>${dl(x.d2)}</td><td class="r">${x.amt?R(x.amt):'–'}</td><td><small style="margin:0">${esc(x.why)}</small></td></tr>`).join(''):`<tr><td colspan="${R_?6:7}" class="pa-empty">Nothing here.</td></tr>`}</tbody></table></div></div>`;
}
function setPeriod(a,b){P.from=a;P.to=b>T0?T0:b;P.pop=null;repaint();}
document.addEventListener('click',e=>{
  const t=e.target;if(!t.closest)return;
  let b;
  if(b=t.closest('[data-pac]')){P.c=b.dataset.pac;try{localStorage.setItem('artium_meter_centre',P.c);}catch(x){}repaint();return;}
  if(b=t.closest('[data-pav]')){P.view=b.dataset.pav;P.pop=null;try{localStorage.setItem('artium_pact_view',P.view);}catch(x){}repaint();return;}
  if(b=t.closest('[data-pafold]')){const k=b.dataset.pafold;P.fold[k]=!P.fold[k];repaint();return;}
  if(t.closest('[data-paall]')){P.allKey=!P.allKey;repaint();return;}
  if(b=t.closest('[data-pastep]')){const d=addD(P.day,+b.dataset.pastep);if(d<=T0){P.day=d;P.allKey=false;repaint();}return;}
  if(b=t.closest('[data-paday]')){P.day=fromYmd(+b.dataset.paday);P.view='day';P.allKey=false;try{localStorage.setItem('artium_pact_view','day');}catch(x){}repaint();window.scrollTo({top:0});return;}
  if(b=t.closest('#pa-per')){const r=b.getBoundingClientRect(),w=P.view==='day'?342:868;let left=Math.max(12,Math.min(r.left,window.innerWidth-w-12));
    P.sel={a:P.view==='day'?null:P.from,b:P.view==='day'?null:P.to,y:(P.view==='day'?P.day:P.to).getFullYear(),cm:mStart(P.view==='day'?P.day:P.to),pos:`top:${Math.min(r.bottom+10,Math.max(12,window.innerHeight-560))}px;left:${left}px`};
    P.pop=P.view==='day'?'day':'per';repaint();return;}
  if(b=t.closest('[data-palist]')){P.lst={k:b.dataset.palist,c:'All'};repaint();return;}
  if(P.lst){if(t.closest('[data-palx]')){P.lst=null;repaint();return;}if(b=t.closest('[data-palc]')){P.lst.c=b.dataset.palc;repaint();return;}}
  if(!P.pop)return;
  const s=P.sel;
  if(t.closest('[data-paclose]')){P.pop=null;repaint();return;}
  if(b=t.closest('[data-pacm]')){s.cm=new Date(s.cm.getFullYear(),s.cm.getMonth()+ +b.dataset.pacm,1);repaint();return;}
  if(b=t.closest('[data-pay]')){s.y+= +b.dataset.pay;repaint();return;}
  if(b=t.closest('[data-pam]')){const d=new Date(s.y,+b.dataset.pam,1);setPeriod(d,mEnd(d));return;}
  if(b=t.closest('[data-papre]')){const k=b.dataset.papre;
    if(k==='today')setPeriod(T0,T0);else if(k==='yest')setPeriod(addD(T0,-1),addD(T0,-1));
    else if(k==='week'){const back=(T0.getDay()+5)%7;setPeriod(addD(T0,-back),T0);}   // the week runs Tuesday to Monday
    else if(k==='l7')setPeriod(addD(T0,-6),T0);else if(k==='month')setPeriod(mStart(T0),T0);
    else{const l=new Date(T0.getFullYear(),T0.getMonth()-1,1);setPeriod(l,mEnd(l));}return;}
  if(b=t.closest('[data-pacd]')){const d=fromYmd(+b.dataset.pacd);
    if(P.pop==='day'){P.day=d;P.pop=null;P.allKey=false;repaint();return;}
    if(!s.a||s.b){s.a=d;s.b=null;}else if(d<s.a){s.b=s.a;s.a=d;}else s.b=d;repaint();return;}
  if(t.closest('[data-paapply]')&&s.a&&s.b){setPeriod(s.a,s.b);return;}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(P.pop||P.lst)){P.pop=null;P.lst=null;repaint();}});
window.PAct={html,start};
repaint();   // Meter may have drawn before this file loaded
})();
