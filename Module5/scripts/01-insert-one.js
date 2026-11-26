// Module 5 - Q1: insert a single student document into the `students` collection
// Run with: mongosh collegeDB scripts/01-insert-one.js

const collegeDB = db.getSiblingDB('collegeDB');

collegeDB.students.insertOne({
  _id: 'S100',
  name: 'Soumajit Roy',
  rollNo: '24BTLCN008',
  course: 'B.Tech CSE',
  year: 4,
  marks: 88
});

print('--- students collection after insertOne ---');
collegeDB.students.find().forEach((doc) => printjson(doc));
