/* Centre visits, shared by Admissions (admhub.html) and the Admissions Pipeline (admissions.html).
   1. AdmVisit.phones(cell): every 10-digit mobile number in a cell ("98450 12345 / 9876543210", "+91 98450-12345, abc@x.com").
   2. AdmVisit.match(visits, fresh): one Fresh Sales admission goes to one visit. The mobile number finds the candidate visits at the same centre
      (on or before the admission, with 3 days of slack). Among them the learner's name decides, then the course, then a visit that has no
      admission yet, then the latest visit. A visit can still hold more than one admission (the same learner joining two courses).
      When only the mobile number matched and there was more than one visit to choose from, the admission is marked unsure.
   3. AdmVisit.register(opts): the Register Centre Visit form. It writes one new row in the centre's Centre Visits tab (registerVisit). */
(function () {
  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function phones(v) {
    const out = [];
    String(v == null ? '' : v).split(/[\/,;|&\n]|\bor\b|\band\b/i).forEach(p => {
      if (/@/.test(p)) return;                                   // an email address
      const d = p.replace(/\D/g, ''); if (d.length < 10) return;
      if (d.length >= 20) { for (let i = 0; i + 10 <= d.length; i += 10) out.push(d.slice(i, i + 10)); return; }   // two numbers written together
      out.push(d.slice(-10));
    });
    return [...new Set(out)];
  }
  const words = s => String(s || '').toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(w => w.length > 1);
  // the learner's name matches when a word of one is a word of the other (first names usually), or one name holds the other
  function sameName(a, b) {
    const A = words(a), B = words(b); if (!A.length || !B.length) return false;
    if (A.some(w => B.includes(w))) return true;
    const x = A.join(''), y = B.join(''); return x.length > 3 && y.length > 3 && (x.includes(y) || y.includes(x));
  }
  const ckey = s => String(s || '').toLowerCase().replace(/[^a-z]/g, '');
  function sameCourse(a, b) { const x = ckey(a), y = ckey(b); return !!x && !!y && (x === y || x.includes(y) || y.includes(x)); }

  function match(visits, fresh) {
    const by = new Map();
    visits.forEach(x => { x.fs = x.fs || []; (x.phones || [x.phone]).forEach(p => { if (p && p.length === 10) { const k = x.centre + '|' + p; (by.get(k) || by.set(k, []).get(k)).push(x); } }); });
    fresh.slice().sort((a, b) => a.date - b.date).forEach(f => {
      const lim = new Date(f.date); lim.setDate(lim.getDate() + 3);
      const C = (by.get(f.centre + '|' + f.phone) || []).filter(x => x.date <= lim);
      if (!C.length) { f.visit = null; return; }
      const sc = x => (sameName(x.name, f.name) ? 4 : 0) + (sameCourse(x.course, f.course) ? 2 : 0) + (x.fs.length ? 0 : 1);
      const best = C.slice().sort((a, b) => sc(b) - sc(a) || b.date - a.date)[0];
      f.visit = best; best.fs.push(f);
      f.unsure = C.length > 1 && !sameName(best.name, f.name);
    });
    visits.forEach(x => { if (x.fs.length) { x.cd = new Date(Math.min(...x.fs.map(f => f.date))); x.act = x.fs.reduce((s, f) => s + f.amt, 0); x.tat = Math.max(0, Math.round((x.cd - x.date) / 864e5)); }
      x.unsure = x.fs.some(f => f.unsure); });
  }

  /* ── Register Centre Visit ── */
  let R = null;
  const css = `.rv .rsec{margin-top:14px;border-radius:18px;background:#fff;box-shadow:0 0 0 1.5px #EEE8FB;padding:14px 18px 18px}
  .rv .rsec h4{font:700 11px var(--f,inherit);letter-spacing:.14em;text-transform:uppercase;color:#4101F7;display:flex;gap:10px;align-items:center}
  .rv .rsec h4 span{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#F1EAFE;font-size:11px;letter-spacing:0}
  .rv .rsec h4 em{font-style:normal;font-size:10.5px;letter-spacing:.08em;color:#6A6488;background:#F4F1FB;border-radius:999px;padding:3px 9px}
  .rv .rsec p.h{font:500 13px/1.5 var(--f,inherit);color:#8A84A3;margin-top:4px}
  .rv .g2{display:grid;grid-template-columns:1fr 1fr;gap:0 18px}.rv .g2 .fl{margin-top:14px}.rv .g2 .full{grid-column:1/-1}
  .rv .req{color:#4101F7}.rv .seg2{display:flex;gap:6px}.rv .seg2 button{flex:1;height:44px;border:0;border-radius:12px;box-shadow:0 0 0 1.5px #E6DEFB;background:#fff;font:600 14px var(--f,inherit);color:#4A4466;cursor:pointer}
  .rv .seg2 button[aria-pressed="true"]{background:#F1EAFE;color:#4101F7;box-shadow:0 0 0 2px #4101F7}
  .rv .dup{margin-top:14px;border-radius:14px;background:#EEF2FF;box-shadow:0 0 0 1px #D5DEFF;padding:12px 16px;font:500 13.5px/1.5 var(--f,inherit);color:#4A4466}.rv .dup b{color:#2F4DB8}
  .rv .auto{margin-top:16px;border-radius:16px;background:#F7F4FF;padding:14px 18px;font:500 13.5px/1.55 var(--f,inherit);color:#6A6488}.rv .auto b{color:#01073C}
  .rv .fl label.bt-tk{font:600 14px var(--f,inherit);letter-spacing:0;text-transform:none;color:#01073C}
  .rv .cn2{font:500 13px var(--f,inherit);color:#8A84A3;margin-right:auto;align-self:center}.rv .fl .bt-tk{margin-top:0}
  @media(max-width:640px){.rv .g2{grid-template-columns:1fr}}`;
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const fmtD = d => d ? String(d.getDate()).padStart(2, '0') + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear() : '';

  const RS = () => (window.RowEdit && RowEdit.reasons) || {};   // the reasons asked for with Not Interested, Unsuitable Request and Admission Restricted
  function field(k, lab, req, kind, opts, full, hint) {
    const v = R.v[k] != null ? R.v[k] : '', L = req ? ` <span class="req">*</span>` : '';
    let ctl;
    if (kind === 'select' && opts && opts.length) {
      if (opts.length <= 3 && opts.every(o => o.length <= 12)) ctl = `<div class="seg2" role="group" aria-label="${esc(lab)}">${opts.map(o => `<button type="button" data-rvseg="${k}" data-v="${esc(o)}" aria-pressed="${v === o}">${esc(o)}</button>`).join('')}</div>`;
      else ctl = `<select data-rv="${k}"><option value="">${req ? 'Choose' : 'Not set'}</option>${opts.map(o => `<option${o === v ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
    } else if (kind === 'date') ctl = `<input type="date" data-rv="${k}" value="${esc(v)}"${k === 'date' ? ` max="${iso(new Date())}"` : ''}>`;
    else if (kind === 'area') ctl = `<textarea data-rv="${k}" placeholder="What happened, and what comes next.">${esc(v)}</textarea>`;
    else ctl = `<input type="${kind === 'tel' ? 'tel' : kind === 'money' ? 'number' : 'text'}" data-rv="${k}" value="${esc(v)}" autocomplete="off"${kind === 'money' ? ' min="0" step="1" placeholder="₹"' : ''}${k === 'email' ? ' placeholder="For direct walk-ins."' : ''}>`;
    return `<div class="fl${full ? ' full' : ''}"><label>${esc(lab)}${L}</label>${ctl}${hint ? `<small>${hint}</small>` : ''}</div>`;
  }
  // The same trial twice: the same day, mobile number, first name and course. A sibling (another first name) or another course for the same learner is a new trial.
  const first = s => words(s)[0] || '';
  const sameTrial = () => {
    const p = phones(R.v.phone)[0]; if (!p || p.length !== 10 || !R.v.date || !R.v.name || !R.v.course) return null;
    return (R.visits || []).find(x => x.centre === R.v.centre && (x.phones || [x.phone]).includes(p) && iso(x.date) === R.v.date && first(x.name) === first(R.v.name) && ckey(x.course) === ckey(R.v.course)) || null;
  };
  function dupNote() {
    const p = phones(R.v.phone)[0]; if (!p || p.length !== 10) return '';
    const L = (R.visits || []).filter(x => x.centre === R.v.centre && (x.phones || [x.phone]).includes(p)).sort((a, b) => b.date - a.date);
    if (!L.length) return '';
    const same = sameTrial();
    if (same) return `<div class="dup"><b>This trial is already registered.</b> ${esc(same.name)}, ${esc(same.course || 'no course')}, ${fmtD(same.date)}. For a sibling, change the name. For another course, change the course. The same trial can’t be saved twice.</div>`;
    return `<div class="dup"><b>This number has visited before.</b> ${L.slice(0, 3).map(x => `${esc(x.name)}, ${esc(x.course || 'no course')}, ${fmtD(x.date)}`).join('; ')}. A sibling or another course is fine: it is saved as a new trial.</div>`;
  }
  function draw() {
    let bg = document.getElementById('rv-bg'); if (!R) { if (bg) bg.remove(); if (CLOSE) { const c = CLOSE; CLOSE = null; c(); } return; }
    if (!bg) { bg = document.createElement('div'); bg.id = 'rv-bg'; bg.className = 'veil'; document.body.appendChild(bg); bg.addEventListener('click', e => { if (e.target === bg && !R.busy) { R = null; draw(); } }); }
    const Lk = (window.RowEdit && RowEdit.visits(R.v.centre)) || { opts: {}, cols: {} }, o = Lk.opts || {}, cols = Lk.cols || {};
    const FU = ['Considering', 'Payment Link Shared', 'Batch Assignment Pending', 'No Response Yet', 'Another Trial Requested', 'Trial Pending - Teacher Unavailable', 'Trial Pending - Learner Unavailable', 'Learner Unsure', 'Will Join Later', 'Not Interested', 'Unsuitable Request', 'Admission Restricted', 'Suggested to Other Centre', 'EFAC'];
    const st = (o.status && o.status.length ? o.status : FU).filter(s => !/^converted$/i.test(s));
    const lv = o.lvl && o.lvl.length ? o.lvl : ['Preparatory', 'Intermediate', 'Proficient', 'Advanced'];
    const sc = bg.querySelector('.dlx') ? bg.querySelector('.dlx').scrollTop : 0;
    bg.innerHTML = `<div class="dlx rv" role="dialog" aria-label="Register a centre visit" style="width:min(760px,100%)">
      <div class="dh2"><div><div class="kk">${R.again ? 'Another trial' : 'New centre visit'}</div><h3>${R.again ? 'Log another trial.' : 'Register a centre visit.'}</h3><div class="meta">${R.again ? `Copied from ${esc(R.again)}. For a sibling, change the name. For another course, change the course. Change anything else that differs.` : 'It is saved straight into the centre’s Centre Visits sheet, in the right columns.'}</div></div><button type="button" class="xbtn" data-rvx aria-label="Close">×</button></div>
      <div class="rsec"><h4><span>1</span>The visit</h4><div class="g2">
        <div class="fl"><label>Centre <span class="req">*</span></label><select data-rv="centre">${R.centres.map(c => `<option${c === R.v.centre ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
        ${field('date', 'Date of visit', 1, 'date')}</div></div>
      <div class="rsec"><h4><span>2</span>The visitor</h4><div class="g2">
        ${field('name', 'Learner name', 1, 'text')}${field('phone', 'Mobile number', 1, 'tel', null, 0, 'One 10-digit number. Add a second number in the latest update.')}
        ${field('email', 'Email ID', 0, 'text')}${field('gender', 'Gender', 0, 'select', o.gender)}
        ${field('age', 'Age-group', 1, 'select', o.age)}${field('apt', 'Apartment name', 0, 'text')}${field('loc', 'Locality', 0, o.loc && o.loc.length ? 'select' : 'text', o.loc || null, 1)}</div>
        <div id="rv-dup">${dupNote()}</div></div>
      <div class="rsec"><h4><span>3</span>What they are looking for</h4><div class="g2">
        ${field('course', 'Course', 1, 'select', o.course)}${field('vt', 'Visit type', 0, 'select', o.vt)}
        ${field('src', 'Lead source', 0, 'select', o.src)}${field('disc', 'Discovery source', 0, 'select', o.disc)}
        ${field('lreg', 'Lead registered?', 0, 'select', o.lreg)}</div></div>
      <div class="rsec"><h4><span>4</span>The trial class</h4><div class="g2">
        ${field('demo', 'Demo taken?', 0, 'select', o.demo)}${field('teacher', 'Demo teacher', 0, 'select', o.teacher)}
        ${cols.ft ? field('ft', 'Final teacher', 0, 'select', o.ft || o.teacher, 0, 'Fill in if the batch teacher is different from the demo teacher.') : ''}
        ${cols.lvl ? field('lvl', 'Course level', 0, 'select', lv) : ''}</div>
        ${cols.batch ? `<div class="fl" style="margin-top:16px"><label>Batch schedule</label>${window.ArtiumBatch.html('rv-batch', R.v.batch || '')}</div>` : ''}</div>
      <div class="rsec"><h4><span>5</span>Follow-up <em>Optional</em></h4><p class="h">You can save without this and add it later with Edit on the visit’s card. If it is still empty 6 hours after registering, the Centre Manager gets a reminder in the bell during centre hours. Leave Follow-up status blank if they paid at the demo.</p>
        <div class="g2">${Lk.status ? field('status', Lk.fu ? 'Follow-up status' : 'Status', 0, 'select', st) : ''}${Lk.status && Lk.fu && RS()[R.v.status] ? field('reason', 'Reason', 1, 'select', RS()[R.v.status]) : ''}${field('ncd', Lk.merged ? 'Next call date / expected date of payment' : 'Next call date', 0, 'date')}
        ${field('prob', 'Probability of conversion', 0, 'select', o.prob)}${field('amt', 'Expected amount (net)', 0, 'money')}
        ${field('note', 'Latest update', 0, 'area', null, 1)}</div></div>
      <div class="auto"><b>Where it goes.</b> Everything above is written to the centre’s Centre Visits sheet, except ${Lk.store ? 'Follow-up Status, ' : ''}Final Teacher, Course Level and Batch Schedule, which are kept on the dashboard only. Academy Name and Visit Month are filled in by the sheet. Conversion Status, Actual Net Collections, Date of Conversion, No. of Transactions and Turnaround Time come from Fresh Sales.</div>
      <div id="rv-er"></div>
      <div class="acts"><span class="cn2"><span class="req">*</span> Required.</span><button type="button" class="bx" data-rvx>Cancel</button><button type="button" class="bs" data-rvs>Save to sheet</button></div></div>`;
    const d = bg.querySelector('.dlx'); if (d) d.scrollTop = sc; status();
    if (!R.focused) { R.focused = 1; const f = bg.querySelector(R.again ? '[data-rv="course"]' : '[data-rv="name"]'); if (f) f.focus(); }
  }
  // the error line and the Save button, without drawing the form again (so nothing typed or picked is lost)
  function status() {
    const e = document.getElementById('rv-er'), b = document.querySelector('[data-rvs]'); if (!e || !b) return;
    e.innerHTML = R.err ? `<div class="er">${esc(R.err)}</div>` : ''; b.disabled = !!R.busy; b.textContent = R.busy ? 'Saving…' : 'Save to sheet';
    if (R.err) { const d = document.querySelector('#rv-bg .dlx'); if (d) d.scrollTop = d.scrollHeight; }
  }
  function grab() {
    const bg = document.getElementById('rv-bg'); if (!bg) return;
    bg.querySelectorAll('[data-rv]').forEach(el => { R.v[el.dataset.rv] = String(el.value || '').trim(); });
    if (document.getElementById('rv-batch-tbd')) { const b = window.ArtiumBatch.read('rv-batch'); R.batchErr = b.err || ''; R.v.batch = b.err ? R.v.batch : b.v; }
  }
  async function save() {
    grab(); const v = R.v, miss = [];
    if (!v.date) miss.push('the date of visit'); if (!v.name) miss.push('the learner name'); if (phones(v.phone)[0] === undefined) miss.push('a 10-digit mobile number');
    if (!v.age) miss.push('the age-group'); if (!v.course) miss.push('the course');
    if (miss.length) { R.err = 'Please fill in ' + miss.join(', ').replace(/, ([^,]*)$/, ' and $1') + '.'; return status(); }
    if (R.batchErr) { R.err = R.batchErr; return status(); }
    const sm = sameTrial(); if (sm) { R.err = 'This trial is already registered: the same day, mobile number, first name and course. For a sibling, change the name. For another course, change the course.'; return status(); }
    if (RS()[v.status] && !RS()[v.status].includes(v.reason)) { R.err = 'Please choose a reason for ' + v.status + '.'; return status(); }
    if (!RS()[v.status]) v.reason = '';
    if (v.amt && !/^\d+$/.test(v.amt)) { R.err = 'Expected amount must be a whole number of rupees.'; return status(); }
    R.busy = true; R.err = ''; status();
    try {
      const j = await ArtiumAuth.call('registerVisit', { centre: v.centre, visit: Object.assign({}, v, { phone: phones(v.phone)[0] }) });
      if (j && j.error) throw new Error(j.error === 'not-allowed' ? 'You can only register visits for your own centre.' : j.error);
      const cb = R.onSaved, c = v.centre; R = null; draw();
      if (cb) cb(c, j);
    } catch (e) { if (R) { R.busy = false; R.err = e.message || String(e); status(); } }
  }
  let CLOSE = null;
  function register(opts) {
    if (!document.getElementById('rv-css')) { const s = document.createElement('style'); s.id = 'rv-css'; s.textContent = css; document.head.appendChild(s); }
    const centres = (window.RowEdit && RowEdit.centres()) || [];
    if (!centres.length) { if (window.RowEdit) RowEdit.toast('Only Centre Managers can register a centre visit.'); return false; }
    CLOSE = opts.onClose || null;
    R = { centres, visits: opts.visits || [], onSaved: opts.onSaved, again: opts.again || '', err: '', busy: false,
      v: Object.assign({ centre: centres.includes(opts.centre) ? opts.centre : centres[0], date: iso(new Date()) }, opts.prefill || {}) };
    if (!centres.includes(R.v.centre)) R.v.centre = centres[0];
    draw();
    return true;
  }
  document.addEventListener('click', e => {
    if (!R) return; const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.rvx !== undefined && !R.busy) { R = null; draw(); }
    else if (b.dataset.rvs !== undefined) save();
    else if (b.dataset.rvseg) { const k = b.dataset.rvseg; R.v[k] = R.v[k] === b.dataset.v ? '' : b.dataset.v;
      b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === R.v[k]))); }
  });
  document.addEventListener('change', e => { if (!R || !e.target.dataset) return; const k = e.target.dataset.rv; if (k === 'centre') { grab(); draw(); } else if (k === 'status') { grab(); if (!(RS()[R.v.status] || []).includes(R.v.reason)) R.v.reason = ''; draw(); } else if (k === 'phone' || k === 'date' || k === 'name') { grab(); const d = document.getElementById('rv-dup'); if (d) d.innerHTML = dupNote(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && R && !R.busy) { R = null; draw(); } });

  window.AdmVisit = { phones, match, register, sameName, sameCourse };
})();
