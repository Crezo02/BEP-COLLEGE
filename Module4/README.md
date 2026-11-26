# Module 4 — React (JSX + Props)

**Course:** Backend Programming (23CSEDE11) · 5th Semester
**Institution:** JAIN (Deemed to-be University), JAIN Global Campus
**Student:** Soumajit Roy (24BTLCN008)
**Guide:** Dr. Sowmya M.S
**Date:** 26-11-2026

**Stack:** React 19 + Vite 7 (`@vitejs/plugin-react`), ESM + JSX, dev server on **http://localhost:3102**

---

## Q1. Write a React function component named StudentCard that receives name and course as props and displays them. Show how App passes values.

### Code — `src/components/StudentCard.jsx`

```jsx
export default function StudentCard({ name, course }) {
  return (
    <div className="card">
      <h3>{name}</h3>
      <p className="muted">{course}</p>
    </div>
  );
}
```

### Code — `src/App.jsx` (how App passes the values)

```jsx
import StudentCard from './components/StudentCard.jsx';
import studentCardSource from './components/StudentCard.jsx?raw';

export default function App() {
  return (
    <section className="answer" id="q1">
      <h2>
        <span className="badge">Q1</span> Write a React function component named StudentCard that
        receives name and course as props and displays them. Show how App passes values.
      </h2>

      <div className="split">
        <div className="panel">
          <h3 className="panel-title">Live output</h3>
          <div className="row">
            <StudentCard name="Soumajit Roy" course="B.Tech CSE (23CSEDE11)" />
            <StudentCard name="Ananya Sharma" course="B.Tech CSE (23CSEDE11)" />
          </div>
        </div>

        <div className="panel">
          <h3 className="panel-title">StudentCard.jsx</h3>
          <pre className="code">{studentCardSource}</pre>
        </div>
      </div>
    </section>
  );
}
```

The values are passed as JSX attributes: `<StudentCard name="Soumajit Roy" course="B.Tech CSE (23CSEDE11)" />`.

### Output — what the page renders (Q1 section)

```
Q1  Write a React function component named StudentCard that receives name and course as props
    and displays them. Show how App passes values.

  LIVE OUTPUT
  ┌───────────────────────────────┐  ┌───────────────────────────────┐
  │ Soumajit Roy                  │  │ Ananya Sharma                 │
  │ B.Tech CSE (23CSEDE11)         │  │ B.Tech CSE (23CSEDE11)        │
  └───────────────────────────────┘  └───────────────────────────────┘
  App passes values as JSX attributes: name="..." course="..."

  STUDENTCARD.JSX
  export default function StudentCard({ name, course }) {
    return (
      <div className="card">
        <h3>{name}</h3>
        <p className="muted">{course}</p>
      </div>
    );
  }
```

---

## Q2. Write a React component using useState to create a counter that increases by 1 whenever a button is clicked.

### Code — `src/components/Counter.jsx`

```jsx
import { useState } from 'react';

export default function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div className="card counter">
      <h3>Count: {count}</h3>
      <button type="button" onClick={() => setCount(count + 1)}>
        Increment
      </button>
    </div>
  );
}
```

### Output — what the page renders (Q2 section)

```
Q2  Write a React component using useState to create a counter that increases by 1 whenever
    a button is clicked.

  LIVE OUTPUT
  ┌───────────────────────────────┐
  │ Count: 0                      │      <- initial state, before any click
  │ [  Increment  ]               │
  └───────────────────────────────┘
  Click "Increment" - the value rises by exactly 1 each time.
```

After clicking **Increment** once the heading becomes `Count: 1`; clicking twice gives `Count: 2`
(verified in the browser — the rendered heading changed from `Count: 0` → `Count: 1` → `Count: 2`).

---

## Q3. Question: Develop a React Student Profile application using JSX and props. StudentProfile must receive name, course and year and display all three. Show two students using the same reusable component.

### Code — `src/components/StudentProfile.jsx`

```jsx
export default function StudentProfile({ name, course, year }) {
  return (
    <div className="card profile">
      <div className="avatar">{name.charAt(0)}</div>
      <div>
        <h3>{name}</h3>
        <p>
          <strong>Course:</strong> {course}
        </p>
        <p>
          <strong>Year:</strong> {year}
        </p>
      </div>
    </div>
  );
}
```

### Code — `src/App.jsx` (two students, one reusable component)

```jsx
import StudentProfile from './components/StudentProfile.jsx';

<div className="row">
  <StudentProfile name="Soumajit Roy" course="B.Tech CSE" year={3} />
  <StudentProfile name="Ananya Sharma" course="B.Tech IT" year={4} />
</div>
```

### Output — what the page renders (Q3 section)

```
Q3  Question: Develop a React Student Profile application using JSX and props. StudentProfile
    must receive name, course and year and display all three. Show two students using the same
    reusable component.

  LIVE OUTPUT - SAME COMPONENT, TWO STUDENTS
  ┌───────────────────────────────┐  ┌───────────────────────────────┐
  │ (S) Soumajit Roy              │  │ (A) Ananya Sharma             │
  │     Course: B.Tech CSE        │  │     Course: B.Tech IT         │
  │     Year: 3                   │  │     Year: 4                   │
  └───────────────────────────────┘  └───────────────────────────────┘

  STUDENTPROFILE.JSX
  export default function StudentProfile({ name, course, year }) {
    return (
      <div className="card profile">
        <div className="avatar">{name.charAt(0)}</div>
        <div>
          <h3>{name}</h3>
          <p><strong>Course:</strong> {course}</p>
          <p><strong>Year:</strong> {year}</p>
        </div>
      </div>
    );
  }
```

Both students are rendered by the **same** `StudentProfile` component — only the props change.

---

## Full page output (single screen shot)

The dev server renders all three answers on one page, each in its own labelled section with the
component source beside the live output — so "question, code and output" appear in a single screen shot.

![Module 4 output](module4-output.png)

*(Captured from `http://localhost:3102/` while running `npm run dev`.)*

---

## How to run

```bash
cd Module4/client
npm install
npm run dev       # Vite dev server -> http://localhost:3102/
npm run build     # production build in dist/
```

```
> module4-react-student-profile@1.0.0 build
> vite build

vite v7.3.8 building client environment for production...
✓ 36 modules transformed.
dist/index.html                 0.43 kB │ gzip:  0.29 kB
dist/assets/index-D-Exxb89.css  2.39 kB │ gzip:  0.99 kB
dist/assets/index-DyxCMaem.js  230.96 kB │ gzip: 71.13 kB
✓ built in 655ms
```

Dev server startup:

```
  VITE v7.3.8  ready in 392 ms

  ➜  Local:   http://localhost:3102/
  ➜  Network: http://10.128.83.207:3102/
```

## File list

| File | Role |
| --- | --- |
| `client/package.json` | React, React-DOM, Vite, `@vitejs/plugin-react`; `dev` / `build` scripts |
| `client/vite.config.js` | React plugin; `server.port = 3102`, `server.host = true` |
| `client/index.html` | Vite entry HTML with `#root` |
| `client/src/main.jsx` | Mounts `<App />` into `#root` with `React.StrictMode` |
| `client/src/App.jsx` | Three labelled answer sections; passes props to all components |
| `client/src/components/StudentCard.jsx` | Q1 — `name`, `course` props |
| `client/src/components/Counter.jsx` | Q2 — `useState` counter, +1 per click |
| `client/src/components/StudentProfile.jsx` | Q3 — `name`, `course`, `year` props |
| `client/src/style.css` | Page styling for the three sections |
| `module4-output.png` | Screen shot of the running page (question + code + output) |
