const path = require('path');
const express = require('express');
const store = require('../lib/store');
const { CATEGORIES, FIELD_RULES, LIMITS, MEMBER_TYPES, STATUSES } = require('../lib/constraints');

const app = express();
const PORT = Number(process.env.PORT || 3002);

app.use(express.json({ limit: '1mb' }));
app.use(express.static(__dirname));
app.use('/Exp1', express.static(path.join(__dirname, '..', 'Exp1')));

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

app.get('/api/records', (req, res) => {
  const records = store.refreshFines(store.readRecords());
  res.json({ success: true, count: records.length, records, dataFile: store.RECORDS_FILE });
});

app.post('/api/records', (req, res) => {
  const result = store.createRecord(req.body || {});
  if (!result.ok) {
    return res.status(400).json({ success: false, message: 'The design breaks one or more circulation rules.', errors: result.errors });
  }
  res.status(201).json({
    success: true,
    message: `Loan ${result.record.issueId} accepted and saved to submissions.json.`,
    record: result.record
  });
});

app.put('/api/records/:id', (req, res) => {
  const result = store.updateRecord(req.params.id, req.body || {});
  if (!result.ok) {
    return res.status(result.status || 400).json({ success: false, message: result.message, errors: result.errors });
  }
  res.json({
    success: true,
    message: `Loan ${result.record.issueId} updated in submissions.json.`,
    record: result.record,
    changedCount: result.changedCount,
    changes: result.changes
  });
});

app.get('/api/records/:id', (req, res) => {
  const record = store.readRecords().find(r => r.issueId === req.params.id);
  if (!record) return res.status(404).json({ success: false, message: `Loan ${req.params.id} was not found.` });
  res.json({ success: true, record });
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.originalUrl} does not exist on the Experiment 2 server.` });
});

app.listen(PORT, () => {
  console.log(`[exp2] Library Resource Desk - constraint layer ready on http://localhost:${PORT}`);
  console.log(`[exp2] submissions.json -> ${path.relative(process.cwd(), store.RECORDS_FILE)}`);
});
