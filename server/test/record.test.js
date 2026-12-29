import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { Attendance } from '../src/attendance.model.js';
import { Mark } from '../src/mark.model.js';
import { Student } from '../src/student.model.js';
import { sample, startServer } from '../support/server.js';

let api, stop, student;

before(async () => {
  ({ api, stop } = await startServer('record'));
  student = String((await Student.create(sample))._id);
});
after(() => stop());

const mark = { subject: 'FSD', exam: 'PA1', score: 18, maxScore: 20 };
const addMark = (changes) => api('/marks', { method: 'POST', body: { ...mark, student, ...changes } });

test('validates marks', async () => {
  assert.equal((await addMark()).status, 201);
  assert.equal((await addMark()).status, 409);
  assert.equal((await addMark({ exam: 'PA2', score: 21 })).status, 400);
  assert.equal((await addMark({ student: 'f'.repeat(24) })).status, 404);
});

test('returns attendance and marks in the record', async () => {
  await Attendance.create([
    { student, date: '2026-12-01', status: 'present' },
    { student, date: '2026-12-02', status: 'present' },
    { student, date: '2026-12-03', status: 'absent' },
  ]);
  const { data } = await api(`/students/${student}/record`);
  assert.deepEqual(data.attendance, { total: 3, present: 2, percentage: 67 });
  assert.equal(data.marks[0].score, 18);

  assert.equal((await api(`/marks/${data.marks[0]._id}`, { method: 'DELETE' })).status, 200);
  assert.equal((await api(`/students/${student}/record`)).data.marks.length, 0);
});

test('deleting a student removes their attendance and marks', async () => {
  await addMark();
  await api(`/students/${student}`, { method: 'DELETE' });
  assert.equal(await Attendance.countDocuments(), 0);
  assert.equal(await Mark.countDocuments(), 0);
});
