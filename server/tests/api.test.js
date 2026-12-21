import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';

let mongo;
before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});
after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

test('create, validate and change status', async () => {
  const api = request(app);
  await api.post('/api/applications').send({}).expect(400);
  const { body } = await api
    .post('/api/applications')
    .send({ company: 'Acme', role: 'Developer', appliedDate: '2026-12-01' })
    .expect(201);
  assert.equal(body.status, 'Applied');
  const url = `/api/applications/${body._id}`;
  await api.patch(url).send({ status: 'Offer' }).expect(400);
  await api.patch(url).send({ status: 'Interview' }).expect(200);
  await api.delete(url).expect(204);
  await api.get(url).expect(404);
  await api.get('/api/applications/bad-id').expect(400);
});