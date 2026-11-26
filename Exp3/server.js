const path = require('path');
const express = require('express');
const store = require('../lib/store');
const { CATEGORIES, FIELD_RULES, LIMITS, MEMBER_TYPES, STATUSES } = require('../lib/constraints');

const app = express();
const PORT = Number(process.env.PORT || 3003);

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/Exp1', express.static(path.join(__dirname, '..', 'Exp1')));

app.get('/api/state', (req, res) => {
  const { records, events, updateStats } = store.snapshotState();
  res.json({
    success: true,
    records,
    events,
    updateStats,
    files: {
      records: store.RECORDS_FILE,
      events: store.EVENTS_FILE
    }
  });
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

app.post('/api/records', (req, res) => {
  const result = store.createRecord(req.body || {});
  if (!result.ok) {
    return res.status(400).json({ success: false, message: 'The record breaks one or more circulation rules.', errors: result.errors });
  }
  res.status(201).json({ success: true, message: `Loan ${result.record.issueId} created in submissions.json.`, record: result.record });
});

// Update operation: the record is rewritten inside Experiment 2's submissions.json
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

// Alter operation: a brand new JSON attribute is added and the change is logged in Experiment 3's alter.json
app.post('/api/alter', (req, res) => {
  const result = store.alterRecord(req.body.issueId, req.body.key, req.body.value);
  if (!result.ok) {
    return res.status(result.status || 400).json({ success: false, message: result.message });
  }
  res.json({
    success: true,
    message: `Attribute "${result.attribute}" added to ${result.record.issueId} and logged in alter.json.`,
    record: result.record,
    attribute: result.attribute,
    previous: result.previous,
    value: result.value
  });
});

// Delete operation: the record leaves Experiment 2's submissions.json and its entries leave alter.json
app.delete('/api/records/:id', (req, res) => {
  const result = store.deleteRecord(req.params.id);
  if (!result.ok) {
    return res.status(result.status || 404).json({ success: false, message: result.message });
  }
  res.json({
    success: true,
    message: `Loan ${result.record.issueId} removed from submissions.json and alter.json.`,
    record: result.record,
    purgedEvents: result.purgedEvents
  });
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.originalUrl} does not exist on the Experiment 3 server.` });
});

app.listen(PORT, () => {
  console.log(`[exp3] Library Resource Desk - CRUD console ready on http://localhost:${PORT}`);
  console.log(`[exp3] reads/writes -> ${path.relative(process.cwd(), store.RECORDS_FILE)}`);
  console.log(`[exp3] alter log      -> ${path.relative(process.cwd(), store.EVENTS_FILE)}`);
});
