/* Riyaz: the daily, weekly and monthly checklist, on the Control Centre (Daily Riyaz), and the Riyaz Monitor (only for the site owner).
   A Centre Manager ticks their own centre's Riyaz; the site's editors have their own (My Riyaz) and can look at every centre's without ticking.
   Ticks are saved through the data service (riyaz, riyazTick, riyazSociety). Points add up as items are done.
   A day is met when 80% of its required items are done (optional items earn points but are left out). Anything short on an earlier day of
   the week can be cleared until the week ends, and counts for the day it belonged to. */
(function () {
  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const go = k => { try { window.parent.location.hash = k; } catch (e) { location.hash = k; } };
  /* The items. pts: points for ticking it. n: a counter (target), each unit worth 2 points. link: a page on the site. off: not available yet. */
  const AREAS = {
    hyg: ['🌅', '#F5906F', 'Basic hygiene'], num: ['📊', '#6601FD', 'Review numbers'], ins: ['💡', '#2F4DB8', 'Insights log'],
    parent: ['🤝', '#4101F7', 'Parent and learner relationships'], admin: ['🗂️', '#8C7BD9', 'Class operations'], teach: ['🎼', '#E58BD8', 'Teacher management'],
    sales: ['📞', '#DD30B1', 'Sales operations'], social: ['📸', '#C9502A', 'Social media'], exam: ['🎓', '#4101F7', 'Exam journey'],
    data: ['🧹', '#6A6488', 'Data hygiene'], teacher: ['🎙️', '#E58BD8', 'Teacher relationships and experience']
  };
  /* sub: the steps of an item, ticked one by one or all at once. opt: optional, earns points but is left out of the completion %.
     tdisc: ticked by itself when a Teacher Discussion is recorded for the day.
     ex: an Exam journey check-in. The data service picks at most 3 learners a day for it, and it ticks itself as they are recorded on the Examinations page. */
  const ITEMS = {
    D: [
      ['exam', 'ex_d90', 'ASM interest check-in at D-90', { ex: 'd90', link: 'exams', sub: 'Ask each learner and family whether they want to take the exam.', i: 'At most 3 learners a day who have reached day 90 of their exam window, overdue first. It ticks itself as each check-in is recorded on the Examinations page.' }],
      ['exam', 'ex_d150', 'Exam plan check-in at D-150', { ex: 'd150', link: 'exams', sub: 'Day 240 for vocals. Confirm the exam and the family’s go-ahead.', i: 'At most 3 learners a day, overdue first. It ticks itself as each check-in is recorded on the Examinations page.' }],
      ['exam', 'ex_chk', 'Exam readiness check', { ex: 'chk', link: 'exams', sub: 'From day 210 (day 300 for vocals), then every 30 days. With the teacher, check whether each learner is ready to give the exam.', i: 'At most 3 learners a day, overdue first. It ticks itself as each readiness check is recorded on the Examinations page.' }],
      ['hyg', 'setup', 'Set up the centre as per the SOP', { i: 'Waiting in the reception should feel musical and calm.', subs: [
        ['clean', 'Classrooms and non-teaching areas are clean and presentable.'], ['fresh', 'Air fresheners are on in all classrooms and common areas.'],
        ['tv', 'The reception TV is on and plays Artium’s brand content.'], ['music', 'Child-friendly music plays in the reception on the Bluetooth speaker.'], ['light', 'The centre is well lit.']] }],
      ['num', 'ap_review', 'Review the Admissions Pipeline', { link: 'admissions' }],
      ['num', 'rp_review', 'Review the Renewal Pipeline', { link: 'pipeline' }],
      ['num', 'dt_review', 'Review the Daily Tracker', { link: 'daily' }],
      ['ins', 'insights', 'Register your insights for the day', { i: 'Note what the day’s numbers and conversations are saying.' }],
      ['ins', 'ppt', 'Update the Weekly Offline Review', { opt: 1, link: 'review' }],
      ['parent', 'parents', 'Meet 2 parents at the reception', { n: 2, i: 'Ask about their child’s progress and build rapport.' }],
      ['parent', 'catchup', 'Check in with 7 learners', { n: 7, auto: 1, sub: 'On a call or in person.' }],
      ['admin', 'absent', 'Tell marketing about absent teachers', { opt: 1 }],
      ['admin', 'attendance', 'Review the daily attendance', {}],
      ['admin', 'batches', 'Review scheduled vs completed batches', {}],
      ['teach', 'observe', 'Observe a class for 30 minutes', {}],
      ['teach', 'aha_watch', 'Watch the Aha moments shot today', {}],
      ['teach', 'teacher_talk', 'Hold 1 teacher discussion', { tdisc: 1, i: 'One a day, so you meet every teacher within the week.' }],
      ['sales', 'vis_calls', 'Call the Visited but not converted learners', { link: 'admissions' }],
      ['sales', 'ren_calls', 'Make renewal follow-up calls', { link: 'pipeline' }],
      ['social', 'story', 'Post at least one story', { sub: 'Pre-planned or spontaneous.' }],
      ['social', 'reel', 'Record a reel', { opt: 1 }]],
    W: [
      ['hyg', 'class_hyg', 'Review classroom hygiene', { i: 'Every classroom in order, instruments and requirements up to date, and teachers have what they need.' }],
      ['teach', 'audits', 'Audit 4 classes', { n: 4 }],
      ['admin', 'batch_opt', 'Optimise batches', { i: 'Make sure no teacher has dead hours or cold slots where the average batch size is low.' }],
      ['data', 'loose', 'Fix this week’s Loose Ends', { link: 'loose' }]],
    M: [['teacher', 'teacher_rr', 'Conduct Teacher R&R', { i: 'Rewards and recognition for the teachers.' }]]
  };
  /* The Centre Managers' daily list before 8 Dec 2026, so earlier days are still measured against what was asked then */
  const SINCE = '2026-12-08';
  /* The Exam journey items count from 9 Dec 2026 */
  const EXSINCE = '2026-12-09';
  const exOff = (x, d) => x[3].ex && d < EXSINCE;
  const OLD_D = ['tasks_done', 'setup', 'rp_review', 'ap_review', 'dt_review', 'insights', 'ren_calls', 'vis_calls', 'attendance', 'batches', 'observe', 'aha_watch', 'teacher_talk', 'parents', 'catchup'];
  /* My Riyaz (the site's editor): worked Monday to Friday, with the week starting on Monday. */
  const MEAREAS = {
    basics: ['✅', '#4101F7', 'Daily basics'], sales: ['📞', '#DD30B1', 'Sales operations'], cm: ['🧭', '#2F4DB8', 'Centre Managers'], ppl: ['🎙️', '#E58BD8', 'People management'],
    prod: ['🛠️', '#6A6488', 'Product and Tech'], num: ['📊', '#6601FD', 'Numbers review'], eng: ['🎶', '#8C7BD9', 'Engagement'], mkt: ['📣', '#F5906F', 'Marketing']
  };
  const ME = {
    D: [
      ['basics', 'm_tasks', 'Visit the Tasks page and finish the assigned tasks', { link: 'goals', i: 'Under Tasks on the Goals page. If no tasks are assigned to you today, tick it anyway.', sub: 'No tasks assigned today? Tick it anyway.' }],
      ['sales', 'm_daily', 'Review the Daily Tracker', { link: 'daily' }],
      ['sales', 'm_adm', 'Review the Admissions Pipeline', { link: 'admissions' }],
      ['sales', 'm_ren', 'Review the Renewal Pipeline', { link: 'pipeline' }],
      ['sales', 'm_pkg', 'Review Package completion', { link: 'pipeline&old', i: 'In the Renewal Pipeline, under the Package completion tab.' }],
      ['cm', 'm_chk', 'Go through the day’s Check-ins', { links: [['Check-ins', 'checkins']], i: 'The check-ins punched in by the Centre Managers for the day.' }],
      ['num', 'm_pulse', 'Review the Business Pulse page', { link: 'cc&q=pulse' }],
      ['num', 'm_ins', 'Add insights to the Execs Call and Weekly Offline Review pages', { links: [['Execs Call', 'execs'], ['Weekly Offline Review', 'review']] }],
      ['eng', 'm_aha', 'Watch the Aha moments shot today', { i: 'The Aha moment videos shot at the centres today.' }],
      ['ppl', 'm_teach', 'Speak to one teacher', {}],
      ['eng', 'm_learn', 'Speak to 5 learners', { n: 5, auto: 1, sub: 'Conversations you record are counted automatically.' }]],
    W: [
      ['ppl', 'm_tp', 'Review Teacher performance', { link: 'teachers', i: 'Demo conversion, renewal performance and the like.' }],
      ['prod', 'm_road', 'Review Product roadmap progress', { n: 2, sub: 'Twice a week.' }],
      ['eng', 'm_mal', 'Review Monthly Active Learners', { link: 'stats' }],
      ['sales', 'm_req', 'Admissions against the requirement, course-wise', { link: 'admissions', i: 'Compare the admissions actually received with the requirement set at the start of the month.' }],
      ['sales', 'm_stat', 'Review admission statistics', { link: 'stats', i: 'Discount %, age-group-wise and subscription-wise admissions.' }]],
    M: [
      ['eng', 'm_eng', 'Learner engagement activity', { i: 'Plan at least one, and have it executed through the Centre Managers.', sub: 'Plan at least 1, executed through the Centre Managers.' }],
      ['ppl', 'm_121', 'Conduct a 1:1 meeting with each staff member', { sub: 'Every staff member, once this month.' }],
      ['mkt', 'm_act', 'Offline activation or promotional activity', { i: 'Plan at least one offline activation event or promotional activity, and have it executed through the Centre Managers.', sub: 'Plan at least 1, executed through the Centre Managers.' }]]
  };
  const isMe = o => String(o).indexOf('me:') === 0;
  const setOf = o => isMe(o) ? ME : ITEMS;
  const areaOf = (o, a) => (isMe(o) ? MEAREAS : AREAS)[a];
  // the weekly off: Monday for the centres, Saturday and Sunday for My Riyaz
  const offDay = (o, w) => isMe(o) ? (w === 0 || w === 6) : w === 1;
  const curDay = () => DAY || ST.periods.D;
  const NEWSRV = () => !!(ST && ST.periods && ST.periods.WM);   // the data service that can save a past day and the Monday week
  const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const dateOf = t => { const p = t.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  // the start of the week a day falls in: Monday for My Riyaz, Tuesday for the centres
  const wkKey = o => { if (isMe(o) && !NEWSRV()) return ST.periods.W; const d = dateOf(curDay()), back = (d.getDay() - (isMe(o) ? 1 : 2) + 7) % 7; d.setDate(d.getDate() - back); return ymd(d); };
  const PTS = { D: 10, W: 25, M: 50 }, UNIT = 2, STEP_PTS = 20, LAUNCH_PTS = 100;
  const STEPS = ['Initial idea', 'Establish communication', 'Meet the committee', 'Pitch the initial idea', 'Final idea after the recce', 'Determine the logistics', 'Launch'];
  /* Monthly leagues: everyone starts the month at zero. The share of the month's maximum points decides the league. */
  const LEAGUES = [[0, 'Rookie', '🌱'], [.125, 'Apprentice', '🎵'], [.25, 'Skilled', '🎯'], [.375, 'Contender', '🔥'], [.5, 'Pro', '⚡'], [.625, 'Elite', '💎'], [.75, 'Master', '🏆'], [.875, 'Legend', '👑']];   // a new league every 12.5%
  const ICO = {
    basics: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>', hyg: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>',
    num: '<path d="M5 20v-8M12 20V5M19 20V9"/>', sales: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    admin: '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>', teach: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    teacher: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', parent: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.5-3.5 3-5 6-5s5.5 1.5 6 5"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.5c3 0 4.6 1.4 5 4.5"/>',
    data: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
    cm: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>', ppl: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    prod: '<path d="M14.7 6.3a4 4 0 0 0 5 5L11 20a2.1 2.1 0 0 1-3-3z"/><path d="M14.7 6.3a4 4 0 0 1 5 5"/>', eng: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    ins: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>', social: '<rect x="3" y="6" width="18" height="14" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/>',
    mkt: '<path d="M3 11v2a1 1 0 0 0 1 1h3l8 4V6L7 10H4a1 1 0 0 0-1 1zM18 9a4 4 0 0 1 0 6"/>',
    exam: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/><path d="M22 9v5"/>'
  };
  const ico = a => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICO[a] || ICO.basics}</svg>`;
  const EXP = {};   // areas whose finished items are shown
  let ST = null, OWN = null, TAB = 'D', BUSY = false, ADD = false, DAY = '', CC = false, BLOPEN = false, CSSIN = false, MEL = null, WOFF = 0;
  const MINFO = {};
  try { TAB = localStorage.getItem('artium_rz_tab') || 'D'; if (!/^[DWM]$/.test(TAB)) TAB = 'D'; } catch (e) {}

  const css = `
  .rz{position:relative;z-index:2}
  .rzb{display:flex;align-items:center;gap:22px;flex-wrap:wrap;padding:22px 28px;border-radius:26px;background:linear-gradient(135deg,#F4EEFF 0%,#FCEFFA 100%);box-shadow:0 1px 2px rgba(1,7,60,.05),0 30px 60px -42px rgba(1,7,60,.4)}
  .rzt b{display:block;font:800 25px var(--display,'Onest');letter-spacing:-.5px;color:#01073C}.rzt span{font:400 14px var(--body,'Onest');color:#4A4466}
  .rzs{display:inline-flex;gap:3px;background:rgba(255,255,255,.7);border-radius:16px;padding:4px}
  .rzs button{all:unset;cursor:pointer;display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:12px;font:600 13.5px var(--body,'Onest');color:#4A4466}
  .rzs button i{font-style:normal;font-weight:700;font-size:11.5px;color:#6A6488}.rzs button[aria-pressed="true"]{background:#fff;color:#01073C;box-shadow:0 10px 22px -14px rgba(1,7,60,.4)}.rzs button[aria-pressed="true"] i{color:#4101F7}
  .rzdt{display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,.75);border-radius:12px;padding:5px 8px 5px 12px;font:600 13.5px var(--body,'Onest');color:#01073C}
  .rzdt input{border:0;background:none;font:600 13.5px var(--body,'Onest');color:#01073C;outline:0;cursor:pointer}.rzdt.past{background:#fff;box-shadow:0 0 0 2px #B9AEDB}
  .rzdt button{all:unset;cursor:pointer;font:700 12px var(--body,'Onest');color:#fff;background:linear-gradient(135deg,#4101F7,#6601FD);border-radius:8px;padding:5px 9px}
  .rzo{all:unset;cursor:pointer;font:600 13.5px var(--body,'Onest');color:#01073C;background:rgba(255,255,255,.75);border-radius:12px;padding:8px 34px 8px 12px;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%234A4466' stroke-width='3'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center}
  .rzp{margin-left:auto;min-width:200px;flex:1;max-width:420px}
  .rzp .a{display:flex;justify-content:space-between;align-items:baseline;gap:12px}.rzp .a b{font:800 28px var(--display,'Onest');color:#01073C;white-space:nowrap}.rzp .a b small{font:600 14px var(--body,'Onest');color:#6A6488;margin-left:5px}
  .rzp .a em{font:600 13.5px var(--body,'Onest');font-style:normal;color:#4101F7;text-align:right}
  .rzbar{height:10px;border-radius:6px;background:rgba(255,255,255,.9);margin-top:9px;overflow:hidden}.rzbar i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#4101F7,#6601FD 50%,#DD30B1);transition:width .5s cubic-bezier(.2,.8,.2,1)}
  .rzg{display:flex;gap:18px;flex-wrap:wrap;margin:14px 2px 0;font:500 13px var(--body,'Onest');color:#4A4466;align-items:center}
  .rzg span{display:inline-flex;align-items:center;gap:7px}.rzg b{color:#01073C;font-weight:700}.rzg .lv{font:700 12.5px var(--body,'Onest');color:#fff;border-radius:999px;padding:5px 12px;background:linear-gradient(135deg,#8A83A6,#B7B0CC)}
  .rzg .rzi{display:inline-grid;gap:0}.rzg .rzq .qr>span:not(.qc),.rzg .rzq .qp>span{display:block}.rzg .rzi>.rzq{left:auto;right:-12px;width:330px}
  .rzg .lv1{background:linear-gradient(135deg,#8C7BD9,#B9AEDB)}.rzg .lv2{background:linear-gradient(135deg,#6B3FC7,#9B6BFF)}.rzg .lv3{background:linear-gradient(135deg,#6601FD,#B98BFF)}
  .rzg .lv4{background:linear-gradient(135deg,#4101F7,#6601FD)}.rzg .lv5{background:linear-gradient(135deg,#4101F7,#DD30B1)}.rzg .lv6{background:linear-gradient(135deg,#2B0256,#6601FD 55%,#DD30B1)}
  .rzg .lv7{background:linear-gradient(135deg,#01064C,#4101F7 40%,#DD30B1 75%,#F5906F);box-shadow:0 8px 20px -10px rgba(221,48,177,.7)}
  .rzro{margin:12px 2px 0;font:500 13px var(--body,'Onest');color:#6A6488}
  .rzw{position:relative;margin-top:18px}
  .rzbd{display:grid;grid-template-columns:repeat(auto-fill,minmax(252px,1fr));gap:22px 16px;align-items:start;padding:2px 2px 14px}
  .rzc{min-width:0;display:flex;flex-direction:column;gap:10px}
  .rzh{display:flex;align-items:center;gap:9px;padding:2px 4px 8px;border-bottom:3px solid var(--c)}.rzh .e{font-size:16px}.rzh b{font:700 14px/1.25 var(--body,'Onest');color:#01073C}.rzh .n{margin-left:auto;font:700 12px var(--body,'Onest');color:#4101F7;white-space:nowrap}
  .rzh.full{border-bottom-color:#3DDC97}.rzh.full .n{color:#137A4F}
  .rzk{display:flex;gap:11px;align-items:flex-start;background:#fff;border-radius:16px;padding:13px 14px;box-shadow:0 0 0 1px #EEE9F8,0 14px 28px -22px rgba(1,7,60,.4);position:relative;transition:transform .15s}
  .rzk.dn{background:rgba(255,255,255,.55);box-shadow:0 0 0 1px #F1EDF9}.rzk.dn .tl{color:#8A83A6;text-decoration:line-through;text-decoration-color:#C9C2E0}
  .rzk.off{background:transparent;box-shadow:inset 0 0 0 1.5px #E6E0F3;opacity:.65}
  .rzx{all:unset;flex:none;width:22px;height:22px;border-radius:7px;border:2px solid #CFC6EA;box-sizing:border-box;display:grid;place-items:center;cursor:pointer;transition:all .15s}
  .rzx:hover{border-color:#4101F7}.rzx[aria-checked="true"]{border:0;background:linear-gradient(135deg,#4101F7,#6601FD)}
  .rzx[aria-checked="true"]::after{content:"";width:10px;height:6px;border:2.5px solid #fff;border-top:0;border-right:0;transform:rotate(-45deg) translate(1px,-1px)}
  .rzx:disabled{cursor:default}.rzk.off .rzx{border-style:dashed}
  .rzk .tx{flex:1;min-width:0}.rzk .tl{font:600 13.5px/1.4 var(--body,'Onest');color:#01073C}.rzk small{display:block;font:400 12px/1.4 var(--body,'Onest');color:#6A6488;margin-top:3px}
  .rzk .soon{display:block;font:700 10px var(--body,'Onest');letter-spacing:.1em;text-transform:uppercase;color:#6A6488;margin-top:4px}
  .rzi{position:relative;display:inline-grid;place-items:center;width:16px;height:16px;border-radius:50%;border:1.5px solid #B9AEDB;color:#6B3FC7;font:800 9.5px Georgia,serif;font-style:italic;margin-left:6px;vertical-align:1px;cursor:help}
  /* Explainers: a card with a tinted header (name and one-line meaning), then ticked or numbered rows and dot hints */
  .rzi>.rzq{display:none;position:absolute;left:-12px;top:24px;z-index:40;width:300px;background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 0 0 1px #E6E0F3,0 24px 48px -22px rgba(1,7,60,.45);font:400 13px/1.45 var(--body,'Onest');font-style:normal;color:#4A4466;text-align:left;cursor:default;letter-spacing:0;text-transform:none}
  .rzi:hover>.rzq,.rzi:focus>.rzq{display:block}
  .rzq .qh{padding:13px 15px 11px;background:linear-gradient(135deg,#F4EEFF,#FCEFFA)}.rzq .qt{display:flex;align-items:center;gap:8px;font:700 14.5px var(--body,'Onest');color:#01073C}.rzq .qt i{width:9px;height:9px;border-radius:3px;background:#4101F7;flex:none}
  .rzq .qd{margin-top:3px;font:400 12.5px/1.45 var(--body,'Onest');color:#4A4466}
  .rzq .qb{padding:11px 15px 14px;display:flex;flex-direction:column;gap:7px}.rzq .ql{font:700 10px var(--body,'Onest');letter-spacing:.12em;text-transform:uppercase;color:#6A6488;margin-top:3px}
  .rzq .qr{display:flex;gap:9px;align-items:flex-start;font:400 12.5px/1.4 var(--body,'Onest')}.rzq .qr b{color:#01073C;font-weight:700}
  .rzq .qc{flex:none;min-width:18px;height:18px;padding:0 5px;box-sizing:border-box;border-radius:9px;display:grid;place-items:center;font:700 10.5px var(--body,'Onest');background:#EFEAF9;color:#4101F7}
  .rzq .qg{display:grid;grid-template-columns:1fr 1fr;gap:5px 12px}.rzq .qg div{font:500 12.5px var(--body,'Onest');color:#4A4466}.rzq .qg b{color:#01073C}
  .rzq .qp{display:flex;gap:9px;align-items:flex-start;font:400 12.5px/1.45 var(--body,'Onest')}.rzq .qp>i{flex:none;width:8px;height:8px;border-radius:50%;margin-top:5px}
  .rzl{all:unset;cursor:pointer;display:block;width:fit-content;margin-top:5px;font:600 12px var(--body,'Onest');color:#4101F7}
  .rzn{display:flex;align-items:center;gap:7px;margin-top:9px;flex-wrap:wrap}
  .rzn button.rzu{all:unset;cursor:pointer;width:20px;height:20px;border-radius:6px;border:2px solid #CFC6EA;background:#fff;box-sizing:border-box;display:grid;place-items:center;transition:all .15s}.rzn button.rzu:hover{border-color:#4101F7}.rzn button.rzu:disabled{cursor:default}.rzn button.rzu.au[aria-checked="true"]{background:linear-gradient(135deg,#6601FD,#DD30B1)}.rzn button.rzu[aria-checked="true"]{border:0;background:linear-gradient(135deg,#4101F7,#6601FD)}.rzn button.rzu[aria-checked="true"]::after{content:"";width:9px;height:5px;border:2.5px solid #fff;border-top:0;border-right:0;transform:rotate(-45deg) translate(1px,-1px)}
  .rzn span{font:700 12px var(--body,'Onest');color:#4101F7;margin-left:2px}
  .rzd{font:700 10px var(--body,'Onest');letter-spacing:.14em;text-transform:uppercase;color:#8A83A6;margin:6px 4px 0}
  .rzpop{position:absolute;right:12px;top:8px;font:800 13px var(--body,'Onest');color:#4101F7;pointer-events:none;animation:rzup 1s ease-out forwards}
  @keyframes rzup{from{opacity:1;transform:translateY(0)}to{opacity:0;transform:translateY(-26px)}}
  .rzhint{margin-top:2px;font:600 12.5px var(--body,'Onest');color:#6A6488;text-align:right}
  .rzm{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:22px 14px;align-items:start;padding:2px 2px 14px}
  .rzm .rzc{flex:none}.rzsn{font:800 11px var(--body,'Onest');color:#fff;background:linear-gradient(135deg,#4101F7,#6601FD);width:20px;height:20px;border-radius:7px;display:grid;place-items:center;flex:none}
  .rzsc{background:#fff;border-radius:16px;padding:13px 14px;box-shadow:0 0 0 1px #EEE9F8,0 14px 28px -22px rgba(1,7,60,.4)}
  .rzsc b{display:block;font:700 14px var(--body,'Onest');color:#01073C}.rzsc small{display:block;font:400 12px/1.4 var(--body,'Onest');color:#6A6488;margin-top:3px}
  .rzsc .pg{display:flex;gap:3px;margin-top:10px}.rzsc .pg i{flex:1;height:5px;border-radius:3px;background:#EFEAF9}.rzsc .pg i.f{background:linear-gradient(90deg,#4101F7,#6601FD)}
  .rzsc .ac{display:flex;gap:6px;margin-top:10px}.rzsc .ac button{all:unset;cursor:pointer;font:700 12px var(--body,'Onest');border-radius:9px;padding:6px 10px}
  .rzsc .ac .nx{background:linear-gradient(135deg,#4101F7,#6601FD);color:#fff}.rzsc .ac .bk{color:#6A6488;background:#F4F1F9}
  .rzsc.ln{background:linear-gradient(135deg,#F4EEFF,#FCEFFA)}
  .rzop{display:inline-block;font:600 11px var(--body,'Onest');color:#A8431E;background:#FFF1EA;border-radius:6px;padding:2px 7px;align-self:flex-start}
  .rzemp{font:500 12.5px var(--body,'Onest');color:#B7B0CC;padding:8px 4px}
  .rzadd{all:unset;cursor:pointer;font:700 13px var(--body,'Onest');color:#4101F7;padding:6px 4px}
  .rzf{display:flex;flex-direction:column;gap:8px;background:#fff;border-radius:16px;padding:12px;box-shadow:0 0 0 1px #DCD0FB}
  .rzf input{border:1px solid #E6E0F3;border-radius:10px;padding:8px 10px;font:500 13px var(--body,'Onest');color:#01073C}.rzf .r{display:flex;gap:6px}
  .rzf button{all:unset;cursor:pointer;font:700 12px var(--body,'Onest');border-radius:9px;padding:7px 11px}.rzf .s{background:linear-gradient(135deg,#4101F7,#6601FD);color:#fff}.rzf .c{color:#6A6488;background:#F4F1F9}
  .rzempty{margin-top:18px;padding:34px 30px;border-radius:22px;background:rgba(255,255,255,.7);text-align:center;font:500 15px/1.6 var(--body,'Onest');color:#4A4466}.rzempty b{display:block;font:800 20px var(--display,'Onest');color:#01073C;margin-bottom:4px}
  .rzerr{margin-top:10px;font:500 13px var(--body,'Onest');color:#B0204F}
  .rzcf{position:fixed;inset:0;pointer-events:none;z-index:99;overflow:hidden}.rzcf i{position:absolute;top:-12px;width:9px;height:14px;border-radius:2px;animation:rzfall 1.6s ease-in forwards}
  @keyframes rzfall{to{transform:translateY(105vh) rotate(540deg);opacity:.9}}
  @media (prefers-reduced-motion:reduce){.rzpop,.rzcf i{animation:none;display:none}}

  /* the calmer, playful look: big headline, league hero, white area cards */
  .rzh2{position:relative;display:flex;flex-wrap:wrap;align-items:flex-start;gap:14px 18px;padding:2px 2px 54px}
  .rzh2 .rzt{flex:1 1 360px;min-width:0}
  .rzh2 .rzt b{font:800 clamp(44px,6vw,76px)/.98 var(--display,'Onest');letter-spacing:-.045em;color:#01073C;padding-bottom:6px}
  .rzh2 .rzt b em{font-style:normal;background:linear-gradient(90deg,#4101F7,#DD30B1 60%,#F5906F);-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:6px}
  .rzh2 .rzt span{display:block;margin-top:8px;font:500 18px/1.4 var(--body,'Onest');color:#4A4466}
  .rzct{display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end;align-items:center}
  .rzh2 .rzs{background:rgba(255,255,255,.6);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
  .rzst{position:absolute;right:4px;bottom:-4px;width:330px;height:100px;pointer-events:none;z-index:3}
  .rzst i{position:absolute;display:grid;place-items:center;border-radius:24px;box-shadow:0 30px 50px -26px rgba(1,7,60,.45);animation:rzbob 7s ease-in-out infinite alternate}
  .rzst svg{width:52%;height:52%;fill:none;stroke:#fff;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
  .rzst .a{right:230px;top:0;width:86px;height:86px;background:linear-gradient(135deg,#DD30B1,#F17AD0);--r:12deg}
  .rzst .b{right:130px;top:20px;width:66px;height:66px;border-radius:50%;background:linear-gradient(135deg,#4101F7,#6601FD);--r:-10deg;animation-delay:-2s}
  .rzst .c{right:6px;top:30px;width:80px;height:80px;background:linear-gradient(135deg,#C9502A,#F5906F);--r:-7deg;animation-delay:-4s}
  @keyframes rzbob{from{transform:translateY(0) rotate(var(--r))}to{transform:translateY(-10px) rotate(calc(var(--r) + 3deg))}}
  .rzlg{position:relative;z-index:1;display:grid;grid-template-columns:340px 1fr;border-radius:32px;overflow:hidden;background:rgba(255,255,255,.82);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 2px 4px rgba(1,7,60,.04),0 40px 80px -40px rgba(65,1,247,.45)}
  .rzlp{position:relative;overflow:hidden;color:#fff;padding:24px 26px;background:linear-gradient(140deg,#4101F7 0%,#6601FD 55%,#DD30B1 125%)}
  .rzlp::after{content:"";position:absolute;right:-60px;top:-60px;width:200px;height:200px;border-radius:50%;background:radial-gradient(circle,rgba(241,182,250,.5),rgba(241,182,250,0) 70%)}
  .rzlb{position:relative;z-index:1;display:flex;align-items:center;gap:13px}
  .rzbg{width:62px;height:62px;border-radius:50%;display:grid;place-items:center;background:#fff;font-size:30px;transform:rotate(-8deg);box-shadow:0 14px 26px -12px rgba(1,7,60,.6)}
  .rzlb small{display:block;font:700 10.5px var(--body,'Onest');letter-spacing:.16em;text-transform:uppercase;color:#DCD2FF}.rzlb b{font:800 28px var(--display,'Onest');letter-spacing:-.02em}
  .rzpt{position:relative;z-index:1;margin-top:18px}.rzpt b{display:block;font:800 clamp(44px,5vw,64px)/1 var(--display,'Onest');letter-spacing:-.05em}.rzpt span{display:block;margin-top:6px;font:500 13px var(--body,'Onest');color:#E4DCFF}
  .rzlr{padding:22px 28px;display:flex;flex-direction:column;justify-content:center;gap:14px;min-width:0}
  .rzlt{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font:700 clamp(19px,2.2vw,26px) var(--display,'Onest');letter-spacing:-.02em;color:#01073C}
  .rzlt em{font-style:normal;background:linear-gradient(90deg,#4101F7,#DD30B1);-webkit-background-clip:text;background-clip:text;color:transparent}
  .rzlt .rzi{margin-left:2px}
  .rzlbar{height:14px;border-radius:9px;background:#EEE9F8;overflow:hidden}.rzlbar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#4101F7,#DD30B1);min-width:14px}
  .rzlbl{display:flex;justify-content:space-between;margin-top:-6px;font:600 12.5px var(--body,'Onest');color:#8A84A3}.rzlbl span:first-child{color:#4101F7;font-weight:700}
  .rzcp{display:flex;gap:12px;flex-wrap:wrap}
  .rzch{display:flex;align-items:center;gap:12px;background:#fff;border-radius:20px;padding:10px 16px;box-shadow:0 12px 26px -18px rgba(1,7,60,.4)}
  .rzch b{display:block;font:800 19px var(--display,'Onest');letter-spacing:-.02em;color:#01073C}.rzch span.s{display:block;font:500 12.5px var(--body,'Onest');color:#6A6488;margin-top:2px}
  .rzch.fl{background:#FFF1EA}.rzch.fl b{color:#A8431E}
  .rzrg{width:38px;height:38px;flex:none}.rzrg svg{width:38px;height:38px;transform:rotate(-90deg)}.rzrg circle{fill:none;stroke-width:5}.rzrg .t{stroke:#E6E0F7}.rzrg .p{stroke:url(#rzgr);stroke-linecap:round;transition:stroke-dashoffset .5s}
  .rzfl{flex:none;width:34px;height:34px;border-radius:12px;background:linear-gradient(135deg,#C9502A,#F5906F);display:grid;place-items:center;transform:rotate(-8deg)}.rzfl svg{width:18px;height:18px;fill:none;stroke:#fff;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
  .rzgd{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:20px;align-items:stretch;margin-top:22px}
  .rzcd{position:relative;display:flex;flex-direction:column;background:#fff;border-radius:28px;padding:18px 18px 10px;box-shadow:0 2px 4px rgba(1,7,60,.04),0 30px 60px -44px rgba(1,7,60,.35)}
  .rzcd header{display:flex;align-items:center;gap:12px;padding:0 2px 10px}
  .rzic{flex:none;width:46px;height:46px;border-radius:16px;display:grid;place-items:center;background:var(--c);color:#fff;transform:rotate(-7deg);box-shadow:0 14px 22px -12px var(--c)}.rzcd:nth-child(even) .rzic{transform:rotate(7deg)}
  .rzic svg{width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
  .rzcd header b{flex:1;font:700 15.5px/1.25 var(--display,'Onest');color:#01073C}.rzcd header em{font:700 13px var(--body,'Onest');font-style:normal;color:#4101F7;flex:none}
  .rzcd .rzk{background:none;box-shadow:none;border-radius:0;border-top:1px solid #F1EDF9;padding:13px 6px;position:relative}.rzcd .rzk:first-of-type{border-top:0}
  .rzcd .rzx{border-radius:50%;border-color:#BFB2F2}.rzcd .rzx:hover{border-color:#4101F7}
  .rzcd .rzx[aria-checked="true"]{animation:rzck .35s cubic-bezier(.3,1.6,.5,1)}
  @keyframes rzck{from{transform:scale(.5)}to{transform:scale(1)}}
  .rzcd .rzk .tl{font:600 14.5px/1.4 var(--body,'Onest')}
  .rzcd .rzk .rzi{opacity:0;margin-left:7px;vertical-align:1px}.rzcd .rzk:hover .rzi,.rzcd .rzk:focus-within .rzi{opacity:1}
  @media (hover:none){.rzcd .rzk .rzi{opacity:1}}
  .rzcd .rzn button.rzu{border-radius:50%;border-color:#BFB2F2}
  .rzar{all:unset;cursor:pointer;flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;margin-top:-3px;color:#9C8FD0}.rzar:hover{background:#F1EBFF;color:#4101F7}
  .rzar svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
  .rzfo{all:unset;cursor:pointer;box-sizing:border-box;margin-top:auto;display:flex;align-items:center;justify-content:space-between;width:100%;padding:11px 6px 7px;border-top:1px solid #F1EDF9;font:600 12.5px var(--body,'Onest');color:#8A84A3}
  .rzfo svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;transition:transform .2s}.rzfo.o svg{transform:rotate(180deg)}
  .rzsoon{padding:0 6px 8px;font:500 12px var(--body,'Onest');color:#8A84A3}
  .rzdv{margin:2px 0 0;opacity:.7}.rzdv .rzk{padding:10px 6px}.rzdv .tl{color:#8A83A6;text-decoration:line-through;text-decoration-color:#C9C2E0;font-weight:500}
  .rzfn{all:unset;cursor:pointer;box-sizing:border-box;grid-column:1/-1;display:flex;align-items:center;gap:12px;background:rgba(255,255,255,.7);border-radius:22px;padding:11px 18px}
  .rzfn .t{width:30px;height:30px;border-radius:11px;background:var(--c);display:grid;place-items:center;color:#fff}.rzfn .t svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
  .rzfn b{font:600 14px var(--body,'Onest');color:#4A4466}.rzfn em{font:700 12px var(--body,'Onest');font-style:normal;color:#137A4F;background:#E3F7EE;border-radius:8px;padding:3px 9px}
  .rzcd .rzpop{right:56px;top:26px}
  @media (max-width:900px){.rzlg{grid-template-columns:1fr}.rzst{display:none}.rzh2{padding-bottom:14px}.rzlr{padding:20px}}
  @media (prefers-reduced-motion:reduce){.rzst i{animation:none;transform:rotate(var(--r))}.rzcd .rzx[aria-checked="true"]{animation:none}}

  .rzopt{display:inline-block;margin-left:8px;vertical-align:2px;font:700 10.5px var(--body,'Onest');letter-spacing:.06em;text-transform:uppercase;color:#6B3FC7;background:#F1EBFF;border-radius:6px;padding:2px 7px}
  .rzauto{color:#6601FD!important;font-weight:600!important}
  .rzsb{margin-top:10px;display:flex;flex-direction:column;gap:2px;background:#FAF8FF;border-radius:14px;padding:6px 8px 8px}
  .rzsr{all:unset;cursor:pointer;display:flex;gap:10px;align-items:flex-start;padding:6px 4px;font:500 13px/1.4 var(--body,'Onest');color:#2C2650}
  .rzsr i{flex:none;width:16px;height:16px;border-radius:50%;border:2px solid #BFB2F2;box-sizing:border-box;margin-top:1px;display:grid;place-items:center}
  .rzsr.on i{border:0;background:linear-gradient(135deg,#4101F7,#6601FD)}.rzsr.on i::after{content:"";width:7px;height:4px;border:2px solid #fff;border-top:0;border-right:0;transform:rotate(-45deg) translate(1px,-1px)}
  .rzsr.on span{color:#8A83A6;text-decoration:line-through;text-decoration-color:#C9C2E0}
  .rzsf{display:flex;align-items:center;justify-content:space-between;padding:6px 4px 0;border-top:1px solid #EEE9F8;margin-top:4px}.rzsf span{font:700 12px var(--body,'Onest');color:#4101F7}
  .rzall{all:unset;cursor:pointer;font:700 12px var(--body,'Onest');color:#fff;background:linear-gradient(135deg,#4101F7,#6601FD);border-radius:9px;padding:6px 12px}
  .rzbl{position:relative;margin-top:22px;background:#fff;border-radius:28px;padding:18px 22px 12px;box-shadow:0 0 0 2px #FFE2D4,0 30px 60px -44px rgba(1,7,60,.35)}
  .rzbl header{display:flex;align-items:center;gap:12px;padding:0 2px 6px}.rzbl header b{font:700 16px var(--display,'Onest');color:#01073C}.rzbl header em{margin-left:auto;font:700 13px var(--body,'Onest');font-style:normal;color:#A8431E;background:#FFF1EA;border-radius:9px;padding:4px 10px}
  .rzbl .rzic{width:40px;height:40px;border-radius:14px}.rzbl .rzic svg{width:20px;height:20px}
  .rzbd2{border-top:1px solid #F1EDF9;padding:10px 4px 6px}.rzbd2:first-of-type{border-top:0}
  .rzbdh{display:flex;align-items:center;gap:10px;margin-bottom:4px}.rzbdh b{font:700 13.5px var(--body,'Onest');color:#01073C}.rzbdh span{font:600 12px var(--body,'Onest');border-radius:7px;padding:2px 8px}
  .rzbdh .ok{color:#137A4F;background:#E3F7EE}.rzbdh .no{color:#6A6488;background:#F4F1F9}
  .rzbr{display:flex;align-items:center;gap:14px;padding:7px 0}.rzbr .tl{flex:1;font:500 14px var(--body,'Onest');color:#2C2650}.rzbr .rzn{margin:0}.rzbr .rzx{border-radius:50%;border-color:#BFB2F2}
  .rzbr .rzn button.rzu{border-radius:50%;border-color:#BFB2F2}.rzbr .rzn button.rzu[aria-checked="true"]{background:#D9D0F5;border:0}
  .rzwd{display:flex;gap:4px}.rzwd i{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font:700 10px var(--body,'Onest');font-style:normal;color:#8A84A3;background:#F4F1F9}
  .rzwd i.m{background:linear-gradient(135deg,#4101F7,#6601FD);color:#fff}.rzwd i.x{background:#FFF1EA;color:#A8431E;box-shadow:inset 0 0 0 1.5px #F5B79C}.rzwd i.t{background:#fff;color:#4101F7;box-shadow:inset 0 0 0 2px #4101F7}
  .rzcc .rzh2 .rzt,.rzcc .rzst{display:none}.rzcc .rzh2{padding-bottom:18px;justify-content:flex-end}

  .mwd{display:inline-flex;gap:5px}.mwd i{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font:700 10.5px var(--body,'Onest');font-style:normal;color:#8A84A3;background:#F4F1F9}
  .mwd i.m{background:linear-gradient(135deg,#4101F7,#6601FD);color:#fff}.mwd i.x{background:#FFF1EA;color:#A8431E;box-shadow:inset 0 0 0 1.5px #F5B79C}.mwd i.t{background:#fff;color:#4101F7;box-shadow:inset 0 0 0 2px #4101F7}
  .mst{display:inline-block;font:700 12px var(--body,'Onest');border-radius:8px;padding:4px 10px;white-space:nowrap}.mst.ok{color:#137A4F;background:#E3F7EE}.mst.no{color:#B0204F;background:#FDE8EE}.mst.na{color:#6A6488;background:#F4F1F9}
  tr.me td{border-top:2px solid #EEE8FB}.mme{font:500 12px var(--body,'Onest');color:#8A84A3;margin-top:2px}
  .mch{width:100%;height:auto;display:block;margin-top:8px}.mch text{font:600 12px var(--body,'Onest');fill:#8A84A3}.mch text.sd{fill:#A8431E}
  .mlg{display:flex;flex-wrap:wrap;gap:18px;font:600 13px var(--body,'Onest');color:#4A4466}.mlg span{display:inline-flex;align-items:center;gap:7px}.mlg i{width:12px;height:4px;border-radius:2px}
  .mtw{overflow-x:auto;-webkit-overflow-scrolling:touch}.mtw .btb{min-width:560px}
  .hc{display:inline-block;min-width:54px;text-align:center;border-radius:8px;padding:5px 8px;font:700 12.5px var(--body,'Onest')}
  .mtd{display:flex;gap:18px;align-items:flex-start;padding:12px 0;border-top:1px solid #F1EDF9}.mtd:first-of-type{border-top:0}
  .mtl{width:180px;flex:none}.mtl b{display:block;font:700 15px var(--body,'Onest');color:#01073C}.mtl span{font:500 13px var(--body,'Onest');color:#6A6488}
  .mtc{display:flex;flex-wrap:wrap;gap:8px}.mtc span{font:600 13px var(--body,'Onest');border-radius:999px;padding:6px 13px;color:#4A4466;box-shadow:inset 0 0 0 1.5px #D9CFF5}.mtc span.y{background:linear-gradient(135deg,#4101F7,#6601FD);color:#fff;box-shadow:none}.mtc em{font:500 13px var(--body,'Onest');color:#8A84A3}
  @media (max-width:760px){.mtd{flex-direction:column;gap:8px}.mtl{width:auto}}

  .rzbl header{cursor:pointer;user-select:none}.rzbl header:focus-visible{outline:2px solid #4101F7;outline-offset:4px;border-radius:12px}
  .rzbl:not(.o){padding:12px 22px}.rzbl:not(.o) header{padding:0 2px}
  .rzbls{flex:1;min-width:0;font:500 13px var(--body,'Onest');color:#6A6488;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .rzbl.o header em{margin-left:auto}.rzbl:not(.o) header em{margin-left:0}
  .rzblc{flex:none;width:20px;height:20px;fill:none;stroke:#8A84A3;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;transition:transform .2s}.rzbl.o .rzblc{transform:rotate(180deg)}
  .rzlx{display:flex;align-items:center;gap:18px;flex-wrap:wrap;background:#fff;border-radius:24px;padding:10px 14px 10px 10px;box-shadow:0 2px 4px rgba(1,7,60,.04),0 30px 60px -44px rgba(65,1,247,.45)}
  .rzxl{display:flex;align-items:center;gap:11px;padding:8px 18px 8px 8px;border-radius:18px;background:linear-gradient(140deg,#4101F7 0%,#6601FD 55%,#DD30B1 125%);color:#fff}
  .rzxl .rzbg{width:40px;height:40px;font-size:20px}.rzxl small{display:block;font:700 9.5px var(--body,'Onest');letter-spacing:.16em;text-transform:uppercase;color:#DCD2FF}.rzxl b{font:800 18px var(--display,'Onest');letter-spacing:-.02em}
  .rzxp b{display:block;font:800 24px/1 var(--display,'Onest');letter-spacing:-.03em;color:#01073C}.rzxp span{font:500 12px var(--body,'Onest');color:#6A6488}
  .rzxb{flex:1;min-width:200px}.rzxt{display:flex;align-items:center;gap:6px;font:600 13.5px var(--body,'Onest');color:#01073C;margin-bottom:7px}.rzxt em{font-style:normal;color:#4101F7;font-weight:800}
  .rzxb .rzlbar{height:9px}
  .rzlx .rzcp{gap:8px}.rzlx .rzch{padding:6px 12px;border-radius:16px;box-shadow:none;background:#F7F4FE}.rzlx .rzch.fl{background:#FFF1EA}.rzlx .rzch b{font-size:16px}.rzlx .rzch span.s{font-size:11.5px;margin-top:0}
  .rzlx .rzrg,.rzlx .rzrg svg{width:30px;height:30px}.rzlx .rzfl{width:28px;height:28px;border-radius:10px}.rzlx .rzfl svg{width:15px;height:15px}.rzlx .rzwd i{width:19px;height:19px;font-size:9px}
  .rzcc .rzh2{margin-top:-58px;padding:0 0 16px;min-height:44px;pointer-events:none}.rzcc .rzct{pointer-events:auto}.rzcc .rzgd{margin-top:18px}
  @media (max-width:760px){.rzbls{display:none}.rzbl header b{font-size:14.5px;line-height:1.25}.rzbl header em{white-space:nowrap}.rzlx .rzwk .rzwd{display:none}}
  @media (max-width:900px){.rzcc .rzh2{margin-top:0;justify-content:flex-start}.rzcc .rzct{justify-content:flex-start}.rzxb{flex-basis:100%}}
  @media (max-width:760px){.rzb{padding:18px}.rzp{min-width:0;max-width:none;flex-basis:100%}.rzc{flex-basis:78vw}}
  .rzel{margin-top:10px;border-radius:14px;background:#FBFAFF;box-shadow:inset 0 0 0 1px #EAE7F6}
  .rzel .r{display:grid;grid-template-columns:18px minmax(0,1fr);gap:10px;align-items:start;padding:10px 12px;border-top:1px solid #EAE7F6}.rzel .r:first-child{border-top:0}
  .rzel .r>i{width:18px;height:18px;border-radius:50%;box-shadow:inset 0 0 0 1.5px #DCD5EE;margin-top:1px;display:grid;place-items:center}
  .rzel .r.on>i{background:#4101F7;box-shadow:none}.rzel .r.on>i::after{content:"";width:7px;height:4px;border:2px solid #fff;border-top:0;border-right:0;transform:rotate(-45deg) translate(1px,-1px)}
  .rzel b{display:block;font:600 13px/18px var(--body,'Onest');color:#01073C}.rzel small{display:block;margin-top:0!important;font:400 13px/18px var(--body,'Onest')!important;color:#6A6488}
  /* Control Centre: the calmer look (Artium brand tokens, Onest scale, quiet chrome, one accent) */
  .rzcc .rzcd{border-radius:24px;box-shadow:0 0 0 1px #ECE4FF,0 30px 60px -44px rgba(65,1,247,.4)}
  .rzcc .rzcd header b{font:700 17px/22px var(--body,'Onest');letter-spacing:-.2px}.rzcc .rzcd header em{font:600 13px var(--body,'Onest');color:#6A6488;white-space:nowrap}
  .rzcc .rzic,.rzcc .rzcd:nth-child(even) .rzic{width:32px;height:32px;border-radius:10px;background:#F1EAFE;color:#4101F7;transform:none;box-shadow:none}.rzcc .rzic svg{width:18px;height:18px}
  .rzcc .rzbl .rzic{width:36px;height:36px;border-radius:12px;background:#FFF1EA;color:#B83A12}
  .rzcc .rzcd .rzk .tl{font:500 15px/20px var(--body,'Onest')}.rzcc .rzk small{font:400 13px/18px var(--body,'Onest')}
  .rzcc .rzcd .rzx,.rzcc .rzcd .rzn button.rzu{border:0;box-shadow:inset 0 0 0 1.6px #DCD5EE}
  .rzcc .rzx[aria-checked="true"],.rzcc .rzn button.rzu[aria-checked="true"],.rzcc .rzn button.rzu.au[aria-checked="true"],.rzcc .rzsr.on i{background:#4101F7;box-shadow:none}
  .rzcc .rzn span,.rzcc .rzauto{color:#4101F7!important}
  .rzcc .rzopt{font:600 13px/18px var(--body,'Onest');letter-spacing:0;text-transform:none;color:#6A6488;background:#ECE7F8;border-radius:999px;padding:0 8px;vertical-align:1px}
  .rzcc .rzi{border:0;background:#F1EAFE;color:#4101F7;font:700 11px var(--body,'Onest');font-style:normal;width:18px;height:18px}
  .rzcc .rzall,.rzcc .rzdt button{background:#4101F7}
  .rzcc .rzbl{border-radius:22px;box-shadow:0 0 0 1px #ECE4FF}
  .rzcc .rzlx{border-radius:22px;box-shadow:0 1px 2px rgba(1,7,60,.05),0 30px 60px -44px rgba(65,1,247,.4)}
  .rzcc .rzxl{background:#F1EAFE;color:#01073C}.rzcc .rzxl small{color:#6A6488;letter-spacing:0;text-transform:none;font:400 13px var(--body,'Onest')}
  .rzcc .rzxl b{background:linear-gradient(90deg,#4101F7,#DD30B1);-webkit-background-clip:text;background-clip:text;color:transparent}
  .rzcc .rzxl .rzbg{background:#fff;transform:none;box-shadow:none}
  .rzcc .rzlbar{height:6px}.rzcc .rzlbar i{background:#4101F7}
  .rzcc .rzlx .rzch{background:#FBFAFF;box-shadow:inset 0 0 0 1px #EAE7F6}.rzcc .rzlx .rzch.fl{background:#FFF1EA;box-shadow:none}.rzcc .rzfl{transform:none}
  .rzcc .rzwd i.m{background:#4101F7}
  .rzcc .rzs{background:#fff;box-shadow:0 0 0 1px #ECE4FF;border-radius:999px;padding:6px}.rzcc .rzs button{border-radius:999px;font:600 15px var(--body,'Onest');padding:6px 16px}
  .rzcc .rzs button[aria-pressed="true"]{background:#4101F7;color:#fff;box-shadow:none}.rzcc .rzs button[aria-pressed="true"] i{color:#D9CCFF}
  .rzcc .rzdt{background:#fff;box-shadow:0 0 0 1px #ECE4FF;border-radius:999px;padding:8px 10px 8px 16px}
  .rzcc .rzfn{border-radius:22px;background:#fff;box-shadow:0 0 0 1px #ECE4FF}.rzcc .rzfn .t{background:#F1EAFE;color:#4101F7}
  @media (prefers-reduced-motion:reduce){.rzcc .rzcd .rzx[aria-checked="true"]{animation:none}}`;

  /* Recorded conversations (Check-ins and Focus Groups) tick the items marked auto. ST.auto: { owner: { 'YYYY-MM-DD': learners spoken to } } */
  const autoN = (o, day, x) => Math.min(x[3].n || 0, (((ST && ST.auto || {})[o] || {})[day]) || 0);
  function setRow(o, p, k, v) { const r = ST.rows.find(x => x[0] === o && x[1] === p && x[2] === k); if (r) { if (r[3] < v) { r[3] = v; r[4] = r[4] || 'auto'; } } else ST.rows.push([o, p, k, v, 'auto', '']); }
  function prep(j) {
    if (j && !j.auto && ST) j.auto = ST.auto;
    if (j && !j.tdisc && ST) { j.tdisc = ST.tdisc; if (!j.teachers) j.teachers = ST.teachers; }
    if (j && !j.exams && ST) j.exams = ST.exams;
    ST = j;
    // Exam journey: each day's check-ins asked (at most 3) and recorded. Nothing due counts as done.
    if (ST && ST.exams) Object.keys(ST.exams).forEach(o => { const D = ST.exams[o].days || {}; setOf(o).D.filter(x => x[3].ex).forEach(x => Object.keys(D).forEach(d => {
      if (d < EXSINCE) return; const v = (D[d] || {})[x[3].ex]; if (!v) return;
      if (!v[0]) { setRow(o, 'D:' + d, x[1], 1); return; }
      if (v[1]) setRow(o, 'D:' + d, x[1] + '_n', v[1]); if (v[1] >= v[0]) setRow(o, 'D:' + d, x[1], 1); })); });
    if (ST && ST.tdisc) Object.keys(ST.tdisc).forEach(o => Object.keys(ST.tdisc[o]).forEach(d => setOf(o).D.filter(x => x[3].tdisc).forEach(x => setRow(o, 'D:' + d, x[1], 1))));
    if (!ST || !ST.auto) return;
    Object.keys(ST.auto).forEach(o => setOf(o).D.filter(x => x[3].auto).forEach(x => Object.keys(ST.auto[o]).forEach(d => { const e = autoN(o, d, x); if (!e) return; setRow(o, 'D:' + d, x[1] + '_n', e); if (e >= x[3].n) setRow(o, 'D:' + d, x[1], 1); })));
  }
  const $ = id => document.getElementById(id);
  const own = () => ST && ST.owners.find(o => o.key === OWN);
  const per = (s, o) => s + ':' + (s === 'W' ? wkKey(o == null ? OWN : o) : s === 'D' ? curDay() : curDay().slice(0, 7));
  const val = (o, p, k) => { const r = ST.rows.find(x => x[0] === o && x[1] === p && x[2] === k); return r ? r[3] : 0; };
  const last = (o, p) => ST.rows.filter(x => x[0] === o && x[1] === p).sort((a, b) => a[5] < b[5] ? 1 : -1)[0];
  const live = (s, o) => setOf(o == null ? OWN : o)[s].filter(x => !x[3].off && !x[3].opt && !(s === 'D' && exOff(x, curDay())));
  function done(s, o, p) { return live(s, o).filter(x => val(o, p || per(s, o), x[1]) > 0).length; }
  /* Points: every tick, every counted unit, and every society step on the day it was taken.
     pref picks the periods: 'D:2026-11-23' for a day; 'M' for the month (its days, the weeks that start in it, and society steps taken in it). */
  function points(o, pref) {
    const M = ST.periods.M, inM = r => pref === 'M' ? (r[1].slice(2, 9) === M) : r[1].startsWith(pref);
    let p = 0; ST.rows.filter(r => r[0] === o && inM(r)).forEach(r => { const s = r[1][0];
      if (/__/.test(r[2])) return; if (/_n$/.test(r[2])) p += r[3] * UNIT; else if (r[3] > 0) p += PTS[s] || 0; });
    const day = pref === 'M' ? M : pref.slice(2);
    ST.soc.filter(x => x.owner === o).forEach(x => x.dates.forEach((d, i) => { if (i > 0 && String(d || '').startsWith(day)) p += STEP_PTS + (i === 6 ? LAUNCH_PTS : 0); }));
    return p;
  }
  /* The most a centre can earn this month: every working day (Mondays off) of Daily Riyaz, every week that starts in the month,
     and one society taken from idea to launch. */
  function monthMax(o) {
    const me = isMe(o), [y, m] = ST.periods.M.split('-').map(Number), last = new Date(y, m, 0).getDate(), unit = s => live(s, o).reduce((a, x) => a + PTS[s] + (x[3].n || 0) * UNIT, 0);
    let days = 0, gone = 0, weeks = 0; const t = +ST.periods.D.slice(8);
    for (let d = 1; d <= last; d++) { const w = new Date(y, m - 1, d).getDay(); if (!offDay(o, w)) { days++; if (d <= t) gone++; } if (w === (me ? 1 : 2)) weeks++; }
    return { max: days * unit('D') + weeks * unit('W') + unit('M') + (me ? 0 : 6 * STEP_PTS + LAUNCH_PTS), days, gone };
  }
  function league(o) {
    const pts = points(o, 'M'), mm = monthMax(o), f = mm.max ? pts / mm.max : 0, proj = mm.gone ? pts / mm.gone * mm.days / mm.max : 0;
    let i = 0; LEAGUES.forEach((l, k) => { if (f >= l[0]) i = k; });
    let j = 0; LEAGUES.forEach((l, k) => { if (proj >= l[0]) j = k; });
    const nx = LEAGUES[i + 1];
    return { pts, max: mm.max, cur: LEAGUES[i], i, next: nx ? { name: nx[1], need: Math.ceil(nx[0] * mm.max) - pts } : null, pace: LEAGUES[j], j };
  }
  // a streak: days in a row (Mondays are off) with at least 80% of the Daily Riyaz done
  function streak(o) {
    const ok = d => dayPct(o, d) >= MET;
    const t = ST.periods.D.split('-').map(Number), day = new Date(t[0], t[1] - 1, t[2]);
    const key = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    let n = 0; if (!ok(key(day))) day.setDate(day.getDate() - 1);
    for (let i = 0; i < 400; i++) { if (offDay(o, day.getDay())) { day.setDate(day.getDate() - 1); continue; } if (!ok(key(day))) break; n++; day.setDate(day.getDate() - 1); }
    return n;
  }
  function cheer(d, t, me) {
    const p = t ? d / t : 0;
    return p >= 1 ? 'Riyaz complete. Beautifully played! 🎉' : p >= .75 ? 'Almost there. Just a few to go.' : p >= .5 ? 'Past halfway. The finish is in sight.'
      : p >= .25 ? 'Good rhythm. Keep it going.' : p > 0 ? 'Nice start. One at a time.' : me ? 'A fresh page. Start with the Daily Tracker.' : 'A fresh page. Start with the centre setup.';
  }
  const dlong = t => dateOf(t).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
  const dm = d => { const p = String(d || '').split('-').map(Number); return p.length === 3 ? p[2] + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][p[1] - 1] : ''; };
  const card2 = (title, meaning, body) => `<span class="rzi" tabindex="0" aria-label="About ${esc(title)}">i<div class="rzq"><div class="qh"><div class="qt"><i></i>${esc(title)}</div>${meaning ? `<div class="qd">${meaning}</div>` : ''}</div>${body ? `<div class="qb">${body}</div>` : ''}</div></span>`;
  const info = (t, title, list) => t ? card2(title || 'About this', esc(t), list ? '<div class="ql">Check that</div>' + list.map(x => `<div class="qr"><span class="qc">✓</span><span>${esc(x)}</span></div>`).join('') : '') : '';
  // How leagues work, in the same card style
  const LGPOP = () => card2('How leagues work', 'Every month starts at zero. Your share of the most you can earn this month decides your league.',
    '<div class="ql">Points</div>' + [['10', 'Each daily item.'], ['25', 'Each weekly item.'], ['2', 'Each call, parent or audit counted.'], ['20', 'Each step a society moves forward.'], ['+100', 'A society launch, on top.']]
      .map(([n, t]) => `<div class="qr"><span class="qc">${n}</span><span>${t}</span></div>`).join('')
    + '<div class="ql">Leagues</div><div class="qg">' + LEAGUES.map(l => `<div>${l[2]} <b>${l[1]}</b> · ${Math.round(l[0] * 1000) / 10}%</div>`).join('') + '</div>'
    + '<div class="qp"><i style="background:#4101F7"></i><span><b>On pace for:</b> where the month is heading if today’s rate holds.</span></div>');

  const TD = (o, d) => (((ST && ST.tdisc || {})[o] || {})[d]) || [], TDN = TD;
  function subs(s, x, ed) {
    const o = x[3]; if (!o.subs) return '';
    const p = per(s), dn = o.subs.filter(y => val(OWN, p, x[1] + '__' + y[0]) > 0).length;
    return `<div class="rzsb">${o.subs.map(y => { const v = val(OWN, p, x[1] + '__' + y[0]) > 0;
      return `<button type="button" class="rzsr${v ? ' on' : ''}" role="checkbox" aria-checked="${v}" data-rzsub="${x[1]}" data-sub="${y[0]}"${ed ? '' : ' disabled'}><i></i><span>${esc(y[1])}</span></button>`; }).join('')}
      <div class="rzsf"><span>${dn} of ${o.subs.length}</span>${ed && dn < o.subs.length ? `<button type="button" class="rzall" data-rzall="${x[1]}">Mark all</button>` : ''}</div></div>`;
  }
  function card(s, x, ed) {
    const [a, k, t, o] = x, v = val(OWN, per(s), k), n = o.n ? val(OWN, per(s), k + '_n') : 0, d = v > 0;
    if (o.off) return `<div class="rzk off"><button class="rzx" disabled aria-label="Not available yet"></button><div class="tx"><span class="tl">${esc(t)}</span><span class="soon">PostHog · soon</span></div></div>`;
    if (o.ex) return exCard(s, x, d);
    const au = o.auto ? autoN(OWN, curDay(), x) : 0;
    const ctr = o.n ? `<div class="rzn">${Array.from({ length: o.n }, (_, i) => `<button class="rzu${i < au ? ' au' : ''}" role="checkbox" aria-checked="${i < n}" data-rzu="${k}" data-i="${i}"${ed && i >= au ? '' : ' disabled'}${i < au ? ' title="Counted from a recorded conversation"' : ''} aria-label="${esc(t)}, ${i + 1} of ${o.n}"></button>`).join('')}<span>${n} of ${o.n}${au ? ` · ${au} from recorded conversations` : ''}</span></div>` : '';
    return `<div class="rzk${d ? ' dn' : ''}" data-k="${k}"><button class="rzx" role="checkbox" aria-checked="${d}" data-rzt="${k}"${ed && !(o.auto && o.n && au >= o.n) && !(o.tdisc && TD(OWN, curDay()).length) ? '' : ' disabled'} aria-label="${esc(t)}"></button>
      <div class="tx"><span class="tl">${esc(t)}</span>${info(o.i, t, o.list)}${o.opt ? '<span class="rzopt">Optional</span>' : ''}${o.sub ? `<small>${esc(o.sub)}</small>` : ''}${ctr}${subs(s, x, ed)}${o.tdisc && TD(OWN, curDay()).length ? `<small class="rzauto">Ticked from Teacher Discussions: ${esc(TD(OWN, curDay()).join(', '))}.</small>` : ''}${(o.links || []).map(l => `<button class="rzl" data-rzgo="${l[1]}">Open ${esc(l[0])} →</button>`).join('')}</div>${o.link ? `<button class="rzar" data-rzgo="${o.link}" aria-label="Open ${esc(t)}"><svg viewBox="0 0 24 24"><path d="M7 17L17 7M9 7h8v8"/></svg></button>` : ''}</div>`;
  }
  /* An Exam journey item: the day's learners (at most 3), ticked as each is recorded on the Examinations page */
  const exDay = (o, d) => ((((ST && ST.exams || {})[o] || {}).days || {})[d]) || null;
  const ymdN = y => { const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; return (y % 100) + ' ' + M[Math.floor(y / 100) % 100 - 1]; };
  function exCard(s, x, d) {
    const [, k, t, o] = x, E = exDay(OWN, curDay()), v = E && E[o.ex], n = v ? v[0] : null, dn = v ? v[1] : 0, isToday = curDay() === ST.periods.D;
    const L = isToday ? ((((ST.exams || {})[OWN] || {}).today || {})[o.ex] || []) : [], tN = +ST.periods.D.replace(/-/g, '');
    const line = n == null ? 'Counted from the Examinations page.' : !n ? 'Nothing due today.' : `${dn} of ${n} recorded.`;
    const ctr = n ? `<div class="rzn">${Array.from({ length: n }, (_, i) => `<button class="rzu au" role="checkbox" aria-checked="${i < dn}" disabled aria-label="${esc(t)}, ${i + 1} of ${n}"></button>`).join('')}<span>${line}</span></div>` : `<small class="rzauto">${line}</small>`;
    const list = L.length ? `<div class="rzel">${L.map(l => `<div class="r${l.done ? ' on' : ''}"><i></i><div><b>${esc(l.nm || l.id)}</b><small>${esc([l.course, l.level].filter(Boolean).join(', '))}${l.course || l.level ? '. ' : ''}${l.done ? 'Recorded today.' : (l.due < tN ? 'Due since ' : 'Due ') + ymdN(l.due) + '.'}</small></div></div>`).join('')}</div>` : '';
    return `<div class="rzk${d ? ' dn' : ''}" data-k="${k}"><button class="rzx" role="checkbox" aria-checked="${d}" disabled aria-label="${esc(t)}"></button>
      <div class="tx"><span class="tl">${esc(t)}</span>${info(o.i, t)}${o.sub ? `<small>${esc(o.sub)}</small>` : ''}${ctr}${list}</div>${o.link ? `<button class="rzar" data-rzgo="${o.link}" aria-label="Open the Examinations page"><svg viewBox="0 0 24 24"><path d="M7 17L17 7M9 7h8v8"/></svg></button>` : ''}</div>`;
  }
  function board(s, ed) {
    const groups = {}; setOf(OWN)[s].filter(x => !(s === 'D' && exOff(x, curDay()))).forEach(x => (groups[x[0]] = groups[x[0]] || []).push(x));
    const info = a => { const L = groups[a], lv = L.filter(x => !x[3].off && !x[3].opt), al = L.filter(x => !x[3].off), dn = al.filter(x => val(OWN, per(s), x[1]) > 0), key = s + a, open = al.filter(x => !(val(OWN, per(s), x[1]) > 0));
      return { a, L, lv, dn, rd: lv.filter(x => val(OWN, per(s), x[1]) > 0).length, key, soon: L.filter(x => x[3].off), full: !!al.length && !open.length, open, A: areaOf(OWN, a) }; };
    const all = Object.keys(groups).map(info), cards = all.filter(g => !g.full || EXP[g.key]), strips = all.filter(g => g.full && !EXP[g.key]);
    const one = g => `<section class="rzcd" data-a="${g.a}" style="--c:${g.A[1]}"><header><span class="rzic">${ico(g.a)}</span><b>${esc(g.A[2])}</b><em>${g.rd} of ${g.lv.length}</em></header>
      ${g.open.map(x => card(s, x, ed)).join('')}
      ${g.soon.length ? `<div class="rzsoon">${g.soon.length} more coming with PostHog.</div>` : ''}
      ${g.dn.length ? `<button class="rzfo${EXP[g.key] ? ' o' : ''}" data-rzx="${g.key}" aria-expanded="${!!EXP[g.key]}"><span>${g.dn.length} done</span><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button>${EXP[g.key] ? `<div class="rzdv">${g.dn.map(x => card(s, x, ed)).join('')}</div>` : ''}` : ''}</section>`;
    const strip = g => `<button class="rzfn" style="--c:${g.A[1]}" data-rzx="${g.key}" aria-label="Show ${esc(g.A[2])}"><span class="t"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><b>${esc(g.A[2])}</b><em>All done</em></button>`;
    return `<div class="rzw"><div class="rzgd">${cards.map(one).join('')}${strips.map(strip).join('')}</div></div>`;
  }
  function societies(ed) {
    const M = ST.periods.M, L = ST.soc.filter(x => x.owner === OWN && (x.step < 6 || String(x.dates[6] || '').slice(0, 7) === M));
    const cols = STEPS.map((nm, i) => { const C = L.filter(x => x.step === i);
      return `<div class="rzc" style="--c:${i === 6 ? '#DD30B1' : '#4101F7'}"><div class="rzh"><span class="rzsn">${i + 1}</span><b>${nm}</b><span class="n">${C.length}</span></div>
        ${i === 4 || i === 5 ? '<span class="rzop">With Offline Ops</span>' : ''}
        ${C.map(x => `<div class="rzsc${i === 6 ? ' ln' : ''}"><b>${esc(x.name)}</b>${x.note ? `<small>${esc(x.note)}</small>` : ''}<small>${x.dates[i] ? (i === 6 ? 'Launched on ' : 'Here since ') + dm(x.dates[i]) + '.' : ''}</small>
          <div class="pg">${STEPS.map((_, j) => `<i class="${j <= x.step ? 'f' : ''}"></i>`).join('')}</div>
          ${ed ? `<div class="ac">${i < 6 ? `<button class="nx" data-rzs="${x.id}" data-d="1">${i === 5 ? 'Launch 🚀' : 'Next step →'}</button>` : ''}${i > 0 ? `<button class="bk" data-rzs="${x.id}" data-d="-1">← Back</button>` : ''}</div>` : ''}</div>`).join('') || '<div class="rzemp">None yet.</div>'}
        ${i === 0 && ed ? (ADD ? `<div class="rzf"><input id="rzsn" placeholder="Society name" maxlength="80"><input id="rzsno" placeholder="The initial idea, in a line" maxlength="200"><div class="r"><button class="s" data-rzadd="save">Add</button><button class="c" data-rzadd="cancel">Cancel</button></div></div>` : '<button class="rzadd" data-rzadd="open">+ Add a society</button>') : ''}</div>`; }).join('');
    return `<div class="rzw"><div class="rzm">${cols}</div></div>`;
  }
  /* Earlier this week: what is still short on the week's earlier working days. Clearing it credits the day it belonged to. */
  const MET = 0.8;
  function weekDays(o) { const out = [], a = dateOf(wkKey(o)), t = curDay(); for (let i = 0; i < 7; i++) { const d = new Date(a); d.setDate(a.getDate() + i); if (!offDay(o, d.getDay())) out.push(ymd(d)); } return out.map(d => ({ d, past: d < t, today: d === t })); }
  const reqD = (o, d) => isMe(o) || d >= SINCE ? setOf(o).D.filter(x => !x[3].off && !x[3].opt && !exOff(x, d)).map(x => x[1]) : OLD_D;
  const dayPct = (o, d) => { const K = reqD(o, d); return K.length ? K.filter(k => val(o, 'D:' + d, k) > 0).length / K.length : 0; };
  function backlog(o) {
    return weekDays(o).filter(w => w.past).map(w => {
      const p = 'D:' + w.d, L = live('D', o).filter(x => !x[3].ex && !(val(o, p, x[1]) > 0)).map(x => ({ x, left: x[3].n ? x[3].n - (val(o, p, x[1] + '_n') || 0) : 1, have: x[3].n ? (val(o, p, x[1] + '_n') || 0) : 0 }));
      return { d: w.d, pct: dayPct(o, w.d), L };
    }).filter(g => g.L.length);
  }
  const dshort = t => dateOf(t).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' });
  function backlogHtml(o, ed) {
    const B = backlog(o); if (!B.length) return '';
    const n = B.reduce((a, g) => a + g.L.reduce((b, y) => b + y.left, 0), 0);
    const sum = B.map(g => `${dshort(g.d).replace(/,.*/, '')} ${g.L.reduce((b, y) => b + y.left, 0)} left`).join(' · ');
    return `<section class="rzbl${BLOPEN ? ' o' : ''}"><header data-rzblt="1" role="button" tabindex="0" aria-expanded="${BLOPEN}"><span class="rzic" style="--c:#C9502A"><svg viewBox="0 0 24 24"><path d="M12 7v5l3 2"/><circle cx="12" cy="12" r="9"/></svg></span><b>Pending from earlier this week</b>
      ${card2('Pending from earlier this week', 'Anything short on an earlier day this week can still be done until the week ends on Monday.', '<div class="qr"><span class="qc">1</span><span>Tick it here and it counts for the day it belonged to.</span></div><div class="qr"><span class="qc">2</span><span>That day’s score goes up, and it can still count as met at 80%.</span></div><div class="qr"><span class="qc">3</span><span>The list clears when a new week starts on Tuesday.</span></div>')}${BLOPEN ? '' : `<span class="rzbls">${esc(sum)}</span>`}<em>${n} to clear</em><svg class="rzblc" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></header>${BLOPEN ? `
      ${B.map(g => { const met = g.pct >= MET; return `<div class="rzbd2"><div class="rzbdh"><b>${dshort(g.d)}</b><span class="${met ? 'ok' : 'no'}">${Math.round(g.pct * 100)}% · ${met ? 'met' : 'not met yet'}</span></div>
        ${g.L.map(y => `<div class="rzbr"><span class="tl">${esc(y.x[2])}</span>${y.x[3].n ? `<span class="rzn">${Array.from({ length: y.x[3].n }, (_, i) => `<button class="rzu" role="checkbox" aria-checked="${i < y.have}" ${i < y.have || !ed ? 'disabled' : ''} data-rzbd="${g.d}" data-rzbk="${y.x[1]}_n"></button>`).join('')}<span>${y.left} left</span></span>` : `<button class="rzx" role="checkbox" aria-checked="false" data-rzbd="${g.d}" data-rzbk="${y.x[1]}"${ed ? '' : ' disabled'} aria-label="${esc(y.x[2])}"></button>`}</div>`).join('')}</div>`; }).join('')}` : ''}</section>`;
  }
  function weekChip(o) {
    const W = weekDays(o), up = W.filter(w => w.past || w.today), met = W.filter(w => (w.past || w.today) && dayPct(o, w.d) >= MET).length;
    return `<div class="rzch rzwk"><div class="rzwd">${W.map(w => { const m = dayPct(o, w.d) >= MET, c = m ? 'm' : w.past ? 'x' : w.today ? 't' : ''; return `<i class="${c}" title="${dshort(w.d)}">${'SMTWTFS'[dateOf(w.d).getDay()]}</i>`; }).join('')}</div><div><b>${met} of ${W.length}</b><span class="s">days met this week</span></div></div>`;
  }
  function draw(err) {
    const box = $('riyaz'); if (!box) return;
    if (CC) box.classList.add('rzcc');
    if (!ST || !ST.owners || !ST.owners.length) { if (CC && ST) { box.hidden = false; box.innerHTML = '<div class="rzempty"><b>No Riyaz for you yet.</b>The Daily Riyaz is kept by each centre’s Centre Manager.</div>'; } else box.hidden = true; return; }
    box.hidden = false; const O = own(), ed = O.edit, me = O.kind === 'me';
    const M = ST.periods.M, launched = ST.soc.filter(x => x.owner === OWN && x.step >= 6 && String(x.dates[6] || '').slice(0, 7) === M).length;
    const cnt = { D: [done('D', OWN), live('D').length], W: [done('W', OWN), live('W').length], M: me ? [done('M', OWN), live('M').length] : [launched + done('M', OWN), 1 + live('M').length] };
    const [d, t] = cnt[TAB], name = { D: 'Daily', W: 'Weekly', M: 'Monthly' }[TAB];
    const sub = me ? (TAB === 'D' ? (DAY && DAY !== ST.periods.D ? 'Editing ' + dlong(DAY) + '.' : 'Your own Riyaz, Monday to Friday.') : TAB === 'W' ? `This week, ${wk()}. Starts again on Monday.` : 'Planned by you, executed through the Centre Managers.') : TAB === 'D' ? (DAY && DAY !== ST.periods.D ? 'Editing ' + dlong(DAY) + '.' : `Small habits that keep ${O.label} in tune.`) : TAB === 'W' ? `This week, ${wk()}. Starts again on Tuesday.` : 'Society activation. Progress is checked every week.';
    const lg = league(OWN), sk = streak(OWN), pToday = points(OWN, 'D:' + curDay()), lu = last(OWN, per(TAB === 'M' ? 'D' : TAB));
    const pick = ST.owners.length > 1 ? `<select class="rzo" id="rzown" aria-label="Whose Riyaz">${ST.owners.map(o => `<option value="${esc(o.key)}"${o.key === OWN ? ' selected' : ''}>${esc(o.kind === 'me' ? 'My Riyaz' : o.label + (o.edit ? '' : ' · view only'))}</option>`).join('')}</select>` : '';
    const wd = dateOf(curDay()).getDay(), offToday = TAB === 'D' && offDay(OWN, wd);
    const offNote = offToday ? `<div class="rzempty" style="margin-top:14px;padding:18px 24px"><b>${me ? 'It’s the weekend.' : 'Monday is the weekly off.'}</b>${me ? 'The Daily Riyaz is off today. Rest well.' : 'The Daily Riyaz is off today. It starts again tomorrow.'}</div>` : '';
    const body = offNote + (TAB === 'D' && !me ? backlogHtml(OWN, ed) : '') + (TAB === 'M' && !me ? board('M', ed) + societies(ed) : board(TAB, ed && !offToday));
    const frac = lg.next ? Math.max(0, Math.min(1, (lg.pts - lg.cur[0] * lg.max) / (((LEAGUES[lg.i + 1][0]) - lg.cur[0]) * lg.max || 1))) : 1, per2 = TAB === 'D' ? 'today' : TAB === 'W' ? 'this week' : 'this month';
    const lgBlock = CC ? `<div class="rzlx"><div class="rzxl"><span class="rzbg">${lg.cur[2]}</span><div><small>Your league</small><b>${lg.cur[1]}</b></div></div><div class="rzxp"><b>${lg.pts.toLocaleString('en-IN')}</b><span>of ${lg.max.toLocaleString('en-IN')} points</span></div><div class="rzxb"><div class="rzxt">${lg.next ? `<span><em>${lg.next.need.toLocaleString('en-IN')} points</em> to ${lg.next.name}</span>` : '<span>The top league. Take a bow.</span>'}${LGPOP()}</div><div class="rzlbar"><i style="width:${Math.round(frac * 100)}%"></i></div></div><div class="rzcp"><div class="rzch"><div class="rzrg"><svg viewBox="0 0 38 38"><defs><linearGradient id="rzgr"><stop offset="0" stop-color="#4101F7"/><stop offset="1" stop-color="#DD30B1"/></linearGradient></defs><circle class="t" cx="19" cy="19" r="15"/><circle class="p" cx="19" cy="19" r="15" stroke-dasharray="94.25" stroke-dashoffset="${(94.25 * (1 - (t ? Math.min(1, d / t) : 0))).toFixed(2)}"/></svg></div><div><b>${d} of ${t}</b><span class="s">done ${per2}</span></div></div>
      ${sk ? `<div class="rzch fl"><span class="rzfl"><svg viewBox="0 0 24 24"><path d="M12 22c4 0 7-2.8 7-7 0-3-2-5-3.5-7-.4 1.5-1.3 2.4-2.5 3 .3-3-1-6-4-8 .2 3-3 5-3 9 0 5.5 2.5 10 6 10z"/></svg></span><div><b>${sk} ${sk === 1 ? 'day' : 'days'}</b><span class="s">streak</span></div></div>` : ''}${me ? '' : weekChip(OWN)}</div></div>` : `<div class="rzlg"><div class="rzlp"><div class="rzlb"><span class="rzbg">${lg.cur[2]}</span><div><small>Your league</small><b>${lg.cur[1]}</b></div></div><div class="rzpt"><b>${lg.pts.toLocaleString('en-IN')}</b><span>of ${lg.max.toLocaleString('en-IN')} points this month</span></div></div>
      <div class="rzlr"><div class="rzlt">${lg.next ? `<span><em>${lg.next.need.toLocaleString('en-IN')} points</em> to ${lg.next.name}</span>` : '<span>The top league. Take a bow.</span>'}${LGPOP()}</div>
      <div class="rzlbar"><i style="width:${Math.round(frac * 100)}%"></i></div><div class="rzlbl"><span>${lg.cur[1]}</span><span>${lg.next ? lg.next.name : ''}</span></div>
      <div class="rzcp"><div class="rzch"><div class="rzrg"><svg viewBox="0 0 38 38"><defs><linearGradient id="rzgr"><stop offset="0" stop-color="#4101F7"/><stop offset="1" stop-color="#DD30B1"/></linearGradient></defs><circle class="t" cx="19" cy="19" r="15"/><circle class="p" cx="19" cy="19" r="15" stroke-dasharray="94.25" stroke-dashoffset="${(94.25 * (1 - (t ? Math.min(1, d / t) : 0))).toFixed(2)}"/></svg></div><div><b>${d} of ${t}</b><span class="s">done ${per2}</span></div></div>
      ${sk ? `<div class="rzch fl"><span class="rzfl"><svg viewBox="0 0 24 24"><path d="M12 22c4 0 7-2.8 7-7 0-3-2-5-3.5-7-.4 1.5-1.3 2.4-2.5 3 .3-3-1-6-4-8 .2 3-3 5-3 9 0 5.5 2.5 10 6 10z"/></svg></span><div><b>${sk} ${sk === 1 ? 'day' : 'days'}</b><span class="s">streak</span></div></div>` : ''}${me ? '' : weekChip(OWN)}</div></div></div>`;
    box.innerHTML = `<div class="rzh2"><div class="rzt"><b>${{ D: 'Daily', W: 'Weekly', M: 'Monthly' }[TAB]} <em>Riyaz</em></b><span>${esc(sub)}</span></div>
      <div class="rzct"><div class="rzs" role="group" aria-label="Riyaz">${['D', 'W', 'M'].map(s => `<button type="button" data-rztab="${s}" aria-pressed="${s === TAB}">${{ D: 'Daily', W: 'Weekly', M: 'Monthly' }[s]}<i>${cnt[s][0]} of ${cnt[s][1]}</i></button>`).join('')}</div>${pick}${picker()}</div>
      <div class="rzst" aria-hidden="true"><i class="a"><svg viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg></i><i class="b"><svg viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5"/></svg></i><i class="c"><svg viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 6v7M10 6v7M14 6v7M18 6v7"/></svg></i></div></div>
      ${lgBlock}
      ${!ed && !me ? `<div class="rzro">Viewing ${esc(O.label)}’s Riyaz. Only its Centre Manager can tick it.${lu ? ` Last update ${esc(lu[5].slice(11))} by ${esc(lu[4])}.` : ' Nothing ticked yet today.'}</div>` : ''}
      ${body}${err ? `<div class="rzerr">${esc(err)}</div>` : ''}`;
    if (window.rzStory) window.rzStory();
  }
  function picker() {
    if (!NEWSRV() || !own().edit) return '';
    const t = ST.periods.D, lo = dateOf(t), past = DAY && DAY !== t; lo.setDate(lo.getDate() - 45);
    return `<label class="rzdt${past ? ' past' : ''}"><input type="date" id="rzday" value="${curDay()}" min="${ymd(lo)}" max="${t}" aria-label="Choose a day">${past ? '<button type="button" data-rztoday="1">Today</button>' : ''}</label>`;
  }
  function wk() { const p = wkKey(OWN).split('-').map(Number), a = new Date(p[0], p[1] - 1, p[2]), b = new Date(a); b.setDate(b.getDate() + (isMe(OWN) ? 4 : 6));
    const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; return `${a.getDate()} ${M[a.getMonth()]} to ${b.getDate()} ${M[b.getMonth()]}`; }
  function confetti() {
    const c = document.createElement('div'); c.className = 'rzcf'; const C = ['#4101F7', '#6601FD', '#DD30B1', '#F1B6FA', '#F5906F', '#9BB6FF'];
    c.innerHTML = Array.from({ length: 70 }, () => `<i style="left:${Math.random() * 100}%;background:${C[Math.floor(Math.random() * C.length)]};animation-delay:${Math.random() * .5}s;animation-duration:${1.2 + Math.random() * 1.2}s"></i>`).join('');
    document.body.appendChild(c); setTimeout(() => c.remove(), 3000);
  }
  function pop(k, n, bl) { const it = setOf(OWN)[TAB].find(x => x[1] === k), el = bl ? document.querySelector('.rzbl') : document.querySelector(`.rzk[data-k="${k}"]`) || (it && document.querySelector(`.rzcd[data-a="${it[0]}"]`)); if (!el) return; const p = document.createElement('span'); p.className = 'rzpop'; p.textContent = '+' + n; el.appendChild(p); }
  async function call(action, args) {
    if (BUSY) return; BUSY = true;
    try { const j = await ArtiumAuth.call(action, args); if (j && j.error) throw new Error(j.error === 'not-allowed' ? 'Only this centre’s Centre Manager can change it.' : j.error);
      prep(j); draw(); return true; }
    catch (e) { draw(e.message || String(e)); return false; } finally { BUSY = false; }
  }
  /* Tick locally first, then save. Saves go one after another, so quick ticks are never lost.
     pairs: [[item, value], …] saved together (an SOP step and its item, a counter and its item). day: a day of this week, from the pending list. */
  let SAVEQ = Promise.resolve(), PEND = 0;
  function tickMany(pairs, s, day) {
    const p = day ? 'D:' + day : per(s), before = pairs.map(([k]) => { const r = ST.rows.find(x => x[0] === OWN && x[1] === p && x[2] === k); return r ? r[3] : 0; });
    const first = pairs[0][0].replace(/_n$|__.*$/, ''), it0 = setOf(OWN)[s].find(x => x[1] === first);
    const wasFull = done(s, OWN) === live(s).length, arFull = () => { const L = live(s).filter(x => it0 && x[0] === it0[0]); return L.length && L.every(x => val(OWN, per(s), x[1]) > 0); }, wasAr = arFull(), lgi = league(OWN).i;
    const ptsOf = () => pairs.reduce((a, [k], i) => { const v = val(OWN, p, k); return a + (/__/.test(k) ? 0 : /_n$/.test(k) ? (v - before[i]) * UNIT : ((v > 0) - (before[i] > 0)) * PTS[s]); }, 0);
    pairs.forEach(([k, v]) => { const r = ST.rows.find(x => x[0] === OWN && x[1] === p && x[2] === k); if (r) r[3] = v; else ST.rows.push([OWN, p, k, v, '', '']); });
    draw(); const gain = ptsOf();
    if (day) { if (gain > 0) pop('rzbl', gain, true); }
    else { if (gain > 0) pop(first, gain);
      if (!wasFull && done(s, OWN) === live(s).length) setTimeout(confetti, 150); else if (it0 && !wasAr && arFull() || league(OWN).i > lgi) setTimeout(confetti, 150); }
    const args = { owner: OWN, scope: s, items: pairs.map(([item, value]) => ({ item, value })), item: pairs[0][0], value: pairs[0][1], day: day || DAY || '' };
    PEND++;
    SAVEQ = SAVEQ.then(async () => {
      try { const j = await ArtiumAuth.call('riyazTick', args); if (!j || j.error) throw new Error(j && j.error === 'not-allowed' ? 'Only this centre’s Centre Manager can change it.' : (j && j.error) || 'That could not be saved.');
        if (PEND === 1) { prep(j); draw(); } }
      catch (e) { pairs.forEach(([k], i) => { const q = ST.rows.find(x => x[0] === OWN && x[1] === p && x[2] === k); if (q) q[3] = before[i]; }); draw((e.message || String(e)) + ' Please try again.'); }
      finally { PEND--; }
    });
  }
  const tick = (item, value, s) => tickMany([[item, value]], s);
  // an item with steps (the SOP): the item is done when every step is
  function stepPairs(x, p, steps) { const all = x[3].subs.every(y => (steps[y[0]] != null ? steps[y[0]] : val(OWN, p, x[1] + '__' + y[0])) > 0);
    return Object.keys(steps).map(k => [x[1] + '__' + k, steps[k]]).concat((val(OWN, p, x[1]) > 0) !== all ? [[x[1], all ? 1 : 0]] : []); }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-rzblt],[data-rzx],[data-rztab],[data-rzt],[data-rzu],[data-rztoday],[data-rzgo],[data-rzs],[data-rzadd],[data-rzsub],[data-rzall],[data-rzbd],[data-rzmi],[data-rzmw]'); if (!b || !ST) return;
    if (b.dataset.rzblt) { if (e.target.closest('.rzi')) return; BLOPEN = !BLOPEN; draw(); return; }
    if (b.dataset.rzmi) { MINFO[b.dataset.rzmi] = !MINFO[b.dataset.rzmi]; monitor(); return; }
    if (b.dataset.rzmw) { WOFF = Math.max(0, Math.min(8, WOFF + +b.dataset.rzmw)); monitor(); return; }
    const O = own();
    if (b.dataset.rzx) { EXP[b.dataset.rzx] = !EXP[b.dataset.rzx]; draw(); return; }
    if (b.dataset.rztab) { TAB = b.dataset.rztab; ADD = false; try { localStorage.setItem('artium_rz_tab', TAB); } catch (x) {} draw(); return; }
    if (b.dataset.rzgo) { go(b.dataset.rzgo); return; }
    if (b.dataset.rztoday) { DAY = ''; draw(); return; }
    if (!O || !O.edit) return;
    if (b.dataset.rzt) { const k = b.dataset.rzt, x = setOf(OWN)[TAB].find(y => y[1] === k), on = val(OWN, per(TAB), k) > 0;
      if (x && x[3].subs) { const st = {}; x[3].subs.forEach(y => { st[y[0]] = on ? 0 : 1; }); tickMany(stepPairs(x, per(TAB), st), TAB); return; }
      tick(k, on ? 0 : 1, TAB); return; }
    if (b.dataset.rzsub) { const k = b.dataset.rzsub, x = setOf(OWN)[TAB].find(y => y[1] === k), st = {}; st[b.dataset.sub] = val(OWN, per(TAB), k + '__' + b.dataset.sub) > 0 ? 0 : 1; tickMany(stepPairs(x, per(TAB), st), TAB); return; }
    if (b.dataset.rzall) { const k = b.dataset.rzall, x = setOf(OWN)[TAB].find(y => y[1] === k), st = {}; x[3].subs.forEach(y => { if (!(val(OWN, per(TAB), k + '__' + y[0]) > 0)) st[y[0]] = 1; }); tickMany(stepPairs(x, per(TAB), st), TAB); return; }
    if (b.dataset.rzbd) { const d = b.dataset.rzbd, k = b.dataset.rzbk, p = 'D:' + d, x = setOf(OWN).D.find(y => y[1] === k.replace(/_n$/, ''));
      if (/_n$/.test(k)) { const n = (val(OWN, p, k) || 0) + 1; tickMany([[k, n]].concat(n >= x[3].n ? [[x[1], 1]] : []), 'D', d); }
      else if (x && x[3].subs) { const st = {}; x[3].subs.forEach(y => { if (!(val(OWN, p, k + '__' + y[0]) > 0)) st[y[0]] = 1; }); tickMany(stepPairs(x, p, st), 'D', d); }
      else tickMany([[k, 1]], 'D', d); return; }
    if (b.dataset.rzu) { const k = b.dataset.rzu, i = +b.dataset.i, x = setOf(OWN)[TAB].find(y => y[1] === k), cur = val(OWN, per(TAB), k + '_n'), n = i < cur ? i : i + 1;
      if (x[3].auto && i < autoN(OWN, curDay(), x)) return;
      const t = val(OWN, per(TAB), k) > 0; tickMany([[k + '_n', n]].concat(n >= x[3].n && !t ? [[k, 1]] : n < x[3].n && t ? [[k, 0]] : []), TAB); return; }
    if (b.dataset.rzs) { const x = ST.soc.find(y => y.id === b.dataset.rzs); call('riyazSociety', { op: 'step', id: b.dataset.rzs, dir: +b.dataset.d }).then(ok => { if (ok && x && +b.dataset.d > 0 && x.step === 5) confetti(); }); return; }
    if (b.dataset.rzadd === 'open') { ADD = true; draw(); const i = $('rzsn'); if (i) i.focus(); return; }
    if (b.dataset.rzadd === 'cancel') { ADD = false; draw(); return; }
    if (b.dataset.rzadd === 'save') { const nm = ($('rzsn') || {}).value || '', no = ($('rzsno') || {}).value || ''; if (!nm.trim()) { $('rzsn').focus(); return; }
      ADD = false; call('riyazSociety', { op: 'add', owner: OWN, name: nm, note: no }); }
  });
  document.addEventListener('change', e => { if (e.target.id === 'rzday') { const v = e.target.value; DAY = !v || v >= ST.periods.D ? '' : v; draw(); return; } if (e.target.id === 'rzown') { OWN = e.target.value; try { localStorage.setItem('artium_rz_owner', OWN); } catch (x) {} ADD = false; draw(); } });
  /* Pick up conversations recorded elsewhere: when the Home page is showing again, and every minute while it is open */
  let lastRef = 0;
  function refresh(force) {
    if (!ST || BUSY || PEND || (!force && (!window.innerWidth || Date.now() - lastRef < 20000))) return; lastRef = Date.now();
    const sig = x => JSON.stringify([x.rows, x.auto, x.exams, x.periods.D]);
    ArtiumAuth.call('riyaz', {}).then(j => { if (!j || j.error || BUSY || !ST) return; const old = sig(ST), a = document.activeElement; prep(j); if (sig(ST) !== old && !(a && a.closest && a.closest('.rzf'))) { if (MEL) monitor(); else draw(); } }).catch(() => {});
  }
  window.addEventListener('storage', e => { if (e.key === 'artium_ins_saved') refresh(true); });   // a conversation was just recorded in Check-ins or Focus Groups
  window.addEventListener('resize', () => refresh()); document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); }); setInterval(() => refresh(), 60000);

  /* ── The Riyaz Monitor (the site owner): how consistently each centre keeps up its Riyaz ──
     A day is met at 80% of its required items. The standard: 5 of the 6 working days of a week (Tuesday to Monday, Monday off).
     My Riyaz is measured the same way on Monday to Friday; its standard is still to be set. */
  const STD = 5, MCOL = ['#4101F7', '#DD30B1', '#2F4DB8', '#C9502A', '#8C7BD9', '#6601FD', '#E58BD8', '#6A6488'];
  const MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], dmy = t => { const d = dateOf(t); return d.getDate() + ' ' + MON3[d.getMonth()]; };
  function wkDays(o, off, all) { const t = dateOf(ST.periods.D), back = (t.getDay() - (isMe(o) ? 1 : 2) + 7) % 7; t.setDate(t.getDate() - back - 7 * off);
    const out = []; for (let i = 0; i < 7; i++) { const d = new Date(t); d.setDate(t.getDate() + i); if (all || !offDay(o, d.getDay())) out.push(ymd(d)); } return out; }
  const doneOn = (o, d) => reqD(o, d).filter(k => val(o, 'D:' + d, k) > 0).length;
  function shortOn(o, d) { return reqD(o, d).reduce((a, k) => { if (val(o, 'D:' + d, k) > 0) return a; const x = setOf(o).D.find(y => y[1] === k); return a + (x && x[3].n ? Math.max(1, x[3].n - (val(o, 'D:' + d, k + '_n') || 0)) : 1); }, 0); }
  function wkStat(o, off) {
    const T = ST.periods.D, D = wkDays(o, off), upto = D.filter(d => d <= T), all = wkDays(o, off, true);
    const any = ST.rows.some(r => r[0] === o && r[1][0] === 'D' && all.indexOf(r[1].slice(2)) >= 0);
    const st = D.map(d => d > T ? '' : dayPct(o, d) >= MET ? 'm' : d === T ? 't' : 'x'), met = st.filter(x => x === 'm').length, fail = st.filter(x => x === 'x').length;
    const req = upto.reduce((a, d) => a + reqD(o, d).length, 0), dn = upto.reduce((a, d) => a + doneOn(o, d), 0);
    return { D, st, met, fail, any, n: D.length, req, dn, pct: req ? dn / req : null, short: upto.filter(d => d < T).reduce((a, d) => a + shortOn(o, d), 0) };
  }
  function monitor() {
    const el = MEL; if (!el || !ST) return;
    const C = ST.owners.filter(o => o.kind === 'centre'), ME = ST.owners.find(o => o.kind === 'me');
    if (!C.length) { el.innerHTML = '<section class="sec"><div class="empty">There are no centres to show.</div></section>'; return; }
    const ib = k => `<button type="button" class="ib" data-rzmi="${k}" aria-expanded="${!!MINFO[k]}" aria-label="About this section">i</button>`;
    const inf = (k, L) => MINFO[k] ? `<div class="dg">${L.map(x => `<div class="dc"><div class="dh"><div class="dn">${x[0]}</div><div class="dm">${x[1]}</div></div></div>`).join('')}</div>` : '';
    const pc = v => v == null ? '–' : Math.round(v * 100) + '%';
    const dots = (o, W) => `<span class="mwd">${W.D.map((d, i) => `<i class="${W.st[i]}" title="${esc(dlong(d))}${W.st[i] === 'm' ? ': met' : W.st[i] === 'x' ? ': not met' : ''}">${'SMTWTFS'[dateOf(d).getDay()]}</i>`).join('')}</span>`;
    const W0 = wkDays(C[0].key, WOFF, true), cur = WOFF === 0;
    const lab = cur ? 'This week' : WOFF === 1 ? 'Last week' : WOFF + ' weeks ago';
    const status = (o, W) => { if (isMe(o.key)) return '<span class="mst na">Standard to be set</span>'; if (!W.any && !W.met) return '<span class="mst na">No ticks</span>';
      if (!cur) return W.met >= STD ? '<span class="mst ok">Met</span>' : '<span class="mst no">Not met</span>';
      return W.n - W.fail >= STD ? '<span class="mst ok">On track</span>' : '<span class="mst no">Off track</span>'; };
    const row = o => { const W = wkStat(o.key, WOFF); return `<tr${isMe(o.key) ? ' class="me"' : ''}><td><b>${esc(isMe(o.key) ? 'My Riyaz' : o.label)}</b>${isMe(o.key) ? '<div class="mme">Monday to Friday.</div>' : ''}</td><td>${dots(o.key, W)}</td><td class="n">${W.met} of ${W.n}</td><td class="n">${pc(W.pct)}</td><td class="n">${W.short}</td><td>${status(o, W)}</td></tr>`; };
    const s1 = `<section class="sec"><div class="qh"><span class="no">01</span><h2>${lab}</h2>${ib('a')}<span class="note">${dlong(W0[0]).replace(/,.*/, '')} ${dmy(W0[0])} to ${dlong(W0[6]).replace(/,.*/, '')} ${dmy(W0[6])}.</span></div>
      ${inf('a', [['A day is met', 'When at least 80% of the day’s required items are done. Optional items earn points but are not counted.'], ['The standard', 'At least 5 of the 6 working days met in the week. Monday is the weekly off.'], ['Completion', 'Required items done ÷ required items, over the working days so far.'], [cur ? 'Pending' : 'Left undone', cur ? 'What is still short on earlier days of this week. It can be cleared until Monday, and clearing it raises that day’s score.' : 'What was still short on the week’s days when the week ended.'], cur ? ['On track', 'The centre can still meet 5 of 6 days. Off track: it can’t, unless pending items are cleared.'] : ['Met', 'The week met the standard.'], ['My Riyaz', 'Your own, measured the same way on Monday to Friday. Its standard is still to be set.']])}
      <div class="mtw"><table class="btb mt"><thead><tr><th>Centre</th><th>Days</th><th class="n">Days met</th><th class="n">Completion</th><th class="n">${cur ? 'Pending' : 'Left undone'}</th><th>Status</th></tr></thead><tbody>${C.map(row).join('')}${ME ? row(ME) : ''}</tbody></table></div></section>`;
    // 02: the last 8 completed weeks
    const K = 8, S = C.map((o, i) => { const L = []; for (let w = K; w >= 1; w--) L.push(wkStat(o.key, w)); return { o, c: MCOL[i % MCOL.length], L }; });
    const run = o => { let c = 0, best = 0, r = 0, first = true; for (let w = 1; w <= 52; w++) { const W = wkStat(o, w); if (!W.any && !W.met) { if (first) c = r; first = false; break; } if (W.met >= STD) { r++; best = Math.max(best, r); } else { if (first) { c = r; first = false; } r = 0; } } if (first) c = r; return [c, best]; };
    const Wd = 1180, H = 250, L0 = 44, B = 30, xs = i => L0 + i * (Wd - L0 - 24) / (K - 1), ys = v => H - B - v * (H - B - 16) / 6;
    const wl = S[0].L.map(W => dmy(W.D[0]));
    const svg = `<svg viewBox="0 0 ${Wd} ${H}" class="mch" role="img" aria-label="Days met each week">${[0, 2, 4, 6].map(v => `<line x1="${L0}" x2="${Wd - 24}" y1="${ys(v)}" y2="${ys(v)}" stroke="#EEE9F8"/><text x="${L0 - 12}" y="${ys(v) + 4}" text-anchor="end">${v}</text>`).join('')}
      <line x1="${L0}" x2="${Wd - 24}" y1="${ys(STD)}" y2="${ys(STD)}" stroke="#A8431E" stroke-dasharray="5 5"/><text x="${L0 + 8}" y="${ys(STD) + 16}" class="sd">Standard: ${STD} of 6</text>
      ${wl.map((w, i) => `<text x="${xs(i)}" y="${H - 8}" text-anchor="middle">${w}</text>`).join('')}
      ${S.map(s => { const P = s.L.map((W, i) => (W.any || W.met) ? [xs(i), ys(W.met), W] : null);
        const segs = []; let cu = []; P.forEach(p => { if (p) cu.push(p); else { if (cu.length) segs.push(cu); cu = []; } }); if (cu.length) segs.push(cu);
        return segs.map(g => `<polyline fill="none" stroke="${s.c}" stroke-width="2.5" points="${g.map(p => p[0] + ',' + p[1]).join(' ')}"/>`).join('') + P.filter(Boolean).map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="#fff" stroke="${s.c}" stroke-width="2.5"><title>${esc(s.o.label)}, week of ${dmy(p[2].D[0])}: ${p[2].met} of ${p[2].n} days met.</title></circle>`).join(''); }).join('')}</svg>`;
    const s2 = `<section class="sec"><div class="qh"><span class="no">02</span><h2>Consistency over time</h2>${ib('b')}<span class="note">Days met each week, the last ${K} weeks.</span></div>
      ${inf('b', [['Days met', 'How many of the week’s 6 working days reached 80%. Hover over a point for the week.'], ['Current run', 'Weeks in a row, up to last week, that met the standard.'], ['Longest run', 'The longest such run in the last year.'], ['Weeks met', 'Of the last 8 weeks that have ticks.'], ['Before 8 Dec 2026', 'Days are measured against the daily list asked for at the time.']])}
      <div class="mlg">${S.map(s => `<span><i style="background:${s.c}"></i>${esc(s.o.label)}</span>`).join('')}</div>${svg}<div style="height:14px"></div>
      <div class="mtw"><table class="btb mt"><thead><tr><th>Centre</th><th class="n">Current run</th><th class="n">Longest run</th><th class="n">Weeks met</th><th class="n">Completion</th></tr></thead><tbody>
      ${S.map(s => { const [c, b] = run(s.o.key), H2 = s.L.filter(W => W.any || W.met), req = H2.reduce((a, W) => a + W.req, 0), dn = H2.reduce((a, W) => a + W.dn, 0), wk = n => n + ' week' + (n === 1 ? '' : 's');
        return `<tr><td><b>${esc(s.o.label)}</b></td><td class="n">${wk(c)}</td><td class="n">${wk(b)}</td><td class="n">${H2.filter(W => W.met >= STD).length} of ${H2.length}</td><td class="n">${pc(req ? dn / req : null)}</td></tr>`; }).join('')}</tbody></table></div></section>`;
    // 03: completion by area, the last 4 weeks (from 8 Dec 2026)
    const T = ST.periods.D, areas = []; ITEMS.D.forEach(x => { if (!x[3].opt && !x[3].off && areas.indexOf(x[0]) < 0) areas.push(x[0]); });
    const areaPct = (o, a) => { let rq = 0, dn = 0; for (let w = 0; w < 4; w++) wkDays(o, w).forEach(d => { if (d >= T || d < SINCE) return; ITEMS.D.filter(x => x[0] === a && !x[3].opt && !x[3].off).forEach(x => { rq++; if (val(o, 'D:' + d, x[1]) > 0) dn++; }); }); return rq ? dn / rq : null; };
    const tint = v => v == null ? 'color:#8A84A3' : `background:rgba(65,1,247,${(.07 + Math.max(0, v * 100 - 40) / 60 * .55).toFixed(2)});color:${v >= .8 ? '#fff' : '#2C2650'}`;
    const s3 = `<section class="sec"><div class="qh"><span class="no">03</span><h2>Where it slips</h2>${ib('c')}<span class="note">Completion by area, the last 4 weeks.</span></div>
      ${inf('c', [['Completion by area', 'Required items done ÷ required items in each area, including items cleared later in the week. Darker means more consistent.'], ['Which days', 'Working days before today, from 8 Dec 2026, the day the current list began.']])}
      <div class="mtw"><table class="btb mt mhm"><thead><tr><th>Area</th>${C.map(o => `<th class="n">${esc(o.label)}</th>`).join('')}</tr></thead><tbody>
      ${areas.map(a => `<tr><td>${esc(AREAS[a][2])}</td>${C.map(o => { const v = areaPct(o.key, a); return `<td class="n"><span class="hc" style="${tint(v)}">${pc(v)}</span></td>`; }).join('')}</tr>`).join('')}</tbody></table></div></section>`;
    // 04: teacher discussions in the chosen week
    const s4 = `<section class="sec"><div class="qh"><span class="no">04</span><h2>Teacher discussions</h2>${ib('d')}<span class="note">${lab}.</span></div>
      ${inf('d', [['Teacher discussions', 'From the Teacher Discussions page. One a day means every teacher is met within the week.'], ['Filled', 'Met this week. Outlined: not met yet. Teachers come from the Offline Team list.']])}
      ${C.map(o => { const all = wkDays(o.key, WOFF, true), met = []; all.forEach(d => TDN(o.key, d).forEach(n => { if (met.indexOf(n) < 0) met.push(n); }));
        const not = ((ST.teachers || {})[o.key] || []).filter(n => !met.some(m => m.toLowerCase() === n.toLowerCase())).sort(), tot = met.length + not.length;
        return `<div class="mtd"><div class="mtl"><b>${esc(o.label)}</b><span>${met.length} of ${tot} met</span></div><div class="mtc">${met.sort().map(n => `<span class="y">${esc(n)}</span>`).join('')}${not.map(n => `<span>${esc(n)}</span>`).join('')}${tot ? '' : '<em>No teachers listed.</em>'}</div></div>`; }).join('')}</section>`;
    const ctl = `<div class="ctrl"><div class="l"></div><div class="r"><div class="per"><button class="m" type="button" data-rzmw="1"${WOFF >= 8 ? ' disabled' : ''} aria-label="An earlier week">‹</button><span class="l">${dmy(W0[0])} to ${dmy(W0[6])}</span><button class="m" type="button" data-rzmw="-1"${WOFF <= 0 ? ' disabled' : ''} aria-label="A later week">›</button></div></div></div>`;
    el.innerHTML = ctl + s1 + s2 + s3 + s4;
  }
  function addCss() { if (CSSIN) return; CSSIN = true; const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); }
  window.Riyaz = {
    // the Riyaz Monitor, drawn into el (only the site owner's data service answers with every centre)
    monitor(el) { MEL = el; addCss(); el.innerHTML = '<section class="sec"><div class="empty">Loading the Riyaz…</div></section>';
      ArtiumAuth.call('riyaz', {}).then(j => { if (MEL !== el) return; if (!j || j.error) { el.innerHTML = `<section class="sec"><div class="empty">${esc((j && j.error) || 'The Riyaz could not be loaded.')}</div></section>`; return; } prep(j); monitor(); })
        .catch(e => { if (MEL === el) el.innerHTML = `<section class="sec"><div class="empty">${esc(e.message || String(e))}</div></section>`; }); },
    refresh() { refresh(true); },
    // opts.cc: drawn on the Control Centre, under its own heading
    start(opts) {
      CC = !!(opts && opts.cc); MEL = null; addCss();
      ArtiumAuth.call('riyaz', {}).then(j => { if (!j || j.error) { if (CC && $('riyaz')) $('riyaz').innerHTML = `<div class="rzempty"><b>The Riyaz could not be loaded.</b>${esc((j && j.error) || 'Please try again.')}</div>`; return; } prep(j); if (!ST.owners.length) return draw();
        let k = ''; try { k = localStorage.getItem('artium_rz_owner') || ''; } catch (e) {}
        OWN = ST.owners.some(o => o.key === k) ? k : (ST.owners.find(o => o.edit && o.kind === 'centre') || ST.owners.find(o => o.kind === 'me') || ST.owners[0]).key; draw(); }).catch(() => {});
    },
    // for the one-line story in the Delight view
    summary() { if (!ST || !ST.owners || !ST.owners.length) return null; const C = ST.owners.filter(o => o.kind === 'centre');
      const mine = C.find(o => o.edit); const N = live('D', 'x').length;
      if (mine) return { mine: true, centre: mine.key, done: done('D', mine.key), total: N };
      const t = C.reduce((s, o) => s + done('D', o.key), 0); return { mine: false, pct: C.length ? Math.round(t / (C.length * N) * 100) : 0 }; }
  };
})();
