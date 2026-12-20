const Project = require('../models/Project');
const ProjectApplication = require('../models/ProjectApplication');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const notify = require('../utils/notify');
const escapeRegex = require('../utils/escapeRegex');

const populateProject = (q) =>
  q.populate('owner', 'name email college githubLink').populate('members', 'name email skills githubLink');

const getOwnedProject = async (id, userId) => {
  const project = await Project.findById(id);
  if (!project) throw new ApiError(404, 'Project not found');
  if (String(project.owner) !== String(userId)) throw new ApiError(403, 'Only the project owner can do this');
  return project;
};

// GET /api/projects?q=&skill=&status=&page=&limit=
exports.list = asyncHandler(async (req, res) => {
  const { q, skill, status } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 9, 50);
  const filter = {};
  if (q) filter.$text = { $search: q };
  if (skill) filter.skills = new RegExp(`^${escapeRegex(skill)}$`, 'i');
  if (status) filter.status = status;

  const [projects, total] = await Promise.all([
    populateProject(Project.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit)),
    Project.countDocuments(filter),
  ]);
  res.json({ success: true, projects, total, page, pages: Math.ceil(total / limit) });
});

exports.create = asyncHandler(async (req, res) => {
  const { title, description, skills, maxMembers, githubRepo } = req.body;
  const project = await Project.create({
    title, description, skills, maxMembers, githubRepo,
    owner: req.user._id,
    members: [req.user._id],
  });
  res.status(201).json({ success: true, project });
});

exports.getOne = asyncHandler(async (req, res) => {
  const project = await populateProject(Project.findById(req.params.id));
  if (!project) throw new ApiError(404, 'Project not found');
  let myApplication = null;
  if (req.user) myApplication = await ProjectApplication.findOne({ project: project._id, applicant: req.user._id });
  res.json({ success: true, project, myApplication });
});

exports.mine = asyncHandler(async (req, res) => {
  const projects = await populateProject(
    Project.find({ members: req.user._id }).sort({ createdAt: -1 })
  );
  res.json({ success: true, projects });
});

exports.update = asyncHandler(async (req, res) => {
  const project = await getOwnedProject(req.params.id, req.user._id);
  ['title', 'description', 'skills', 'status', 'maxMembers', 'githubRepo'].forEach((k) => {
    if (req.body[k] !== undefined) project[k] = req.body[k];
  });
  if (project.maxMembers < project.members.length) {
    throw new ApiError(400, 'maxMembers cannot be lower than the current team size');
  }
  await project.save();
  res.json({ success: true, project });
});

exports.remove = asyncHandler(async (req, res) => {
  const project = await getOwnedProject(req.params.id, req.user._id);
  await ProjectApplication.deleteMany({ project: project._id });
  await project.deleteOne();
  res.json({ success: true, message: 'Project deleted' });
});

// POST /api/projects/:id/apply
exports.apply = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) throw new ApiError(404, 'Project not found');
  if (project.status === 'completed') throw new ApiError(400, 'This project is completed');
  if (project.members.some((m) => String(m) === String(req.user._id))) {
    throw new ApiError(400, 'You are already a member of this project');
  }
  if (project.members.length >= project.maxMembers) throw new ApiError(400, 'This team is full');
  if (!req.user.githubLink) {
    throw new ApiError(400, 'Add your GitHub profile link to your profile before applying, so the owner can invite you as a collaborator');
  }

  const application = await ProjectApplication.create({
    project: project._id, applicant: req.user._id, message: req.body.message,
  });
  await notify(project.owner, 'application', `${req.user.name} applied to join "${project.title}"`, `/projects/${project._id}/manage`);
  res.status(201).json({ success: true, application });
});

// GET /api/projects/:id/applications (owner)
exports.applications = asyncHandler(async (req, res) => {
  const project = await getOwnedProject(req.params.id, req.user._id);
  await project.populate('members', 'name email githubLink');
  const applications = await ProjectApplication.find({ project: project._id })
    .populate('applicant', 'name email skills bio college githubLink').sort({ createdAt: -1 });
  res.json({ success: true, project, applications });
});

// PATCH /api/projects/applications/:appId  { status: accepted|rejected }
exports.decide = asyncHandler(async (req, res) => {
  const application = await ProjectApplication.findById(req.params.appId).populate('project');
  if (!application) throw new ApiError(404, 'Application not found');
  const project = application.project;
  if (String(project.owner) !== String(req.user._id)) throw new ApiError(403, 'Only the project owner can do this');
  if (application.status !== 'pending') throw new ApiError(400, `Application already ${application.status}`);

  if (req.body.status === 'accepted') {
    if (project.members.length >= project.maxMembers) throw new ApiError(400, 'Team is already full');
    project.members.push(application.applicant);
    await project.save();
  }
  application.status = req.body.status;
  await application.save();
  await notify(application.applicant, 'application',
    application.status === 'accepted'
      ? `Your application to "${project.title}" was accepted. Watch your GitHub invitations: the owner will add you as a collaborator.`
      : `Your application to "${project.title}" was ${application.status}`,
    `/projects/${project._id}`);
  res.json({ success: true, application });
});

// GET /api/projects/applications/mine
exports.myApplications = asyncHandler(async (req, res) => {
  const applications = await ProjectApplication.find({ applicant: req.user._id })
    .populate('project', 'title status').sort({ createdAt: -1 });
  res.json({ success: true, applications });
});

// DELETE /api/projects/:id/members/:userId  (owner removes member)
exports.removeMember = asyncHandler(async (req, res) => {
  const project = await getOwnedProject(req.params.id, req.user._id);
  if (String(req.params.userId) === String(project.owner)) throw new ApiError(400, 'The owner cannot be removed');
  const before = project.members.length;
  project.members = project.members.filter((m) => String(m) !== req.params.userId);
  if (project.members.length === before) throw new ApiError(404, 'User is not a member');
  await project.save();
  await notify(req.params.userId, 'project', `You were removed from "${project.title}"`, '/projects');
  res.json({ success: true, project });
});

// POST /api/projects/:id/leave
exports.leave = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) throw new ApiError(404, 'Project not found');
  if (String(project.owner) === String(req.user._id)) throw new ApiError(400, 'Owners cannot leave; delete the project instead');
  if (!project.members.some((m) => String(m) === String(req.user._id))) throw new ApiError(400, 'You are not a member');
  project.members = project.members.filter((m) => String(m) !== String(req.user._id));
  await project.save();
  await notify(project.owner, 'project', `${req.user.name} left "${project.title}"`, `/projects/${project._id}/manage`);
  res.json({ success: true, message: 'You left the project' });
});
