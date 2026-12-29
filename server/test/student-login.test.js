import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { Student } from '../src/student.model.js';
import { sample, startServer } from '../support/server.js';

let api, login, stop, student, token;

before(async () => {
  ({ api, login, stop } = await startServer('student_login'));
  student = String((await Student.create(sample))._id);
  await api(`/students/${student}/password`, { method: 'PUT', body: { password: 'student-pass' } });
  token = (await login('cse101', 'student-pass')).data.token;
});
after(() => stop());

test('students can read their own record only', async () => {
  const me = await api('/me', { token });
  assert.equal(me.data.student.rollNo, 'CSE101');
  assert.equal(me.data.student.passwordHash, undefined);
  assert.equal((await api('/students', { token })).status, 403);
  assert.equal((await api(`/students/${student}`, { method: 'DELETE', token })).status, 403);
  assert.equal((await api('/attendance?date=2026-12-01&branch=CSE', { token })).status, 403);
});

test('rejects short, wrong and missing passwords', async () => {
  const short = await api(`/students/${student}/password`, { method: 'PUT', body: { password: 'short' } });
  assert.equal(short.status, 400);
  assert.equal((await login('CSE101', 'wrong-pass')).status, 401);
  await Student.create({ ...sample, rollNo: 'cse102' });
  assert.equal((await login('CSE102', undefined)).status, 401);
});
