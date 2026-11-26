# Experiment 2 — Constraints and limits in JavaScript, saved to JSON

**Question:** Add constraints and limits to exp 1 using .js and save the accepted design in json file.

## What this experiment delivers

The Experiment 1 design plus a **constraint layer written in JavaScript**:

- the rule sheet is fetched from `GET /api/rules` and rendered into the form
- `app.js` checks every field (required, length, pattern, enum, numeric range), the cross field rules
  (loan window of 1–30 days, due date after the issue date) and the per member limits
  (3 active loans, one active loan per accession number) **before** the record is sent
- a rejected design shows a red message under each offending field and never reaches the JSON file
- an accepted design is written to `Exp2/submissions.json` by the Express.js server
- the shelf occupancy map and the table are re-rendered from the file after every save

## Rule sheet

| Field | Rule |
| --- | --- |
| Book Title | required, 3–120 characters |
| Author | required, 2–80 characters |
| Accession No | required, `^ACC-\d{5}$` |
| Category | required, one of the six library categories |
| Shelf Code | required, `^[A-Z]{2}-[A-Z]-\d{1,2}$` |
| Member Name | required, 3–60 characters |
| Member ID | required, `^MEM-\d{4}$` |
| Member Type | required, Student / Faculty / Staff / External |
| Issue Date | required, not in the future |
| Due Date | required, 1–30 days after the issue date |
| Returned Date | optional |
| Fine Per Day | required, 0–50 |
| Status | required, Issued / Returned / Overdue / Pending |
| Remarks | optional, max 200 characters |

Cross field limits: **3 active loans per member**, **one active loan per accession number**, fine =
`finePerDay × overdue days` capped at **₹200**.

## Files

| File | Role |
| --- | --- |
| `index.html` | The Experiment 1 design with the rule driven form |
| `styles.css` | The design system |
| `app.js` | The constraint layer: validation, table, shelf map, save |
| `server.js` | Express.js API — serves the page and writes `submissions.json` |
| `submissions.json` | The accepted designs (12 seeded records) |
| `../lib/constraints.js` | The rule sheet shared by every server of this lab |
| `../lib/store.js` | The file access layer |

## How to run

```bash
cd Exp2
npm install
npm start          # http://localhost:3002
```

## API

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/rules` | The rule sheet (limits, fields, categories, statuses) |
| GET | `/api/records` | The accepted designs from `submissions.json` |
| POST | `/api/records` | Validate and save a new design |
| PUT | `/api/records/:id` | Validate and save the edited design |
| GET | `/api/records/:id` | One design |

## Screenshots

`../Screenshots/exp2-home.png` and `../Screenshots/exp2-constraint-rejected.png`.
