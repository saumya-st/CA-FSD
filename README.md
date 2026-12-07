# Student Feedback API

[![CI](https://github.com/saumya-st/CA-FSD/actions/workflows/ci.yml/badge.svg)](https://github.com/saumya-st/CA-FSD/actions/workflows/ci.yml)

A REST API for collecting course feedback from students and tracking whether staff have reviewed it. Built with Express 5 and Mongoose 9.

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/feedback` | Submit feedback. Body: `studentName`, `courseName`, `message`, `rating` (number, 1-5). Returns `201`. |
| `GET` | `/api/feedback?page=1&limit=5` | List feedback, newest first. `limit` is 1-100. Returns `feedback`, `currentPage`, `totalRecords`, `totalPages`. |
| `PATCH` | `/api/feedback/:id` | Set `status` to `Pending` or `Reviewed`. Returns `404` for an unknown id. |

Invalid input returns `400` with a `message`.

## Running locally

Needs Node.js 20+ and a MongoDB instance.

```bash
npm install
cp .env.example .env   # set MONGO_URI and PORT if the defaults don't fit
npm start              # or: npm run dev
```

## Tests

```bash
npm test
```

The tests use `node:test`, Supertest and an in-memory MongoDB, so no database setup is needed. They cover validation, pagination and status updates.

## Screenshots

| | |
| --- | --- |
| ![](screenshots/Screenshot%20(1281).png) | ![](screenshots/Screenshot%20(1284).png) |
| ![](screenshots/Screenshot%20(1285).png) | ![](screenshots/Screenshot%20(1288).png) |
