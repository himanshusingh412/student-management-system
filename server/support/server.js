import mongoose from 'mongoose';
import { createApp } from '../src/app.js';

const MONGO_URL = process.env.TEST_MONGO_URL || 'mongodb://127.0.0.1:27017';
const config = { jwtSecret: 'test-secret', adminUsername: 'admin', adminPassword: 'test-password' };

// Each test file gets its own database because Node runs the files in parallel
export async function startServer(name) {
  await mongoose.connect(`${MONGO_URL}/sms_test_${name}`);
  await mongoose.connection.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
  const server = await new Promise((resolve) => {
    const listening = createApp(config).listen(0, () => resolve(listening));
  });
  const base = `http://127.0.0.1:${server.address().port}/api`;

  async function api(path, { method = 'GET', body, token = api.token } = {}) {
    const res = await fetch(base + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      body: body && JSON.stringify(body),
    });
    const text = await res.text();
    const isJson = res.headers.get('content-type')?.includes('json');
    return { status: res.status, headers: res.headers, data: isJson ? JSON.parse(text) : text };
  }

  async function login(username, password) {
    return api('/login', { method: 'POST', token: null, body: { username, password } });
  }

  api.token = (await login('admin', 'test-password')).data.token;

  async function stop() {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
    server.close();
  }

  return { api, login, stop };
}

export const sample = {
  rollNo: 'cse101', name: 'Aarav', email: 'aarav@example.com', branch: 'CSE', semester: 3, cgpa: 8.5,
};
