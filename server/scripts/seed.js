// Adds sample students, attendance, marks and a notice to an empty database.
// Run with: npm run seed
import mongoose from 'mongoose';
import { Attendance } from '../src/attendance.model.js';
import { Mark } from '../src/mark.model.js';
import { Notice } from '../src/notice.model.js';
import { Student } from '../src/student.model.js';

const people = [
  ['CSE101', 'Aarav Sharma', 'CSE', 3, 8.6], ['CSE102', 'Priya Verma', 'CSE', 3, 9.1],
  ['CSE103', 'Rohan Mehta', 'CSE', 5, 7.8], ['IT201', 'Rahul Singh', 'IT', 5, 7.4],
  ['IT202', 'Diya Kapoor', 'IT', 3, 8.9], ['ECE301', 'Neha Gupta', 'ECE', 7, 8.2],
  ['ECE302', 'Vikram Rao', 'ECE', 5, 6.9], ['ME110', 'Kabir Khan', 'ME', 1, null],
];

try {
  if (!process.env.MONGO_URI) throw new Error('MONGO_URI is not set');
  await mongoose.connect(process.env.MONGO_URI);
  if (await Student.exists({})) throw new Error('The database already has students, so nothing was added');

  const students = await Student.create(people.map(([rollNo, name, branch, semester, cgpa]) => ({
    rollNo, name, branch, semester, cgpa, email: `${rollNo.toLowerCase()}@example.com`,
  })));
  const dates = ['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24'];
  await Attendance.create(students.flatMap((s, i) => dates.map((date, j) => ({
    student: s._id, date, status: (i + j) % 4 === 0 ? 'absent' : 'present',
  }))));
  await Mark.create(students.flatMap((s, i) => [
    { student: s._id, subject: 'FSD Workshop', exam: 'PA1', score: 13 + (i % 7), maxScore: 20 },
    { student: s._id, subject: 'Data Structures', exam: 'PA1', score: 12 + (i % 8), maxScore: 20 },
  ]));
  await Notice.create({ title: 'PA2 schedule', body: 'PA2 practical exams start on Monday. Bring your lab record.' });
  console.log(`Added ${students.length} sample students`);
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
