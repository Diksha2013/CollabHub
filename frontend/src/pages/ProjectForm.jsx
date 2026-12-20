import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { errorMessage } from '../api/client';
import { Alert, parseSkills } from '../components/Ui';

const blank = { title: '', description: '', skills: '', maxMembers: 5, status: 'open', githubRepo: '' };

export default function ProjectForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => {
    if (!id) return;
    api.get(`/projects/${id}`).then(({ data }) => {
      const p = data.project;
      setForm({ title: p.title, description: p.description, skills: p.skills.join(', '), maxMembers: p.maxMembers, status: p.status, githubRepo: p.githubRepo || '' });
    }).catch((e) => setError(errorMessage(e)));
  }, [id]);

  const submit = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    const payload = { ...form, skills: parseSkills(form.skills), maxMembers: Number(form.maxMembers) };
    try {
      const { data } = id ? await api.put(`/projects/${id}`, payload) : await api.post('/projects', payload);
      navigate(`/projects/${data.project._id}`);
    } catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  };

  return (
    <form className="card form narrow" onSubmit={submit}>
      <h2>{id ? 'Edit project' : 'New project'}</h2>
      <Alert error={error} />
      <label>Title<input required maxLength={120} value={form.title} onChange={set('title')} /></label>
      <label>Description<textarea required rows={6} maxLength={3000} value={form.description} onChange={set('description')} /></label>
      <label>Skills (comma separated)<input placeholder="React, Node.js, UI design" value={form.skills} onChange={set('skills')} /></label>
      <label>GitHub repository link
        <input type="url" required placeholder="https://github.com/your-username/your-repo" value={form.githubRepo} onChange={set('githubRepo')} />
        <span className="muted small">Accepted teammates will be invited as collaborators on this repository.</span>
      </label>
      <label>Max team size<input type="number" min={1} max={50} value={form.maxMembers} onChange={set('maxMembers')} /></label>
      {id && (
        <label>Status
          <select value={form.status} onChange={set('status')}>
            <option value="open">Open</option><option value="in-progress">In progress</option><option value="completed">Completed</option>
          </select>
        </label>
      )}
      <button className="btn" disabled={busy}>{busy ? 'Saving…' : id ? 'Save changes' : 'Create project'}</button>
    </form>
  );
}
