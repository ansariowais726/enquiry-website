// Call button, call record aur report. crm.js ke BAAD load karein.
(() => {
const OUT = ['Connected', 'No answer', 'Busy', 'Switched off', 'Wrong number', 'Call back later'];
const mmss = s => Math.floor(s / 60) + 'm ' + (s % 60) + 's';

document.head.insertAdjacentHTML('beforeend', `<style>
.call-dlg{margin:auto;width:min(620px,94vw);max-height:90vh;padding:20px;border:1px solid var(--border);border-radius:18px;background:var(--panel);color:#fff}
.call-dlg input,.call-dlg select,.call-dlg textarea{font:inherit;padding:9px;border-radius:8px;border:1px solid var(--border);background:#111d3b;color:#fff;margin:6px 0;width:100%}
.call-dlg table{width:100%;border-collapse:collapse;margin:8px 0 18px;font-size:13px}
.call-dlg td{border-bottom:1px solid var(--border);padding:6px;overflow-wrap:anywhere}
</style>`);
document.body.insertAdjacentHTML('beforeend', '<dialog id="callDlg" class="call-dlg"></dialog>');
$('searchInput').parentElement.insertAdjacentHTML('beforeend', '<button id="callRep" class="outline-btn">📞 Call report</button>');
const d = $('callDlg');

function record(l) {
  d.innerHTML = `<h3>Call: ${escapeHTML(l.name)} (${escapeHTML(l.phone)})</h3>
    <p>Call khatam hone ke baad bharein</p>
    <input id="kMin" type="number" min="0" max="1440" placeholder="Minute">
    <input id="kSec" type="number" min="0" max="59" placeholder="Second">
    <textarea id="kNote" placeholder="Note (optional, button dabane se pehle likhein)"></textarea>
    <p>Nateeja dabate hi call save hogi:</p>
    <div id="kOut">${OUT.map(o => `<button type="button" class="outline-btn">${o}</button>`).join(' ')}</div><br>
    <button id="kClose" class="outline-btn">Cancel</button>`;
  $('kClose').onclick = () => d.close();
  const save = async outcome => {
    const sec = Math.round(Number($('kMin').value) * 60 + Number($('kSec').value));
    if (!(sec >= 0 && sec <= 86400)) return alert('Duration sahi bharein');
    const buttons = $('kOut').querySelectorAll('button');
    buttons.forEach(b => b.disabled = true);
    const { error } = await db.from('crm_calls').insert({
      lead_id: String(l.id), duration_sec: sec, outcome, note: $('kNote').value.trim() || null });
    if (error) { buttons.forEach(b => b.disabled = false); return alert('Save nahi hua: ' + error.message); }
    d.innerHTML = '<h3>✓ Call saved</h3>';
    setTimeout(() => d.close(), 1000);
  };
  $('kOut').querySelectorAll('button').forEach(b => b.onclick = () => save(b.textContent));
  d.showModal();
  // dialer par jaane se wapas aane tak ka time (andaaza, ringing bhi shamil)
  let left = 0;
  const away = () => {
    if (document.hidden) { left = Date.now(); return; }
    if (!left) return;
    const t = Math.round((Date.now() - left) / 1000);
    if ($('kMin')) { $('kMin').value = Math.floor(t / 60); $('kSec').value = t % 60; }
    document.removeEventListener('visibilitychange', away);
  };
  document.addEventListener('visibilitychange', away);
  d.addEventListener('close', () => document.removeEventListener('visibilitychange', away), { once: true });
}

$('callRep').onclick = async () => {
  const calls = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from('crm_calls').select('*')
      .order('created_at', { ascending: false }).order('id').range(from, from + 999);
    if (error) return alert('Report load nahi hui: ' + error.message);
    calls.push(...data);
    if (data.length < 1000) break;
  }
  const u = await db.from('crm_users').select('*');
  const who = id => (u.data || []).find(x => x.id === id)?.email || 'Employee';
  const table = rows => `<table>${rows.map(r => `<tr>${r.map(v => `<td>${escapeHTML(v)}</td>`).join('')}</tr>`).join('')}</table>`;
  const summary = [...new Set(calls.map(c => c.actor))].map(id => {
    const mine = calls.filter(c => c.actor === id);
    return [who(id), mine.length, mine.filter(c => c.outcome === 'Connected').length, mmss(mine.reduce((t, c) => t + c.duration_sec, 0))];
  });
  const recent = calls.slice(0, 100).map(c => [formatDate(c.created_at), who(c.actor),
    allLeads.find(l => String(l.id) === c.lead_id)?.name || 'Lead', mmss(c.duration_sec), c.outcome, c.note || '']);
  d.innerHTML = '<button id="kClose" class="outline-btn">Close</button><h3>Employee-wise</h3>' +
    table([['Employee', 'Calls', 'Connected', 'Total time'], ...summary]) + '<h3>Aakhri 100 calls</h3>' +
    table([['Kab', 'Kisne', 'Lead', 'Der', 'Nateeja', 'Note'], ...recent]);
  $('kClose').onclick = () => d.close();
  d.showModal();
};

// har card par Call button
function addButtons() {
  const q = $('searchInput').value.trim().toLowerCase(), s = $('serviceFilter').value;
  const list = allLeads.filter(l => [l.name, l.phone, l.email, l.service, l.message].join(' ').toLowerCase().includes(q) && (!s || l.service === s));
  $('list').querySelectorAll('.lead-card').forEach((card, i) => {
    const l = list[i];
    if (!l || !l.phone || card.querySelector('.call-btn')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'copy-btn call-btn'; b.textContent = '📞 Call';
    b.onclick = () => {
      const n = getWhatsAppNumber(l.phone);
      record(l);
      location.href = 'tel:' + (n ? '+' + n : String(l.phone).replace(/[^\d+]/g, ''));
    };
    card.querySelector('.card-actions').prepend(b);
  });
}
new MutationObserver(addButtons).observe($('list'), { childList: true });
addButtons();
})();
