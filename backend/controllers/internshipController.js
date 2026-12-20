const Internship = require('../models/Internship');
const InternshipApplication = require('../models/InternshipApplication');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const notify = require('../utils/notify');
const escapeRegex = require('../utils/escapeRegex');

const acceptedCount = (internshipId) => InternshipApplication.countDocuments({ internship: internshipId, status: 'accepted' });

const getOwned = async (id, userId) => {
  const internship = await Internship.findById(id);
  if (!internship) throw new ApiError(404, 'Internship not found');
  if (String(internship.recruiter) !== String(userId)) throw new ApiError(403, 'Only the posting recruiter can do this');
  return internship;
};

exports.list = asyncHandler(async (req, res) => {
  const { q, location, skill } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 9, 50);
  const filter = { status: 'open' };
  if (q) filter.$text = { $search: q };
  if (location) filter.location = new RegExp(escapeRegex(location), 'i');
  if (skill) {
   const cleanSkill = skill.trim();
   filter.skills = new RegExp(`^${escapeRegex(cleanSkill)}$`, 'i');
 }

  const [internships, total] = await Promise.all([
    Internship.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate('recruiter', 'name company'),
    Internship.countDocuments(filter),
  ]);
  res.json({ success: true, internships, total, page, pages: Math.ceil(total / limit) });
});

exports.create = asyncHandler(async (req, res) => {
  const body = { ...req.body, recruiter: req.user._id };
  if (!body.company) body.company = req.user.company;
  if (!body.company) throw new ApiError(400, 'Company name is required');
  const internship = await Internship.create(body);

  // Let students whose skills match know (respects their internship preference).
  if (internship.skills.length) {
    const matches = await User.find({ role: 'student', skills: { $in: internship.skills.map((s) => new RegExp(`^${escapeRegex(s)}$`, 'i')) } }).select('_id');
    await Promise.all(matches.map((u) =>
      notify(u._id, 'internship', `New internship matching your skills: "${internship.title}" at ${internship.company}`, `/internships/${internship._id}`)));
  }
  res.status(201).json({ success: true, internship });
});

exports.getOne = asyncHandler(async (req, res) => {
  const internship = await Internship.findById(req.params.id).populate('recruiter', 'name company');
  if (!internship) throw new ApiError(404, 'Internship not found');
  let myApplication = null;
  if (req.user) myApplication = await InternshipApplication.findOne({ internship: internship._id, applicant: req.user._id });
  const filled = await acceptedCount(internship._id);
  res.json({ success: true, internship, myApplication, filled });
});

exports.mine = asyncHandler(async (req, res) => {
  const internships = await Internship.find({ recruiter: req.user._id }).sort({ createdAt: -1 }).lean();
  const counts = await InternshipApplication.aggregate([
    { $match: { internship: { $in: internships.map((i) => i._id) } } },
    { $group: { _id: '$internship', n: { $sum: 1 }, accepted: { $sum: { $cond: [{ $eq: ['$status', 'accepted'] }, 1, 0] } } } },
  ]);
  const map = Object.fromEntries(counts.map((c) => [String(c._id), c]));
  internships.forEach((i) => {
    i.applicantCount = map[String(i._id)]?.n || 0;
    i.filled = map[String(i._id)]?.accepted || 0;
  });
  res.json({ success: true, internships });
});

exports.update = asyncHandler(async (req, res) => {
  const internship = await getOwned(req.params.id, req.user._id);
  ['title', 'company', 'description', 'skills', 'location', 'stipend', 'openings', 'duration', 'deadline', 'status'].forEach((k) => {
    if (req.body[k] !== undefined) internship[k] = req.body[k];
  });
  const filled = await acceptedCount(internship._id);
  if (internship.openings < filled) throw new ApiError(400, `Openings cannot be lower than the ${filled} candidate(s) already accepted`);
  await internship.save();
  res.json({ success: true, internship });
});

exports.remove = asyncHandler(async (req, res) => {
  const internship = await getOwned(req.params.id, req.user._id);
  await InternshipApplication.deleteMany({ internship: internship._id });
  await internship.deleteOne();
  res.json({ success: true, message: 'Internship deleted' });
});

exports.apply = asyncHandler(async (req, res) => {
  const internship = await Internship.findById(req.params.id);
  if (!internship) throw new ApiError(404, 'Internship not found');
  if (internship.status !== 'open') throw new ApiError(400, 'This internship is closed');
  if (internship.deadline && internship.deadline < new Date()) throw new ApiError(400, 'The application deadline has passed');
  if ((await acceptedCount(internship._id)) >= internship.openings) throw new ApiError(400, 'All openings for this internship are filled');

  const application = await InternshipApplication.create({
    internship: internship._id, applicant: req.user._id,
    coverLetter: req.body.coverLetter, resumeLink: req.body.resumeLink,
  });
  await notify(internship.recruiter, 'application', `${req.user.name} applied for "${internship.title}"`, `/recruiter/internships/${internship._id}`);
  res.status(201).json({ success: true, application });
});

exports.applications = asyncHandler(async (req, res) => {
  const internship = await getOwned(req.params.id, req.user._id);
  const applications = await InternshipApplication.find({ internship: internship._id })
    .populate('applicant', 'name email skills bio college githubLink').sort({ createdAt: -1 });
  res.json({ success: true, internship, applications });
});

exports.decide = asyncHandler(async (req, res) => {
  const application = await InternshipApplication.findById(req.params.appId).populate('internship');
  if (!application) throw new ApiError(404, 'Application not found');
  if (String(application.internship.recruiter) !== String(req.user._id)) throw new ApiError(403, 'Only the posting recruiter can do this');
  if (application.status !== 'pending') throw new ApiError(400, `Application already ${application.status}`);

  const internship = application.internship;
  if (req.body.status === 'accepted' && (await acceptedCount(internship._id)) >= internship.openings) {
    throw new ApiError(400, 'All openings are already filled');
  }

  application.status = req.body.status;
  await application.save();

  // Close the internship automatically once every opening is filled.
  if (req.body.status === 'accepted' && (await acceptedCount(internship._id)) >= internship.openings) {
    internship.status = 'closed';
    await internship.save();
  }
  await notify(application.applicant, 'application',
    `Your application for "${application.internship.title}" was ${application.status}`, '/my-applications');
  res.json({ success: true, application });
});

exports.myApplications = asyncHandler(async (req, res) => {
  const applications = await InternshipApplication.find({ applicant: req.user._id })
    .populate('internship', 'title company status').sort({ createdAt: -1 });
  res.json({ success: true, applications });
});
