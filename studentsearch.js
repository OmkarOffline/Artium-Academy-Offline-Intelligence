/* ── Dexter's face in the bottom-right corner of every page: the quick actions button ──
   Hover: he waves. Click: the quick actions menu, everywhere. On a page where Dexter works (Renewals), the menu also offers "Talk to Dexter.",
   and his card carries a quick actions button. While Dexter is standing on that page, the face steps aside so the two never overlap.
   Pages talk to it through window.ArtiumDock (same site, so the pages in the frames can reach it).
   ── Student search: opened from the quick actions ──
   Opens a search box in the middle of the screen. Type a name, mobile number or Student ID: up to five students
   show as you type. Click one (or press Enter) for a dialog with their details, membership and fees.
   Teachers never receive mobile numbers or fees from the data service, so they can search by name and Student ID only. */
(function(){
  if(window.parent!==window) return;   // only on the site's landing page, which holds the other pages
  const css=`
.ssfab{position:fixed;right:22px;bottom:22px;z-index:60;display:block;width:60px;height:60px;border:0;border-radius:20px;cursor:pointer;padding:0;overflow:visible;
  background:#ECEBF2;box-shadow:8px 8px 18px #CDCADB,-8px -8px 18px #fff;transition:transform .25s cubic-bezier(.3,1.5,.5,1),opacity .2s}
.ssfab .dxf{position:absolute;inset:0;border-radius:20px;background:url(dexter/b_smile.webp) 0 0/600% 100% no-repeat,#E4E1F0;animation:ssdx 2160ms steps(6,jump-none) infinite alternate}
@keyframes ssdx{from{background-position-x:0}to{background-position-x:100%}}
.ssfab:focus-visible{outline:2px solid #4101F7;outline-offset:3px}
body.qaopen .ssfab{box-shadow:inset 4px 4px 10px #CDCADB,inset -4px -4px 10px #fff}
.ssfab.away{opacity:0;transform:scale(.6);pointer-events:none}
@media (prefers-reduced-motion:reduce){.ssfab .dxf{animation:none}.ssfab{transition:none}}
.ssfab:hover{transform:scale(1.06)}
.ssfab svg{width:24px;height:24px}
.ssfab svg.orb{width:40px;height:40px}
.ssfab .mn{transform-origin:24px 24px;transition:transform .6s cubic-bezier(.2,.9,.25,1.1)}
.ssfab:hover .mn,body.qaopen .ssfab .mn{transform:rotate(120deg)}
@media (prefers-reduced-motion:reduce){.ssfab .mn{transition:none}}
.ssfab[hidden],body.ssopen .ssfab{display:none}
.ssfab::before{content:attr(data-tip);position:absolute;right:72px;top:50%;transform:translateY(-50%);background:#01073C;color:#fff;font:600 13px Onest,system-ui,sans-serif;
  padding:7px 12px;border-radius:10px;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .15s}
.ssfab:hover::before{opacity:1}
body.qaopen .ssfab::before{opacity:0}
.qam{position:fixed;right:22px;bottom:96px;z-index:61;width:340px;background:#fff;border-radius:22px;border:1.5px solid #EEE9FB;box-shadow:0 30px 70px -22px rgba(1,7,60,.5);padding:10px;font-family:Onest,system-ui,sans-serif}
.qam[hidden]{display:none}
.qam *{box-sizing:border-box;margin:0;padding:0}
.qam h6{font:800 10.5px Onest,system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#8a83a6;padding:8px 12px 6px}
.qai{display:flex;align-items:center;gap:12px;width:100%;padding:11px 12px;border:0;border-radius:14px;background:none;cursor:pointer;text-align:left;font:700 15px Onest,system-ui,sans-serif;color:#01073C}
.qai:hover,.qai:focus-visible{background:#F4EEFF;outline:none}
.qai .ic{width:34px;height:34px;border-radius:11px;background:#F1ECFF;color:#4101F7;display:grid;place-items:center;flex:none}
.qai .ic svg{width:18px;height:18px}
.qai[disabled]{cursor:default;color:#8a83a6}.qai[disabled]:hover{background:none}
.qai[hidden]{display:none}
.qai .ic.dxi{background:url(dexter/face.webp) center/cover,#E4E1F0}
.qai[disabled] .ic{background:#F4F1FB;color:#B3ACCB}
.qai small{margin-left:auto;font:700 10.5px Onest,system-ui,sans-serif;letter-spacing:.04em;color:#6a6488;background:#EFEBFA;padding:4px 9px;border-radius:99px;white-space:nowrap}
.qasep{height:1.5px;background:#F1ECFB;margin:6px 8px}
body.ssopen .qam{display:none}
.ssov{--f:Onest,system-ui,sans-serif;--ink:#01073C;--ink2:#4a4466;--ink3:#6a6488;--ink4:#8a83a6;--v:#4101F7;
  position:fixed;inset:0;z-index:90;background:rgba(1,7,60,.38);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);display:flex;justify-content:center;align-items:flex-start;padding:13vh 16px 16px;font-family:var(--f)}
.ssov[hidden]{display:none}
.ssov *{box-sizing:border-box;margin:0;padding:0}
.ssbox{width:min(680px,100%);border-radius:30px;background:#fff;box-shadow:0 40px 90px -30px rgba(1,7,60,.55);overflow:hidden;display:flex;flex-direction:column;max-height:calc(87vh - 16px)}
.sssin{display:flex;align-items:center;gap:14px;padding:0 22px 0 26px;height:76px;border-bottom:1.5px solid #F1ECFB;flex:none}
.sssin svg{width:22px;height:22px;color:var(--v);flex:none}
.sssin input{flex:1;min-width:0;border:0;outline:none;font:700 21px var(--f);letter-spacing:-.3px;color:var(--ink);background:none}
.sssin input::placeholder{color:#B3ACCB;font-weight:600}
.ssesc{flex:none;display:grid;place-items:center;height:30px;padding:0 10px;border-radius:9px;border:1.5px solid #E6DEFB;background:#fff;font:700 11.5px var(--f);letter-spacing:.08em;color:var(--ink4);cursor:pointer}
.sscap{padding:16px 26px 6px;font:800 10.5px var(--f);letter-spacing:.16em;text-transform:uppercase;color:var(--ink4);flex:none}
.sslist{padding:4px 12px 12px;overflow:auto}
.ssit{display:flex;align-items:center;gap:14px;padding:13px 16px;border-radius:18px;cursor:pointer}
.ssit.on{background:#F4EEFF}
.ssit .tx{flex:1;min-width:0}
.ssit .nm{font:700 16.5px var(--f);letter-spacing:-.2px;color:var(--ink)}
.ssit mark{background:none;color:var(--v)}
.ssit .mt{display:flex;flex-wrap:wrap;gap:4px 16px;font:600 13px var(--f);color:var(--ink);margin-top:5px}
.ssit .mt em{font-style:normal;font-weight:500;color:var(--ink4);margin-right:5px}
.ssit .go{flex:none;font:700 13px var(--f);color:var(--v);opacity:0}
.ssit.on .go{opacity:1}
.ssmsg{padding:22px 26px 26px;font:500 15px/1.5 var(--f);color:var(--ink3)}
.ssfoot{display:flex;flex-wrap:wrap;gap:18px;padding:14px 26px;border-top:1.5px solid #F4F0FC;background:#FDFCFF;font:600 12.5px var(--f);color:var(--ink4);flex:none}
.ssfoot b{display:inline-grid;place-items:center;min-width:22px;height:22px;padding:0 6px;margin-right:5px;border-radius:7px;background:#fff;box-shadow:inset 0 0 0 1.5px #E6DEFB;font:700 11px var(--f);color:var(--ink3)}
/* the student */
.ssov.dl{align-items:center;padding:24px 16px}
.ssdlg{position:relative;width:min(700px,100%);max-height:calc(100vh - 48px);overflow:auto;border-radius:30px;background:#fff;box-shadow:0 40px 90px -30px rgba(1,7,60,.6)}
.ssdlg .x{position:absolute;top:22px;right:22px;z-index:3;width:38px;height:38px;border-radius:12px;border:1.5px solid #E2DAF5;background:rgba(255,255,255,.85);color:var(--ink3);font:600 15px var(--f);cursor:pointer}
.ssdlg .x:hover{background:#fff;color:var(--ink)}
.sshero{position:relative;overflow:hidden;padding:30px 40px 28px;background:#FBF8FF;border-bottom:1.5px solid #F1ECFB}
.sshero .g1,.sshero .g2,.sshero .g3{position:absolute;border-radius:50%;filter:blur(60px);pointer-events:none}
.sshero .g1{width:340px;height:340px;left:-120px;top:-200px;background:#F1B6FA;opacity:.7}
.sshero .g2{width:320px;height:320px;right:-90px;top:-170px;background:#9BB6FF;opacity:.6}
.sshero .g3{width:260px;height:260px;right:32%;top:-40px;background:#FFC9B0;opacity:.45}
.sshero .motif{position:absolute;right:34px;bottom:-24px;width:170px;height:170px;color:#4101F7;opacity:.09;transform:rotate(-18deg);pointer-events:none}
.sshero .in{position:relative}
.sseb{display:inline-flex;align-items:center;gap:9px;padding:8px 15px 8px 13px;border-radius:999px;background:rgba(255,255,255,.78);box-shadow:0 10px 30px -18px rgba(65,1,247,.5);font:700 11.5px var(--f);letter-spacing:.14em;color:#4a4466}
.sseb i{width:8px;height:8px;border-radius:50%;background:#3DDC97}
.sseb.due i{background:#F5B83D}.sseb.wnr i,.sseb.refund i{background:#E5484D}.sseb.past i{background:#B9B3CC}
.sshero h2{font:800 46px/1.06 var(--f);letter-spacing:-1.8px;margin-top:16px;padding:0 60px 4px 0;word-break:break-word;background:linear-gradient(90deg,#4101F7 0%,#6601FD 35%,#DD30B1 75%,#F1B6FA 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.sschips{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
.sschips span{display:inline-flex;align-items:center;gap:7px;padding:7px 13px;border-radius:999px;background:rgba(255,255,255,.8);box-shadow:0 0 0 1.5px #E6DEFB;font:600 13px var(--f);color:var(--ink)}
.sschips svg{width:15px;height:15px;color:var(--v)}
.sscourses{display:flex;flex-direction:column;gap:10px}
.sscr{display:flex;align-items:center;gap:14px;border-radius:16px;background:#F8F5FF;padding:14px 16px}
.sscr.on{box-shadow:inset 0 0 0 1.5px #CDBDF7;background:#F4EEFF}
.sscr .tx{flex:1;min-width:0}
.sscr b{display:block;font:700 16px var(--f);color:var(--ink)}
.sscr span{display:block;font:500 13.5px var(--f);color:var(--ink3);margin-top:3px}
.sscr span em{font-style:normal;font-weight:700;color:var(--ink)}
.sscr .pst{flex:none;display:inline-flex;align-items:center;gap:7px;border-radius:999px;padding:6px 12px;font:600 12.5px var(--f);background:#fff;color:#4a4466;box-shadow:0 0 0 1.5px #E6DEFB;white-space:nowrap}
.sscr .pst i{width:8px;height:8px;border-radius:50%;background:#3DDC97}
.sscr .pst.due i{background:#F5B83D}.sscr .pst.wnr i,.sscr .pst.refund i{background:#E5484D}.sscr .pst.past i{background:#B9B3CC}
.sstot .ten{margin-top:14px;padding-top:12px;border-top:1.5px solid rgba(65,1,247,.1)}
.sstot .ten b{font:800 22px/1.2 var(--f);letter-spacing:-.4px;margin-top:2px}
.ssten{display:flex;align-items:baseline;gap:14px;border-radius:16px;background:#F8F5FF;padding:14px 16px;margin-bottom:10px}
.ssten small{font:600 12.5px var(--f);color:var(--ink4)}.ssten b{font:800 20px var(--f);color:var(--ink)}.ssten span{font:500 13px var(--f);color:var(--ink3)}
.ssjr{padding:26px 40px 22px;border-bottom:1.5px solid #F1ECFB}
.ssjr .top{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:16px}
.ssjr h4,.sssec h4{font:800 10.5px var(--f);letter-spacing:.16em;text-transform:uppercase;color:var(--ink4)}
.ssjr .top b{font:800 15px var(--f);color:var(--ink);white-space:nowrap}
.ssjr .top b em{font-style:normal;color:var(--v)}
.ssbar{position:relative;height:10px;border-radius:99px;background:#EEE9FB;margin:0 8px}
.ssbar .fill{position:absolute;left:0;top:0;bottom:0;border-radius:99px;background:linear-gradient(90deg,#4101F7 0%,#DD30B1 75%,#F5906F 100%)}
.ssbar .dot{position:absolute;top:50%;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;background:#fff;box-shadow:0 0 0 3px #8F6BF8}
.ssbar .dot.e{box-shadow:0 0 0 3px #E6DEFB}
.ssbar .now{position:absolute;top:50%;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:#fff;box-shadow:0 0 0 4px #DD30B1,0 6px 14px rgba(221,48,177,.45)}
.ssmarks{position:relative;height:42px;margin:10px 8px 0}
.ssmarks div{position:absolute;top:0;transform:translateX(-50%);text-align:center;white-space:nowrap}
.ssmarks div.l{transform:none;text-align:left}.ssmarks div.r{transform:translateX(-100%);text-align:right}
.ssmarks b{display:block;font:700 13px var(--f);color:var(--ink)}
.ssmarks span{font:600 12px var(--f);color:var(--ink4)}
.sssec{padding:22px 40px 26px}
.sssec+.sssec{border-top:1.5px solid #F1ECFB}
.sssec h4{margin-bottom:12px}
.sstiles{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
.sstl{border-radius:16px;background:#F8F5FF;padding:13px 15px;min-width:0}
.sstl small{display:block;font:600 12.5px var(--f);color:var(--ink4)}
.sstl b{display:block;font:700 16px var(--f);color:var(--ink);margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sstl.lk b,.sstl.no b{font:500 13.5px var(--f);color:var(--ink4);display:flex;align-items:center;gap:6px;margin-top:5px;white-space:normal}
.sstl.lk svg{width:13px;height:13px;flex:none}
.ssfees{display:grid;grid-template-columns:1.2fr 1fr;gap:20px;align-items:start}
.sstot{border-radius:20px;padding:18px 20px;background:linear-gradient(135deg,#F4EEFF,#FFF1F8)}
.sstot small{font:600 12.5px var(--f);color:var(--ink3)}
.sstot b{display:block;font:800 36px/1.1 var(--f);letter-spacing:-1.2px;color:var(--ink);margin-top:4px}
.sstot p{font:500 13px/1.45 var(--f);color:var(--ink3);margin-top:6px}
.sspay{display:flex;flex-direction:column}
.sspay div{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1.5px dashed #EEE9FB;font:600 14px var(--f);color:var(--ink);white-space:nowrap}
.sspay div:last-child{border-bottom:0}
.sspay span{color:var(--ink3);font-weight:500;white-space:normal}
.sspay span small{display:block;font:500 12px var(--f);color:var(--ink4)}
.sslock{display:flex;align-items:center;gap:10px;padding:14px 16px;border-radius:14px;background:#F8F6FD;font:500 14.5px var(--f);color:var(--ink3)}
.sslock svg{width:16px;height:16px;flex:none;color:var(--ink4)}
.ssload{padding:30px 40px;font:500 15px var(--f);color:var(--ink3)}
.ssjv h4{display:flex;align-items:center;justify-content:space-between;gap:12px}
.ssjv .sbt{font:500 13.5px var(--f);color:var(--ink3);margin:-4px 0 4px}
.jcp{border:0;border-radius:11px;padding:7px 12px;font:700 12.5px var(--f);color:var(--ink2);background:#fff;box-shadow:0 0 0 1px #E6E0F3;display:inline-flex;gap:7px;align-items:center;cursor:pointer;letter-spacing:0;text-transform:none}
.jcp:hover{color:var(--v);box-shadow:0 0 0 1.5px #C9B8FF}.jcp svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}.jcp:disabled{opacity:.6;cursor:default}
.jtl{position:relative;margin-top:16px;padding-left:34px}.jtl::before{content:"";position:absolute;left:11px;top:6px;bottom:10px;width:2px;background:#E8E1F7}
.jev{position:relative;padding:0 0 16px}
.jev .jd{position:absolute;left:-34px;top:1px;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;background:var(--v);box-shadow:0 0 0 4px #fff}
.jev .jd svg{width:13px;height:13px;fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.jev.up .jd{background:#fff;box-shadow:0 0 0 4px #fff,inset 0 0 0 2px #C9B8FF}.jev.late .jd{box-shadow:0 0 0 4px #fff,inset 0 0 0 2px #E0335F;background:#fff}
.jev.base .jd{background:#C9C2E2}.jev.ah .jd{background:#F5906F}
.jev .jh{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}.jev .jh b{font:700 15px var(--f);color:var(--ink)}.jev .jh em{font-style:normal;font:500 13px var(--f);color:var(--ink3)}
.jev.up .jh b{color:var(--ink2)}
.jev .jb{margin-top:6px;border-radius:14px;background:#FAF8FE;padding:10px 14px;font:500 13.5px/1.5 var(--f);color:var(--ink2)}
.jev.up .jb{background:none;box-shadow:inset 0 0 0 1.5px #EEE8FB;color:var(--ink3)}
.jev .jb .by{font:500 12.5px var(--f);color:var(--ink4);margin-top:6px}
.jev .jb .jt{display:inline-block;font:700 11px var(--f);border-radius:6px;padding:2px 6px;margin-right:6px}
.jt.Positive{background:#E3F7EE;color:#1E7A4E}.jt.Concern{background:#FDECEF;color:#B0204F}.jt.Request{background:#EEE8FB;color:#4A2FA8}
.jev .jb .jx{margin-top:6px;font:600 13px var(--f);color:#6A4BB5}
.jtoast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:140;background:#01073C;color:#fff;border-radius:14px;padding:12px 18px;font:600 14px Onest,system-ui,sans-serif}
@media (max-width:640px){
  .ssfab{right:16px;bottom:16px;width:52px;height:52px}
  .qam{right:16px;bottom:72px;width:min(340px,calc(100vw - 32px))}
  .ssov{padding:12px}
  .sssin{height:64px;padding:0 14px 0 18px}.sssin input{font-size:18px}
  .ssfoot{display:none}.ssit .go{display:none}
  .sshero,.ssjr,.sssec{padding-left:22px;padding-right:22px}.sshero h2{font-size:34px}
  .sstiles{grid-template-columns:1fr 1fr}.sscr{flex-wrap:wrap}.ssfees{grid-template-columns:1fr}
}`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

  const ICON={
    search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>',
    bolt:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>',
    x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    pin2:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    cart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6h15l-2 9H8L6 6z"/><path d="M6 6L5 3H2"/><circle cx="9" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/></svg>',
    again:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/></svg>',
    lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>',
    pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    note:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>'
  };
  // A faint outline of the learner's instrument, in the corner of the dialog
  const MOTIF={
    guitar:'<path d="M40 24l14-14"/><path d="M50 6l8 8"/><path d="M36 22c-4-1-8 0-10 3-1 2-1 4-3 5-3 1-7 0-11 4-5 5-4 13 1 18s13 6 18 1c4-4 3-8 4-11 1-2 3-2 5-3 3-2 4-6 3-10"/><circle cx="26" cy="38" r="4"/><path d="M33 31l-4 4"/>',
    keys:'<rect x="6" y="16" width="52" height="32" rx="4"/><path d="M16 16v32M26 16v32M36 16v32M46 16v32"/><path d="M13 16v18h6V16M33 16v18h6V16M43 16v18h6V16" fill="currentColor" fill-opacity=".5"/>',
    drums:'<ellipse cx="32" cy="30" rx="20" ry="7"/><path d="M12 30v14c0 4 9 7 20 7s20-3 20-7V30"/><path d="M14 14l12 12M50 14L38 26"/>',
    mic:'<rect x="24" y="6" width="16" height="28" rx="8"/><path d="M16 28c0 9 7 16 16 16s16-7 16-16"/><path d="M32 44v12M24 58h16"/>',
    violin:'<path d="M32 4v14"/><path d="M28 18c-6 0-9 4-8 9 1 3-2 5-2 9 0 8 6 14 14 14s14-6 14-14c0-4-3-6-2-9 1-5-2-9-8-9z"/><path d="M28 30h1M35 30h1M32 34v12"/><path d="M14 58l36-36"/>',
    note:'<path d="M24 46V14l28-6v32"/><circle cx="16" cy="46" r="8"/><circle cx="44" cy="40" r="8"/>'
  };
  const motifFor=c=>{ c=String(c||'').toLowerCase();
    return /guitar|ukulele|bass/.test(c)?'guitar':/piano|keyboard|keys/.test(c)?'keys':/drum|percussion|tabla|cajon/.test(c)?'drums':/vocal|sing|voice/.test(c)?'mic':/violin|cello|viola/.test(c)?'violin':'note'; };
  const STATUS={active:'Active student',due:'Renewal due',wnr:'Will not renew',refund:'Refunded',past:'Past student'};
  const CST={active:'Active',due:'Renewal due',wnr:'Will not renew',refund:'Refunded',past:'Ended'};
  const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const digits=s=>String(s||'').replace(/\D/g,'');
  const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const fd=n=>n?(n%100)+' '+MON[Math.floor(n/100)%100-1]+' '+Math.floor(n/10000):'';
  const toDate=n=>new Date(Math.floor(n/10000),Math.floor(n/100)%100-1,n%100);
  const money=a=>'₹'+Math.round(a||0).toLocaleString('en-IN');
  const phone=p=>{ const d=digits(p); return d.length===10?d.slice(0,5)+' '+d.slice(5):String(p||''); };
  
  // ── the button and the two layers ──
  const fab=document.createElement('button');fab.className='ssfab';fab.hidden=true;fab.setAttribute('aria-label','Quick actions');fab.setAttribute('aria-haspopup','menu');fab.setAttribute('aria-expanded','false');ICON.orbit='<svg class="orb" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19" fill="none" stroke="#fff" stroke-width="1.2" stroke-dasharray="2 3.5" opacity=".5"/><circle cx="24" cy="24" r="9.5" fill="none" stroke="#fff" stroke-width="5.5"/><g class="mn"><circle cx="37.4" cy="10.6" r="3.6" fill="#F5906F"/></g></svg>';fab.dataset.tip='Quick actions.';fab.innerHTML='<i class="dxf"></i>';
  const qa=document.createElement('div');qa.className='qam';qa.hidden=true;qa.setAttribute('role','menu');
  qa.innerHTML='<h6>Quick actions</h6><button class="qai qadx" type="button" role="menuitem" data-qa="dexter" hidden><span class="ic dxi"></span>Talk to Dexter.</button><button class="qai" type="button" role="menuitem" data-qa="find"><span class="ic">'+ICON.search+'</span>Find a learner.</button><button class="qai" type="button" role="menuitem" data-qa="visit"><span class="ic">'+ICON.pin2+'</span>Register a Centre Visit.</button><div class="qasep"></div><button class="qai" type="button" role="menuitem" disabled><span class="ic">'+ICON.cart+'</span>Register a Fresh Sale.<small>Coming soon.</small></button><button class="qai" type="button" role="menuitem" disabled><span class="ic">'+ICON.again+'</span>Register a Renewal.<small>Coming soon.</small></button>';
  const ov=document.createElement('div');ov.className='ssov';ov.hidden=true;
  ov.innerHTML='<div class="ssbox" role="dialog" aria-label="Find a student"><div class="sssin">'+ICON.search+'<input autocomplete="off" spellcheck="false"><button class="ssesc" type="button">ESC</button></div><div class="sscap"></div><div class="sslist"></div><div class="ssfoot"><span><b>↑</b><b>↓</b>to move.</span><span><b>Enter</b>to open.</span><span><b>Esc</b>to close.</span></div></div>';
  const dv=document.createElement('div');dv.className='ssov dl';dv.hidden=true;
  dv.innerHTML='<div class="ssdlg" role="dialog"></div>';
  document.body.append(fab,qa,ov,dv);
  const inp=ov.querySelector('input'), cap=ov.querySelector('.sscap'), list=ov.querySelector('.sslist'), dlg=dv.querySelector('.ssdlg');

  // Shown once someone is signed in
  const waitUser=setInterval(()=>{ if(window.ArtiumAuth&&ArtiumAuth.user&&ArtiumAuth.pages&&ArtiumAuth.pages.length){ fab.hidden=false; clearInterval(waitUser); } },800);

  // ── the students: fetched once, then filtered here as you type (fetched again after 15 minutes) ──
  let ALL=null, TEACHER=false, loadedAt=0, loading=null, ON=0, HITS=[];
  function load(){
    if(ALL&&Date.now()-loadedAt<9e5) return Promise.resolve();
    if(loading) return loading;
    return loading=ArtiumAuth.call('students',{}).then(j=>{
      if(j&&j.error) throw new Error(j.error);
      TEACHER=!!j.teacher;
      ALL=(j.list||[]).map(r=>({id:r[0],nm:r[1],ph:r[2],age:r[3],t:r[4],g:r[5],c:r[6],course:r[7],s:r[8],lnm:String(r[1]||'').toLowerCase(),lid:String(r[0]||'').toLowerCase(),did:digits(r[0]),dph:digits(r[2])}));
      loadedAt=Date.now(); placeholder();
    }).finally(()=>{loading=null;});
  }
  function placeholder(){ inp.placeholder=TEACHER?'Name or Student ID':'Name, mobile number or Student ID'; }
  placeholder();

  function openSearch(){
    document.body.classList.add('ssopen'); dv.hidden=true; ov.hidden=false; inp.value=''; inp.focus(); draw();
    if(!ALL){ cap.textContent=''; list.innerHTML='<div class="ssmsg">Getting the students ready.</div>';
      load().then(draw).catch(e=>{ list.innerHTML='<div class="ssmsg">Could not load the students. Please try again.</div>'; }); }
    else load().then(()=>{ if(!ov.hidden) draw(); }).catch(()=>{});
  }
  function closeAll(){ ov.hidden=true; dv.hidden=true; document.body.classList.remove('ssopen'); }
  // ── the quick actions menu ──
  function setMenu(on){ if(on){ const d=qa.querySelector('.qadx'); if(d) d.hidden=!(window.ArtiumDock&&ArtiumDock.live()); } qa.hidden=!on; document.body.classList.toggle('qaopen',on); fab.setAttribute('aria-expanded',String(on)); }
  // The form is the Register Centre Visit form of the Admissions page: it opens in a see-through layer over the current page and closes itself when done.
  let RVF=null;
  function rvNote(t){ let el=document.getElementById('qa-t'); if(!el){ el=document.createElement('div'); el.id='qa-t'; el.style.cssText='position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:120;background:#01073C;color:#fff;font:600 14px Onest,system-ui,sans-serif;padding:11px 18px;border-radius:14px;box-shadow:0 14px 30px -12px rgba(1,7,60,.6)'; document.body.appendChild(el); }
    el.textContent=t; el.hidden=false; clearTimeout(rvNote.t); rvNote.t=setTimeout(()=>{ el.hidden=true; },4500); }
  function closeRegister(){ if(RVF){ RVF.remove(); RVF=null; } }
  function openRegister(){
    closeRegister();
    RVF=document.createElement('iframe'); RVF.src='admhub.html#register'; RVF.title='Register a centre visit'; RVF.setAttribute('allowtransparency','true');
    RVF.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;background:transparent;z-index:95;color-scheme:normal'; document.body.appendChild(RVF);
  }
  window.addEventListener('message',e=>{ if(e.origin!==location.origin||!RVF||e.source!==RVF.contentWindow||!e.data||e.data.qa!=='rv') return; if(e.data.msg) rvNote(e.data.msg); closeRegister(); });
  // ── the dock: a page where Dexter works registers here, so a click calls him there ──
  let REG=null;
  const live=()=>REG&&[...document.querySelectorAll('iframe')].some(f=>f.contentWindow===REG.win&&!f.hidden)?REG:null;
  function dockDraw(){ const r=live(); fab.classList.toggle('away',!!(r&&r.away)); fab.dataset.tip='Quick actions.'; fab.setAttribute('aria-label','Quick actions'); }
  setInterval(dockDraw,500);
  window.ArtiumDock={
    register(win,open){ REG={win,open,away:false}; dockDraw(); },
    away(win,on){ if(REG&&REG.win===win){ REG.away=!!on; dockDraw(); } },
    live(){ return !!live(); },
    menu(){ setMenu(true); dockDraw(); qa.querySelector('.qai').focus({preventScroll:true}); }
  };
  // hover: a quick wave (dexter/b_wave.webp when there is one; a happy laugh until then)
  let WAVE='laugh'; { const t=new Image(); t.onload=()=>{WAVE='wave';}; t.src='dexter/b_wave.webp'; }
  fab.addEventListener('mouseenter',()=>{ if(matchMedia('(prefers-reduced-motion: reduce)').matches) return; const f=fab.querySelector('.dxf');
    f.style.backgroundImage=`url(dexter/b_${WAVE}.webp)`; f.style.animation='none'; void f.offsetWidth; f.style.animation=`ssdx 600ms steps(6,jump-none) 2 alternate`;
    f.onanimationend=()=>{ f.style.backgroundImage=''; f.style.animation=''; }; });
  fab.addEventListener('click',()=>{ setMenu(qa.hidden); dockDraw(); });
  qa.addEventListener('click',e=>{ const b=e.target.closest('[data-qa]'); if(!b) return; setMenu(false); if(b.dataset.qa==='dexter'){ const r=live(); if(r){ try{ r.open(); }catch(e){ REG=null; } } dockDraw(); return; } if(b.dataset.qa==='find') openSearch(); else openRegister(); });
  document.addEventListener('mousedown',e=>{ if(!qa.hidden&&!qa.contains(e.target)&&!fab.contains(e.target)) setMenu(false); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!qa.hidden){ setMenu(false); fab.focus(); } });
  ov.querySelector('.ssesc').addEventListener('click',closeAll);
  ov.addEventListener('mousedown',e=>{ if(e.target===ov) closeAll(); });
  dv.addEventListener('mousedown',e=>{ if(e.target===dv) closeAll(); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&(!ov.hidden||!dv.hidden)){ e.preventDefault(); closeAll(); } });

  // Highlights the typed part of a name or ID, or the typed digits inside a mobile number
  function mark(s,q){ const i=String(s).toLowerCase().indexOf(q); if(i<0||!q) return esc(s); return esc(s.slice(0,i))+'<mark>'+esc(s.slice(i,i+q.length))+'</mark>'+esc(s.slice(i+q.length)); }
  function markDigits(s,qd){
    const d=digits(s), i=d.indexOf(qd); if(i<0||!qd) return esc(s);
    let out='', k=0, open=false;
    for(const ch of String(s)){
      if(/\d/.test(ch)){ if(k===i){out+='<mark>';open=true;} out+=esc(ch); k++; if(open&&k===i+qd.length){out+='</mark>';open=false;} }
      else out+=esc(ch);
    }
    return out+(open?'</mark>':'');
  }
  function search(q){
    const ql=q.toLowerCase().replace(/\s+/g,' ').trim(), qn=ql.replace(/\s/g,''), qd=digits(q), letters=/[a-z]/.test(ql), idLike=/\d/.test(ql);
    const out=[];
    for(const r of ALL){
      let by=null, sc=9;
      if(idLike&&(r.lid.includes(qn)||(!letters&&qd.length>=3&&r.did.includes(qd)))){ by='id'; sc=r.lid.startsWith(qn)||r.did.startsWith(qd)?0:1; }
      else if(!letters&&qd.length>=3&&r.dph.includes(qd)){ by='ph'; sc=r.dph.startsWith(qd)?0:1; }
      else if(letters&&!idLike){ const i=r.lnm.indexOf(ql); if(i>=0){ by='nm'; sc=i===0?0:r.lnm[i-1]===' '?1:2; } }
      if(by) out.push({r,by,sc});
    }
    const live={active:0,due:0,wnr:1,refund:2,past:2};
    out.sort((a,b)=>a.sc-b.sc||(live[a.r.s]||0)-(live[b.r.s]||0)||a.r.nm.localeCompare(b.r.nm));
    return {hits:out,ql,qn,qd};
  }
  function draw(){
    if(!ALL) return;
    const q=inp.value.trim();
    if(q.replace(/\s/g,'').length<2){ HITS=[]; cap.textContent=''; list.innerHTML='<div class="ssmsg">'+(TEACHER?'Type a name or Student ID.':'Type a name, mobile number or Student ID.')+'</div>'; return; }
    const {hits,ql,qn,qd}=search(q);
    HITS=hits.slice(0,5); ON=0;
    cap.textContent=!hits.length?'':hits.length>5?'5 of '+hits.length+' students.':hits.length===1?'1 student.':hits.length+' students.';
    if(!hits.length){ list.innerHTML='<div class="ssmsg">No student matches that.</div>'; return; }
    list.innerHTML=HITS.map((h,i)=>{
      const r=h.r, f=[];
      let main;
      if(h.by==='ph'){ main=markDigits(phone(r.ph),qd); f.push(['Name',esc(r.nm)],['ID',esc(r.id)]); }
      else if(h.by==='id'){ main=r.lid.includes(qn)?mark(r.id,qn):markDigits(r.id,qd); f.push(['Name',esc(r.nm)]); if(r.ph) f.push(['Mobile',esc(phone(r.ph))]); }
      else { main=mark(r.nm,ql); f.push(['ID',esc(r.id)]); if(r.ph) f.push(['Mobile',esc(phone(r.ph))]); }
      if(r.age) f.push(['Age group',esc(r.age)]); if(r.t) f.push(['Teacher',esc(r.t)]); if(r.g) f.push(['Gender',esc(r.g)]);
      return '<div class="ssit'+(i===0?' on':'')+'" data-i="'+i+'"><div class="tx"><div class="nm">'+main+'</div><div class="mt">'+f.map(x=>'<span><em>'+x[0]+'</em>'+x[1]+'</span>').join('')+'</div></div><span class="go">Open →</span></div>';
    }).join('');
  }
  function setOn(i){ ON=(i+HITS.length)%HITS.length; list.querySelectorAll('.ssit').forEach((el,k)=>el.classList.toggle('on',k===ON)); const el=list.querySelector('.ssit.on'); el&&el.scrollIntoView({block:'nearest'}); }
  inp.addEventListener('input',draw);
  inp.addEventListener('keydown',e=>{
    if(!HITS.length) return;
    if(e.key==='ArrowDown'){e.preventDefault();setOn(ON+1);}
    else if(e.key==='ArrowUp'){e.preventDefault();setOn(ON-1);}
    else if(e.key==='Enter'){e.preventDefault();openStudent(HITS[ON].r);}
  });
  list.addEventListener('mousemove',e=>{ const it=e.target.closest('.ssit'); if(it&&+it.dataset.i!==ON) setOn(+it.dataset.i); });
  list.addEventListener('click',e=>{ const it=e.target.closest('.ssit'); if(it) openStudent(HITS[+it.dataset.i].r); });

  // ── the student dialog ──
  function hero(r,x){
    const C=x?x.courses:[{course:r.course}], s=(x&&x.status)||r.s||'active', m=x?x.main:null;
    const cname=c=>esc(c.course||'Course')+(c.level?' · '+esc(c.level):'');
    const chips=(((x&&x.c)||r.c)?'<span>'+ICON.pin+esc((x&&x.c)||r.c)+'</span>':'')+
      (C.length>1?'<span>'+ICON.note+C.length+' courses</span>':(C[0].course?'<span>'+ICON.note+cname(C[0])+'</span>':''));
    return '<div class="sshero"><i class="g1"></i><i class="g2"></i><i class="g3"></i><svg class="motif" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+MOTIF[motifFor((m&&m.course)||r.course)]+'</svg>'+
      '<div class="in"><span class="sseb '+s+'"><i></i>'+esc(STATUS[s]||STATUS.active).toUpperCase()+'</span><h2>'+esc((x&&x.nm)||r.nm)+'</h2><div class="sschips">'+chips+'</div></div></div>';
  }
  function journey(x,many){
    const nm=many&&x.course?esc(x.course)+' membership':'Membership';
    if(!x.joined||!x.end) return '<div class="ssjr"><div class="top"><h4>'+nm+'</h4></div><p style="font:500 14.5px var(--f);color:var(--ink3)">No membership dates are recorded for this course.</p></div>';
    const a=toDate(x.joined), b=toDate(x.end), span=Math.max(1,b-a), pos=d=>Math.max(0,Math.min(100,(toDate(d)-a)/span*100));
    const tp=Math.max(0,Math.min(100,(toDate(TODAY)-a)/span*100));
    const left=x.days>1?'<em>'+x.days+' days</em> left.':x.days===1?'<em>1 day</em> left.':x.days===0?'<em>Ends today.</em>':'Ended <em>'+(-x.days)+(x.days===-1?' day':' days')+'</em> ago.';
    const ren=(x.renewals||[]).filter(d=>d>x.joined&&d<x.end);
    const lastR=ren[ren.length-1], lp=lastR?pos(lastR):null;
    let dots='<i class="dot" style="left:0"></i>'+ren.map(d=>'<i class="dot" style="left:'+pos(d)+'%"></i>').join('')+'<i class="dot e" style="left:100%"></i><i class="now" style="left:'+tp+'%" title="Today"></i>';
    let marks='<div class="l" style="left:0"><b>Joined</b><span>'+fd(x.joined)+'</span></div>';
    if(lastR&&lp>22&&lp<78) marks+='<div style="left:'+lp+'%"><b>'+(ren.length>1?'Last renewed':'Renewed')+'</b><span>'+fd(lastR)+'</span></div>';
    marks+='<div class="r" style="left:100%"><b>'+(x.days<0?'Ended':'Ends')+'</b><span>'+fd(x.end)+'</span></div>';
    return '<div class="ssjr"><div class="top"><h4>'+nm+(x.months?' · '+x.months+(x.months===1?' month':' months'):'')+'</h4><b>'+left+'</b></div>'+
      '<div class="ssbar"><div class="fill" style="width:'+tp+'%"></div>'+dots+'</div><div class="ssmarks">'+marks+'</div></div>';
  }
  // Every course this person has bought, each with its own Student ID
  function courses(x){
    const many=x.courses.length>1;
    return '<div class="sssec"><h4>'+(many?'Courses':'Course')+'</h4><div class="sscourses">'+x.courses.map(c=>{
      const n=(c.renewals||[]).length, end=c.end?(c.days>=0?'ends on '+fd(c.end):'ended on '+fd(c.end)):'';
      const sub=['<em>'+esc(c.id)+'</em>',c.t?'with '+esc(c.t):'',n?'renewed '+(n===1?'once':n+' times'):'not renewed yet',end].filter(Boolean).join(' · ');
      return '<div class="sscr'+(many&&c.id===x.main.id?' on':'')+'"><div class="tx"><b>'+esc(c.course||'Course')+(c.level?' · '+esc(c.level):'')+'</b><span>'+sub.charAt(0).toUpperCase()+sub.slice(1)+'.</span></div><span class="pst '+c.status+'"><i></i>'+(CST[c.status]||'')+'</span></div>';
    }).join('')+'</div></div>';
  }
  // Tenure: days spent with the academy, as 3M 20D, or 1Y 2M 10D once past a year
  function tenure(from,to){
    if(!from||!to||to<from) return '';
    const a=toDate(from), b=toDate(to);
    let y=b.getFullYear()-a.getFullYear(), m=b.getMonth()-a.getMonth(), d=b.getDate()-a.getDate();
    if(d<0){ m--; d+=new Date(b.getFullYear(),b.getMonth(),0).getDate(); }
    if(m<0){ y--; m+=12; }
    return y>0?y+'Y '+m+'M '+d+'D':m>0?m+'M '+d+'D':d+'D';
  }
  function tenureNote(x){ return x.live?'Since '+fd(x.admitted)+', and counting.':'From '+fd(x.admitted)+' to '+fd(x.tenureTo)+'.'; }
  function tile(label,val,lock){
    if(lock) return '<div class="sstl lk"><small>'+label+'</small><b>'+ICON.lock+'Not shown to teachers.</b></div>';
    if(val===''||val==null) return '<div class="sstl no"><small>'+label+'</small><b>Not recorded.</b></div>';
    return '<div class="sstl"><small>'+label+'</small><b title="'+esc(val)+'">'+esc(val)+'</b></div>';
  }
  function fees(x,teacher){
    const ten=tenure(x.admitted,x.tenureTo);
    if(teacher) return '<div class="sssec"><h4>Tenure and fees</h4>'+(ten?'<div class="ssten"><small>Tenure</small><b>'+ten+'</b><span>'+tenureNote(x)+'</span></div>':'')+'<div class="sslock">'+ICON.lock+'Fees and refunds are not shown to teachers.</div></div>';
    const many=x.courses.length>1, P=[], O=[], R=[];
    x.courses.forEach(c=>{ (c.pay||[]).forEach(p=>p.a&&P.push(Object.assign({cn:c.course},p))); (c.ot||[]).forEach(p=>p.a&&O.push(Object.assign({cn:c.course},p))); (c.rf||[]).forEach(p=>p.a&&R.push(Object.assign({cn:c.course},p))); });
    P.sort((a,b)=>a.d-b.d); O.sort((a,b)=>a.d-b.d); R.sort((a,b)=>a.d-b.d);
    const total=P.reduce((s,p)=>s+p.a,0)+O.reduce((s,p)=>s+p.a,0), rft=R.reduce((s,p)=>s+p.a,0);
    const note=R.length?money(rft)+' refunded'+(R[R.length-1].d?' on '+fd(R[R.length-1].d):'')+'.':'No refunds.';
    const cn=p=>many&&p.cn?esc(p.cn)+' · ':'';
    const rows=P.map(p=>'<div><span>'+(p.k==='fs'?'Admission':'Renewal')+'<small>'+cn(p)+fd(p.d)+(p.m?' · '+p.m+(p.m===1?' month':' months'):'')+'</small></span>'+money(p.a)+'</div>')
      .concat(O.map(p=>'<div><span>'+esc(p.n||'Other income')+'<small>'+(p.n?'Other income':'')+(p.d?(p.n?' · ':'')+fd(p.d):'')+'</small></span>'+money(p.a)+'</div>'))
      .concat(R.map(p=>'<div><span>Refund<small>'+cn(p)+fd(p.d)+'</small></span>−'+money(p.a)+'</div>'));
    return '<div class="sssec"><h4>Fees and tenure</h4><div class="ssfees"><div class="sstot"><small>Total paid</small><b>'+money(total)+'</b><p>'+note+'</p>'+
      (ten?'<div class="ten"><small>Tenure</small><b>'+ten+'</b><p>'+tenureNote(x)+'</p></div>':'')+'</div><div class="sspay">'+(rows.join('')||'<div><span>No payments are recorded.</span></div>')+'</div></div></div>';
  }
  /* ── Learner Journey: every conversation with the family, in order, from Learner Check-ins and Examinations ── */
  const isoN=s=>Number(String(s||'').replace(/-/g,''))||0;
  const FAMW={yes:'Yes',maybe:'Maybe',no:'No'},VERDW={ok:'On track',att:'Needs attention',crit:'Critical'};
  function jevents(j){
    const E=[];
    if(j.adm)E.push({k:'base',t:'Joined Artium',d:j.adm,b:''});
    if(j.first)E.push({k:'base',t:'First class',d:j.first,b:''});
    (j.ev||[]).forEach(o=>{
      let t=o.k==='ck'?'Day '+o.day+' check-in':o.k==='pc'?'Day '+o.day+' progress check':o.k==='ah'?'Ad-hoc conversation':(o.src||'Conversation');
      if(o.k==='ck'&&o.day===90&&o.ex)t=o.exOnly?'Day 90 exam interest':'Day 90 check-in and exam interest';
      const ex=o.ex?[o.day===90&&o.ex.go?'Teacher go-ahead '+(o.ex.go==='yes'?'Yes':'No'):'',o.ex.fam?'Family wants the exam '+(FAMW[o.ex.fam]||''):'',o.ex.verdict?'Verdict '+VERDW[o.ex.verdict]:''].filter(Boolean):[];
      E.push({k:o.k==='ah'?'ah':'done',t,d:o.date,day:o.k==='ck'||o.k==='pc'?o.day:0,types:o.types||[],items:o.items||[],by:[o.by,o.with,o.how].filter(Boolean).join(' · '),ex});
    });
    E.sort((a,b)=>isoN(a.d)-isoN(b.d)||(a.k==='base'?-1:1));
    const up=(j.up||[]).slice().sort((a,b)=>isoN(a.due)-isoN(b.due)).map(o=>{
      const g=Math.round((toDate(isoN(o.due))-toDate(isoN(j.today)))/864e5);
      return {k:g<0?'late':'up',t:'Day '+o.day+(o.k==='pc'?' progress check':o.day===90?' check-in and exam interest':' check-in'),d:o.due,
        when:g<0?'Overdue by '+(-g)+(g===-1?' day':' days'):g===0?'Due today':'Due '+fd(isoN(o.due))+', in '+g+(g===1?' day':' days'),
        b:o.k==='pc'?'Not yet recorded. Includes the teacher’s verdict and the exam conversation.':o.day===90?'Not yet recorded. Includes the exam interest questions.':'Not yet recorded.'};
    });
    return E.concat(up);
  }
  const TICKI='<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  function jhtml(j,name){
    const E=jevents(j),nd=E.filter(e=>e.k==='done').length,na=E.filter(e=>e.k==='ah').length,nu=E.filter(e=>e.k==='up'||e.k==='late').length;
    const first=esc(String(name||'').split(' ')[0]||'the learner');
    const body=E.map(e=>{
      const up=e.k==='up'||e.k==='late',when=up?e.when:(e.d?(e.k==='base'?fd(isoN(e.d)):'Done '+fd(isoN(e.d))):'');
      let b='';
      if(up||e.k==='base')b=e.b?'<div class="jb">'+esc(e.b)+'</div>':'';
      else{
        const its=(e.items||[]).map(i=>'<div><span class="jt '+esc(i.type)+'">'+esc(i.type)+'</span><b>'+esc(i.theme)+'.</b> '+esc(String(i.note||'').replace(/\s*\n\s*/g,' '))+'</div>').join('');
        const tys=!its&&(e.types||[]).length?(e.types||[]).map(t=>'<span class="jt '+esc(t)+'">'+esc(t)+'</span>').join(''):'';
        b='<div class="jb">'+(its||tys)+(e.ex.length?'<div class="jx">Exam: '+esc(e.ex.join(' · '))+'</div>':'')+(e.by?'<div class="by">'+esc(e.by)+'</div>':'')+'</div>';
      }
      const dot=up?'':(e.k==='base'?'':TICKI);
      return '<div class="jev '+e.k+'"><span class="jd">'+dot+'</span><div class="jh"><b>'+esc(e.t)+'</b><em>'+esc(when)+'</em></div>'+b+'</div>';
    }).join('');
    return '<h4>Learner Journey<button class="jcp" type="button" data-jcopy><svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"/></svg>Copy image</button></h4>'+
      '<div class="sbt">Every conversation with '+first+'’s family, in order. '+nd+' done'+(na?', '+na+' ad-hoc':'')+(nu?', '+nu+' coming up':'')+'.</div><div class="jtl">'+body+'</div>';
  }
  let JM=null;
  function jtoast(t){let el=document.getElementById('jtoast');if(!el){el=document.createElement('div');el.id='jtoast';el.className='jtoast';document.body.appendChild(el);}el.textContent=t;el.hidden=false;clearTimeout(jtoast.h);jtoast.h=setTimeout(()=>el.hidden=true,3500);}
  function jimage(m){   // the same way the other pages make an image: drawn on a canvas, then copied (or saved when the browser will not copy)
    const W=720,PAD=36,CW=W-PAD*2,S=2,F=(w,s)=>w+' '+s+'px Onest,system-ui,sans-serif',E=jevents(m.j);
    const c0=document.createElement('canvas').getContext('2d');
    const wrap=(t,w,f)=>{c0.font=f;const out=[];String(t||'').split(/\n/).forEach(p=>{let l='';p.split(/\s+/).forEach(x=>{const n=l?l+' '+x:x;if(c0.measureText(n).width>w&&l){out.push(l);l=x;}else l=n;});out.push(l);});return out;};
    const ops=[];let y=0;const T=(x,yy,t,f,col,al)=>ops.push(c=>{c.font=f;c.fillStyle=col;c.textAlign=al||'left';c.fillText(t,x,yy);});
    const R=(x,yy,w,h,r,col)=>ops.push(c=>{c.fillStyle=col;c.beginPath();c.roundRect(x,yy,w,h,r);c.fill();});
    const hh=118;ops.push(c=>{const g=c.createLinearGradient(0,0,W,hh);g.addColorStop(0,'#F1E8FF');g.addColorStop(1,'#FDEBF8');c.fillStyle=g;c.fillRect(0,0,W,hh);const b=c.createLinearGradient(0,0,W,0);b.addColorStop(0,'#4101F7');b.addColorStop(.5,'#6601FD');b.addColorStop(1,'#DD30B1');c.fillStyle=b;c.fillRect(0,0,W,5);});
    T(PAD,40,'LEARNER JOURNEY',F(800,11),'#4101F7');T(PAD,76,m.name,F(700,27),'#01073C');T(PAD,102,m.meta,F(500,12.5),'#6A6488');
    y=hh+30;const lineTop=y;
    E.forEach(e=>{
      const up=e.k==='up'||e.k==='late',when=up?e.when:(e.d?(e.k==='base'?fd(isoN(e.d)):'Done '+fd(isoN(e.d))):'');
      const col=up?'#FFFFFF':e.k==='base'?'#C9C2E2':e.k==='ah'?'#F5906F':'#4101F7',cy=y;
      ops.push(c=>{c.beginPath();c.arc(PAD+10,cy-4,10,0,7);c.fillStyle=col;c.fill();if(up){c.lineWidth=2;c.strokeStyle=e.k==='late'?'#E0335F':'#C9B8FF';c.stroke();}else if(e.k!=='base'){c.strokeStyle='#fff';c.lineWidth=2.4;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(PAD+5.5,cy-3.5);c.lineTo(PAD+9,cy);c.lineTo(PAD+15,cy-7.5);c.stroke();}});
      T(PAD+34,y,e.t,F(700,15),up?'#4A4466':'#01073C');T(W-PAD,y,when,F(500,12.5),e.k==='late'?'#B0204F':'#6A6488','right');y+=8;
      let lines=[];
      if(up||e.k==='base'){if(e.b)lines=wrap(e.b,CW-34-24,F(500,13)).map(t=>[t,'#6A6488']);}
      else{(e.items||[]).forEach(i=>wrap(i.type+' · '+i.theme+'. '+String(i.note||'').replace(/\s*\n\s*/g,' '),CW-34-24,F(500,13)).forEach(t=>lines.push([t,'#3B3550'])));
        if(!(e.items||[]).length&&(e.types||[]).length)lines.push([e.types.join(' · '),'#3B3550']);
        if(e.ex.length)wrap('Exam: '+e.ex.join(' · '),CW-34-24,F(600,12.5)).forEach(t=>lines.push([t,'#6A4BB5']));
        if(e.by)lines.push([e.by,'#8A83A6']);}
      if(lines.length){const bh=lines.length*19+16;R(PAD+34,y,CW-34,bh,12,up?'#FFFFFF':'#FAF8FE');if(up)ops.push(c=>{c.strokeStyle='#EEE8FB';c.lineWidth=1.5;c.beginPath();c.roundRect(PAD+34,y,CW-34,bh,12);c.stroke();});
        lines.forEach((l,i)=>T(PAD+34+12,y+22+i*19-3,l[0],F(500,13),l[1]));y+=bh;}
      y+=22;
    });
    const lt=lineTop,lb=y-30;ops.unshift(c=>{});ops.splice(2,0,c=>{c.fillStyle='#E8E1F7';c.fillRect(PAD+9,lt,2,Math.max(0,lb-lt));});
    T(W-PAD,y+4,'Artium Offline',F(600,11.5),'#8A83A6','right');y+=30;
    const cv=document.createElement('canvas');cv.width=W*S;cv.height=Math.ceil(y*S);const c=cv.getContext('2d');c.scale(S,S);c.fillStyle='#fff';c.fillRect(0,0,W,y);
    ops.forEach(op=>op(c));
    return new Promise((res,rej)=>cv.toBlob(b=>b?res(b):rej(new Error('Could not make the image')),'image/png'));
  }
  async function jcopy(btn){
    if(!JM)return;const old=btn.innerHTML;btn.disabled=true;const p=jimage(JM);
    try{
      if(!(navigator.clipboard&&window.ClipboardItem))throw new Error('no clipboard');
      await navigator.clipboard.write([new ClipboardItem({'image/png':p})]);jtoast('Journey copied as an image.');
    }catch(x){
      try{const b=await p,a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=JM.name+' - Learner Journey.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);jtoast('Your browser could not copy it, so the image was saved instead.');}
      catch(y){jtoast('Could not make the image. Please try again.');}
    }
    btn.disabled=false;btn.innerHTML=old;
  }
  let ask=0, TODAY=0;
  function openStudent(r){
    ov.hidden=true; dv.hidden=false;
    dlg.innerHTML='<button class="x" aria-label="Close">✕</button>'+hero(r,null)+'<div class="ssload">Getting '+esc(r.nm.split(' ')[0]||'the student')+'’s details.</div>';
    dlg.scrollTop=0;
    const me=++ask;
    ArtiumAuth.call('student',{id:r.id}).then(j=>{
      if(me!==ask||dv.hidden) return;
      if(!j||j.error||!j.student||!j.student.main){ dlg.querySelector('.ssload').textContent='Could not load this student. Please try again.'; return; }
      const x=j.student, t=!!j.teacher; TODAY=x.today;
      dlg.innerHTML='<button class="x" aria-label="Close">✕</button>'+hero(r,x)+journey(x.main,x.courses.length>1)+courses(x)+'<div class="sssec ssjv" id="ssjv"><h4>Learner Journey</h4><div class="sbt">Getting the conversations.</div></div>'+
        '<div class="sssec"><h4>Details</h4><div class="sstiles">'+tile('Date of admission',fd(x.admitted))+tile('Mobile',t?'':phone(x.ph),t)+tile('Age group',x.age)+tile('Gender',x.g)+'</div></div>'+
        fees(x,t);
      const nm0=x.nm||r.nm||'',mt0=[x.id,x.c,x.main&&x.main.course,x.main&&x.main.level,x.main&&x.main.t?'Teacher '+x.main.t:'',x.age].filter(Boolean).join(' · ');
      ArtiumAuth.call('lcJourney',{id:r.id}).then(jj=>{ if(me!==ask||dv.hidden) return; const box=dlg.querySelector('#ssjv'); if(!box) return;
        if(!jj||jj.error||!jj.ev){ box.innerHTML='<h4>Learner Journey</h4><div class="sbt">Could not load the journey.</div>'; return; }
        JM={j:jj,name:nm0,meta:mt0}; box.innerHTML=jhtml(jj,nm0); }).catch(()=>{ const box=dlg.querySelector('#ssjv'); if(box) box.innerHTML='<h4>Learner Journey</h4><div class="sbt">Could not load the journey.</div>'; });
    }).catch(()=>{ if(me===ask){ const l=dlg.querySelector('.ssload'); if(l) l.textContent='Could not load this student. Please try again.'; } });
  }
  dlg.addEventListener('click',e=>{ if(e.target.closest('.x')) closeAll(); const cb=e.target.closest('[data-jcopy]'); if(cb) jcopy(cb); });
  // Other pages (Student List) open a student here: window.parent.ArtiumStudent.open({id, nm, c, course, s})
  window.ArtiumStudent={open:r=>{ document.body.classList.add('ssopen'); openStudent(r); }};
})();
