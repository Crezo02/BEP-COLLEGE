const $ = id => document.getElementById(id);
const FIELD_IDS = [
  'bookTitle', 'author', 'accessionNo', 'category', 'shelfCode',
  'memberName', 'memberId', 'memberType', 'issueDate', 'dueDate',
  'returnedDate', 'finePerDay', 'status', 'remarks'
];

const BAYS = [
  { code: 'CS', name: 'Computer Science' },
  { code: 'EN', name: 'Engineering' },
  { code: 'GN', name: 'General' },
  { code: 'LT', name: 'Literature' },
  { code: 'RE', name: 'Reference' },
  { code: 'MG', name: 'Management' }
];
const SLOTS_PER_BAY = 4;

const SLOT_FILL = { Issued: '#38bdf8', Overdue: '#f59e0b', Returned: '#34d399' };

let rules = null;
let records = [];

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

function fillSelect(id, values, placeholder) {
  const select = $(id);
  select.innerHTML = `<option value="">${placeholder}</option>` + values.map(v => `<option>${esc(v)}</option>`).join('');
}

function validatePayload(payload, skipId) {
  const errors = {};
  const fields = rules.fields;
  const limits = rules.limits;

  for (const [field, rule] of Object.entries(fields)) {
    const raw = payload[field];
    const text = raw === undefined || raw === null ? '' : String(raw).trim();

    if (rule.required && !text) {
      errors[field] = `${rule.label} is required.`;
      continue;
    }
    if (!text) continue;

    if (rule.type === 'number') {
      const num = Number(text);
      if (Number.isNaN(num)) {
        errors[field] = `${rule.label} must be a number.`;
        continue;
      }
      if (rule.min !== undefined && num < rule.min) {
        errors[field] = `${rule.label} cannot be below ${rule.min}.`;
        continue;
      }
      if (rule.max !== undefined && num > rule.max) {
        errors[field] = `${rule.label} cannot exceed ${rule.max}.`;
        continue;
      }
      continue;
    }
    if (rule.minLength && text.length < rule.minLength) {
      errors[field] = `${rule.label} needs at least ${rule.minLength} characters.`;
      continue;
    }
    if (rule.maxLength && text.length > rule.maxLength) {
      errors[field] = `${rule.label} cannot exceed ${rule.maxLength} characters.`;
      continue;
    }
    if (rule.pattern && !new RegExp(rule.pattern).test(text)) {
      errors[field] = rule.patternMessage || `${rule.label} has an invalid format.`;
      continue;
    }
    if (rule.enum && !rule.enum.includes(text)) {
      errors[field] = `${rule.label} must be one of: ${rule.enum.join(', ')}.`;
    }
  }

  if (payload.issueDate && payload.dueDate) {
    const issued = new Date(`${payload.issueDate}T00:00:00`);
    const due = new Date(`${payload.dueDate}T00:00:00`);
    const span = Math.round((due - issued) / 86400000);
    if (span <= 0) {
      errors.dueDate = 'Due Date must be after the Issue Date.';
    } else if (span > limits.maxLoanDays) {
      errors.dueDate = `Loan period cannot exceed ${limits.maxLoanDays} days (this request is ${span}).`;
    }
  }
  if (payload.issueDate && new Date(`${payload.issueDate}T00:00:00`) > new Date()) {
    errors.issueDate = 'Issue Date cannot be in the future.';
  }
  if (payload.memberId && !errors.memberId) {
    const active = records.filter(r =>
      r.memberId === payload.memberId && r.issueId !== skipId && (r.status === 'Issued' || r.status === 'Overdue'));
    if (active.length >= limits.maxActiveLoansPerMember) {
      errors.memberId = `${payload.memberId} already holds ${active.length} active loans (limit ${limits.maxActiveLoansPerMember}).`;
    }
  }
  if (payload.accessionNo && !errors.accessionNo) {
    const clash = records.find(r => r.accessionNo === payload.accessionNo && r.issueId !== skipId);
    if (clash) {
      errors.accessionNo = `${payload.accessionNo} is already on loan to ${clash.memberName}.`;
    }
  }

  return errors;
}

function clearErrors() {
  document.querySelectorAll('[data-error]').forEach(el => { el.textContent = ''; });
  document.querySelectorAll('.field-error').forEach(el => el.classList.remove('field-error'));
}

function showErrors(errors) {
  clearErrors();
  for (const [field, message] of Object.entries(errors)) {
    const slot = document.querySelector(`[data-error="${field}"]`);
    if (slot) {
      slot.textContent = message;
      slot.closest('label').classList.add('field-error');
    }
  }
  const first = document.querySelector('.field-error input, .field-error select');
  if (first) first.focus();
}

function collectPayload() {
  const payload = {};
  for (const field of FIELD_IDS) {
    const el = $(field);
    payload[field] = el ? el.value.trim() : '';
  }
  payload.finePerDay = Number(payload.finePerDay || 0);
  return payload;
}

function isActive(record) {
  return record.status === 'Issued' || record.status === 'Overdue';
}

function renderMetrics() {
  const active = records.filter(isActive);
  $('kpiActive').textContent = active.length;
  $('kpiOverdue').textContent = records.filter(r => r.status === 'Overdue').length;
  $('kpiMembers').textContent = new Set(records.map(r => r.memberId)).size;
  $('kpiFine').textContent = '₹' + active.reduce((sum, r) => sum + (Number(r.totalFine) || 0), 0);
}

function renderShelfMap() {
  const svg = $('shelfSvg');
  const occupied = [];
  let out = '';

  BAYS.forEach((bay, index) => {
    const loans = records.filter(r => r.category === bay.name);
    const y = 16 + index * 54;

    out += `<text x="4" y="${y + 16}" fill="#7fd1c4" font-size="12" font-weight="700" font-family="Space Grotesk, sans-serif">${bay.code}</text>`;
    out += `<text x="4" y="${y + 31}" fill="#7e9b9b" font-size="9.5" font-family="DM Sans, sans-serif">${esc(bay.name)}</text>`;
    out += `<rect x="96" y="${y + 2}" width="452" height="38" rx="6" fill="#132830" stroke="#274450" stroke-width="1"/>`;

    const slotW = (452 - 8 * (SLOTS_PER_BAY + 1)) / SLOTS_PER_BAY;
    for (let s = 0; s < SLOTS_PER_BAY; s++) {
      const x = 96 + 8 + s * (slotW + 8);
      const loan = loans[s];
      const fill = loan ? SLOT_FILL[loan.status] || '#38bdf8' : '#22383f';
      if (loan) occupied.push(loan);
      out += `<rect x="${x.toFixed(1)}" y="${y + 8}" width="${slotW.toFixed(1)}" height="26" rx="4" fill="${fill}" fill-opacity="${loan ? 0.28 : 1}" stroke="${loan ? fill : '#2d4a54'}" stroke-width="1.2"/>`;
      if (loan) {
        out += `<text x="${(x + slotW / 2).toFixed(1)}" y="${y + 25}" fill="${fill}" font-size="9" font-weight="700" text-anchor="middle" font-family="DM Sans, sans-serif">${esc(loan.accessionNo)}</text>`;
      }
    }
    if (loans.length > SLOTS_PER_BAY) {
      out += `<text x="544" y="${y + 25}" fill="#f59e0b" font-size="10" font-weight="800" text-anchor="end" font-family="DM Sans, sans-serif">+${loans.length - SLOTS_PER_BAY}</text>`;
    }
  });

  const counterY = 16 + BAYS.length * 54 + 6;
  out += `<rect x="96" y="${counterY}" width="452" height="26" rx="5" fill="#1d4e56" stroke="#2f7d80" stroke-width="1"/>`;
  out += `<text x="322" y="${counterY + 17}" fill="#bfe6e1" font-size="10" font-weight="800" text-anchor="middle" letter-spacing="1.5" font-family="DM Sans, sans-serif">CIRCULATION COUNTER · 24 STACK SLOTS</text>`;

  svg.innerHTML = out;

  const totalSlots = BAYS.length * SLOTS_PER_BAY;
  $('shelfTitle').textContent = 'CENTRAL STACKS · ALL BAYS';
  $('shelfAreaLabel').textContent = `${occupied.length} of ${totalSlots} slots occupied`;
  $('chipLoans').textContent = records.filter(r => r.status === 'Issued').length;
  $('chipOverdue').textContent = records.filter(r => r.status === 'Overdue').length;
  $('chipReturned').textContent = records.filter(r => r.status === 'Returned').length;
  $('chipFree').textContent = totalSlots - occupied.length;
}

function statusPill(status) {
  const cls = status === 'Overdue' ? 'bad' : status === 'Returned' ? 'info' : status === 'Pending' ? 'warn' : 'ok';
  return `<span class="pill-status ${cls}">${esc(status)}</span>`;
}

function renderTable() {
  const query = $('searchBox').value.trim().toLowerCase();
  const filtered = records.filter(r => JSON.stringify(r).toLowerCase().includes(query));

  $('tableHead').innerHTML = `<tr>
    <th>Loan ID</th><th>Book</th><th>Author</th><th>Accession</th><th>Shelf</th>
    <th>Member</th><th>Type</th><th>Issued</th><th>Due</th><th>Status</th><th>Fine</th><th>Action</th>
  </tr>`;

  $('tableBody').innerHTML = filtered.map(r => `<tr>
    <td><b>${esc(r.issueId)}</b></td>
    <td>${esc(r.bookTitle)}</td>
    <td>${esc(r.author)}</td>
    <td>${esc(r.accessionNo)}</td>
    <td>${esc(r.shelfCode)}</td>
    <td>${esc(r.memberName)} <small style="color:var(--muted)">${esc(r.memberId)}</small></td>
    <td>${esc(r.memberType)}</td>
    <td>${esc(r.issueDate)}</td>
    <td>${esc(r.dueDate)}</td>
    <td>${statusPill(r.status)}</td>
    <td>${Number(r.totalFine) > 0 ? `₹${esc(r.totalFine)}` : '—'}</td>
    <td><button class="tiny-btn" data-edit="${esc(r.issueId)}">✎ Edit</button></td>
  </tr>`).join('') || `<tr><td colspan="12" style="text-align:center;padding:24px;color:var(--muted);">No records match this search.</td></tr>`;

  document.querySelectorAll('[data-edit]').forEach(btn => {
    btn.onclick = () => loadForEdit(btn.dataset.edit);
  });
}

function renderAll() {
  renderMetrics();
  renderShelfMap();
  renderTable();
}

function loadForEdit(issueId) {
  const record = records.find(r => r.issueId === issueId);
  if (!record) return;

  for (const field of FIELD_IDS) {
    const el = $(field);
    if (el) el.value = record[field] ?? '';
  }
  $('issueId').value = record.issueId;
  $('formHeading').textContent = `Edit Loan · ${record.issueId}`;
  $('formSub').textContent = `Updating ${record.memberName} in submissions.json.`;
  $('panelTitle').textContent = `Editing ${record.bookTitle}`;
  $('modeBadge').textContent = `Mode: Edit (${record.issueId})`;
  $('modeBadge').className = 'pill-status warn';
  $('submitBtn').textContent = '✓ Save Edits to submissions.json';
  clearErrors();
  window.scrollTo({ top: document.querySelector('.workspace-grid').offsetTop - 90, behavior: 'smooth' });
}

function resetForm() {
  $('issueForm').reset();
  $('issueId').value = '';
  $('finePerDay').value = rules.limits.defaultFinePerDay;
  $('issueDate').value = new Date().toISOString().slice(0, 10);
  $('dueDate').value = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
  $('formHeading').textContent = 'Issue a Book at the Desk';
  $('formSub').textContent = 'Every field below is validated in JavaScript before the record is accepted.';
  $('panelTitle').textContent = 'New Circulation Record';
  $('modeBadge').textContent = 'Mode: Create';
  $('modeBadge').className = 'pill-status ok';
  $('submitBtn').textContent = '＋ Accept & Save to JSON';
  clearErrors();
}

$('issueForm').addEventListener('submit', async event => {
  event.preventDefault();
  const payload = collectPayload();
  const issueId = $('issueId').value.trim();
  const errors = validatePayload(payload, issueId || null);

  if (Object.keys(errors).length) {
    showErrors(errors);
    showToast(`${Object.keys(errors).length} constraint(s) rejected this design — nothing was written to JSON.`, true);
    return;
  }

  try {
    if (issueId) {
      const res = await api('records/' + encodeURIComponent(issueId), {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      showToast(res.changedCount > 0
        ? `Updated ${issueId} — ${res.changedCount} field(s) written to submissions.json.`
        : `Saved ${issueId} (no field values changed).`);
    } else {
      const res = await api('records', { method: 'POST', body: JSON.stringify(payload) });
      showToast(res.message);
    }
    resetForm();
    await loadRecords();
  } catch (err) {
    if (err.errors && Object.keys(err.errors).length) showErrors(err.errors);
    showToast(err.message, true);
  }
});

$('resetBtn').onclick = resetForm;
$('searchBox').oninput = renderTable;

async function loadRecords() {
  const data = await api('records');
  records = data.records;
  $('syncLabel').textContent = 'Synced with submissions.json · ' + new Date().toLocaleTimeString();
  renderAll();
}

async function boot() {
  try {
    const data = await api('rules');
    rules = data;
    fillSelect('category', data.categories, 'Select a category');
    fillSelect('memberType', data.memberTypes, 'Select member type');
    fillSelect('status', data.statuses, 'Select a status');
    $('finePerDay').value = data.limits.defaultFinePerDay;
    resetForm();
    await loadRecords();
  } catch (err) {
    showToast('Could not reach the Experiment 2 server: ' + err.message, true);
  }
}

boot();
