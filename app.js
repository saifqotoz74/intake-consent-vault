(() => {
const $ = s => document.querySelector(s);
const KEY = 'intakevault.v1';
let R = JSON.parse(localStorage.getItem(KEY) || '[]');
const save = () => localStorage.setItem(KEY, JSON.stringify(R));
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = p => p.replace(/\D/g, '');
const risky = r => r.allergy.trim() && !/^(none|no|nil|n\/a|-)$/i.test(r.allergy.trim());

// ---- signature pad
const cv = $('#pad'), ctx = cv.getContext('2d'); let drawing = false, inked = false;
function size(){ const r = cv.getBoundingClientRect(); cv.width = r.width * 2; cv.height = r.height * 2; ctx.scale(2, 2); ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.strokeStyle = '#1d2433'; inked = false; }
const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
cv.addEventListener('pointerdown', e => { drawing = true; cv.setPointerCapture(e.pointerId); ctx.beginPath(); ctx.moveTo(...pos(e)); });
cv.addEventListener('pointermove', e => { if (!drawing) return; ctx.lineTo(...pos(e)); ctx.stroke(); inked = true; });
['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => drawing = false));
$('#clr').onclick = size;
requestAnimationFrame(size);

$('#f').addEventListener('submit', e => {
  e.preventDefault();
  if (!inked) { $('#msg').textContent = 'Please sign in the box.'; return; }
  const phone = norm($('#phone').value);
  R.unshift({id: Date.now(), at: new Date().toISOString(), name: $('#name').value.trim(), phone, email: $('#email').value.trim(),
    allergy: $('#allergy').value.trim(), med: $('#med').value.trim(), service: $('#service').value.trim(), sig: cv.toDataURL('image/png'),
    consentText: 'Information confirmed; consent to treatment given.'});
  save(); e.target.reset(); size(); $('#msg').textContent = 'Thank you. Your form was saved.';
});
function showTab(n){ $('#v1').hidden = n !== 1; $('#v2').hidden = n !== 2; $('#t1').classList.toggle('on', n === 1); $('#t2').classList.toggle('on', n === 2); if (n === 2) list(); else requestAnimationFrame(size); }
$('#t1').onclick = () => showTab(1); $('#t2').onclick = () => showTab(2);
function list(){
  const q = $('#q').value.trim().toLowerCase();
  // one client per phone number, newest submission first; count visits
  const byPhone = {}; R.forEach(r => (byPhone[r.phone] = byPhone[r.phone] || []).push(r));
  const rows = Object.values(byPhone).filter(a => !q || JSON.stringify(a[0]).toLowerCase().includes(q) || a.some(r => (r.allergy + r.med + r.service).toLowerCase().includes(q)));
  $('#list').innerHTML = rows.length ? rows.map(a => `<div class="rec" data-p="${esc(a[0].phone)}"><b>${esc(a[0].name)}</b> · ${esc(a[0].phone)} ${risky(a[0]) ? `<span class="alert">Allergy: ${esc(a[0].allergy)}</span>` : ''}<div class="hint">${a.length} form${a.length > 1 ? 's' : ''}, last ${new Date(a[0].at).toLocaleDateString()}</div></div>`).join('') : '<p class="hint">No records.</p>';
}
$('#q').oninput = () => { $('#detail').innerHTML = ''; list(); };
$('#list').addEventListener('click', e => {
  const el = e.target.closest('[data-p]'); if (!el) return;
  const a = R.filter(r => r.phone === el.dataset.p);
  $('#detail').innerHTML = `<hr><h2>${esc(a[0].name)}</h2><p>${esc(a[0].email || 'no email')} · ${esc(a[0].phone)}</p>` + a.map(r => `<div class="rec" style="cursor:default"><b>${new Date(r.at).toLocaleString()}</b>${r.service ? ' · ' + esc(r.service) : ''}<br>Allergies: ${esc(r.allergy)}<br>Medical: ${esc(r.med || 'none stated')}<br><img class="sig" src="${r.sig}" alt="signature"><div class="row"><button data-print="${r.id}">Print</button><button data-del="${r.id}">Delete</button></div></div>`).join('');
});
$('#detail').addEventListener('click', e => {
  if (e.target.dataset.del && confirm('Delete this form permanently?')) { R = R.filter(r => r.id != e.target.dataset.del); save(); $('#detail').innerHTML = ''; list(); }
  if (e.target.dataset.print) { const r = R.find(x => x.id == e.target.dataset.print); const w = window.open('', '_blank'); if (!w) return;
    w.document.write(`<h2>Consent record: ${esc(r.name)}</h2><p>${new Date(r.at).toLocaleString()}</p><p>Phone: ${esc(r.phone)}<br>Allergies: ${esc(r.allergy)}<br>Medical: ${esc(r.med)}<br>Service: ${esc(r.service)}</p><p>${esc(r.consentText)}</p><img src="${r.sig}" width="260">`); w.document.close(); w.print(); }
});
$('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(R, null, 2)], {type: 'application/json'})); a.download = 'intake-records.json'; a.click(); };
})();
