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
