const User = require('../models/User');
const Project = require('../models/Project');
const Internship = require('../models/Internship');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/users/:id  -> public profile + project history (any logged-in user).
// Students: projects they own/are part of, split into "working on" (open / in-progress)
// and "worked on" (completed). Recruiters: internships they have posted.
exports.getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('name role bio skills college company githubLink createdAt');
  if (!user) throw new ApiError(404, 'User not found');

  const profile = { user, currentProjects: [], pastProjects: [], internships: [] };

  if (user.role === 'student') {
    const projects = await Project.find({ members: user._id })
      .select('title description skills status githubRepo owner members createdAt updatedAt')
      .sort({ updatedAt: -1 }).lean();
    const shape = (p) => ({
      _id: p._id, title: p.title, description: p.description, skills: p.skills, status: p.status, githubRepo: p.githubRepo,
      teamSize: p.members.length,
      role: String(p.owner) === String(user._id) ? 'Owner' : 'Member',
    });
    profile.currentProjects = projects.filter((p) => p.status !== 'completed').map(shape);
    profile.pastProjects = projects.filter((p) => p.status === 'completed').map(shape);
  } else {
    profile.internships = await Internship.find({ recruiter: user._id })
      .select('title company status openings location').sort({ createdAt: -1 });
  }
  res.json({ success: true, ...profile });
});
