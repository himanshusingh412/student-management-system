# Student Management System

A MERN app for keeping student records. Covers FSD Workshop-I experiment 12 and the final MERN project (assignment 5).

- **Live link:** _not deployed yet_
- **Repository:** https://github.com/himanshusingh412/student-management-system

![Dashboard](docs/dashboard.png)

## Features

- Separate logins for the admin and for students, with a limit on failed attempts
- Add, edit and delete students
- Search, filter by branch or semester, sort, and export the list as CSV
- Daily attendance register for each branch
- Marks for PA1, PA2 and End Term
- A page for each student with attendance percentage and marks, ready to print
- Notices from the admin to all students
- Student count and average CGPA for each branch
- Students can only see their own record, and can change their password
- Dark mode and a layout that works on phones

| Student page | Attendance |
|---|---|
| ![Student page](docs/student.png) | ![Attendance](docs/attendance.png) |

## Technology

| Part | Used |
|---|---|
| Frontend | React, Vite |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Login | JSON Web Tokens |
| Deployment | Docker, Render, MongoDB Atlas |

## Run locally

Needs Node.js 22 or newer and MongoDB running on port 27017.

```bash
npm run install:all
cp server/.env.example server/.env   # then fill in JWT_SECRET and ADMIN_PASSWORD
npm run build
npm start
```

Open http://localhost:5001.

Log in with the admin username and password from `server/.env`. To start with sample data, run `npm run seed` while the database is empty.

Students log in with their roll number, after the admin sets a password on their page.

While changing the frontend, run `npm run dev --prefix server` and `npm run dev --prefix client` in two terminals and open http://localhost:5173.

## Run with Docker

```bash
docker-compose up --build
```

Open http://localhost:5001 and log in with `admin` / `admin123`. That login is only for local use.

## Tests

```bash
npm test
```

The tests use separate databases named `sms_test_*` and delete them afterwards.

## API

All routes except login and health need an `Authorization: Bearer <token>` header.

| Method | Endpoint | Who | Purpose |
|---|---|---|---|
| POST | `/api/login` | Everyone | Get a token |
| GET | `/api/health` | Everyone | Server and database status |
| GET | `/api/students?search=&branch=&semester=&sort=&page=` | Admin | List students, 10 per page |
| GET | `/api/students/stats` | Admin | Count and average CGPA by branch |
| GET | `/api/students/export` | Admin | Download the list as CSV |
| GET | `/api/students/:id` | Admin | Get one student |
| GET | `/api/students/:id/record` | Admin | Profile, attendance and marks |
| POST | `/api/students` | Admin | Add a student |
| PUT | `/api/students/:id` | Admin | Update a student |
| PUT | `/api/students/:id/password` | Admin | Set a student's password |
| DELETE | `/api/students/:id` | Admin | Delete a student and their records |
| GET | `/api/attendance?date=&branch=` | Admin | Read the register |
| PUT | `/api/attendance` | Admin | Save the register |
| POST | `/api/marks` | Admin | Add marks |
| DELETE | `/api/marks/:id` | Admin | Delete marks |
| GET | `/api/me` | Student | Own record |
| PUT | `/api/me/password` | Student | Change own password |
| GET | `/api/notices` | Admin, student | Read notices |
| POST | `/api/notices` | Admin | Post a notice |
| DELETE | `/api/notices/:id` | Admin | Delete a notice |

## Deploy

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/himanshusingh412/student-management-system)

1. Create a free cluster on MongoDB Atlas. Add a database user and copy the connection string. Put a database name such as `sms` before the `?`.
2. Under Network Access in Atlas, allow the outbound IP addresses that Render lists for the service.
3. Press the button above and enter `MONGO_URI`, `ADMIN_USERNAME` and a strong `ADMIN_PASSWORD`. Render creates `JWT_SECRET`.
4. Put the live link at the top of this file.
