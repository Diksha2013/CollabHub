const Notification = require('../models/Notification');
const User = require('../models/User');

/**
 * Creates an in-app notification if the recipient has that category enabled.
 * categories: project | internship | application
 * If the user also enabled email notifications, an email is "sent" (logged);
 * plug in nodemailer/SendGrid here for real delivery.
 */
const notify = async (userId, category, message, link = '') => {
  const user = await User.findById(userId).select('settings email');
  if (!user) return null;
  const prefs = user.settings.notifications;
  if (prefs[category] === false) return null;
  const n = await Notification.create({ user: userId, category, message, link });
  if (prefs.email && process.env.NODE_ENV !== 'test') {
    console.log(`[email -> ${user.email}] ${message}`);
  }
  return n;
};

module.exports = notify;
