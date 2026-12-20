const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 3000 },
    skills: [{ type: String, trim: true }],
    status: { type: String, enum: ['open', 'in-progress', 'completed'], default: 'open' },
    maxMembers: { type: Number, default: 5, min: 1, max: 50 },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // includes owner
    githubRepo: { type: String, default: '', trim: true }, // GitHub repo URL for this project's repository
  },
  { timestamps: true }
);

projectSchema.index({ title: 'text', description: 'text', skills: 'text' });

module.exports = mongoose.model('Project', projectSchema);
