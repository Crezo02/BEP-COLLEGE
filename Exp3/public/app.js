const $ = id => document.getElementById(id);

const NUMERIC_FIELDS = ['finePerDay'];
const DATE_FIELDS = ['issueDate', 'dueDate', 'returnedDate'];
const READ_ONLY_FIELDS = ['issueId', 'totalFine', 'updatedAt'];

let rules = null;
let records = [];
let events = [];
let selectedId = '';

function esc(value) {
  return String(value ?? '—').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function showToast(message, isError = false) {
  const toast = $('toast');
  toast.textContent = message;
  toast.className = 'toast show' + (isError ? ' error' : '');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => { toast.className = 'toast'; }, 3600);
}

async function api(path, options = {}) {
  const res = await fetch('/api/' + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const data = await res.json();
  if (!res.ok || data.success === false) {
    const error = new Error(data.message || 'Server error');
    error.errors = data.errors || {};
    throw error;
  }
  return data;
}

function fieldInput(field, rule, value) {
  if (rule.enum) {
    return `<select data-field="${field}">${rule.enum.map(o =>
      `<option${o === value ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
  }
  const type = rule.type === 'number' ? 'number' : rule.type === 'date' ? 'date' : 'text';
  const extra = rule.min !== undefined ? ` min="${rule.min}"` : '';
  const extraMax = rule.max !== undefined ? ` max="${rule.max}"` : '';
  return `<input data-field="${field}" type="${type}" value="${esc(value ?? '')}"${extra}${extraMax}>`;
}

function renderUpdateFields() {
  const record = records.find(r => r.issueId === selectedId);
  const grid = $('updateFields');
  if (!record) {
    grid.innerHTML = `<div class="empty-box"><b>No record selected.</b></div>`;
    $('updateBtn').disabled = true;
    return;
  }

  const fields = Object.entries(rules.fields)
    .filter(([field]) => !READ_ONLY_FIELDS.includes(field))
    .map(([field, rule]) => {
      const label = rule.label || field;
      return `<label>
        ${esc(label)}
        ${fieldInput(field, rule, record[field])}
        <span class="error-text" data-error="${field}"></span>
      </label>`;
    })
    .join('');

  grid.innerHTML = fields;
  $('updateBtn').disabled = false;
}

function renderPickers() {
  const options = records.map(r =>
    `<option value="${esc(r.issueId)}">${esc(r.issueId)} · ${esc(r.memberName)} · ${esc(r.bookTitle).slice(0, 28)}</option>`
  ).join('');

  $('recordPicker').innerHTML = options;
  $('alterPicker').innerHTML = options;

  if (records.some(r => r.issueId === selectedId)) {
    $('recordPicker').value = selectedId;
  }
  $('alterPicker').value = selectedId || (records[0] && records[0].issueId) || '';
}

function statusPill(status) {
  const cls = status === 'Overdue' ? 'bad' : status === 'Returned' ? 'info' : status === 'Pending' ? 'warn' : 'ok';
  return `<span class="pill-status ${cls}">${esc(status)}</span>`;
}

function renderTable() {
  const query = $('searchBox').value.trim().toLowerCase();
  const filtered = records.filter(r => JSON.stringify(r).toLowerCase().includes(query));

  $('tableHead').innerHTML = `<tr>
    <th>Loan ID</th><th>Book</th><th>Accession</th><th>Shelf</th><th>Member</th>
    <th>Type</th><th>Due</th><th>Status</th><th>Fine</th><th>Actions</th>
  </tr>`;

  $('tableBody').innerHTML = filtered.map(r => `<tr>
    <td><b>${esc(r.issueId)}</b></td>
    <td>${esc(r.bookTitle)}</td>
    <td>${esc(r.accessionNo)}</td>
    <td>${esc(r.shelfCode)}</td>
    <td>${esc(r.memberName)} <small style="color:var(--muted)">${esc(r.memberId)}</small></td>
    <td>${esc(r.memberType)}</td>
    <td>${esc(r.dueDate)}</td>
    <td>${statusPill(r.status)}</td>
    <td>${Number(r.totalFine) > 0 ? `₹${esc(r.totalFine)}` : '—'}</td>
    <td class="record-actions">
      <button class="tiny-btn" data-edit="${esc(r.issueId)}">✎ Update</button>
      <button class="tiny-btn" data-alter="${esc(r.issueId)}">＋ Alter</button>
      <button class="tiny-btn del" data-delete="${esc(r.issueId)}">✕ Delete</button>
    </td>
  </tr>`).join('') || `<tr><td colspan="10" style="text-align:center;padding:24px;color:var(--muted);">No records match this search.</td></tr>`;

  document.querySelectorAll('[data-edit]').forEach(btn => {
    btn.onclick = () => {
      selectedId = btn.dataset.edit;
      $('recordPicker').value = selectedId;
      renderUpdateFields();
      $('updateFields').scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
  });

  document.querySelectorAll('[data-alter]').forEach(btn => {
    btn.onclick = () => {
      $('alterPicker').value = btn.dataset.alter;
      $('alterKey').focus();
    };
  });

  document.querySelectorAll('[data-delete]').forEach(btn => {
    btn.onclick = () => deleteRecord(btn.dataset.delete);
  });
}

function renderLog() {
  const grid = $('logGrid');
  if (!events.length) {
    grid.innerHTML = `<div class="empty-box"><b>No operations logged yet.</b></div>`;
    return;
  }

  grid.innerHTML = events.slice(0, 12).map(evt => {
    const rows = Object.entries(evt.changes || {}).map(([field, change]) => `
      <div class="diff-row">
        <span>${esc(field)}</span>
        <span><del>${esc(change.from)}</del><ins>${esc(change.to)}</ins></span>
      </div>`).join('');

    return `<article class="change-card">
      <div class="change-top">
        <div>
          <h4>${esc(evt.memberName)} · ${esc(evt.issueId)}</h4>
          <small>${esc(new Date(evt.changedAt).toLocaleString())}</small>
        </div>
        <span class="badge ${esc(evt.action)}">${esc(evt.action)}</span>
      </div>
      ${rows || '<div class="diff-row"><span>No field level changes</span><span>—</span></div>'}
    </article>`;
  }).join('');
}

function renderMetrics() {
  $('kpiRecords').textContent = records.length;
  $('kpiUpdates').textContent = events.filter(e => e.action === 'updated').length;
  $('kpiAlters').textContent = events.filter(e => e.action === 'altered').length;
  $('kpiDeletes').textContent = events.filter(e => e.action === 'deleted').length;
}

function renderAll() {
  renderMetrics();
  renderPickers();
  renderUpdateFields();
  renderTable();
  renderLog();
}

async function loadState() {
  const data = await api('state');
  records = data.records;
  events = data.events;
  if (!records.some(r => r.issueId === selectedId)) {
    selectedId = records.length ? records[0].issueId : '';
  }
  $('syncLabel').textContent = 'Synced with submissions.json + alter.json · ' + new Date().toLocaleTimeString();
  renderAll();
}

$('updateForm').addEventListener('submit', async event => {
  event.preventDefault();
  if (!selectedId) return;

  const payload = {};
  document.querySelectorAll('#updateFields [data-field]').forEach(el => {
    payload[el.dataset.field] = el.value.trim();
  });
  for (const field of NUMERIC_FIELDS) payload[field] = Number(payload[field] || 0);

  document.querySelectorAll('#updateFields .error-text').forEach(el => { el.textContent = ''; });
  document.querySelectorAll('#updateFields .field-error').forEach(el => el.classList.remove('field-error'));

  try {
    const res = await api('records/' + encodeURIComponent(selectedId), {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    showToast(res.changedCount > 0
      ? `Updated ${selectedId} — ${res.changedCount} field(s) written to submissions.json.`
      : `Saved ${selectedId} — no field values changed.`);
    await loadState();
  } catch (err) {
    if (err.errors && Object.keys(err.errors).length) {
      for (const [field, message] of Object.entries(err.errors)) {
        const slot = document.querySelector(`#updateFields [data-error="${field}"]`);
        if (slot) {
          slot.textContent = message;
          slot.closest('label').classList.add('field-error');
        }
      }
    }
    showToast(err.message, true);
  }
});

$('updateResetBtn').onclick = renderUpdateFields;
$('searchBox').oninput = renderTable;

$('recordPicker').onchange = event => {
  selectedId = event.target.value;
  renderUpdateFields();
};

$('alterBtn').onclick = async () => {
  const issueId = $('alterPicker').value;
  const key = $('alterKey').value.trim();
  const value = $('alterValue').value.trim();

  if (!issueId) return showToast('Choose a record to alter.', true);
  if (!key) return showToast('Enter the new attribute name.', true);

  try {
    const res = await api('alter', {
      method: 'POST',
      body: JSON.stringify({ issueId, key, value })
    });
    showToast(res.message);
    $('alterKey').value = '';
    $('alterValue').value = '';
    await loadState();
  } catch (err) {
    showToast(err.message, true);
  }
};

async function deleteRecord(issueId) {
  if (!window.confirm(`Delete ${issueId} from submissions.json and alter.json?`)) return;
  try {
    const res = await api('records/' + encodeURIComponent(issueId), { method: 'DELETE' });
    showToast(res.message);
    await loadState();
  } catch (err) {
    showToast(err.message, true);
  }
}

async function boot() {
  try {
    rules = await api('rules');
    await loadState();
  } catch (err) {
    showToast('Could not reach the Experiment 3 server: ' + err.message, true);
  }
}

boot();
