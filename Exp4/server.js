const fs = require('fs');
const path = require('path');
const express = require('express');
const store = require('../lib/store');
const { CATEGORIES, FIELD_RULES, LIMITS, MEMBER_TYPES, STATUSES } = require('../lib/constraints');

const app = express();
const PORT = Number(process.env.PORT || 3004);
const CLIENT_DIST = path.join(__dirname, 'client', 'dist');

app.use(express.json({ limit: '1mb' }));

app.get('/api/state', (req, res) => {
  const { records, events, updateStats } = store.snapshotState();
  res.json({
    success: true,
    records,
    events,
    updateStats,
    files: { records: store.RECORDS_FILE, events: store.EVENTS_FILE }
  });
});

app.get('/api/update-counts', (req, res) => {
  const { records, events } = store.snapshotState();
  res.json({ success: true, ...store.computeUpdateStats(records, events) });
});

app.get('/api/rules', (req, res) => {
  res.json({
    success: true,
    limits: LIMITS,
    fields: FIELD_RULES,
    categories: CATEGORIES,
    memberTypes: MEMBER_TYPES,
    statuses: STATUSES
  });
});

app.put('/api/records/:id', (req, res) => {
  const result = store.updateRecord(req.params.id, req.body || {});
  if (!result.ok) {
    return res.status(result.status || 400).json({ success: false, message: result.message, errors: result.errors });
  }

  const { records, events } = store.snapshotState();
  const updateStats = store.computeUpdateStats(records, events);
  const member = updateStats.list.find(m => m.memberId === result.record.memberId);

  res.json({
    success: true,
    message: `Loan ${result.record.issueId} updated in submissions.json.`,
    record: result.record,
    changedCount: result.changedCount,
    changes: result.changes,
    memberUpdateCount: member ? member.updateCount : 0,
    totalUpdates: updateStats.totalUpdates,
    thankYouMessage: `Thank you, ${result.record.memberName}! ${result.record.issueId} has been updated ${member ? member.updateCount : 1} time(s).`
  });
});

app.post('/api/alter', (req, res) => {
  const result = store.alterRecord(req.body.issueId, req.body.key, req.body.value);
  if (!result.ok) {
    return res.status(result.status || 400).json({ success: false, message: result.message });
  }
  res.json({ success: true, message: `Attribute "${result.attribute}" added to ${result.record.issueId}.`, record: result.record });
});

app.delete('/api/records/:id', (req, res) => {
  const result = store.deleteRecord(req.params.id);
  if (!result.ok) {
    return res.status(result.status || 404).json({ success: false, message: result.message });
  }
  res.json({ success: true, message: `Loan ${result.record.issueId} removed from submissions.json and alter.json.`, record: result.record });
});

if (fs.existsSync(CLIENT_DIST)) {
  app.use(express.static(CLIENT_DIST));
  app.get(/^\/(?!api).*/, (req, res) => {
    res.sendFile(path.join(CLIENT_DIST, 'index.html'));
  });
}

app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.originalUrl} does not exist on the Experiment 4 server.` });
});

app.listen(PORT, () => {
  console.log(`[exp4] Library Resource Desk - React update counter ready on http://localhost:${PORT}`);
  console.log(`[exp4] update counts are derived from ${path.relative(process.cwd(), store.EVENTS_FILE)}`);
});
