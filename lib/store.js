const fs = require('fs');
const path = require('path');
const {
  EDITABLE_FIELDS,
  LIMITS,
  computeFine,
  effectiveStatus,
  isActiveLoan,
  validateRecord
} = require('./constraints');

const ROOT = path.resolve(__dirname, '..');
const EXP2_DIR = path.join(ROOT, 'Exp2');
const EXP3_DIR = path.join(ROOT, 'Exp3');
const RECORDS_FILE = path.join(EXP2_DIR, 'submissions.json');
const EVENTS_FILE = path.join(EXP3_DIR, 'alter.json');

function readJson(file, fallback) {
  try {
    const raw = fs.readFileSync(file, 'utf8').trim();
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

function readRecords() {
  return readJson(RECORDS_FILE, []);
}

function writeRecords(records) {
  writeJson(RECORDS_FILE, records);
}

function readEvents() {
  return readJson(EVENTS_FILE, []);
}

function writeEvents(events) {
  writeJson(EVENTS_FILE, events);
}

function nextIssueId(records) {
  const max = records.reduce((acc, r) => {
    const n = Number(String(r.issueId || '').replace(/\D/g, ''));
    return Number.isNaN(n) ? acc : Math.max(acc, n);
  }, 1000);
  return `LD-${max + 1}`;
}

function eventId() {
  return `EVT-${Date.now().toString().slice(-8)}`;
}

function snapshot(record) {
  const copy = { ...record };
  delete copy.updatedAt;
  return copy;
}

function buildEvent(action, record, changes) {
  return {
    eventId: eventId(),
    issueId: record.issueId,
    memberName: record.memberName,
    memberId: record.memberId,
    action,
    changes: changes || {},
    snapshot: snapshot(record),
    changedAt: new Date().toISOString()
  };
}

function createRecord(input) {
  const records = readRecords();
  const result = validateRecord(input, records);
  if (!result.valid) return { ok: false, errors: result.errors };

  const record = {
    issueId: nextIssueId(records),
    ...result.value,
    totalFine: result.totalFine,
    updatedAt: new Date().toISOString()
  };

  records.push(record);
  writeRecords(records);

  const events = readEvents();
  events.unshift(buildEvent('created', record, { issueId: { from: 'none', to: record.issueId } }));
  writeEvents(events);

  return { ok: true, record, event: events[0] };
}

function updateRecord(issueId, patch) {
  const records = readRecords();
  const index = records.findIndex(r => r.issueId === issueId);
  if (index === -1) return { ok: false, status: 404, message: `Loan ${issueId} was not found.` };

  const merged = { ...records[index] };
  for (const field of EDITABLE_FIELDS) {
    if (patch[field] !== undefined) merged[field] = patch[field];
  }

  const result = validateRecord(merged, records, { skipId: issueId });
  if (!result.valid) return { ok: false, status: 400, errors: result.errors, message: 'The update breaks one or more circulation rules.' };

  const changes = {};
  for (const field of EDITABLE_FIELDS) {
    const before = records[index][field];
    const after = result.value[field];
    if (String(before ?? '') !== String(after ?? '')) {
      changes[field] = { from: before ?? 'none', to: after };
    }
  }

  const updated = {
    ...records[index],
    ...result.value,
    totalFine: result.totalFine,
    updatedAt: new Date().toISOString()
  };
  records[index] = updated;
  writeRecords(records);

  const events = readEvents();
  const event = buildEvent('updated', updated, changes);
  events.unshift(event);
  writeEvents(events);

  return { ok: true, record: updated, changedCount: Object.keys(changes).length, changes, event };
}

function alterRecord(issueId, key, rawValue) {
  const attribute = String(key || '').trim();
  if (!attribute) return { ok: false, status: 400, message: 'Attribute name is required.' };
  if (!/^[A-Za-z][A-Za-z0-9_]{1,31}$/.test(attribute)) {
    return { ok: false, status: 400, message: 'Attribute names must start with a letter and contain only letters, digits or underscores.' };
  }
  if (['issueId', 'updatedAt', 'totalFine'].includes(attribute)) {
    return { ok: false, status: 400, message: `"${attribute}" is a reserved key and cannot be altered.` };
  }

  const records = readRecords();
  const index = records.findIndex(r => r.issueId === issueId);
  if (index === -1) return { ok: false, status: 404, message: `Loan ${issueId} was not found.` };

  const value = rawValue === undefined || rawValue === null ? '' : String(rawValue).trim();
  const previous = records[index][attribute];

  records[index] = {
    ...records[index],
    [attribute]: value,
    updatedAt: new Date().toISOString()
  };
  writeRecords(records);

  const events = readEvents();
  const event = buildEvent('altered', records[index], {
    [attribute]: { from: previous === undefined ? 'none' : previous, to: value }
  });
  events.unshift(event);
  writeEvents(events);

  return { ok: true, record: records[index], attribute, previous, value, event };
}

function deleteRecord(issueId) {
  const records = readRecords();
  const index = records.findIndex(r => r.issueId === issueId);
  if (index === -1) return { ok: false, status: 404, message: `Loan ${issueId} was not found.` };

  const [removed] = records.splice(index, 1);
  writeRecords(records);

  const events = readEvents();
  const purged = events.filter(e => e.issueId !== issueId);
  const deletedEvent = buildEvent('deleted', removed, { issueId: { from: removed.issueId, to: 'none' } });
  purged.unshift(deletedEvent);
  writeEvents(purged);

  return { ok: true, record: removed, purgedEvents: events.length - purged.length + 1 };
}

function refreshFines(records) {
  const today = new Date().toISOString().slice(0, 10);
  return records.map(r => {
    const status = effectiveStatus(r, today);
    const totalFine = computeFine(r, today);
    if (status !== r.status || totalFine !== r.totalFine) {
      return { ...r, status, totalFine };
    }
    return r;
  });
}

function computeUpdateStats(records, events) {
  const countsByMemberId = {};
  const countsByIssueId = {};
  const lastUpdatedByMemberId = {};

  for (const evt of events) {
    if (evt.action === 'created') continue;
    if (evt.memberId) {
      countsByMemberId[evt.memberId] = (countsByMemberId[evt.memberId] || 0) + 1;
      if (!lastUpdatedByMemberId[evt.memberId]) lastUpdatedByMemberId[evt.memberId] = evt.changedAt;
    }
    if (evt.issueId) countsByIssueId[evt.issueId] = (countsByIssueId[evt.issueId] || 0) + 1;
  }

  const members = new Map();
  for (const r of records) {
    members.set(r.memberId, {
      memberId: r.memberId,
      memberName: r.memberName,
      memberType: r.memberType,
      activeLoans: records.filter(x => x.memberId === r.memberId && isActiveLoan(x)).length,
      updateCount: countsByMemberId[r.memberId] || 0,
      lastUpdatedAt: lastUpdatedByMemberId[r.memberId] || null
    });
  }
  for (const evt of events) {
    if (!evt.memberId || members.has(evt.memberId)) continue;
    members.set(evt.memberId, {
      memberId: evt.memberId,
      memberName: evt.memberName || evt.memberId,
      memberType: '—',
      activeLoans: 0,
      updateCount: countsByMemberId[evt.memberId] || 0,
      lastUpdatedAt: lastUpdatedByMemberId[evt.memberId] || evt.changedAt
    });
  }

  const list = Array.from(members.values()).sort((a, b) => b.updateCount - a.updateCount);
  const totalUpdates = Object.values(countsByMemberId).reduce((sum, n) => sum + n, 0);
  const mostUpdated = list.find(m => m.updateCount > 0) || null;

  return { countsByMemberId, countsByIssueId, list, totalUpdates, mostUpdated, limits: LIMITS };
}

function snapshotState() {
  const records = refreshFines(readRecords());
  const events = readEvents();
  return { records, events, updateStats: computeUpdateStats(records, events) };
}

module.exports = {
  ROOT,
  EXP2_DIR,
  EXP3_DIR,
  RECORDS_FILE,
  EVENTS_FILE,
  readJson,
  writeJson,
  readRecords,
  writeRecords,
  readEvents,
  writeEvents,
  nextIssueId,
  createRecord,
  updateRecord,
  alterRecord,
  deleteRecord,
  refreshFines,
  computeUpdateStats,
  snapshotState
};
