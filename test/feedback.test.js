const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = require('../backend/server');
const Feedback = require('../backend/models/Feedback');

let mongo;

before(async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
});

after(async () => {
    await mongoose.disconnect();
    await mongo.stop();
});

beforeEach(async () => {
    await Feedback.deleteMany({});
});

const valid = {
    studentName: 'Asha',
    courseName: 'Full Stack',
    message: 'Clear explanations',
    rating: 4
};

test('POST creates feedback with Pending status', async () => {
    const res = await request(app).post('/api/feedback').send(valid);
    assert.equal(res.status, 201);
    assert.equal(res.body.feedback.status, 'Pending');
    assert.equal(await Feedback.countDocuments(), 1);
});

test('POST rejects missing fields', async () => {
    const { message, ...rest } = valid;
    const res = await request(app).post('/api/feedback').send(rest);
    assert.equal(res.status, 400);
});

test('POST rejects ratings outside 1-5 and non-numbers', async () => {
    for (const rating of [0, 6, '4']) {
        const res = await request(app).post('/api/feedback').send({ ...valid, rating });
        assert.equal(res.status, 400, `rating ${JSON.stringify(rating)}`);
    }
});

test('GET paginates newest first', async () => {
    for (let i = 1; i <= 7; i++) {
        await Feedback.create({ ...valid, message: `m${i}` });
    }
    const res = await request(app).get('/api/feedback?page=2&limit=5');
    assert.equal(res.status, 200);
    assert.equal(res.body.totalRecords, 7);
    assert.equal(res.body.totalPages, 2);
    assert.deepEqual(res.body.feedback.map(f => f.message), ['m2', 'm1']);
});

test('GET rejects invalid page or limit', async () => {
    for (const q of ['page=-1', 'limit=-3', 'limit=500']) {
        const res = await request(app).get(`/api/feedback?${q}`);
        assert.equal(res.status, 400, q);
    }
});

test('PATCH updates status', async () => {
    const doc = await Feedback.create(valid);
    const res = await request(app).patch(`/api/feedback/${doc.id}`).send({ status: 'Reviewed' });
    assert.equal(res.status, 200);
    assert.equal(res.body.feedback.status, 'Reviewed');
});

test('PATCH validates status and id', async () => {
    const doc = await Feedback.create(valid);
    assert.equal((await request(app).patch(`/api/feedback/${doc.id}`).send({})).status, 400);
    assert.equal((await request(app).patch(`/api/feedback/${doc.id}`).send({ status: 'Done' })).status, 400);
    assert.equal((await request(app).patch('/api/feedback/not-an-id').send({ status: 'Reviewed' })).status, 400);
    const missing = new mongoose.Types.ObjectId();
    assert.equal((await request(app).patch(`/api/feedback/${missing}`).send({ status: 'Reviewed' })).status, 404);
});
