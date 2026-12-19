const mongoose = require('mongoose');

const internshipSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    company: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true, maxlength: 3000 },
    skills: [{ type: String, trim: true }],
    location: { type: String, trim: true, default: 'Remote' },
    stipend: { type: Number, min: 0, default: 0 },
    openings: { type: Number, min: 1, default: 1 }, // number of vacancies
    duration: { type: String, trim: true, default: '' },
    deadline: { type: Date },
    status: { type: String, enum: ['open', 'closed'], default: 'open' },
    recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

internshipSchema.index({ title: 'text', description: 'text', company: 'text', skills: 'text' });

module.exports = mongoose.model('Internship', internshipSchema);
