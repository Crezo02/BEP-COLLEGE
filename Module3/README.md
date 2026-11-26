# Module 3 — Express.js

**Course:** Backend Programming (23CSEDE11) · 5th Semester
**Institution:** JAIN (Deemed to-be University), JAIN Global Campus
**Student:** Soumajit Roy (24BTLCN008)
**Guide:** Dr. Sowmya M.S
**Date:** 26-11-2026

---

## Q1. Write the Express.js statement that sends Welcome Students when a client sends a GET request to /welcome.

### Code (`app.js`)

```js
const express = require('express');
const logger = require('./logger');
const studentRouter = require('./students');
const courseRouter = require('./courses');

const app = express();
const PORT = 3101;

app.use(express.json());
app.use(logger);

app.get('/welcome', (req, res) => {
  res.send('Welcome Students');
});

app.use('/students', studentRouter);
app.use('/courses', courseRouter);

app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `No route matches ${req.method} ${req.originalUrl}`,
    status: 404
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
```

The single statement that answers the question is:

```js
app.get('/welcome', (req, res) => {
  res.send('Welcome Students');
});
```

### Output — `GET http://localhost:3101/welcome`

```
Welcome Students
HTTP 200
```

---

## Q2. Question: Analogy-based question: Imagine Express.js as a college administration office. A security desk logs requests and different departments handle student and course requests. Design an Express application with request logging, GET /students, GET /courses and a JSON 404 fallback. Explain the analogy.

### Analogy explained

| College administration office | Express.js application |
| --- | --- |
| The **security desk** at the entrance registers every visitor before they are allowed in | `logger.js` — a middleware mounted with `app.use(logger)` that records method, path, status and duration |
| The **Student Affairs Department** handles all student paperwork | `students.js` — a router mounted at `/students` serving `GET /students` and `GET /students/:rollNo` |
| The **Course Department** handles all course and syllabus paperwork | `courses.js` — a router mounted at `/courses` serving `GET /courses` and `GET /courses/:code` |
| The **front-desk clerk** who tells an unknown visitor where to go | the final `app.use(...)` handler that returns a JSON `404` body for any unmatched route |
| The **main gate / receptionist** of the building | `app.js` — creates the app, installs the middleware and opens the counter at port `3101` |

Express works exactly like this office: the request first passes the security desk (logger), then the security desk directs it to the correct department (router), and if no department recognises the paperwork, the front desk sends back a standard JSON rejection. Departments never talk to each other directly — they are independent routers wired to the main `app.js`, which makes the code easy to extend with new departments.

### Code

**`logger.js` — the security desk**

```js
const logger = (req, res, next) => {
  const startedAt = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
    console.log(
      `[SECURITY DESK] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${durationMs.toFixed(2)} ms)`
    );
  });

  next();
};

module.exports = logger;
```

**`students.js` — the Student Affairs Department**

```js
const express = require('express');
const router = express.Router();

const students = [
  {
    rollNo: '23CS014',
    name: 'Soumajit Roy',
    course: 'B.Tech CSE',
    year: 3,
    section: 'A',
    cgpa: 8.6,
    email: 'soumajit.roy@jainuniversity.edu.in'
  },
  {
    rollNo: '23CS027',
    name: 'Ananya Sharma',
    course: 'B.Tech CSE',
    year: 3,
    section: 'A',
    cgpa: 9.1,
    email: 'ananya.sharma@jainuniversity.edu.in'
  },
  {
    rollNo: '23CS041',
    name: 'Rohit Menon',
    course: 'B.Tech CSE',
    year: 3,
    section: 'B',
    cgpa: 7.8,
    email: 'rohit.menon@jainuniversity.edu.in'
  },
  {
    rollNo: '24BTLCN008',
    name: 'Soumajit Roy',
    course: 'B.Tech CSE (Lateral Entry)',
    year: 4,
    section: 'A',
    cgpa: 8.9,
    email: '24btlcn008@jainuniversity.edu.in'
  }
];

router.get('/', (req, res) => {
  res.json({
    department: 'Student Affairs Department',
    count: students.length,
    students
  });
});

router.get('/:rollNo', (req, res) => {
  const { rollNo } = req.params;
  const student = students.find((s) => s.rollNo === rollNo);

  if (!student) {
    return res.status(404).json({
      error: 'Student Not Found',
      rollNo
    });
  }

  res.json(student);
});

module.exports = router;
```

**`courses.js` — the Course Department**

```js
const express = require('express');
const router = express.Router();

const courses = [
  {
    code: '23CSEDE11',
    title: 'Backend Programming',
    department: 'Computer Science & Engineering',
    credits: 4,
    semester: 5,
    faculty: 'Dr. Sowmya M.S'
  },
  {
    code: '23CSEDE12',
    title: 'Data Structures and Algorithms',
    department: 'Computer Science & Engineering',
    credits: 4,
    semester: 5,
    faculty: 'Dr. Anitha Krishnan'
  },
  {
    code: '23CSEDE13',
    title: 'Database Management Systems',
    department: 'Computer Science & Engineering',
    credits: 3,
    semester: 5,
    faculty: 'Dr. Ramesh Bhat'
  }
];

router.get('/', (req, res) => {
  res.json({
    department: 'Course Department',
    count: courses.length,
    courses
  });
});

router.get('/:code', (req, res) => {
  const { code } = req.params;
  const course = courses.find((c) => c.code === code);

  if (!course) {
    return res.status(404).json({
      error: 'Course Not Found',
      code
    });
  }

  res.json(course);
});

module.exports = router;
```

**`app.js` — the main gate (see full listing under Q1)**

### Output — real server transcript

**`GET http://localhost:3101/students`**

```
{"department":"Student Affairs Department","count":4,"students":[{"rollNo":"23CS014","name":"Soumajit Roy","course":"B.Tech CSE","year":3,"section":"A","cgpa":8.6,"email":"soumajit.roy@jainuniversity.edu.in"},{"rollNo":"23CS027","name":"Ananya Sharma","course":"B.Tech CSE","year":3,"section":"A","cgpa":9.1,"email":"ananya.sharma@jainuniversity.edu.in"},{"rollNo":"23CS041","name":"Rohit Menon","course":"B.Tech CSE","year":3,"section":"B","cgpa":7.8,"email":"rohit.menon@jainuniversity.edu.in"},{"rollNo":"24BTLCN008","name":"Soumajit Roy","course":"B.Tech CSE (Lateral Entry)","year":4,"section":"A","cgpa":8.9,"email":"24btlcn008@jainuniversity.edu.in"}]}
HTTP 200
```

**`GET http://localhost:3101/courses`**

```
{"department":"Course Department","count":3,"courses":[{"code":"23CSEDE11","title":"Backend Programming","department":"Computer Science & Engineering","credits":4,"semester":5,"faculty":"Dr. Sowmya M.S"},{"code":"23CSEDE12","title":"Data Structures and Algorithms","department":"Computer Science & Engineering","credits":4,"semester":5,"faculty":"Dr. Anitha Krishnan"},{"code":"23CSEDE13","title":"Database Management Systems","department":"Computer Science & Engineering","credits":3,"semester":5,"faculty":"Dr. Ramesh Bhat"}]}
HTTP 200
```

**`GET http://localhost:3101/nope` — JSON 404 fallback**

```
{"error":"Not Found","message":"No route matches GET /nope","status":404}
HTTP 404
```

**Server console — the security desk register (method, path, status, duration)**

```
Server running on http://localhost:3101
[SECURITY DESK] GET /welcome -> 200 (6.96 ms)
[SECURITY DESK] GET /students -> 200 (2.57 ms)
[SECURITY DESK] GET /courses -> 200 (0.91 ms)
[SECURITY DESK] GET /nope -> 404 (0.88 ms)
[SECURITY DESK] GET /students/23CS014 -> 200 (0.64 ms)
[SECURITY DESK] GET /students/23CS999 -> 404 (0.66 ms)
[SECURITY DESK] GET /courses/23CSEDE11 -> 200 (0.80 ms)
```

**`GET http://localhost:3101/students/23CS999` — student record missing**

```
{"error":"Student Not Found","rollNo":"23CS999"}
HTTP 404
```

---

## Q3. write code to create a student router with GET /students mounted from app.js.

### Code — `students.js` (the router)

```js
const express = require('express');
const router = express.Router();

const students = [ /* ...student records... */ ];

router.get('/', (req, res) => {
  res.json({
    department: 'Student Affairs Department',
    count: students.length,
    students
  });
});

router.get('/:rollNo', (req, res) => {
  const { rollNo } = req.params;
  const student = students.find((s) => s.rollNo === rollNo);

  if (!student) {
    return res.status(404).json({ error: 'Student Not Found', rollNo });
  }

  res.json(student);
});

module.exports = router;
```

### Code — `app.js` (mounting the router)

```js
const express = require('express');
const studentRouter = require('./students');

const app = express();
const PORT = 3101;

// Mounting the student router: GET /students and GET /students/:rollNo
app.use('/students', studentRouter);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
```

The two lines that answer the question are:

```js
const studentRouter = require('./students');
app.use('/students', studentRouter);
```

Because the router is mounted with `app.use('/students', studentRouter)`, the route `router.get('/')` inside `students.js` is reached at the URL `GET /students`.

### Output — `GET http://localhost:3101/students`

```
{"department":"Student Affairs Department","count":4,"students":[{"rollNo":"23CS014","name":"Soumajit Roy","course":"B.Tech CSE","year":3,"section":"A","cgpa":8.6,"email":"soumajit.roy@jainuniversity.edu.in"},{"rollNo":"23CS027","name":"Ananya Sharma","course":"B.Tech CSE","year":3,"section":"A","cgpa":9.1,"email":"ananya.sharma@jainuniversity.edu.in"},{"rollNo":"23CS041","name":"Rohit Menon","course":"B.Tech CSE","year":3,"section":"B","cgpa":7.8,"email":"rohit.menon@jainuniversity.edu.in"},{"rollNo":"24BTLCN008","name":"Soumajit Roy","course":"B.Tech CSE (Lateral Entry)","year":4,"section":"A","cgpa":8.9,"email":"24btlcn008@jainuniversity.edu.in"}]}
HTTP 200
```

```
[SECURITY DESK] GET /students -> 200 (2.57 ms)
```

---

## How to run

```bash
cd Module3
npm install
npm start          # node app.js  ->  http://localhost:3101
```

```bash
curl http://localhost:3101/welcome
curl http://localhost:3101/students
curl http://localhost:3101/courses
curl http://localhost:3101/nope
curl http://localhost:3101/students/23CS014
```

## File list

| File | Role |
| --- | --- |
| `app.js` | Main server — `/welcome`, router mounting, JSON 404 fallback, port 3101 |
| `students.js` | Student router (`GET /students`, `GET /students/:rollNo`) |
| `courses.js` | Course router (`GET /courses`, `GET /courses/:code`) |
| `logger.js` | Request-logging middleware (the "security desk") |
| `package.json` | Express 5 dependency and `start` script |
