// Reports, lead priority, .xlsx export. crm.js ke BAAD load karein.
(() => {
let users=[],admin=false,seen=null;
const P=['High','Medium','Low'];
// Rule-based suggestion (AI nahi). Keywords apne business ke hisaab se badlein.
const suggest=l=>{const m=String(l.message||'').toLowerCase();let s=0;
  if(/urgent|asap|today|jaldi|abhi|immediately/.test(m))s+=2;
  if(/price|cost|quote|quotation|budget|charges|buy|start/.test(m))s+=2;
  if(m.length>60)s+=1;if(l.email&&l.phone)s+=1;
  return s>=4?'High':s>=2?'Medium':'Low'};
const prio=l=>l.priority||suggest(l);
const who=id=>users.find(u=>u.id===id)?.email||(id?'Employee':'Unassigned');
const day=d=>new Date(d).toLocaleDateString('en-CA');
const base=()=>{const q=$('searchInput').value.trim().toLowerCase(),s=$('serviceFilter').value;
  return allLeads.filter(l=>[l.name,l.phone,l.email,l.service,l.message].join(' ').toLowerCase().includes(q)&&(!s||l.service===s))};

function reports(){
  const count=f=>allLeads.filter(f).length, rate=(a,b)=>b?Math.round(a*100/b)+'%':'0%';
  const ago=n=>{const d=new Date();d.setDate(d.getDate()-n);return day(d)};
  const daily=[['Date','Enquiries'],...[0,1,2,3,4,5,6].map(i=>[ago(i),count(l=>day(l.created_at)===ago(i))])];
  const weekly=[['Week','Enquiries'],...[0,1,2,3].map(w=>[ago(w*7+6)+' se '+ago(w*7),count(l=>day(l.created_at)>=ago(w*7+6)&&day(l.created_at)<=ago(w*7))])];
  const monthly=[['Month','Enquiries'],...[0,1,2,3,4,5].map(i=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-i);const m=day(d).slice(0,7);return [m,count(l=>day(l.created_at).startsWith(m))]})];
  const service=[['Service','Enquiries','Converted'],...[...new Set(allLeads.map(l=>l.service))].map(s=>[s,count(l=>l.service===s),count(l=>l.service===s&&l.status==='Converted')])];
  const emp=[['Employee','Assigned','Converted','Lost','Conversion'],...[...new Set(allLeads.map(l=>l.assigned_to))].map(id=>{const a=count(l=>l.assigned_to===id),c=count(l=>l.assigned_to===id&&l.status==='Converted');return [who(id),a,c,count(l=>l.assigned_to===id&&l.status==='Lost'),rate(c,a)]})];
  const c=count(l=>l.status==='Converted'),lost=count(l=>l.status==='Lost');
  const conversion=[['Total','Converted','Lost','Open','Conversion rate'],[allLeads.length,c,lost,allLeads.length-c-lost,rate(c,allLeads.length)]];
  const lostList=[['Name','Phone','Service','Employee'],...allLeads.filter(l=>l.status==='Lost').map(l=>[l.name,l.phone,l.service,who(l.assigned_to)])];
  return {Daily:daily,Weekly:weekly,Monthly:monthly,'Service wise':service,'Employee performance':emp,Conversion:conversion,'Lost leads':lostList};
}
document.head.insertAdjacentHTML('beforeend',`<style>#cExport{display:none!important}
#xDlg{margin:auto;width:min(680px,94vw);max-height:90vh;padding:20px;border:1px solid var(--border);border-radius:18px;background:var(--panel);color:#fff}
#xDlg table{width:100%;border-collapse:collapse;margin:8px 0 18px}#xDlg td{border-bottom:1px solid var(--border);padding:6px;overflow-wrap:anywhere}#xDlg tr:first-child{font-weight:bold}
.x-pr{margin-top:8px;font-size:13px}.x-pr select{padding:4px;border-radius:6px}</style>`);
$('searchInput').parentElement.insertAdjacentHTML('beforeend','<button id="xRep" class="outline-btn" hidden>Reports</button><button id="xXls" class="outline-btn" hidden>Export Excel (.xlsx)</button>');
document.body.insertAdjacentHTML('beforeend','<dialog id="xDlg"></dialog>');

$('xRep').onclick=()=>{$('xDlg').innerHTML='<button class="outline-btn" id="xClose">Close</button>'+Object.entries(reports()).map(([t,r])=>`<h3>${t}</h3><table>${r.map(x=>`<tr>${x.map(v=>`<td>${escapeHTML(v)}</td>`).join('')}</tr>`).join('')}</table>`).join('');$('xClose').onclick=()=>$('xDlg').close();$('xDlg').showModal()};

function download(){
  const cards=$('list').querySelectorAll('.lead-card');
  const rows=base().filter((l,i)=>!cards[i]?.hidden).map(l=>({Name:l.name,Mobile:l.phone,Email:l.email,Service:l.service,'Enquiry date':day(l.created_at),Status:l.status,Priority:prio(l),Employee:who(l.assigned_to),'Follow-up':l.followup_at?formatDate(l.followup_at):''}));
  const wb=XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rows),'Enquiries');
  Object.entries(reports()).forEach(([t,r])=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(r),t));
  XLSX.writeFile(wb,'enquiries.xlsx');
}
$('xXls').onclick=()=>{if(window.XLSX)return download();const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=download;s.onerror=()=>alert('Excel library load nahi hui. Internet check karein.');document.body.append(s)};

async function setPrio(l,value){
  const {data,error}=await db.from('leads').update({priority:value||null}).eq('id',l.id).select();
  if(error||!data.length){alert(error?.message||'Permission nahi hai');return renderLeads()}
  l.priority=value||null;
  await db.from('crm_activity').insert({lead_id:String(l.id),body:'Priority: '+(value||'suggested par wapas')});
  renderLeads();
}
async function sync(){
  if(!allLeads.length)return;
  if(seen!==allLeads){seen=allLeads;const {data:{session}}=await db.auth.getSession();const r=await db.from('crm_users').select('*');users=r.data||[];admin=users.find(u=>u.id===session?.user.id)?.role==='admin'}
  $('xRep').hidden=$('xXls').hidden=!admin;
  const list=base();
  $('list').querySelectorAll('.lead-card').forEach((c,i)=>{const l=list[i];if(!l||c.querySelector('.x-pr'))return;
    c.querySelector('.message-box').insertAdjacentHTML('afterend',`<div class="x-pr">Priority <select><option value="">Suggested: ${suggest(l)}</option>${P.map(p=>`<option${l.priority===p?' selected':''}>${p}</option>`).join('')}</select></div>`);
    c.querySelector('.x-pr select').onchange=e=>setPrio(l,e.target.value)});
}
new MutationObserver(sync).observe($('list'),{childList:true});
sync();
})();
