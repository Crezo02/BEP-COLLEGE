# Experiment 4 — React update counter with a thank-you message

**Question:** Add a feature to display the update count of a specific user upon each update with a thank you
message using react.js.

## What this experiment delivers

A **React** client on top of the Express.js API of Experiment 3:

- the **update count leaderboard** — one card per member with the number of updates recorded against their
  loans, sorted from the most to the least updated
- the **record editor** — pick a member, edit the loan fields and save
- on every save the client shows the **thank-you message** together with the member's new count:
  *"Thank you, Ananya Das! LD-1001 has been updated 2 time(s)."*
- the dataset table with the update count of the owning member on every row, and the latest operation log

The counter is not a separate counter file: the Express server aggregates the events of
`../Exp3/alter.json` per member id, and React renders that result.

## Files

| File | Role |
| --- | --- |
| `server.js` | The Express.js API — state, update counts, update and delete |
| `client/src/App.jsx` | The React application (state, leaderboard, editor, thank-you message) |
| `client/src/main.jsx` | The React entry point |
| `client/src/style.css` | The design system plus the counter and thank-you styles |
| `client/vite.config.js` | Vite configuration, dev server on 5174 with the `/api` proxy |
| `../lib/store.js` | The file access layer and the update statistics |

## How to run

```bash
cd Exp4
npm install
npm start                       # API + built client on http://localhost:3004

cd Exp4/client
npm install
npm run build                   # build the client into client/dist
npm run dev                     # or work on it with hot reload on http://localhost:5174
```

## API

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/state` | Records, events and the update statistics |
| GET | `/api/update-counts` | The update counts alone |
| GET | `/api/rules` | The rule sheet |
| PUT | `/api/records/:id` | Update a record, returns the member's new count and the thank-you message |
| POST | `/api/alter` | Add a new JSON attribute |
| DELETE | `/api/records/:id` | Delete a record |

### Update response

```json
{
  "success": true,
  "message": "Loan LD-1001 updated in submissions.json.",
  "changedCount": 1,
  "memberUpdateCount": 2,
  "totalUpdates": 7,
  "thankYouMessage": "Thank you, Ananya Das! LD-1001 has been updated 2 time(s)."
}
```

## Screenshots

`../Screenshots/exp4-react-counter.png` and `../Screenshots/exp4-thankyou.png`.
