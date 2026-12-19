const Notification = require('../models/Notification');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(100);
  const unread = await Notification.countDocuments({ user: req.user._id, read: false });
  res.json({ success: true, notifications, unread });
});

exports.markRead = asyncHandler(async (req, res) => {
  const n = await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { read: true }, { new: true });
  if (!n) throw new ApiError(404, 'Notification not found');
  res.json({ success: true, notification: n });
});

exports.markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  res.json({ success: true });
});

exports.remove = asyncHandler(async (req, res) => {
  const n = await Notification.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!n) throw new ApiError(404, 'Notification not found');
  res.json({ success: true });
});

exports.getSettings = asyncHandler(async (req, res) => {
  res.json({ success: true, notifications: req.user.settings.notifications });
});

exports.updateSettings = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  ['email', 'project', 'internship', 'application'].forEach((k) => {
    if (typeof req.body[k] === 'boolean') user.settings.notifications[k] = req.body[k];
  });
  await user.save();
  res.json({ success: true, notifications: user.settings.notifications });
});
