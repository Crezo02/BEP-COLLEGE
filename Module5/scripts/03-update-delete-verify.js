// Module 5 - Q3: update S101 marks to 92, verify records, then delete S103
// Run with: mongosh collegeDB scripts/03-update-delete-verify.js

const collegeDB = db.getSiblingDB('collegeDB');

// 1. update student S101's marks to 92
collegeDB.students.updateOne({ _id: 'S101' }, { $set: { marks: 92 } });

// 2. verify the records BEFORE deletion
print('--- verify before deletion (S101 and S103 present) ---');
collegeDB.students.find({ _id: { $in: ['S101', 'S103'] } }).forEach((doc) => printjson(doc));

// 3. delete student S103
collegeDB.students.deleteOne({ _id: 'S103' });

// 4. records after deletion
print('--- all students after deleting S103 ---');
collegeDB.students.find().forEach((doc) => printjson(doc));

print('--- S103 still present? ---');
printjson(collegeDB.students.findOne({ _id: 'S103' }));
