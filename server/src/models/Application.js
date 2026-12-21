import mongoose from 'mongoose';

export const TRANSITIONS = {
  Applied: ['Assessment', 'Interview', 'Rejected'],
  Assessment: ['Interview', 'Rejected'],
  Interview: ['Offer', 'Rejected'],
  Offer: [],
  Rejected: [],
};

const schema = new mongoose.Schema(
  {
    company: { type: String, required: true, trim: true, maxlength: 100 },
    role: { type: String, required: true, trim: true, maxlength: 100 },
    appliedDate: { type: Date, required: true },
    nextActionDate: Date,
    status: { type: String, enum: Object.keys(TRANSITIONS), default: 'Applied' },
    notes: { type: String, maxlength: 1000 },
  },
  { timestamps: true }
);

export default mongoose.model('Application', schema);