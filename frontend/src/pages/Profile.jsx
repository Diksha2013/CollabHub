import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Alert, Empty, GithubLink, StatusPill, Tags, parseSkills, useFetch } from '../components/Ui';

function ProjectList({ title, projects, empty }) {
  return (
    <section>
      <h3>{title}</h3>
      {projects.length === 0 ? <p className="muted">{empty}</p> : (
        <div className="grid">
          {projects.map((p) => (
            <Link to={`/projects/${p._id}`} className="card item" key={p._id}>
              <div className="between"><h4 className="flush">{p.title}</h4><StatusPill status={p.status} /></div>
              <p className="muted small">{p.role} · team of {p.teamSize}</p>
              <p className="clamp">{p.description}</p>
              <Tags items={p.skills} />
              {p.githubRepo && <p className="muted small">{p.githubRepo.replace('https://github.com/', '')}</p>}
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

// /profile      -> your own profile (view first, "Edit profile" to change it)
// /profile/:id  -> anyone else's profile (read only), e.g. an applicant seen by a recruiter
export default function Profile() {
  const { id } = useParams();
  const { user: me, setUser } = useAuth();
  const targetId = id || me._id;
  const isOwn = String(targetId) === String(me._id);

  const { data, loading, error, reload } = useFetch(() => api.get(`/users/${targetId}`).then((r) => r.data), [targetId]);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(null);
  const [msg, setMsg] = useState({ error: '', success: '' });
  const [busy, setBusy] = useState(false);

  if (loading) return <p className="muted">Loading profile…</p>;
  if (error) return <Alert error={error} />;
  const p = data.user;

  const startEdit = () => {
    setForm({ name: p.name, bio: p.bio || '', skills: (p.skills || []).join(', '), company: p.company || '', college: p.college || '', githubLink: p.githubLink || '' });
    setMsg({ error: '', success: '' });
    setEditing(true);
  };

  const save = async (e) => {
    e.preventDefault(); setBusy(true); setMsg({ error: '', success: '' });
    try {
      const res = await api.put('/auth/profile', { ...form, skills: parseSkills(form.skills) });
      setUser(res.data.user);          // keep navbar name etc. in sync
      reload();
      setEditing(false);               // back to the profile view
      setMsg({ error: '', success: 'Profile updated' });
    } catch (err) { setMsg({ error: errorMessage(err), success: '' }); } finally { setBusy(false); }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="profile">
      <Alert error={msg.error} success={msg.success} />

      {editing ? (
        <form className="card form narrow" onSubmit={save}>
          <h2>Edit profile</h2>
          <label>Name<input required value={form.name} onChange={set('name')} /></label>
          <label>Bio<textarea rows={4} maxLength={500} value={form.bio} onChange={set('bio')} placeholder="What are you building or looking for?" /></label>
          <label>Skills (comma separated)<input value={form.skills} onChange={set('skills')} placeholder="React, Node.js, MongoDB" /></label>
          <label>GitHub profile link
            <input type="url" placeholder="https://github.com/your-username" value={form.githubLink} onChange={set('githubLink')} />
            <span className="muted small">Project owners use this to invite you as a collaborator.</span>
          </label>
          {p.role === 'recruiter'
            ? <label>Company<input value={form.company} onChange={set('company')} /></label>
            : <label>College<input value={form.college} onChange={set('college')} /></label>}
          <div className="row">
            <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
            <button type="button" className="btn ghost" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </form>
      ) : (
        <header className="card profile-head">
          <div className="avatar" aria-hidden="true">{p.name.charAt(0).toUpperCase()}</div>
          <div className="grow">
            <div className="between">
              <h2 className="flush">{p.name}</h2>
              {isOwn && <button className="btn ghost" onClick={startEdit}>Edit profile</button>}
            </div>
            <p className="muted">
              {p.role === 'recruiter' ? `Recruiter${p.company ? ` at ${p.company}` : ''}` : `Student${p.college ? ` at ${p.college}` : ''}`}
              {' · '}joined {new Date(p.createdAt).toLocaleDateString()}
            </p>
            <p>GitHub: {p.githubLink ? <GithubLink href={p.githubLink} /> : <span className="muted">{isOwn ? 'not added yet. Add it with Edit profile so owners can invite you.' : 'not added'}</span>}</p>
            {p.bio ? <p className="pre">{p.bio}</p> : isOwn && <p className="muted">Add a short bio so teams and recruiters know who you are.</p>}
            {p.skills?.length > 0 ? <Tags items={p.skills} /> : isOwn && <p className="muted small">No skills added yet.</p>}
          </div>
        </header>
      )}

      {p.role === 'student' ? (
        <>
          <ProjectList title="Currently working on" projects={data.currentProjects}
            empty={isOwn ? 'You are not on an active project. Join or start one.' : 'No active projects.'} />
          <ProjectList title="Worked on" projects={data.pastProjects}
            empty="No completed projects yet." />
        </>
      ) : (
        <section>
          <h3>Internships posted</h3>
          {data.internships.length === 0 ? <Empty title="Nothing posted yet" hint="Published internships will be listed here." /> : data.internships.map((i) => (
            <Link to={`/internships/${i._id}`} className="card item between" key={i._id}>
              <div><b>{i.title}</b><p className="muted small">{i.location} · {i.openings} opening{i.openings === 1 ? '' : 's'}</p></div>
              <StatusPill status={i.status} />
            </Link>
          ))}
        </section>
      )}
    </div>
  );
}
