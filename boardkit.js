/* Board kit: what the Centre Visits Board (Admissions) and the Renewal Board (Renewals) share.
   1. The dark Meter look for a board sub-page: the page gets the class "dk" while a board is open, and everything on it turns dark.
   2. The filter box: Course name, Course level, Teacher name, Age group and Gender. Several values can be ticked in each filter and the
      filters work together. A value left blank in the sheet shows as "Not recorded". The choices are kept on this device, one set per board. */
(function () {
  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  const NONE = '\u0000';   // the "Not recorded" value
  const CSS = `
body.dk{--tx:#F4F1FB;--t2:#DAD4EE;--mu:#A9A2C6;--mu2:#8E87AE;--li:#B9A4FF;--em:#F5906F;--hl:rgba(244,241,251,.12);--ln:rgba(244,241,251,.08);--gl:rgba(244,241,251,.04);--well:rgba(17,13,36,.55);--solid:#18122F;--ok:#3FCB8B;--no:#F04438;--not:#FFB4AE;
  background:radial-gradient(900px 500px at 8% -10%,rgba(102,1,253,.32),transparent 60%),radial-gradient(800px 480px at 100% -5%,rgba(221,48,177,.18),transparent 60%),#110D24;color:var(--t2);min-height:100vh}
.dk .clouds{display:none}
.dk .eyebrow{font:500 15px var(--f);letter-spacing:0;text-transform:none;color:var(--mu);margin-bottom:10px}
.dk h1{background:none;-webkit-background-clip:border-box;background-clip:border-box;color:var(--tx);font-weight:700;font-size:48px;letter-spacing:-1.5px}.dk h1 em{font-style:normal;color:var(--em)}
.dk .sub{color:var(--mu);font-weight:500;font-size:16px}.dk .upd{color:var(--mu)}
.dk .back{background:var(--gl);color:var(--tx);box-shadow:0 0 0 1px var(--hl)}.dk .back:hover{background:rgba(244,241,251,.08)}
.dk .seg{background:var(--gl);box-shadow:inset 0 0 0 1px var(--hl)}
.dk .ct small{color:var(--mu2)}.dk .ct span{color:var(--t2)}.dk .ct:hover{background:rgba(244,241,251,.06)}
.dk .ct[aria-pressed="true"]{background:rgba(185,164,255,.2);box-shadow:0 0 0 1px rgba(185,164,255,.35)}.dk .ct[aria-pressed="true"] small{color:var(--em)}.dk .ct[aria-pressed="true"] span{color:var(--tx)}
.dk .per{background:var(--well);box-shadow:0 0 0 1px var(--hl)}
.dk .per .t{background:rgba(244,241,251,.06)}.dk .per .t button{color:var(--mu)}.dk .per .t button[aria-pressed="true"]{background:rgba(185,164,255,.2);color:var(--tx);box-shadow:0 0 0 1px rgba(185,164,255,.35)}
.dk .per .m{background:rgba(244,241,251,.06);color:var(--t2)}.dk .per .m:hover{background:rgba(185,164,255,.2);color:var(--tx)}.dk .per .l{color:var(--tx)}
.dk .range{color:var(--mu)}.dk .range input{background:var(--well);color:var(--tx);border-color:var(--hl);color-scheme:dark}
.dk .sec{background:var(--gl);box-shadow:inset 0 0 0 1px var(--hl);border-radius:22px}
.dk .qh .no{color:var(--li);background:rgba(185,164,255,.14);border-radius:9px;padding:5px 9px;letter-spacing:0}
.dk .qh h2{color:var(--tx);font-size:22px;letter-spacing:-.3px}
.dk .ib{background:rgba(185,164,255,.14);color:var(--li);box-shadow:none}.dk .ib[aria-expanded="true"]{background:var(--li);color:#110D24}
.dk .dg .dc{background:var(--well);box-shadow:0 0 0 1px var(--hl)}.dk .dg .dn{color:var(--tx)}.dk .dg .dm{color:var(--mu)}
.dk .warn{background:rgba(185,164,255,.1);box-shadow:0 0 0 1px rgba(185,164,255,.25);color:var(--t2)}.dk .warn b{color:var(--tx)}
.dk .empty{color:var(--mu)}
/* the board */
.dk .bfoot{font:500 14px var(--f);color:var(--mu);margin:0 0 14px}
.dk .brow{display:grid;grid-template-columns:180px minmax(0,1fr);gap:18px;align-items:start;padding:18px 0;border-top:1px solid var(--ln)}.dk .brow.first{border-top:0;padding-top:4px}
.dk .bl b{display:block;font:700 17px var(--f);color:var(--tx)}.dk .bl span{display:block;font:500 13.5px/1.4 var(--f);color:var(--mu);margin-top:4px}
.dk .bl .cn{display:inline-block;margin-top:10px;font:600 13px var(--f);font-style:normal;color:var(--t2);background:rgba(244,241,251,.06);border-radius:8px;padding:4px 9px}
.dk .bg5{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;align-items:start}
.dk .bk{position:relative;display:block;width:100%;min-height:118px;text-align:left;border:0;border-radius:16px;background:var(--well);box-shadow:inset 0 0 0 1px var(--hl);padding:14px 14px 13px 17px;overflow:hidden;cursor:pointer;font-family:var(--f)}
.dk .bk::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;border-radius:0;background:var(--c)}
.dk .bk .t{display:flex;justify-content:space-between;align-items:flex-start;gap:6px;font:600 14px var(--f);color:var(--t2)}
.dk .bk .t svg{width:14px;height:14px;fill:none;stroke:var(--mu);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;flex:none;margin-top:2px;transition:transform .15s}
.dk .bk .vv{display:block;font:700 30px/1.1 var(--f);color:var(--tx);margin:8px 0 2px;letter-spacing:-.6px}.dk .bk .vv small{font:500 13px var(--f);color:var(--mu2);margin-left:6px;letter-spacing:0}
.dk .bk .d{display:block;font:500 12.5px/1.35 var(--f);color:var(--mu);margin-top:2px}
.dk .bk:hover{box-shadow:inset 0 0 0 1px rgba(185,164,255,.5)}
.dk .bk.open{background:rgba(65,1,247,.22);box-shadow:inset 0 0 0 1px rgba(185,164,255,.55);border-radius:16px}.dk .bk.open .t svg{transform:rotate(180deg);stroke:var(--li)}
.dk .bk.lock{cursor:default}.dk .bk.zero{opacity:.5}
.dk .bk.drop{background:rgba(185,164,255,.12);box-shadow:inset 0 0 0 1.5px var(--li);opacity:1}
.dk .dl{margin-top:8px;border-radius:14px;background:rgba(17,13,36,.7);box-shadow:inset 0 0 0 1px var(--hl);padding:8px;display:flex;flex-direction:column;gap:7px;max-height:620px;overflow:auto}
.dk .dl-h{display:flex;justify-content:space-between;font:500 12px var(--f);color:var(--mu2);padding:4px 6px 2px}
.dk .dl .emp{font:500 13px var(--f);color:var(--mu);padding:14px 6px;text-align:center}
.dk .vc{position:relative;display:block;width:100%;text-align:left;border:0;border-radius:12px;background:var(--solid);box-shadow:inset 0 0 0 1px var(--ln);padding:11px 12px 11px 24px;cursor:pointer;font-family:var(--f)}
.dk .vc:hover{box-shadow:inset 0 0 0 1px rgba(185,164,255,.45)}.dk .vc[draggable=true]{cursor:grab}.dk .vc.dragging{opacity:.35}
.dk .vc .gr{position:absolute;left:9px;top:13px;width:6px;height:14px;background-image:radial-gradient(var(--mu2) 1.2px,transparent 1.5px);background-size:3px 4px;opacity:.8}
.dk .vc b{display:block;font:600 14px var(--f);color:var(--tx);padding-right:54px}
.dk .vc .ph{display:block;font:500 12.5px var(--f);color:var(--mu);margin-top:2px}
.dk .vc .tg2{display:flex;flex-wrap:wrap;gap:5px;margin:8px 0 6px}.dk .vc .tg2 span{font:500 11.5px var(--f);color:var(--t2);background:rgba(185,164,255,.12);border-radius:6px;padding:3px 7px}
.dk .vc .tc{display:block;font:500 12px var(--f);color:var(--mu);margin-top:3px}.dk .vc .tc em{font-style:normal;color:var(--t2)}
.dk .vc .nd{position:absolute;right:10px;top:10px;font:600 11.5px var(--f);color:var(--t2);background:rgba(244,241,251,.08);border-radius:7px;padding:3px 7px}.dk .vc .nd.late{color:var(--not);background:rgba(240,68,56,.16)}
.dk .more{display:block;margin:4px auto 6px;border:0;background:rgba(185,164,255,.14);color:var(--li);border-radius:10px;padding:8px 14px;font:600 13px var(--f);cursor:pointer}
.dk .cdec,.dk .copen{--c:#B9A4FF}.dk .ccl{--c:#F08BD6}.dk .chold{--c:#7FB2FF}.dk .cwon{--c:#3FCB8B}.dk .cx{--c:#F04438}
.dk .st{display:inline-block;border-radius:999px;padding:5px 11px;font:600 12.5px var(--f);white-space:nowrap;box-shadow:none}
.dk .s-dec,.dk .s-open,.dk .s-no{background:rgba(185,164,255,.16);color:var(--li)}.dk .s-cl{background:rgba(240,139,214,.16);color:#F5B3E4}.dk .s-hold{background:rgba(127,178,255,.16);color:#A9CBFF}
.dk .s-won{background:rgba(63,203,139,.16);color:#7FE0B2}.dk .s-x{background:rgba(240,68,56,.16);color:var(--not)}
/* dialogs (full rules, so a page without its own dialog styles can use them) */
.dk .veil{position:fixed;inset:0;z-index:80;background:rgba(8,5,22,.72);backdrop-filter:blur(3px);display:grid;place-items:center;padding:20px;overflow:auto}
.dk .dlx{width:min(880px,100%);max-height:calc(100vh - 40px);overflow:auto;padding:24px 26px;background:var(--solid);box-shadow:0 0 0 1px var(--hl),0 30px 80px rgba(0,0,0,.6);color:var(--t2);border-radius:22px;font-family:var(--f);position:relative}
.dk .dlx.sm{width:min(480px,100%)}.dk .dlx h3{margin:4px 0 4px}
.dk .mv{display:flex;align-items:center;gap:10px;margin:14px 0 4px;flex-wrap:wrap}.dk .mv svg{width:18px;height:18px;fill:none;stroke-width:2.2;stroke-linecap:round}
.dk .fl{display:flex;flex-direction:column;gap:6px;margin-top:16px}
.dk .fl input,.dk .fl select,.dk .fl textarea{border:0;border-radius:12px;font:500 14.5px var(--f);padding:0 14px;height:44px;outline:0;width:100%}
.dk .fl textarea{height:80px;padding:12px 14px;resize:vertical}
.dk .acts{display:flex;justify-content:flex-end;gap:10px;margin-top:22px;flex-wrap:wrap}
.dk .bx{border-radius:12px;padding:10px 16px;font:600 14px var(--f);cursor:pointer}
.dk .bs{border:0;background:linear-gradient(135deg,#4101F7,#6601FD);color:#fff;border-radius:12px;padding:11px 18px;font:600 14px var(--f);cursor:pointer}.dk .bs:disabled{opacity:.55;cursor:default}
.dk .er{margin-top:14px;font:500 13.5px/1.5 var(--f);border-radius:12px;padding:10px 14px}
.dk .rbx{position:absolute;top:18px;right:18px;width:36px;height:36px;border:0;border-radius:11px;background:rgba(244,241,251,.06);box-shadow:0 0 0 1px var(--hl);color:var(--t2);font:600 14px var(--f);cursor:pointer}
.dk .rbc{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.dk .rbc span{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;background:rgba(244,241,251,.06);box-shadow:0 0 0 1px var(--hl);font:500 13px var(--f);color:var(--tx)}
.dk .rbh4{font:600 13px var(--f);color:var(--mu2);margin:22px 0 10px}
.dk .rbg{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.dk .rbt{border-radius:14px;background:rgba(244,241,251,.05);padding:12px 14px;min-width:0}.dk .rbt small{display:block;font:500 12.5px var(--f);color:var(--mu2)}
.dk .rbt b{display:block;font:600 15px var(--f);color:var(--tx);margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dk .rbt.no b{font-weight:500;font-size:13.5px;color:var(--mu2)}
.dk .rbn{border-radius:14px;background:rgba(244,241,251,.05);padding:12px 14px;font:500 14.5px/1.55 var(--f);color:var(--t2);white-space:pre-line;max-height:180px;overflow:auto}.dk .rbn.no{color:var(--mu2);font-size:13.5px}
.dk .rbf{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:22px;padding-top:18px;border-top:1px solid var(--ln)}
.dk .rbf .re-ac{margin:0;gap:8px}.dk .rbf .re-b{height:38px;padding:0 13px 0 11px;border-radius:12px;background:rgba(244,241,251,.06);box-shadow:0 0 0 1px var(--hl);font:600 13px var(--f);color:var(--t2)}
.dk .rbf .re-b svg{width:15px;height:15px;stroke:var(--li)}.dk .rbf .re-b:hover{background:rgba(185,164,255,.16);color:var(--tx)}
.dk .rbf select{height:38px;min-width:210px;padding:0 12px;border:0;border-radius:12px;background:var(--well);box-shadow:0 0 0 1px var(--hl);font:500 13.5px var(--f);color:var(--tx);color-scheme:dark;outline:0}
.dk .rbf .lab{font:600 13px var(--f);color:var(--mu2)}.dk .rbf .mvg{display:flex;align-items:center;gap:8px;margin-left:auto;flex-wrap:wrap}.dk .rbf .mvg select{min-width:180px}
.dk .vcgo{height:38px;padding:0 16px;border:0;border-radius:12px;font:600 13.5px var(--f);cursor:pointer}
@media (max-width:700px){.dk .rbg{grid-template-columns:repeat(2,minmax(0,1fr))}}
.dk .dlx .kk{font:500 13px var(--f);letter-spacing:0;text-transform:none;color:var(--mu)}.dk .dlx h3{color:var(--tx);font-weight:700;font-size:24px;letter-spacing:-.4px}
.dk .mv svg{stroke:var(--mu)}
.dk .fl label{font:500 13px var(--f);letter-spacing:0;text-transform:none;color:var(--mu)}
.dk .fl input,.dk .fl select,.dk .fl textarea{background:var(--well);color:var(--tx);box-shadow:0 0 0 1px var(--hl);font-weight:500;color-scheme:dark}
.dk .fl input:focus,.dk .fl select:focus,.dk .fl textarea:focus{box-shadow:0 0 0 1.5px var(--li)}
.dk .fl textarea::placeholder{color:var(--mu2)}.dk .fl small{color:var(--mu2)}
.dk .bx{background:rgba(244,241,251,.06);border:1px solid var(--hl);color:var(--t2)}
.dk .er{background:rgba(240,68,56,.14);color:var(--not)}
.dk .vcard{background:var(--solid);box-shadow:0 0 0 1px var(--hl),0 40px 90px rgba(0,0,0,.6)}
.dk .vcard .vcx{background:rgba(244,241,251,.06);border-color:var(--hl);color:var(--t2)}
.dk .vch{background:rgba(65,1,247,.14);border-bottom-color:var(--ln)}.dk .vch .g1,.dk .vch .g2,.dk .vch .g3{opacity:.22}.dk .vch .motif{stroke:var(--li);opacity:.12}
.dk .vceb{background:rgba(244,241,251,.08);box-shadow:none;color:var(--t2);letter-spacing:.06em}
.dk .vch h2{background:none;color:var(--tx);-webkit-background-clip:border-box;background-clip:border-box;font-weight:700}
.dk .vcchips span{background:rgba(244,241,251,.06);box-shadow:0 0 0 1px var(--hl);color:var(--tx)}.dk .vcchips span.mu{color:var(--mu)}
.dk .vcchips svg,.dk .vcl svg{stroke:var(--li)}
.dk .vcs+.dk .vcs,.dk .vcs+.vcs{border-top-color:var(--ln)}.dk .vcs h4{color:var(--mu2);letter-spacing:.04em;text-transform:none;font:600 13px var(--f)}
.dk .vct{background:rgba(244,241,251,.05)}.dk .vct small{color:var(--mu2)}.dk .vct b{color:var(--tx)}.dk .vct.no b{color:var(--mu2)}
.dk .vcl{background:rgba(244,241,251,.05);color:var(--mu)}.dk .vcn{background:rgba(244,241,251,.05);color:var(--t2)}.dk .vcn.no{color:var(--mu2)}
.dk .vcf{background:rgba(17,13,36,.5);border-top-color:var(--ln)}
.dk .vcard .re-b{background:rgba(244,241,251,.06);box-shadow:0 0 0 1px var(--hl);color:var(--t2)}.dk .vcard .re-b svg{stroke:var(--li)}.dk .vcard .re-b:hover{background:rgba(185,164,255,.16);color:var(--tx)}
.dk .vclab{color:var(--mu2);letter-spacing:.04em;text-transform:none;font:600 13px var(--f)}
.dk .vcrow select{background:var(--well);box-shadow:0 0 0 1px var(--hl);color:var(--tx);color-scheme:dark}
.dk .vcgo{background:rgba(185,164,255,.18);color:var(--tx)}.dk .vcgo:hover{background:rgba(185,164,255,.28)}
/* the filter box */
.bf{border-radius:20px;background:var(--gl);box-shadow:inset 0 0 0 1px var(--hl);padding:16px 18px;margin:0 0 22px;position:relative;z-index:6}
.bf-h{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:12px}.bf-h b{font:600 15px var(--f);color:var(--tx)}
.bf-h .cnt{font:500 14px var(--f);color:var(--mu)}.bf-h .cnt em{font-style:normal;font-weight:600;color:var(--tx)}
.bf-h .clr{margin-left:auto;border:0;background:none;font:600 14px var(--f);color:var(--li);cursor:pointer}.bf-h .clr:disabled{color:var(--mu2);opacity:.5;cursor:default}
.bf-g{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
.bf-d{position:relative;display:flex;flex-direction:column;gap:6px;min-width:0}.bf-d>label{font:500 13px var(--f);color:var(--mu)}
.bf-d>button{display:flex;align-items:center;gap:8px;height:44px;border:0;border-radius:13px;background:var(--well);box-shadow:inset 0 0 0 1px var(--hl);padding:0 14px;font:500 14px var(--f);color:var(--mu);text-align:left;width:100%;cursor:pointer}
.bf-d>button span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bf-d>button.on{color:var(--tx);background:rgba(65,1,247,.22);box-shadow:inset 0 0 0 1px rgba(185,164,255,.55)}
.bf-d>button i{font:600 12px var(--f);font-style:normal;color:#110D24;background:var(--li);border-radius:999px;padding:2px 7px}
.bf-d>button svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;flex:none;opacity:.7}
.bf-p{color-scheme:dark;position:absolute;top:calc(100% + 6px);left:0;min-width:100%;width:max-content;max-width:300px;z-index:40;border-radius:16px;background:var(--solid);box-shadow:0 0 0 1px var(--hl),0 18px 50px rgba(0,0,0,.5);padding:8px}
.bf-d:nth-child(n+4) .bf-p{left:auto;right:0}
.bf-p .q{width:100%;height:38px;border:0;border-radius:10px;background:var(--well);box-shadow:inset 0 0 0 1px var(--ln);padding:0 12px;font:500 13.5px var(--f);color:var(--tx);margin-bottom:6px;outline:0}.bf-p .q::placeholder{color:var(--mu2)}
.bf-p .ls{max-height:280px;overflow:auto}
.bf-p label{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;font:500 14px var(--f);color:var(--t2);cursor:pointer}.bf-p label:hover{background:rgba(244,241,251,.06)}
.bf-p label input{width:17px;height:17px;accent-color:#B9A4FF;flex:none;margin:0}.bf-p label small{margin-left:auto;padding-left:14px;font:500 13px var(--f);color:var(--mu2)}.bf-p label.nil{color:var(--mu)}
.bf-p .ft{display:flex;justify-content:space-between;border-top:1px solid var(--ln);margin-top:4px;padding:8px 10px 4px}.bf-p .ft button{border:0;background:none;font:600 13px var(--f);color:var(--li);cursor:pointer}
.bf-c{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.bf-c span{display:inline-flex;align-items:center;gap:8px;font:500 13px var(--f);color:var(--tx);background:rgba(185,164,255,.14);box-shadow:inset 0 0 0 1px rgba(185,164,255,.3);border-radius:999px;padding:5px 6px 5px 12px}
.bf-c span em{font-style:normal;color:var(--mu)}.bf-c span button{width:20px;height:20px;border:0;border-radius:50%;background:rgba(244,241,251,.1);color:var(--t2);font:600 11px var(--f);cursor:pointer;display:grid;place-items:center}
.bf-note{font:500 13px var(--f);color:var(--mu);margin:16px 0 0}
@media (max-width:900px){.bf-g{grid-template-columns:repeat(2,minmax(0,1fr))}.dk .bg5{grid-template-columns:repeat(2,minmax(0,1fr))}.dk .brow{grid-template-columns:1fr}.dk h1{font-size:36px}}
@media (max-width:520px){.bf-g{grid-template-columns:1fr}.dk .bg5{grid-template-columns:1fr}.bf-p{max-width:calc(100vw - 60px)}}`;
  let styled = false;
  const style = () => { if (styled) return; styled = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); };
  const CHEV = '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';
  const SHORT = { course: 'Course', level: 'Level', teacher: 'Teacher', age: 'Age', gender: 'Gender' };
  const all = [];

  /* cfg: {key: the localStorage key, defs: [[field, label, "All …"]], val(x, field) → text, onChange()} */
  function filters(cfg) {
    style();
    let S = (() => { try { return JSON.parse(store(cfg.key) || '{}') || {}; } catch (e) { return {}; } })();
    Object.keys(S).forEach(k => { if (!Array.isArray(S[k]) || !S[k].length) delete S[k]; });
    let OPEN = null;
    const v = (x, k) => { const t = String(cfg.val(x, k) == null ? '' : cfg.val(x, k)).trim(); return t || NONE; };
    const save = () => store(cfg.key, JSON.stringify(S));
    const okBut = (x, skip) => cfg.defs.every(([k]) => k === skip || !S[k] || S[k].includes(v(x, k)));
    const F = {
      key: cfg.key,
      ok: x => okBut(x, null),
      active: () => Object.keys(S).length > 0,
      get open() { return OPEN; },
      // the box itself; items = everyone in the period before filtering, noun = "visitor" or "learner"
      html(items, noun) {
        const shown = items.filter(F.ok).length, on = F.active();
        const dd = ([k, lab, allT]) => {
          const sel = S[k] || [], one = sel.length === 1 ? (sel[0] === NONE ? 'Not recorded' : sel[0]) : '';
          let pop = '';
          if (OPEN === k) {
            const base = items.filter(x => okBut(x, k)), cnt = new Map();
            base.forEach(x => { const t = v(x, k); cnt.set(t, (cnt.get(t) || 0) + 1); });
            sel.forEach(t => { if (!cnt.has(t)) cnt.set(t, 0); });
            const opts = [...cnt.keys()].sort((a, b) => a === NONE ? 1 : b === NONE ? -1 : a.localeCompare(b, undefined, { numeric: true }));
            pop = `<div class="bf-p" role="dialog" aria-label="${esc(lab)}">${opts.length > 7 ? `<input class="q" type="search" placeholder="Search ${esc(lab.toLowerCase())}" data-bfq="${k}" autocomplete="off">` : ''}
              <div class="ls">${opts.map(t => `<label class="${t === NONE ? 'nil' : ''}" data-bft="${esc(t === NONE ? 'not recorded' : t.toLowerCase())}"><input type="checkbox" data-bfk="${k}" value="${esc(t)}"${sel.includes(t) ? ' checked' : ''}>${t === NONE ? 'Not recorded' : esc(t)}<small>${cnt.get(t)}</small></label>`).join('') || '<label class="nil">Nothing to pick.</label>'}</div>
              <div class="ft"><button type="button" data-bfclr="${k}">Clear</button><button type="button" data-bfdone>Done</button></div></div>`;
          }
          return `<div class="bf-d" data-bfd="${k}"><label>${lab}</label><button type="button" class="${sel.length ? 'on' : ''}" data-bfo="${k}" aria-expanded="${OPEN === k}"><span>${sel.length ? esc(one || sel.length + ' picked') : allT}</span>${sel.length > 1 ? `<i>${sel.length}</i>` : ''}${CHEV}</button>${pop}</div>`;
        };
        const chips = cfg.defs.flatMap(([k]) => (S[k] || []).map(t => `<span><em>${SHORT[k] || k}</em>${t === NONE ? 'Not recorded' : esc(t)}<button type="button" data-bfx="${k}" data-v="${esc(t)}" aria-label="Remove">✕</button></span>`)).join('');
        return `<div class="bf" data-bfbox="${esc(cfg.key)}"><div class="bf-h"><b>Filters</b><span class="cnt">Showing <em>${shown.toLocaleString('en-IN')}</em> of ${items.length.toLocaleString('en-IN')} ${noun}${items.length === 1 ? '' : 's'}</span><button type="button" class="clr" data-bfall${on ? '' : ' disabled'}>Clear all</button></div>
          <div class="bf-g">${cfg.defs.map(dd).join('')}</div>${chips ? `<div class="bf-c">${chips}</div>` : ''}</div>`;
      },
      _click(t) {
        const box = t.closest('[data-bfbox]');
        if (!box || box.dataset.bfbox !== cfg.key) { if (OPEN && !t.closest('.bf-p')) { OPEN = null; cfg.onChange(); } return false; }
        const o = t.closest('[data-bfo]'); if (o) { OPEN = OPEN === o.dataset.bfo ? null : o.dataset.bfo; cfg.onChange(); if (OPEN) setTimeout(() => { const q = document.querySelector('.bf-p .q'); if (q) q.focus(); }, 0); return true; }
        if (t.closest('[data-bfdone]')) { OPEN = null; cfg.onChange(); return true; }
        const c = t.closest('[data-bfclr]'); if (c) { delete S[c.dataset.bfclr]; save(); cfg.onChange(); return true; }
        if (t.closest('[data-bfall]')) { S = {}; OPEN = null; save(); cfg.onChange(); return true; }
        const x = t.closest('[data-bfx]'); if (x) { const k = x.dataset.bfx, val = x.dataset.v; S[k] = (S[k] || []).filter(a => a !== val); if (!S[k].length) delete S[k]; save(); cfg.onChange(); return true; }
        if (!t.closest('.bf-p') && OPEN) { OPEN = null; cfg.onChange(); }
        return !!t.closest('.bf-p');
      },
      _change(t) {
        const k = t.dataset && t.dataset.bfk; if (!k) return false;
        const set = new Set(S[k] || []); if (t.checked) set.add(t.value); else set.delete(t.value);
        if (set.size) S[k] = [...set]; else delete S[k];
        save(); const q = document.querySelector('.bf-p .q'), qv = q ? q.value : '';
        cfg.onChange();
        if (qv) { const q2 = document.querySelector('.bf-p .q'); if (q2) { q2.value = qv; filterList(q2); q2.focus(); } }
        return true;
      },
      close() { if (OPEN) { OPEN = null; cfg.onChange(); return true; } return false; }
    };
    all.push(F);
    return F;
  }
  function filterList(q) { const s = q.value.trim().toLowerCase(), p = q.closest('.bf-p'); if (!p) return; p.querySelectorAll('label[data-bft]').forEach(l => { l.hidden = !!s && !l.dataset.bft.includes(s); }); }
  document.addEventListener('click', e => { for (const F of all) if (F._click(e.target)) { e.stopPropagation(); return; } }, true);
  document.addEventListener('change', e => { for (const F of all) if (F._change(e.target)) { e.stopPropagation(); return; } }, true);
  document.addEventListener('input', e => { if (e.target.dataset && e.target.dataset.bfq) { e.stopPropagation(); filterList(e.target); } }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') for (const F of all) if (F.close()) { e.stopPropagation(); return; } }, true);

  // dark mode for a board sub-page: on(true) while a board is open
  function dark(on) { style(); document.body.classList.toggle('dk', !!on); }
  window.BoardKit = { filters, dark, NONE };
})();
