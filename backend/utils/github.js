// Validators for GitHub URLs (used in express-validator .custom()).
const PROFILE = /^https:\/\/(www\.)?github\.com\/[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})\/?$/;
const REPO = /^https:\/\/(www\.)?github\.com\/[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})\/[A-Za-z0-9._-]+?(\.git)?\/?$/;

exports.isGithubProfile = (v) => {
  if (!PROFILE.test(v)) throw new Error('GitHub profile link must look like https://github.com/username');
  return true;
};
exports.isGithubRepo = (v) => {
  if (!REPO.test(v)) throw new Error('GitHub repository link must look like https://github.com/owner/repo');
  return true;
};
