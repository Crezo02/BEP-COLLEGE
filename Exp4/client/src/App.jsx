import React, { useEffect, useMemo, useState } from 'react';

const READ_ONLY_FIELDS = ['issueId', 'totalFine', 'updatedAt'];
const NUMERIC_FIELDS = ['finePerDay'];

const EMPTY_STATS = { countsByMemberId: {}, countsByIssueId: {}, list: [], totalUpdates: 0, mostUpdated: null };

export default function App() {
  const [records, setRecords] = useState([]);
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [rules, setRules] = useState(null);
  const [selectedId, setSelectedId] = useState('');
  const [formData, setFormData] = useState({});
  const [thankYou, setThankYou] = useState(null);
  const [toast, setToast] = useState(null);
  const [sync, setSync] = useState('Ready');
  const [saving, setSaving] = useState(false);

  const api = async (path, options = {}) => {
    const res = await fetch('/api/' + path, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
    const data = await res.json();
    if (!res.ok || data.success === false) {
      const error = new Error(data.message || 'Request failed');
      error.errors = data.errors || {};
      throw error;
    }
    return data;
  };

  const loadState = async (keepSelection = true) => {
    const [state, ruleSet] = await Promise.all([api('state'), api('rules')]);
    setRecords(state.records);
    setEvents(state.events);
    setStats(state.updateStats);
    setRules(ruleSet);
    setSync('Express.js synced · ' + new Date().toLocaleTimeString());

    const nextId = keepSelection && state.records.some(r => r.issueId === selectedId)
      ? selectedId
      : state.records.length ? state.records[0].issueId : '';
    selectRecord(nextId, state.records, { keepThankYou: true });
  };

  useEffect(() => {
    loadState(false).catch(err => setToast({ message: err.message, isError: true }));
  }, []);

  const selectRecord = (issueId, source, options = {}) => {
    const list = source || records;
    const record = list.find(r => r.issueId === issueId);
    if (!record) return;
    setSelectedId(record.issueId);
    if (!options.keepThankYou) setThankYou(null);
    const editable = {};
    Object.keys(record).forEach(key => {
      if (!READ_ONLY_FIELDS.includes(key)) editable[key] = record[key] ?? '';
    });
    setFormData(editable);
  };

  const currentRecord = useMemo(
    () => records.find(r => r.issueId === selectedId) || null,
    [records, selectedId]
  );

  const currentCount = currentRecord ? (stats.countsByMemberId?.[currentRecord.memberId] || 0) : 0;

  const memberOptions = useMemo(() => {
    const seen = new Map();
    for (const record of records) {
      if (!seen.has(record.memberId)) {
        seen.set(record.memberId, {
          memberId: record.memberId,
          memberName: record.memberName,
          memberType: record.memberType,
          updateCount: stats.countsByMemberId?.[record.memberId] || 0
        });
      }
    }
    return Array.from(seen.values()).sort((a, b) => b.updateCount - a.updateCount);
  }, [records, stats]);

  const leaderboard = stats.list || [];

  const handleSave = async event => {
    event.preventDefault();
    if (!selectedId) return;
    setSaving(true);
    try {
      const payload = {};
      Object.entries(formData).forEach(([key, value]) => {
        const text = String(value).trim();
        payload[key] = NUMERIC_FIELDS.includes(key) ? Number(text || 0) : text;
      });

      const result = await api('records/' + encodeURIComponent(selectedId), {
        method: 'PUT',
        body: JSON.stringify(payload)
      });

      setThankYou({
        message: result.thankYouMessage,
        memberName: result.record.memberName,
        memberId: result.record.memberId,
        issueId: result.record.issueId,
        count: result.memberUpdateCount,
        changedCount: result.changedCount
      });
      setToast({ message: result.message, isError: false });
      await loadState(true);
    } catch (err) {
      setToast({ message: err.message, isError: true });
    } finally {
      setSaving(false);
    }
  };

  const renderField = (field, rule) => {
    const value = formData[field] ?? '';
    const label = rule.label || field.replace(/([A-Z])/g, ' $1');

    if (rule.enum) {
      return (
        <label key={field}>
          {label}
          <select
            value={value}
            onChange={e => setFormData(prev => ({ ...prev, [field]: e.target.value }))}
          >
            {rule.enum.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </label>
      );
    }

    const type = rule.type === 'number' ? 'number' : rule.type === 'date' ? 'date' : 'text';
    return (
      <label key={field}>
        {label}
        <input
          type={type}
          value={value}
          min={rule.min}
          max={rule.max}
          onChange={e => setFormData(prev => ({ ...prev, [field]: e.target.value }))}
        />
      </label>
    );
  };

  const statusPill = status => {
    const cls = status === 'Overdue' ? 'bad' : status === 'Returned' ? 'info' : status === 'Pending' ? 'warn' : 'ok';
    return <span className={`pill-status ${cls}`}>{status}</span>;
  };

  return (
    <>
      <header className="topbar">
        <a className="brand" href="#top">
          <span className="brand-icon">LD</span>
          <span>
            <b>Library Resource Desk</b>
            <small>Central Library · Experiment 4 · React update counter</small>
          </span>
        </a>
        <div className="top-actions">
          <span className="status-pill"><i></i> Express.js linked to ../Exp2/submissions.json</span>
          <a className="btn btn-light" href="http://localhost:3002" target="_blank" rel="noreferrer">← Exp 2</a>
          <a className="btn btn-light" href="http://localhost:3003" target="_blank" rel="noreferrer">← Exp 3</a>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow">EXPERIMENT 04 · REACT UPDATE COUNT &amp; THANK-YOU FEEDBACK</span>
            <h1>
              Count every update.<br />
              <em>Thank the member.</em>
            </h1>
            <p>
              The React client reads the live dataset and the operation log written by the Express.js servers. Every
              time a member&rsquo;s loan is updated, the interface shows <b>how many times that specific member has
              updated</b> together with a thank-you message.
            </p>
            <div className="hero-tags">
              <span>● React state with useState</span>
              <span>↻ Per member update counter</span>
              <span>✎ Thank-you message on every update</span>
            </div>
          </div>
          <div className="hero-visual">
            <div>
              <span className="eyebrow" style={{ color: '#f0d9a8' }}>WHERE THE COUNT COMES FROM</span>
              <h3>Updates are counted from alter.json</h3>
              <p>
                Each <code>PUT /api/records/:id</code> appends an event to <code>Exp3/alter.json</code>. The server
                aggregates those events per member id and React renders the leaderboard.
              </p>
            </div>
            <div style={{ fontSize: '12px', color: '#d6e5e4', borderTop: '1px solid rgba(255,255,255,0.18)', paddingTop: '14px' }}>
              Port: <b>3004</b> &nbsp;|&nbsp; Source: <code>../Exp2/submissions.json</code>
            </div>
          </div>
        </section>

        <section className="metrics">
          <article className="metric">
            <div className="metric-icon">↻</div>
            <div>
              <small>Total Updates</small>
              <strong>{stats.totalUpdates || 0}</strong>
              <span>Counted by Express.js</span>
            </div>
          </article>
          <article className="metric">
            <div className="metric-icon">★</div>
            <div>
              <small>Most Updated Member</small>
              <strong style={{ fontSize: '20px' }}>
                {stats.mostUpdated ? stats.mostUpdated.memberName : 'None yet'}
              </strong>
              <span>
                {stats.mostUpdated
                  ? `${stats.mostUpdated.updateCount} update(s) · ${stats.mostUpdated.memberId}`
                  : '0 updates'}
              </span>
            </div>
          </article>
          <article className="metric">
            <div className="metric-icon">⑂</div>
            <div>
              <small>Members Tracked</small>
              <strong>{memberOptions.length}</strong>
              <span>Distinct member ids</span>
            </div>
          </article>
          <article className="metric">
            <div className="metric-icon">▤</div>
            <div>
              <small>Loans Live</small>
              <strong>{records.length}</strong>
              <span>Rows in submissions.json</span>
            </div>
          </article>
        </section>

        <section className="section">
          <div className="section-head">
            <div>
              <span className="eyebrow">UPDATE FREQUENCY LEADERBOARD</span>
              <h2>How often does each member update?</h2>
              <p>One card per member with the number of updates recorded against their loans.</p>
            </div>
          </div>

          <div className="count-grid">
            {leaderboard.length ? leaderboard.map(item => (
              <article className="count-card" key={item.memberId}>
                <div>
                  <h4>
                    {item.memberName} <small style={{ display: 'inline' }}>({item.memberId})</small>
                  </h4>
                  <small>
                    {item.memberType} · {item.updateCount === 1 ? 'Updated 1 time' : `Updated ${item.updateCount} times`}
                  </small>
                </div>
                <div className={`count-bubble ${item.updateCount === 0 ? 'zero' : ''}`} title={`Total updates by ${item.memberName}`}>
                  {item.updateCount}×
                </div>
              </article>
            )) : (
              <div className="empty-box"><b>No member records found.</b></div>
            )}
          </div>
        </section>

        <section className="section" id="editor">
          <div className="section-head">
            <div>
              <span className="eyebrow">RECORD EDITOR</span>
              <h2>Update a loan and see the member counter</h2>
              <p>Pick a member, edit the loan details and save &mdash; the thank-you message carries the new count.</p>
            </div>
          </div>

          {thankYou && (
            <div className="thankyou" role="status">
              <span className="thankyou-mark">✓</span>
              <div>
                <h3>{thankYou.message}</h3>
                <p>
                  {thankYou.memberName} ({thankYou.memberId}) has now updated <b>{thankYou.count}</b> record(s) ·
                  last save changed <b>{thankYou.changedCount}</b> field(s) · loan {thankYou.issueId}
                </p>
              </div>
              <div className="thankyou-count">
                <strong>{thankYou.count}×</strong>
                <span>updates by {thankYou.memberName.split(' ')[0]}</span>
              </div>
            </div>
          )}

          <div className="workspace-grid">
            <form className="panel" onSubmit={handleSave}>
              <div className="panel-head">
                <div>
                  <h3>
                    {currentRecord
                      ? `Editing ${currentRecord.bookTitle} · ${currentRecord.issueId}`
                      : 'Select a member'}
                  </h3>
                  <p>
                    {currentRecord
                      ? `${currentRecord.memberName} has updated ${currentCount} time(s) so far.`
                      : 'Pick a record from the list below.'}
                  </p>
                </div>
                <select
                  style={{ width: '260px' }}
                  value={selectedId}
                  onChange={e => selectRecord(e.target.value)}
                >
                  {records.map(r => (
                    <option key={r.issueId} value={r.reqId || r.issueId}>
                      {r.issueId} · {r.memberName} ({stats.countsByMemberId?.[r.memberId] || 0}×)
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-grid">
                {rules && Object.entries(rules.fields)
                  .filter(([field]) => !READ_ONLY_FIELDS.includes(field))
                  .map(([field, rule]) => renderField(field, rule))}
              </div>

              <div className="form-actions">
                <button className="btn btn-primary" type="submit" disabled={saving || !currentRecord}>
                  {saving ? 'Saving…' : '✓ Save Update'}
                </button>
                <button className="btn btn-light" type="button" onClick={() => selectRecord(selectedId)}>
                  Reset Fields
                </button>
              </div>
            </form>

            <aside className="panel">
              <div className="panel-head">
                <div>
                  <h3>Member Update Count</h3>
                  <p>The counter of the member whose loan is being edited.</p>
                </div>
              </div>

              {currentRecord ? (
                <div className="focus-card">
                  <span className="focus-label">Currently selected</span>
                  <h3>{currentRecord.memberName}</h3>
                  <p className="focus-sub">{currentRecord.memberId} · {currentRecord.memberType}</p>
                  <div className="focus-count">
                    <strong>{currentCount}×</strong>
                    <span>{currentCount === 1 ? 'update so far' : 'updates so far'}</span>
                  </div>
                  <ul className="focus-list">
                    <li><span>Loan</span><b>{currentRecord.issueId}</b></li>
                    <li><span>Book</span><b>{currentRecord.bookTitle}</b></li>
                    <li><span>Accession</span><b>{currentRecord.accessionNo}</b></li>
                    <li><span>Shelf</span><b>{currentRecord.shelfCode}</b></li>
                    <li><span>Due date</span><b>{currentRecord.dueDate}</b></li>
                    <li><span>Status</span>{statusPill(currentRecord.status)}</li>
                  </ul>
                </div>
              ) : (
                <div className="empty-box"><b>No record selected.</b></div>
              )}
            </aside>
          </div>
        </section>

        <section className="table-section">
          <div className="section-head">
            <div>
              <span className="eyebrow">DATASET · LIVE FROM EXPRESS.JS</span>
              <h2>All Circulation Records</h2>
              <p>Every row shows how many updates the owning member has recorded.</p>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Loan ID</th><th>Book</th><th>Member</th><th>Type</th>
                  <th>Due</th><th>Status</th><th>Fine</th><th>Member Updates</th><th>Action</th>
                </tr>
              </thead>
              <tbody>
                {records.map(r => {
                  const count = stats.countsByMemberId?.[r.memberId] || 0;
                  return (
                    <tr key={r.issueId}>
                      <td><b>{r.issueId}</b></td>
                      <td>{r.bookTitle}</td>
                      <td>{r.memberName} <small style={{ color: 'var(--muted)' }}>{r.memberId}</small></td>
                      <td>{r.memberType}</td>
                      <td>{r.dueDate}</td>
                      <td>{statusPill(r.status)}</td>
                      <td>{Number(r.totalFine) > 0 ? `₹${r.totalFine}` : '—'}</td>
                      <td>
                        <span className={`pill-status ${count > 0 ? 'warn' : ''}`}>{count}×</span>
                      </td>
                      <td>
                        <button
                          className="tiny-btn"
                          onClick={() => selectRecord(r.issueId)}
                        >
                          ✎ Edit
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <div>
              <span className="eyebrow">RECENT OPERATION LOG</span>
              <h2>Latest updates and alterations</h2>
              <p>Read back from <code>Exp3/alter.json</code> through the Express.js API.</p>
            </div>
          </div>

          <div className="change-grid">
            {events.length ? events.slice(0, 6).map(evt => (
              <article className="change-card" key={evt.eventId}>
                <div className="change-top">
                  <div>
                    <h4>{evt.memberName} · {evt.issueId}</h4>
                    <small>{new Date(evt.changedAt).toLocaleString()}</small>
                  </div>
                  <span className={`badge ${evt.action}`}>{evt.action}</span>
                </div>
                {Object.entries(evt.changes || {}).map(([field, change]) => (
                  <div className="diff-row" key={field}>
                    <span>{field}</span>
                    <span><del>{change.from}</del><ins>{change.to}</ins></span>
                  </div>
                ))}
              </article>
            )) : (
              <div className="empty-box"><b>No operations logged yet.</b></div>
            )}
          </div>
        </section>

        <footer>
          <span><b>Library Resource Desk</b> · Experiment 4 · React update counter</span>
          <span>{sync}</span>
        </footer>
      </main>

      {toast && (
        <div className={`toast show${toast.isError ? ' error' : ''}`} onClick={() => setToast(null)}>
          {toast.message}
        </div>
      )}
    </>
  );
}
