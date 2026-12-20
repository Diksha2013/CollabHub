const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role: { type: String, enum: ['student', 'recruiter'], default: 'student' },
    bio: { type: String, maxlength: 500, default: '' },
    skills: [{ type: String, trim: true }],
    company: { type: String, trim: true, default: '' }, // recruiters
    college: { type: String, trim: true, default: '' }, // students
    githubLink: { type: String, trim: true, default: '' }, // GitHub profile link, so project owners can add the user as a collaborator
    settings: {
      notifications: {
        email: { type: Boolean, default: true },
        project: { type: Boolean, default: true },
        internship: { type: Boolean, default: true },
        application: { type: Boolean, default: true },
      },
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = mongoose.model('User', userSchema);
