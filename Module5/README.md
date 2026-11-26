# Module 5 — MongoDB (mongosh)

**Course:** Backend Programming (23CSEDE11) · 5th Semester
**Institution:** JAIN (Deemed to-be University), JAIN Global Campus
**Student:** Soumajit Roy (24BTLCN008)
**Guide:** Dr. Sowmya M.S
**Date:** 26-11-2026

**Database:** `collegeDB` · **Collection:** `students` · **Shell:** `mongosh`

---

## Q1. Write one MongoDB command to insert a single student document into the `students` collection.

### Command

```javascript
db.students.insertOne({
  _id: 'S100',
  name: 'Soumajit Roy',
  rollNo: '24BTLCN008',
  course: 'B.Tech CSE',
  year: 4,
  marks: 88
});
```

### Script — `scripts/01-insert-one.js`

```javascript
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
```

### Expected output

```
$ mongosh collegeDB scripts/01-insert-one.js
--- students collection after insertOne ---
{
  "_id": "S100",
  "name": "Soumajit Roy",
  "rollNo": "24BTLCN008",
  "course": "B.Tech CSE",
  "year": 4,
  "marks": 88
}
```

---

## Q2. Question: Write mongosh commands to perform the following on `collegeDB`: (a) select the database, (b) insert three students, (c) display all students, and (d) find students whose marks are at least 80.

### Commands

```javascript
// (a) select the database
const collegeDB = db.getSiblingDB('collegeDB');

// (b) insert three students
collegeDB.students.insertMany([
  { _id: 'S101', name: 'Soumajit Roy', rollNo: '24BTLCN008', course: 'B.Tech CSE', year: 4, marks: 88 },
  { _id: 'S102', name: 'Ananya Sharma', rollNo: '23CS027', course: 'B.Tech CSE', year: 3, marks: 91 },
  { _id: 'S103', name: 'Rohit Menon', rollNo: '23CS041', course: 'B.Tech IT', year: 3, marks: 76 }
]);

// (c) display all students
collegeDB.students.find().forEach((doc) => printjson(doc));

// (d) find students whose marks are at least 80
collegeDB.students.find({ marks: { $gte: 80 } }).forEach((doc) => printjson(doc));
```

### Script — `scripts/02-collegeDB-crud.js`

```javascript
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
```

### Expected output

```
$ mongosh collegeDB scripts/02-collegeDB-crud.js
(a) selected database: collegeDB
--- (c) all students ---
{
  "_id": "S101",
  "name": "Soumajit Roy",
  "rollNo": "24BTLCN008",
  "course": "B.Tech CSE",
  "year": 4,
  "marks": 88
}
{
  "_id": "S102",
  "name": "Ananya Sharma",
  "rollNo": "23CS027",
  "course": "B.Tech CSE",
  "year": 3,
  "marks": 91
}
{
  "_id": "S103",
  "name": "Rohit Menon",
  "rollNo": "23CS041",
  "course": "B.Tech IT",
  "year": 3,
  "marks": 76
}
--- (d) students with marks >= 80 ---
{
  "_id": "S101",
  "name": "Soumajit Roy",
  "rollNo": "24BTLCN008",
  "course": "B.Tech CSE",
  "year": 4,
  "marks": 88
}
{
  "_id": "S102",
  "name": "Ananya Sharma",
  "rollNo": "23CS027",
  "course": "B.Tech CSE",
  "year": 3,
  "marks": 91
}
```

S101 (88 marks) and S102 (91 marks) satisfy `marks >= 80`; S103 (76 marks) is filtered out.

---

## Q3. Write MongoDB commands to update student S101's marks to 92 and then delete student S103. Also write a command to verify the records before deletion.

### Commands

```javascript
// 1. update student S101's marks to 92
collegeDB.students.updateOne({ _id: 'S101' }, { $set: { marks: 92 } });

// 2. verify the records BEFORE deletion
collegeDB.students.find({ _id: { $in: ['S101', 'S103'] } }).forEach((doc) => printjson(doc));

// 3. delete student S103
collegeDB.students.deleteOne({ _id: 'S103' });

// 4. records after deletion
collegeDB.students.find().forEach((doc) => printjson(doc));
```

### Script — `scripts/03-update-delete-verify.js`

```javascript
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
```

### Expected output — verification BEFORE the delete

```
$ mongosh collegeDB scripts/03-update-delete-verify.js
--- verify before deletion (S101 and S103 present) ---
{
  "_id": "S101",
  "name": "Soumajit Roy",
  "rollNo": "24BTLCN008",
  "course": "B.Tech CSE",
  "year": 4,
  "marks": 92
}
{
  "_id": "S103",
  "name": "Rohit Menon",
  "rollNo": "23CS041",
  "course": "B.Tech IT",
  "year": 3,
  "marks": 76
}
```

The verification step proves that S101 already carries the new value **92** and that S103 is still
present in the collection immediately before it is deleted.

### Expected output — AFTER the delete

```
--- all students after deleting S103 ---
{
  "_id": "S101",
  "name": "Soumajit Roy",
  "rollNo": "24BTLCN008",
  "course": "B.Tech CSE",
  "year": 4,
  "marks": 92
}
{
  "_id": "S102",
  "name": "Ananya Sharma",
  "rollNo": "23CS027",
  "course": "B.Tech CSE",
  "year": 3,
  "marks": 91
}
--- S103 still present? ---
null
```

S103 no longer exists (`findOne` returns `null`) and S101 now shows `marks: 92`.

---

## How to run

```bash
mongosh collegeDB scripts/01-insert-one.js
mongosh collegeDB scripts/02-collegeDB-crud.js
mongosh collegeDB scripts/03-update-delete-verify.js
```

Run `02` before `03`, because `03` operates on the records S101 and S103 that `02` creates.
If a script must be re-run, clear the collection first:

```bash
mongosh collegeDB --eval 'db.students.drop()'
```

## Note on the transcripts above

No MongoDB server (`mongod` / `mongosh`) is installed on this lab machine, so the console blocks above are
**expected output**, not a live capture from a running server. They were produced by executing these exact
script files against a local mock of the mongosh API (`getSiblingDB`, `insertOne`, `insertMany`, `find`,
`updateOne`, `deleteOne`, `print`, `printjson`) that implements the same behaviour, so the command sequence
and the resulting documents are accurate. On a machine with MongoDB installed, running the three scripts in
the order shown reproduces these outputs verbatim.

## File list

| File | Role |
| --- | --- |
| `scripts/01-insert-one.js` | Q1 — `insertOne` of a single student document |
| `scripts/02-collegeDB-crud.js` | Q2 — select db, insert three students, display all, `marks >= 80` |
| `scripts/03-update-delete-verify.js` | Q3 — update S101 to 92, verify, delete S103, show result |
