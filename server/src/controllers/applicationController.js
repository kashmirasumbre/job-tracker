import Application, { TRANSITIONS } from '../models/Application.js';

const FIELDS = ['company', 'role', 'appliedDate', 'nextActionDate', 'notes'];
const pick = (body = {}) =>
  Object.fromEntries(FIELDS.filter((f) => f in body).map((f) => [f, body[f]]));
const fail = (status, message) => Object.assign(new Error(message), { status });
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function findOrFail(id) {
  const doc = await Application.findById(id);
  if (!doc) throw fail(404, 'Application not found');
  return doc;
}

export async function list(req, res) {
  const { status, q, sort, order } = req.query;
  const filter = {};
  if (typeof status === 'string' && status) filter.status = status;
  if (typeof q === 'string' && q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ company: rx }, { role: rx }];
  }
  const sortField = ['company', 'role', 'appliedDate'].includes(sort)
    ? sort
    : 'appliedDate';
  const sortDirection = order === 'asc' ? 1 : -1;
  res.json(await Application.find(filter).sort({ [sortField]: sortDirection }));
}

export async function stats(req, res) {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const [groups, overdue] = await Promise.all([
    Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Application.countDocuments({
      nextActionDate: { $lt: today },
      status: { $nin: ['Offer', 'Rejected'] },
    }),
  ]);
  res.json({ byStatus: Object.fromEntries(groups.map((g) => [g._id, g.count])), overdue });
}

export async function getOne(req, res) {
  res.json(await findOrFail(req.params.id));
}

export async function create(req, res) {
  res.status(201).json(await Application.create(pick(req.body)));
}

export async function update(req, res) {
  const doc = await findOrFail(req.params.id);
  const next = req.body?.status;
  if (next && next !== doc.status) {
    if (!TRANSITIONS[doc.status].includes(next)) {
      throw fail(400, `Cannot move from ${doc.status} to ${next}`);
    }
    doc.status = next;
  }
  doc.set(pick(req.body));
  res.json(await doc.save());
}

export async function remove(req, res) {
  const doc = await findOrFail(req.params.id);
  await doc.deleteOne();
  res.status(204).end();
}