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
