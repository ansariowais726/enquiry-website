// Tarangi CRM add-on
// Smart Assist integration fixed

(() => {

const S = [
    'New',
    'Contacted',
    'Interested',
    'Follow-up',
    'Hot Lead',
    'Converted',
    'Lost'
];

let users = [];
let me = null;
let seen = null;
let ready = false;
let view = 'cards';
let page = 1;
const SIZE = 12;

   /* SMART ASSIST - CRM AUTO REFRESH */

window.addEventListener("crm-smart-refresh", async function () {

    console.log("Smart Assist refresh event received");

    try {

        console.log("CRM refresh started");

        await loadLeads();

        console.log("CRM refresh completed");

    } catch (error) {

        console.error("CRM refresh error:", error);

    }

});

const esc = v =>
    String(v ?? '').replace(
        /[&<>"']/g,
        c => ({
            '&':'&amp;',
            '<':'&lt;',
            '>':'&gt;',
            '"':'&quot;',
            "'":'&#39;'
        }[c])
    );

const opt = (v,t,sel) =>
    `<option value="${esc(v)}"
    ${v === sel ? 'selected' : ''}>
    ${esc(t)}
    </option>`;

const day = d =>
    d ? new Date(d).toLocaleDateString('en-CA') : '';

const who = id =>
    users.find(u => u.id === id)?.email ||
    (id ? 'Employee' : 'Unassigned');

const last10 = p =>
    String(p || '').replace(/\D/g,'').slice(-10);

const fu = l =>
    !l.followup_at
    ? ''
    : l.followup_done
    ? 'Completed'
    : new Date(l.followup_at) < new Date()
    ? 'Overdue'
    : isToday(l.followup_at)
    ? 'Due today'
    : 'Upcoming';

const dup = l =>
    allLeads.some(o =>
        o !== l &&
        (
            (
                last10(l.phone) &&
                last10(o.phone) === last10(l.phone)
            ) ||
            (
                l.email &&
                o.email?.toLowerCase() ===
                l.email.toLowerCase()
            )
        )
    );

/* =========================
   CRM STYLE
========================= */

document.head.insertAdjacentHTML(
'beforeend',
`
<style>

.crm-off{
    display:none!important;
}

#crmBoard{
    display:flex;
    gap:12px;
    overflow-x:auto;
    align-items:flex-start;
}

.crm-col{
    min-width:230px;
    flex:1;
    background:var(--panel);
    border-radius:14px;
    padding:12px;
}

.crm-mini{
    background:#fff;
    color:#182442;
    border-radius:10px;
    padding:10px;
    margin-top:10px;
    cursor:pointer;
    overflow-wrap:anywhere;
}

.crm-mini small{
    display:block;
}

.crm-tag{
    margin-top:12px;
    font-size:12px;
    color:#66718b;
}
/* CRM Priority Colors */

.crm-tag .crm-priority {
    display: inline-block;
    margin-left: 6px;
    padding: 5px 12px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
}

.crm-tag .crm-priority[data-priority="Low"] {
    background-color: #dcfce7;
    color: #15803d;
}

.crm-tag .crm-priority[data-priority="Medium"] {
    background-color: #ffedd5;
    color: #c2410c;
}

.crm-tag b.crm-priority[data-priority="High"] {
    background-color: #fee2e2 !important;
    color: #dc2626 !important;
}

.crm-tag .crm-priority[data-priority=""] {
    background-color: #e5e7eb;
    color: #4b5563;
}
/* CRM Mobile Badge Layout */

@media (max-width: 600px) {

    .crm-tag {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        line-height: 1.5;
    }

    .crm-tag .crm-status,
    .crm-tag .crm-priority,
    .crm-tag span.crm-bad {
        margin-left: 0;
        white-space: normal;
    }

    .crm-tag > * {
        max-width: 100%;
    }
}
/* CRM Status Colors */

.crm-tag .crm-status {
    display: inline-block;
    padding: 5px 12px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
}

.crm-tag .crm-status[data-status="New"] {
    background-color: #dbeafe;
    color: #1d4ed8;
}

.crm-tag .crm-status[data-status="Contacted"] {
    background-color: #ffedd5;
    color: #c2410c;
}

.crm-tag .crm-status[data-status="Interested"] {
    background-color: #f3e8ff;
    color: #7e22ce;
}

.crm-tag .crm-status[data-status="Follow-up"] {
    background-color: #fef3c7;
    color: #a16207;
}

.crm-tag .crm-status[data-status="Hot Lead"] {
    background-color: #fee2e2;
    color: #dc2626;
}

.crm-tag .crm-status[data-status="Converted"] {
    background-color: #dcfce7;
    color: #15803d;
}

.crm-tag .crm-status[data-status="Lost"] {
    background-color: #e5e7eb;
    color: #4b5563;
}
.crm-tag span.crm-bad {
    display: inline-block;
    background-color: #fee2e2;
    color: #c62847 !important;
    padding: 5px 12px;
    border-radius: 20px;
    font-weight: 600;
    margin-left: 6px;
}

#crmDlg{
    margin:auto;
    width:min(580px,94vw);
    max-height:90vh;
    padding:20px;
    border:1px solid var(--border);
    border-radius:18px;
    background:var(--panel);
    color:#fff;
}

#crmDlg input,
#crmDlg select,
#crmDlg textarea{
    font:inherit;
    padding:9px;
    border-radius:8px;
    border:1px solid var(--border);
    background:#111d3b;
    color:#fff;
    max-width:100%;
}

#crmDlg textarea{
    width:100%;
}

#crmDlg p{
    margin:10px 0;
    overflow-wrap:anywhere;
}

.crm-row{
    display:flex;
    flex-wrap:wrap;
    gap:8px;
    margin:12px 0;
}

</style>
`
);

/* =========================
   CRM FILTERS
========================= */

$('searchInput').parentElement.insertAdjacentHTML(
'beforeend',
`
<select id="cStatus">
${opt('','All Status')+
S.map(s=>opt(s,s)).join('')}
</select>

<select id="cEmp"></select>

<select id="cFu">
${[
'',
'Due today',
'Upcoming',
'Overdue',
'Completed'
].map(s=>opt(s,s||'All Follow-ups')).join('')}
</select>

<label>
Enquiry from
<input type="date" id="cDate">
</label>

<label>
to
<input type="date" id="cTo">
</label>

<label>
Follow-up date
<input type="date" id="cFdate">
</label>

<label>
Priority
<select id="cPriority">
<option value="">All Priorities</option>
<option value="Low">Low</option>
<option value="Medium">Medium</option>
<option value="High">High</option>
</select>
</label>

<button id="cClear" class="outline-btn">
Clear All
</button>

<button id="cView" class="outline-btn">
Pipeline view
</button>

<button id="cExport" class="outline-btn" hidden>
Export Excel (CSV)
</button>
`
);

$('list').insertAdjacentHTML(
'beforebegin',
'<p id="cInfo" style="margin-bottom:15px"></p>'
);

$('list').insertAdjacentHTML(
'afterend',
'<div id="crmBoard" hidden></div><div id="cPager" class="crm-row" style="justify-content:center;align-items:center"><button id="cPrev" class="outline-btn">← Previous</button><span id="cPage"></span><button id="cNext" class="outline-btn">Next →</button></div>'
);

document.body.insertAdjacentHTML(
'beforeend',
'<dialog id="crmDlg"></dialog>'
);

/* =========================
   SEARCH
========================= */

const base = () => {

    const q =
    $('searchInput').value.trim().toLowerCase();

    const s = $('serviceFilter').value;

    return allLeads.filter(l =>
        [
            l.name,
            l.phone,
            l.email,
            l.service,
            l.message
        ]
        .join(' ')
        .toLowerCase()
        .includes(q)
        &&
        (!s || l.service === s)
    );

};
const sortLeads = leads => {

    const type = $('crmSort').value;

    const priority = {
        High: 3,
        Medium: 2,
        Low: 1
    };

    return [...leads].sort((a, b) => {

        if (type === 'oldest') {
            return new Date(a.created_at) - new Date(b.created_at);
        }

        if (type === 'high') {
            return (priority[b.priority] || 0)
                 - (priority[a.priority] || 0);
        }

        if (type === 'followup') {
            return (a.followup_at || '9999')
                .localeCompare(b.followup_at || '9999');
        }

        return new Date(b.created_at) - new Date(a.created_at);

    });

};
const match = l =>
    (
        !$('cStatus').value ||
        l.status === $('cStatus').value
    )
    &&
    (
        !$('cEmp').value ||
        l.assigned_to === $('cEmp').value
    )
    &&
    (
        !$('cFu').value ||
        fu(l) === $('cFu').value
    )
    &&
    (
        !$('cDate').value ||
        day(l.created_at) >= $('cDate').value
    )
    &&
    (
        !$('cTo').value ||
        day(l.created_at) <= $('cTo').value
    )
    &&
    (
    !$('cFdate').value ||
    day(l.followup_at) === $('cFdate').value
)
&&
(
    !$('cPriority').value ||
    l.priority === $('cPriority').value
);

/* =========================
   CRM SETUP
========================= */

async function setup(){

    const {
        data:{session}
    } = await db.auth.getSession();

    if(!session) return;

    const r = await db
    .from('crm_users')
    .select('*');

    ready = !r.error;
    users = r.data || [];

    me = users.find(
        u => u.id === session.user.id
    );

    const keep = $('cEmp').value;

    $('cEmp').innerHTML =
    opt('','All Employees') +
    users.map(
        u => opt(u.id,u.email)
    ).join('');

    $('cEmp').value = keep;

    $('cExport').hidden =
    me?.role !== 'admin';

}

/* =========================
   CRM DISPLAY
========================= */

function paint(){
const updatePriorityCount = () => {

    const leads = base();

    $('highCount').textContent =
        leads.filter(l => l.priority === 'High').length;

    $('mediumCount').textContent =
        leads.filter(l => l.priority === 'Medium').length;

    $('lowCount').textContent =
        leads.filter(l => l.priority === 'Low').length;

};

updatePriorityCount();
    /* CLICKABLE PRIORITY SUMMARY */

[
    ['highCount', 'High'],
    ['mediumCount', 'Medium'],
    ['lowCount', 'Low']
].forEach(([id, value]) => {

    const box = $(id).parentElement;

    box.style.cursor = 'pointer';

    box.onclick = () => {

        const filter = $('cPriority');

        filter.value =
            filter.value === value ? '' : value;

        filter.dispatchEvent(
            new Event('change', {
                bubbles: true
            })
        );
    };

});
const list = sortLeads(base());
    const cards =
    $('list').querySelectorAll('.lead-card');

    if(!ready){

        $('cInfo').textContent =
        'CRM setup abhi nahi hua';

        return;

    }

    cards.forEach((c,i)=>{

        const l = list.find(
    lead => String(lead.id) === c.dataset.leadId
);

        if(!l) return;

        c.hidden = !match(l);

        c.querySelector('.crm-tag')?.remove();

        c.querySelector('.crm-open')?.remove();

        c.querySelector('.card-actions')
        .insertAdjacentHTML(
            'beforebegin',
            `
            <div class="crm-tag">

            <b class="crm-status" data-status="${esc(l.status)}">     ${esc(l.status)} </b>
            <b class="crm-priority" data-priority="${esc(l.priority)}">
    ${esc(l.priority || 'Normal')}
</b>

            ${esc(who(l.assigned_to))}

            <span class="${
                fu(l)==='Overdue'
                ?'crm-bad':''
            }">

            ${fu(l)}

            </span>

            ${
                dup(l)
                ?'<b class="crm-bad">Possible duplicate</b>'
                :''
            }

            </div>
            `
        );

        const b =
        document.createElement('button');

        b.type = 'button';

b.className = 'copy-btn crm-open crm-profile-btn';
        b.textContent = 'Open profile';

        b.onclick = () => profile(l.id);

        c.querySelector('.card-actions').append(b);

        c.querySelector('.crm-tag').insertAdjacentHTML(
            'beforeend',
            `<div>WhatsApp: ${esc(l.whatsapp_status || 'Not sent')}</div>`
        );

        if(l.whatsapp_status !== 'Sent'){
            const r = document.createElement('button');
            r.type = 'button';
            r.className = 'copy-btn crm-open crm-retry-btn';
            r.textContent = 'Retry';
            r.onclick = async () => {
                r.disabled = true;
                const {data,error} = await db.functions.invoke(
                    'submit-lead', {body:{retry_id:l.id}}
                );
                alert(!error && data?.sent ? 'WhatsApp sent' : 'WhatsApp failed');
                await loadLeads();
            };
            c.querySelector('.card-actions').append(r);
        }

    });

    const shown = [...cards].filter((c,i) => list[i] && match(list[i]));
    const pages = Math.max(1, Math.ceil(shown.length / SIZE));
    page = Math.min(page, pages);
    shown.forEach((c,i) => c.classList.toggle(
        'crm-off', i < (page-1)*SIZE || i >= page*SIZE
    ));
    $('cPage').textContent = `Page ${page} / ${pages} (${shown.length})`;
    $('cPrev').disabled = page === 1;
    $('cNext').disabled = page === pages;

    const n = f => allLeads.filter(f).length;

    $('cInfo').onclick = e => {
    const badge = e.target.closest('[data-summary]');
    if (!badge) return;

    const value = badge.dataset.summary;
        const wasActive = badge.classList.contains('active');

$('cInfo')
  .querySelectorAll('.crm-summary-badge')
  .forEach(b => b.classList.remove('active'));

if (!wasActive) {
  badge.classList.add('active');
}

    if (S.includes(value)) {
        $('cStatus').value =
            $('cStatus').value === value ? '' : value;

        $('cFu').value = '';
    } else {
        $('cStatus').value = '';
        $('cFu').value =
            $('cFu').value === value ? '' : value;
    }

    page = 1;
    renderLeads();
};
    $('cInfo').innerHTML = [

    ...S.map(s => `
        <span class="crm-summary-badge"
              data-summary="${esc(s)}">
            <span>${esc(s)}</span>
            <strong>${n(l => l.status === s)}</strong>
        </span>
    `),

    `
    <span class="crm-summary-badge"
          data-summary="Due today">
        <span>Due today</span>
        <strong>${n(l => fu(l) === 'Due today')}</strong>
    </span>
    `,

    `
    <span class="crm-summary-badge"
          data-summary="Overdue">
        <span>Overdue</span>
        <strong>${n(l => fu(l) === 'Overdue')}</strong>
    </span>
    `

].join('');

    const f = list.filter(match);

    $('crmBoard').innerHTML =
    S.map(s=>{

        const c =
        f.filter(l=>l.status===s);

        return `
        <div class="crm-col">

        <b>${s} (${c.length})</b>

        ${
            c.map(l=>`
            <div class="crm-mini"
            tabindex="0"
            data-id="${esc(l.id)}">

            <b>${esc(l.name)}</b>

            <small>${esc(l.service)}</small>

            <small>
            ${esc(who(l.assigned_to))}
            ${fu(l)}
            </small>

            </div>
            `).join('')
        }

        </div>
        `;

    }).join('');

}

async function sync(){

    if(!allLeads.length) return;

    if(seen !== allLeads){

        seen = allLeads;

        await setup();

    }

    paint();

}

new MutationObserver(sync).observe(
    $('list'),
    {childList:true}
);

/* =========================
   SAVE
========================= */

async function save(id,patch){

    const {data,error} = await db
    .from('leads')
    .update(patch)
    .eq('id',id)
    .select();

    if(error || !data.length){

        return alert(
            error?.message ||
            'Permission nahi hai'
        );

    }

    await loadLeads();

    profile(id);

}

async function log(id,body){

    const {error} = await db
    .from('crm_activity')
    .insert({
        lead_id:String(id),
        body
    });

    if(error){

        alert(error.message);

    }else{

        profile(id);

    }

}

/* =========================
   CLIENT PROFILE
========================= */

async function profile(id){

    const l = allLeads.find(
        x => String(x.id) === String(id)
    );

    if(!l) return;

    const {data,error} = await db
    .from('crm_activity')
    .select('*')
    .eq('lead_id',String(l.id))
    .order(
        'created_at',
        {ascending:false}
    );

    const d = $('crmDlg');

    const wa =
    getWhatsAppNumber(l.phone);

    const n = l.name || 'Customer';

    const T = [

        `Hello ${n}, aapki enquiry mili. Baat karne ka sahi time batayein?`,

        `Hello ${n}, ${l.service||'aapki enquiry'} ke baare mein follow-up kar rahe hain.`,

        `Hello ${n}, Tarangi Digital se sampark karne ke liye dhanyavaad.`

    ];

    d.innerHTML = `

    <h2>${esc(n)}</h2>

    <p>
    ${esc(l.phone)}<br>
    ${esc(l.email)}<br>
    ${esc(l.service)}<br>
    ${esc(formatDate(l.created_at))}
    </p>

    <p>${esc(l.message)}</p>

    ${l.lost_reason ? `<p>Lost reason: ${esc(l.lost_reason)}</p>` : ''}
    ${l.converted_at ? `<p>Converted on: ${esc(formatDate(l.converted_at))}</p>` : ''}
    ${l.duplicate_of ? `<p>Duplicate of lead #${esc(l.duplicate_of)}</p>` : ''}

    <div class="crm-row">

    <select id="dSt">
    ${S.map(s=>opt(s,s,l.status)).join('')}
    </select>

    ${
        me?.role==='admin'
        ?`
        <select id="dAs">

        ${opt('','Unassigned')}

        ${
            users.map(
                u=>opt(
                    u.id,
                    u.email,
                    l.assigned_to
                )
            ).join('')
        }

        </select>
        `
        :''
    }

    </div>

    <p>

    Follow-up:

    ${
        l.followup_at
        ?esc(
            formatDate(l.followup_at)
            +' '+(l.followup_note||'')
            +' ('+fu(l)+')'
        )
        :'nahi'
    }

    </p>

    <div class="crm-row">

    <input
    type="datetime-local"
    id="dAt">

    <input
    id="dFn"
    placeholder="Follow-up note">

    <button
    class="outline-btn"
    id="dFs">

    Schedule

    </button>

    ${
        l.followup_at &&
        !l.followup_done
        ?`
        <button
        class="outline-btn"
        id="dFd">

        Mark completed

        </button>
        `
        :''
    }

    </div>

    ${
        wa
        ?`
        <div class="crm-row">

        <select id="dTp">

        ${T.map(t=>opt(t,t)).join('')}

        </select>

        <button
        class="outline-btn"
        id="dWa">

        Open WhatsApp

        </button>

        </div>
        `
        :''
    }

    <textarea
    id="dNt"
    placeholder="Private note">
    </textarea>

    <div class="crm-row">

    <button
    class="primary-btn"
    id="dAdd">

    Add note

    </button>

    <button
    class="outline-btn"
    id="dX">

    Close

    </button>

    </div>

    <h3>Activity Timeline</h3>

    ${
        error
        ?esc(error.message)
        :(data||[]).map(a=>`

        <p>

        <small>

        ${esc(formatDate(a.created_at))}

        ${esc(who(a.actor))}

        </small>

        <br>

        ${esc(a.body)}

        </p>

        `).join('')
    }

    <p>

    <small>

    ${esc(formatDate(l.created_at))}

    </small>

    <br>

    Enquiry received

    </p>

    `;

    if(!d.open){

        d.showModal();

    }

    /* =========================
       SMART ASSIST - FIXED
    ========================= */

    const smartOpen =
    document.createElement('button');

    smartOpen.type = 'button';

    smartOpen.className = 'outline-btn';

    smartOpen.textContent =
    '✨ Smart Assist';

    d.querySelector('#dX').before(smartOpen);

smartOpen.onclick = () => {

    window.dispatchEvent(
        new CustomEvent('crm-smart-lead', {
            detail: {
                id: l.id,
                name: l.name || 'Customer',
                service: l.service || '',
                message: l.message || ''
            }
        })
    );

    d.close();
};
    /* =========================
       PROFILE ACTIONS
    ========================= */

    $('dSt').onchange = e => {
        const patch = { status:e.target.value, lost_reason:null };
        if(patch.status === 'Lost'){
            const reason = (prompt('Lost reason likhein:') || '').trim();
            if(!reason){ e.target.value = l.status; return; }
            patch.lost_reason = reason;
        }
        save(l.id,patch);
    };

    if($('dAs')){

        $('dAs').onchange = e =>
        save(l.id,{
            assigned_to:
            e.target.value || null
        });

    }

    $('dFs').onclick = () => {

        if(!$('dAt').value) return;

        save(l.id,{

            followup_at:
            new Date(
                $('dAt').value
            ).toISOString(),

            followup_note:
            $('dFn').value,

            followup_done:false

        });

    };

    if($('dFd')){

        $('dFd').onclick = () =>
        save(l.id,{
            followup_done:true
        });

    }

    if($('dWa')){

        $('dWa').onclick = () => {

            window.open(

                `https://wa.me/${wa}?text=${
                    encodeURIComponent(
                        $('dTp').value
                    )
                }`,

                '_blank',

                'noopener'

            );

            log(
                l.id,
                'WhatsApp contact attempted'
            );

        };

    }

    $('dAdd').onclick = () => {

        const t =
        $('dNt').value.trim();

        if(t){

            log(l.id,'Note: '+t);

        }

    };

    $('dX').onclick = () => d.close();

}

/* =========================
   FILTER ACTIONS
========================= */

[
'cStatus',
'cEmp',
'cFu',
'cDate',
'cTo',
'cFdate'
].forEach(i=>{

    $(i).onchange = () => { page = 1; paint(); };

});

$('searchInput').addEventListener('input', () => { page = 1; });
$('serviceFilter').addEventListener('change', () => { page = 1; });

$('cPriority').addEventListener('change', () => {
    page = 1;
    renderLeads();
});
$('crmSort').addEventListener('change', () => {
    page = 1;
    renderLeads();
});
    const priorityClicks = {
    highCount: 'High',
    mediumCount: 'Medium',
    lowCount: 'Low'
};

Object.entries(priorityClicks).forEach(([id, priority]) => {
    $(id).parentElement.style.cursor = 'pointer';

    $(id).parentElement.addEventListener('click', () => {
        $('cPriority').value = priority;
        page = 1;
        renderLeads();
    });
});
$('cPrev').onclick = () => { page--; paint(); };
$('cNext').onclick = () => { page++; paint(); };

$('cClear').onclick = () => {
    ['searchInput','serviceFilter','cStatus','cEmp','cFu','cDate','cTo','cFdate','cPriority']
    .forEach(i => $(i).value = '');
    $('crmSort').value = 'newest';
    page = 1;
    renderLeads();
};

/* =========================
   PIPELINE
========================= */

$('cView').onclick = () => {

    view =
    view==='cards'
    ?'board'
    :'cards';

    $('list').hidden =
    view==='board';

    $('crmBoard').hidden =
    view==='cards';

    $('cPager').hidden =
    view==='board';

    $('cView').textContent =
    view==='cards'
    ?'Pipeline view'
    :'Card view';

};

$('crmBoard').onclick = e => {

    const c =
    e.target.closest('.crm-mini');

    if(c){

        profile(c.dataset.id);

    }

};

$('crmBoard').onkeydown = e => {

    if(e.key==='Enter'){

        $('crmBoard').onclick(e);

    }

};

/* =========================
   EXPORT
========================= */

$('cExport').onclick = () => {

    const cell = v => {

        v = String(v ?? '');

        if(/^[=+\-@]/.test(v)){

            v = "'"+v;

        }

        return '"' +
        v.replace(/"/g,'""') +
        '"';

    };

    const rows = [

        [
            'Name',
            'Mobile',
            'Email',
            'Service',
            'Enquiry Date',
            'Status',
            'Employee',
            'Follow-up'
        ],

        ...base()
        .filter(match)
        .map(l=>[

            l.name,
            l.phone,
            l.email,
            l.service,
            day(l.created_at),
            l.status,
            who(l.assigned_to),
            day(l.followup_at)

        ])

    ];

    const a =
    document.createElement('a');

    a.href = URL.createObjectURL(

        new Blob(

            [
                '\ufeff' +
                rows.map(
                    r=>r.map(cell).join()
                ).join('\n')
            ],

            {
                type:'text/csv'
            }

        )

    );

    a.download = 'enquiries.csv';

    a.click();

};

/* =========================
   AUTH
========================= */

db.auth.onAuthStateChange((_e,s)=>{

    if(!s){

        seen = null;
        me = null;
        users = [];

        $('crmDlg').close();

        $('crmDlg').innerHTML = '';

    }

});

sync();

})();
