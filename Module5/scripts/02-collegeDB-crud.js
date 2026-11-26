// Module 5 - Q2: collegeDB CRUD (select db, insert three students, display all, marks >= 80)
// Run with: mongosh collegeDB scripts/02-collegeDB-crud.js

// (a) select the database
const collegeDB = db.getSiblingDB('collegeDB');
print(`(a) selected database: ${collegeDB.getName()}`);

// (b) insert three students
collegeDB.students.insertMany([
  { _id: 'S101', name: 'Soumajit Roy', rollNo: '24BTLCN008', course: 'B.Tech CSE', year: 4, marks: 88 },
  { _id: 'S102', name: 'Ananya Sharma', rollNo: '23CS027', course: 'B.Tech CSE', year: 3, marks: 91 },
  { _id: 'S103', name: 'Rohit Menon', rollNo: '23CS041', course: 'B.Tech IT', year: 3, marks: 76 }
]);

// (c) display all students
print('--- (c) all students ---');
collegeDB.students.find().forEach((doc) => printjson(doc));

// (d) students whose marks are at least 80
print('--- (d) students with marks >= 80 ---');
collegeDB.students.find({ marks: { $gte: 80 } }).forEach((doc) => printjson(doc));
