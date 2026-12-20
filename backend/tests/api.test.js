process.env.JWT_SECRET = 'test_secret';
process.env.NODE_ENV = 'test';
const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');

let mongo;
beforeAll(async () => { mongo = await MongoMemoryServer.create(); await mongoose.connect(mongo.getUri()); });
afterAll(async () => { await mongoose.disconnect(); await mongo.stop(); });

const register = async (role, n) => {
  const res = await request(app).post('/api/auth/register')
    .send({ name: `${role} ${n}`, email: `${role}${n}@test.com`, password: 'secret123', role, company: 'Acme', githubLink: `https://github.com/${role}${n}` });
  return { token: res.body.token, user: res.body.user, res };
};
const auth = (t) => ({ Authorization: `Bearer ${t}` });

describe('Auth', () => {
  it('registers, rejects duplicates and bad input', async () => {
    const a = await register('student', 1);
    expect(a.res.status).toBe(201);
    expect(a.res.body.user.password).toBeUndefined();
    expect((await register('student', 1)).res.status).toBe(409);
    const bad = await request(app).post('/api/auth/register').send({ name: '', email: 'x', password: '1', role: 'admin' });
    expect(bad.status).toBe(400);
  });
  it('logs in and blocks wrong passwords / missing tokens', async () => {
    const ok = await request(app).post('/api/auth/login').send({ email: 'student1@test.com', password: 'secret123' });
    expect(ok.status).toBe(200);
    expect((await request(app).post('/api/auth/login').send({ email: 'student1@test.com', password: 'nope' })).status).toBe(401);
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
  });
});

describe('Project workflow', () => {
  it('create -> apply -> accept -> notifications -> member list', async () => {
    const owner = await register('student', 2);
    const joiner = await register('student', 3);
    const recruiter = await register('recruiter', 1);

    expect((await request(app).post('/api/projects').set(auth(recruiter.token)).send({ title: 'x', description: 'y' })).status).toBe(403);
    expect((await request(app).post('/api/projects').set(auth(owner.token)).send({ title: '' })).status).toBe(400);

    const created = await request(app).post('/api/projects').set(auth(owner.token))
      .send({ title: 'Chat App', description: 'Realtime chat', skills: ['React'], maxMembers: 2, githubRepo: 'https://github.com/owner/chat-app' });
    expect(created.status).toBe(201);
    const id = created.body.project._id;

    const applied = await request(app).post(`/api/projects/${id}/apply`).set(auth(joiner.token)).send({ message: 'Let me in' });
    expect(applied.status).toBe(201);
    expect((await request(app).post(`/api/projects/${id}/apply`).set(auth(joiner.token)).send({})).status).toBe(409);

    const ownerNotifs = await request(app).get('/api/notifications').set(auth(owner.token));
    expect(ownerNotifs.body.unread).toBeGreaterThan(0);

    // non-owner cannot decide
    expect((await request(app).patch(`/api/projects/applications/${applied.body.application._id}`)
      .set(auth(joiner.token)).send({ status: 'accepted' })).status).toBe(403);

    const decided = await request(app).patch(`/api/projects/applications/${applied.body.application._id}`)
      .set(auth(owner.token)).send({ status: 'accepted' });
    expect(decided.status).toBe(200);

    const detail = await request(app).get(`/api/projects/${id}`);
    expect(detail.body.project.members).toHaveLength(2);
    expect((await request(app).get('/api/projects?q=chat')).body.total).toBe(1);
  });
});

describe('Internship workflow + notification settings', () => {
  it('recruiter posts, student applies, recruiter rejects', async () => {
    const rec = await register('recruiter', 2);
    const stu = await register('student', 4);
    const post = await request(app).post('/api/internships').set(auth(rec.token))
      .send({ title: 'Dev Intern', description: 'Build stuff', skills: ['Node.js'] });
    expect(post.status).toBe(201);
    const id = post.body.internship._id;

    expect((await request(app).post('/api/internships').set(auth(stu.token)).send({ title: 'a', description: 'b' })).status).toBe(403);
    const apply = await request(app).post(`/api/internships/${id}/apply`).set(auth(stu.token)).send({ coverLetter: 'Hi' });
    expect(apply.status).toBe(201);

    const list = await request(app).get(`/api/internships/${id}/applications`).set(auth(rec.token));
    expect(list.body.applications).toHaveLength(1);
    const rej = await request(app).patch(`/api/internships/applications/${apply.body.application._id}`)
      .set(auth(rec.token)).send({ status: 'rejected' });
    expect(rej.body.application.status).toBe('rejected');
    expect((await request(app).get('/api/notifications').set(auth(stu.token))).body.notifications.length).toBeGreaterThan(0);
  });
  it('enforces number of openings and closes the internship when filled', async () => {
    const rec = await register('recruiter', 4);
    const s1 = await register('student', 6);
    const s2 = await register('student', 7);
    expect((await request(app).post('/api/internships').set(auth(rec.token))
      .send({ title: 'T', description: 'D', openings: 0 })).status).toBe(400);
    const post = await request(app).post('/api/internships').set(auth(rec.token))
      .send({ title: 'One seat', description: 'D', openings: 1 });
    expect(post.body.internship.openings).toBe(1);
    const id = post.body.internship._id;
    const a1 = await request(app).post(`/api/internships/${id}/apply`).set(auth(s1.token)).send({});
    const a2 = await request(app).post(`/api/internships/${id}/apply`).set(auth(s2.token)).send({});
    expect((await request(app).patch(`/api/internships/applications/${a1.body.application._id}`)
      .set(auth(rec.token)).send({ status: 'accepted' })).status).toBe(200);
    // second acceptance must fail, internship auto-closed
    expect((await request(app).patch(`/api/internships/applications/${a2.body.application._id}`)
      .set(auth(rec.token)).send({ status: 'accepted' })).status).toBe(400);
    const detail = await request(app).get(`/api/internships/${id}`);
    expect(detail.body.internship.status).toBe('closed');
    expect(detail.body.filled).toBe(1);
  });
  it('shows an applicant\'s project history to a recruiter', async () => {
    const rec = await register('recruiter', 5);
    const stu = await register('student', 8);
    const p = await request(app).post('/api/projects').set(auth(stu.token)).send({ title: 'Done', description: 'd', githubRepo: 'https://github.com/o/done' });
    await request(app).post('/api/projects').set(auth(stu.token)).send({ title: 'Ongoing', description: 'd', githubRepo: 'https://github.com/o/ongoing' });
    await request(app).put(`/api/projects/${p.body.project._id}`).set(auth(stu.token)).send({ status: 'completed' });
    const res = await request(app).get(`/api/users/${stu.user._id}`).set(auth(rec.token));
    expect(res.status).toBe(200);
    expect(res.body.pastProjects.map((x) => x.title)).toEqual(['Done']);
    expect(res.body.currentProjects.map((x) => x.title)).toEqual(['Ongoing']);
    expect(res.body.user.password).toBeUndefined();
    expect((await request(app).get(`/api/users/${stu.user._id}`)).status).toBe(401);
  });
  it('requires valid GitHub links for projects and applicants', async () => {
    const owner = await register('student', 9);
    const noGit = await request(app).post('/api/auth/register')
      .send({ name: 'No Git', email: 'nogit@test.com', password: 'secret123', role: 'student' });
    const base = { title: 'Repo test', description: 'd' };
    expect((await request(app).post('/api/projects').set(auth(owner.token)).send(base)).status).toBe(400);
    expect((await request(app).post('/api/projects').set(auth(owner.token)).send({ ...base, githubRepo: 'https://example.com/x/y' })).status).toBe(400);
    const ok = await request(app).post('/api/projects').set(auth(owner.token)).send({ ...base, githubRepo: 'https://github.com/o/repo' });
    expect(ok.status).toBe(201);
    // applicant without a GitHub profile link is blocked until they add one
    const blocked = await request(app).post(`/api/projects/${ok.body.project._id}/apply`).set(auth(noGit.body.token)).send({});
    expect(blocked.status).toBe(400);
    expect((await request(app).put('/api/auth/profile').set(auth(noGit.body.token)).send({ githubLink: 'not-a-link' })).status).toBe(400);
    await request(app).put('/api/auth/profile').set(auth(noGit.body.token)).send({ githubLink: 'https://github.com/nogit' });
    expect((await request(app).post(`/api/projects/${ok.body.project._id}/apply`).set(auth(noGit.body.token)).send({})).status).toBe(201);
  });
  it('respects disabled notification categories', async () => {
    const rec = await register('recruiter', 3);
    const stu = await register('student', 5);
    await request(app).put('/api/notifications/settings').set(auth(rec.token)).send({ application: false });
    const post = await request(app).post('/api/internships').set(auth(rec.token)).send({ title: 'T', description: 'D' });
    await request(app).post(`/api/internships/${post.body.internship._id}/apply`).set(auth(stu.token)).send({});
    expect((await request(app).get('/api/notifications').set(auth(rec.token))).body.notifications).toHaveLength(0);
  });
  it('returns 404 / 400 for unknown routes and bad ids', async () => {
    expect((await request(app).get('/api/nope')).status).toBe(404);
    expect((await request(app).get('/api/projects/123')).status).toBe(400);
  });
});
