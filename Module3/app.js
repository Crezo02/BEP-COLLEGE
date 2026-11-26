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
