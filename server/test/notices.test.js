import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { Student } from '../src/student.model.js';
import { sample, startServer } from '../support/server.js';

let api, stop, token;

before(async () => {
  let login;
  ({ api, login, stop } = await startServer('notices'));
  const student = await Student.create(sample);
  await api(`/students/${student.id}/password`, { method: 'PUT', body: { password: 'student-pass' } });
  token = (await login('CSE101', 'student-pass')).data.token;
});
after(() => stop());

test('admin manages notices and students only read them', async () => {
  const body = { title: 'Holiday', body: 'College is closed on Friday.' };
  assert.equal((await api('/notices', { method: 'POST', body, token })).status, 403);
  assert.equal((await api('/notices', { method: 'POST', body: { title: 'No text' } })).status, 400);
  const { data } = await api('/notices', { method: 'POST', body });
  assert.equal((await api('/notices', { token })).data[0].title, 'Holiday');
  assert.equal((await api(`/notices/${data._id}`, { method: 'DELETE', token })).status, 403);
  assert.equal((await api(`/notices/${data._id}`, { method: 'DELETE' })).status, 200);
  assert.equal((await api('/notices', { token: null })).status, 401);
});
