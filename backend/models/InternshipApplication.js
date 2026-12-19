const mongoose = require('mongoose');

const schema = new mongoose.Schema(
  {
    internship: { type: mongoose.Schema.Types.ObjectId, ref: 'Internship', required: true },
    applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    coverLetter: { type: String, trim: true, maxlength: 2000, default: '' },
    resumeLink: { type: String, trim: true, default: '' },
    status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
  },
  { timestamps: true }
);

schema.index({ internship: 1, applicant: 1 }, { unique: true });

module.exports = mongoose.model('InternshipApplication', schema);
