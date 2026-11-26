# Experiment 3 — Express.js update, alter and delete

**Question:** Use the exp 2 json file as input here to give option for update, alter and delete feature using
express.js (update happens in exp 2 json, alter in exp 3 json and delete from both json as applicable).

## What this experiment delivers

An Express.js console that works on the dataset created by Experiment 2, `../Exp2/submissions.json`:

| Operation | Route | Effect on the files |
| --- | --- | --- |
| **Update** | `PUT /api/records/:id` | the record is rewritten in `Exp2/submissions.json`, the changed fields are logged in `Exp3/alter.json` |
| **Alter** | `POST /api/alter` | a **new JSON attribute** is added to the record and the change is logged in `Exp3/alter.json` |
| **Delete** | `DELETE /api/records/:id` | the record leaves `Exp2/submissions.json` **and** its entries leave `Exp3/alter.json` |

The screen shows the live dataset with an Update / Alter / Delete button on every row, an operation desk
(the update form and the alter box), and the change history read back from `alter.json` with a
before → after diff for every field.

## Files

| File | Role |
| --- | --- |
| `server.js` | The Express.js server and the REST API |
| `alter.json` | The operation log — update, alter and delete events with snapshots |
| `public/index.html` | The console markup |
| `public/styles.css` | The design system plus the change card styles |
| `public/app.js` | The console logic: forms, table, change history, API calls |
| `../lib/constraints.js` | The rule sheet, so an update cannot break a circulation rule |
| `../lib/store.js` | The file access layer used by this server |

## How to run

```bash
cd Exp3
npm install
npm start          # http://localhost:3003
```

Experiment 2 should be running as well if the dataset is to be edited from both screens.

## API

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/state` | Records, events and the update statistics in one call |
| GET | `/api/rules` | The rule sheet |
| POST | `/api/records` | Create a record |
| PUT | `/api/records/:id` | Update a record in `submissions.json` |
| POST | `/api/alter` | Add a new JSON attribute and log it in `alter.json` |
| DELETE | `/api/records/:id` | Delete the record from both JSON files |

### Alter example

```bash
curl -X POST http://localhost:3003/api/alter \
  -H "Content-Type: application/json" \
  -d '{"issueId":"LD-1002","key":"loanPriority","value":"Semester Project"}'
```

The response carries the new record, and `alter.json` gains an `altered` event with the old and the new value.

## Screenshots

`../Screenshots/exp3-console.png` and `../Screenshots/exp3-update-alter-log.png`.
