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

test('list sorts by allowed fields and orders, ignoring invalid values', async () => {
  const api = request(app);
  const applications = [
    { company: 'SortCase Zeta', role: 'SortCase Junior', appliedDate: '2026-12-03' },
    { company: 'SortCase Alpha', role: 'SortCase Senior', appliedDate: '2026-12-01' },
    { company: 'SortCase Mid', role: 'SortCase Midlevel', appliedDate: '2026-12-02' },
  ];
  for (const application of applications) {
    await api.post('/api/applications').send(application).expect(201);
  }

  const companies = (response) => response.body.map(({ company }) => company);
  const roles = (response) => response.body.map(({ role }) => role);
  const dates = (response) => response.body.map(({ appliedDate }) => appliedDate);

  assert.deepEqual(companies(await api.get('/api/applications?q=SortCase')), [
    'SortCase Zeta',
    'SortCase Mid',
    'SortCase Alpha',
  ]);
  assert.deepEqual(companies(await api.get('/api/applications?q=SortCase&sort=company&order=asc')), [
    'SortCase Alpha',
    'SortCase Mid',
    'SortCase Zeta',
  ]);
  assert.deepEqual(companies(await api.get('/api/applications?q=SortCase&sort=company&order=desc')), [
    'SortCase Zeta',
    'SortCase Mid',
    'SortCase Alpha',
  ]);
  assert.deepEqual(roles(await api.get('/api/applications?q=SortCase&sort=role&order=asc')), [
    'SortCase Junior',
    'SortCase Midlevel',
    'SortCase Senior',
  ]);
  assert.deepEqual(roles(await api.get('/api/applications?q=SortCase&sort=role&order=desc')), [
    'SortCase Senior',
    'SortCase Midlevel',
    'SortCase Junior',
  ]);
  assert.deepEqual(dates(await api.get('/api/applications?q=SortCase&sort=appliedDate&order=asc')), [
    '2026-12-01T00:00:00.000Z',
    '2026-12-02T00:00:00.000Z',
    '2026-12-03T00:00:00.000Z',
  ]);
  assert.deepEqual(dates(await api.get('/api/applications?q=SortCase&sort=appliedDate&order=desc')), [
    '2026-12-03T00:00:00.000Z',
    '2026-12-02T00:00:00.000Z',
    '2026-12-01T00:00:00.000Z',
  ]);
  assert.deepEqual(companies(await api.get('/api/applications?q=SortCase&sort=invalid&order=asc')), [
    'SortCase Alpha',
    'SortCase Mid',
    'SortCase Zeta',
  ]);
  assert.deepEqual(companies(await api.get('/api/applications?q=SortCase&sort=company&order=invalid')), [
    'SortCase Zeta',
    'SortCase Mid',
    'SortCase Alpha',
  ]);
});