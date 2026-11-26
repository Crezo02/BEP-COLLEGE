# Experiment 1 — Library Resource Desk design (HTML & CSS)

**Question:** Library Resource Management desk application design using HTML and CSS.

## What this experiment delivers

The interface of the circulation desk, built with plain **HTML** and **CSS** only — no JavaScript runs on
this page:

- sticky header with the library identity and the links to Experiments 2, 3 and 4
- metric cards (active loans, overdue, members served, outstanding fines)
- the issue counter form, with the constraints declared as HTML attributes
  (`required`, `pattern`, `min`, `max`, `minlength`, `maxlength`)
- the shelf occupancy map, drawn as inline SVG with one row per stack bay
- the circulation table, prepared for the dataset that Experiment 2 renders from JSON

## Files

| File | Role |
| --- | --- |
| `index.html` | Markup of the whole page, including the inline shelf SVG |
| `styles.css` | The complete design system (palette, typography, layout, components) |

## How to run

Open `index.html` directly in a browser, or serve the folder with any static server:

```bash
cd Exp1
npx serve .
```

## Next experiment

Experiment 2 keeps this design and adds the **constraint layer in JavaScript** plus the Express.js API that
saves accepted designs into `submissions.json`.
