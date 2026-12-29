import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { Student } from '../src/student.model.js';
import { sample, startServer } from '../support/server.js';

let api, login, stop;

before(async () => ({ api, login, stop } = await startServer('students')));
beforeEach(() => Student.deleteMany({}));
after(() => stop());

test('rejects a wrong password and a missing token', async () => {
  const wrong = await login('admin', 'nope');
  assert.equal(wrong.status, 401);
  assert.equal((await api('/students', { token: null })).status, 401);
});

test('creates, reads, updates and deletes a student', async () => {
  const created = await api('/students', { method: 'POST', body: sample });
  assert.equal(created.status, 201);
  assert.equal(created.data.rollNo, 'CSE101');

  const url = `/students/${created.data._id}`;
  const updated = await api(url, { method: 'PUT', body: { ...sample, cgpa: null, semester: 4 } });
  assert.equal(updated.data.semester, 4);
  assert.equal(updated.data.cgpa, null);

  assert.equal((await api(url, { method: 'DELETE' })).status, 200);
  assert.equal((await api(url)).status, 404);
});

test('rejects invalid data and duplicate roll numbers', async () => {
  assert.equal((await api('/students', { method: 'POST', body: { ...sample, semester: 9 } })).status, 400);
  assert.equal((await api('/students', { method: 'POST', body: sample })).status, 201);
  assert.equal((await api('/students', { method: 'POST', body: sample })).status, 409);
  assert.equal((await api('/students/not-an-id')).status, 400);
});

test('searches, filters and paginates', async () => {
  const many = Array.from({ length: 12 }, (_, i) => ({
    ...sample, rollNo: `R${100 + i}`, name: `Student ${i}`, branch: i < 3 ? 'IT' : 'CSE',
  }));
  await Student.create(many);

  const second = (await api('/students?page=2')).data;
  assert.equal(second.total, 12);
  assert.equal(second.students.length, 2);
  assert.equal((await api('/students?branch=IT')).data.total, 3);
  assert.equal((await api('/students?semester=3')).data.total, 12);
  assert.equal((await api('/students?semester=4')).data.total, 0);
  assert.equal((await api('/students?search=r105')).data.total, 1);
  // Regex characters are treated as plain text
  assert.equal((await api('/students?search=.*')).data.total, 0);
});

test('reports count and average CGPA per branch', async () => {
  await Student.create([sample, { ...sample, rollNo: 'cse102', cgpa: 7.5 }]);
  assert.deepEqual((await api('/students/stats')).data, [{ branch: 'CSE', count: 2, averageCgpa: 8 }]);
});

test('exports the filtered students as CSV', async () => {
  await Student.create([sample, { ...sample, rollNo: 'it1', branch: 'IT' }]);
  const { data, headers } = await api('/students/export?branch=IT');
  assert.match(headers.get('content-type'), /text\/csv/);
  assert.equal(data.trim().split('\r\n').length, 2);
  assert.match(data, /"IT1"/);
});

test('sorts by name or by highest CGPA', async () => {
  await Student.create([
    { ...sample, rollNo: 'a1', name: 'Zoya', cgpa: 9 },
    { ...sample, rollNo: 'a2', name: 'Amit', cgpa: 7 },
  ]);
  const names = async (sort) => (await api(`/students?sort=${sort}`)).data.students.map((s) => s.name);
  assert.deepEqual(await names('name'), ['Amit', 'Zoya']);
  assert.deepEqual(await names('cgpa'), ['Zoya', 'Amit']);
  assert.deepEqual(await names('constructor'), ['Zoya', 'Amit']);
});
