import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { Student } from '../src/student.model.js';
import { sample, startServer } from '../support/server.js';

let api, stop, student;
const date = '2026-12-01';

before(async () => {
  ({ api, stop } = await startServer('attendance'));
  student = String((await Student.create(sample))._id);
});
after(() => stop());

const save = (body) => api('/attendance', { method: 'PUT', body });
const register = async () => (await api(`/attendance?date=${date}&branch=CSE`)).data;

test('saves a register and lets it be corrected', async () => {
  assert.equal((await register())[0].status, null);
  assert.equal((await save({ date, records: [{ student, status: 'absent' }] })).status, 200);
  assert.equal((await register())[0].status, 'absent');
  await save({ date, records: [{ student, status: 'present' }] });
  assert.equal((await register())[0].status, 'present');
});

test('rejects bad dates, statuses, branches and students', async () => {
  const records = [{ student, status: 'present' }];
  assert.equal((await save({ date: '2026-02-30', records })).status, 400);
  assert.equal((await save({ date, records: [{ student, status: 'late' }] })).status, 400);
  assert.equal((await save({ date, records: [{ student: 'f'.repeat(24), status: 'present' }] })).status, 400);
  assert.equal((await save({ date, records: [{ student: 'bad', status: 'present' }] })).status, 400);
  assert.equal((await api(`/attendance?date=${date}&branch=XYZ`)).status, 400);
});
