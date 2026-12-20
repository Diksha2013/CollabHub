const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const send = (res, status, user) => {
  const safe = user.toObject();
  delete safe.password;
  res.status(status).json({ success: true, token: signToken(user._id), user: safe });
};

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role, company, college, githubLink } = req.body;
  if (await User.findOne({ email })) throw new ApiError(409, 'Email is already registered');
  const user = await User.create({ name, email, password, role, company, college, githubLink });
  send(res, 201, user);
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.matchPassword(password))) throw new ApiError(401, 'Invalid email or password');
  send(res, 200, user);
});

exports.me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const allowed = ['name', 'bio', 'skills', 'company', 'college', 'githubLink'];
  allowed.forEach((k) => { if (req.body[k] !== undefined) req.user[k] = req.body[k]; });
  await req.user.save();
  res.json({ success: true, user: req.user });
});
