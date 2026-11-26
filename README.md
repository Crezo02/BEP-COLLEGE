# Backend Programming (23CSEDE11) — Lab Record

**Library Resource Management Desk Application**
Experiments 1–4 (HTML/CSS, JavaScript constraints, Express.js CRUD, React update counter)
plus the Module 3, 4 and 5 programming questions.

| | |
| --- | --- |
| Course | Backend Programming (23CSEDE11) |
| Semester | V (3rd year, 5th semester) |
| Session | 2026–2027 |
| Student | Soumajit Roy — 24BTLCN008 |
| Guide | Dr. Sowmya M.S, Associate Professor, Dept. of CSE, SCSE |
| Institution | Faculty of Engineering & Technology, JAIN (Deemed to-be University), JAIN Global Campus |

---

## How the report maps to this code

| # | Question from the report | Deliverable | Entry point |
| --- | --- | --- | --- |
| 1 | Library Resource Management desk application design using HTML and CSS | `Exp1/` — static design, no JavaScript | `Exp1/index.html` |
| 2 | Add constraints and limits to exp 1 using .js and save the accepted design in a json file | `Exp2/` — rule sheet, JavaScript validation, `submissions.json` | `Exp2/server.js` (port 3002) |
| 3 | Use the exp 2 json file as input to give options for update, alter and delete using express.js | `Exp3/` — Express CRUD console | `Exp3/server.js` (port 3003) |
| 4 | Display the update count of a specific user upon each update with a thank-you message using react.js | `Exp4/` — React client + Express API | `Exp4/server.js` (port 3004), `Exp4/client/` |
| 5 | Any three programming questions of module 3 (Express.js) | `Module3/` | `Module3/app.js` (port 3101) |
| 6 | Any three programming questions of module 4 (React) | `Module4/` | `Module4/client/` (port 3102) |
| 7 | Any three programming questions of module 5 (MongoDB) | `Module5/` | `Module5/scripts/*.js` |

Each experiment folder carries its own `README`-style run instructions; the module folders have full
READMEs with the question, the code and the verified output.

---

## The dataset and where every write lands

```
lib/constraints.js     rule sheet + validation used by every server
lib/store.js           file access layer (read/write both JSON files)

Exp2/submissions.json  the live circulation records  (canonical dataset)
Exp3/alter.json        the operation log written by the Express servers
```

| Operation | HTTP call | Writes to |
| --- | --- | --- |
| Create | `POST /api/records` | `Exp2/submissions.json` + one `created` event in `Exp3/alter.json` |
| **Update** | `PUT /api/records/:id` | `Exp2/submissions.json` + one `updated` event in `Exp3/alter.json` |
| **Alter** | `POST /api/alter` | the new attribute in `Exp2/submissions.json` + one `altered` event in `Exp3/alter.json` |
| **Delete** | `DELETE /api/records/:id` | the record leaves `Exp2/submissions.json` **and** its entries leave `Exp3/alter.json` |

The update counter of Experiment 4 is derived from the events in `Exp3/alter.json`, grouped per member id.

---

## Circulation rule sheet

| Rule | Value |
| --- | --- |
| Accession number | `ACC-20451` (`^ACC-\d{5}$`) |
| Member id | `MEM-3301` (`^MEM-\d{4}$`) |
| Shelf code | `CS-A-12` (`^[A-Z]{2}-[A-Z]-\d{1,2}$`) |
| Loan window | 1 – 30 days |
| Active loans per member | 3 |
| Fine | `finePerDay × overdue days`, capped at ₹200 |
| Reserved keys | `issueId`, `updatedAt`, `totalFine` cannot be altered |

The rule sheet is served from `GET /api/rules`; Experiment 2 applies it in the browser before the record is
accepted and the Express server re-applies it before writing, so an invalid design never reaches the JSON file.

---

## Running the experiments

```bash
# Experiment 2 — constraint layer, port 3002
cd Exp2 && npm install && npm start

# Experiment 3 — Express update / alter / delete, port 3003
cd Exp3 && npm install && npm start

# Experiment 4 — React update counter, port 3004
cd Exp4 && npm install && npm start          # serves client/dist
cd Exp4/client && npm install && npm run build
# or work on the React client with hot reload on port 5174:
cd Exp4/client && npm run dev
```

Experiment 1 is a static page: open `Exp1/index.html` directly in a browser or serve the folder with any
static file server.

```bash
# Module 3 — Express.js questions, port 3101
cd Module3 && npm install && npm start

# Module 4 — React questions, port 3102
cd Module4/client && npm install && npm run dev

# Module 5 — MongoDB questions (needs mongosh)
mongosh collegeDB scripts/02-collegeDB-crud.js
mongosh collegeDB scripts/03-update-delete-verify.js
```

---

## Screenshots

`Screenshots/` holds the captured output pages used in the report:

| File | Page |
| --- | --- |
| `exp1-static-design.png` | Experiment 1 — static HTML/CSS design |
| `exp2-home.png` | Experiment 2 — desk, rule sheet, shelf map and dataset |
| `exp2-constraint-rejected.png` | Experiment 2 — a design rejected by the constraint layer |
| `exp3-console.png` | Experiment 3 — update / alter / delete console |
| `exp3-update-alter-log.png` | Experiment 3 — change history written to `alter.json` |
| `exp4-react-counter.png` | Experiment 4 — member update count leaderboard |
| `exp4-thankyou.png` | Experiment 4 — thank-you message after an update |
| `../Module4/module4-output.png` | Module 4 — the three React answers with live output |
