// Optional demo data: node utils/seed.js
require('dotenv').config();
const connectDB = require('../config/db');
const User = require('../models/User');
const Project = require('../models/Project');
const Internship = require('../models/Internship');

(async () => {
  await connectDB();
  await Promise.all([User.deleteMany({}), Project.deleteMany({}), Internship.deleteMany({})]);
  const student = await User.create({ name: 'Demo Student', email: 'student@demo.com', password: 'password123', role: 'student', skills: ['React', 'Node.js'], college: 'KBPCOES', githubLink: 'https://github.com/demo-student' });
  const recruiter = await User.create({ name: 'Demo Recruiter', email: 'recruiter@demo.com', password: 'password123', role: 'recruiter', company: 'Frigga Cloud' });
  await Project.create({ title: 'Campus Event Planner', description: 'A MERN app to plan and RSVP to campus events.', skills: ['React', 'MongoDB'], githubRepo: 'https://github.com/demo/campus-event-planner', owner: student._id, members: [student._id] });
  await Internship.create({ title: 'Software Developer Intern', company: 'Frigga Cloud', description: 'Build features across a MERN stack product.', skills: ['React', 'Node.js'], location: 'Remote', stipend: 15000, openings: 2, duration: '3 months', recruiter: recruiter._id });
  console.log('Seeded. student@demo.com / recruiter@demo.com, password: password123');
  process.exit(0);
})();
