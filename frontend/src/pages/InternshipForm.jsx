import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { errorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Alert, parseSkills } from '../components/Ui';

export default function InternshipForm() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', company: user.company || '', description: '', skills: '', location: 'Remote', stipend: 0, openings: 1, duration: '', deadline: '', status: 'open' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => {
    if (!id) return;
    api.get(`/internships/${id}`).then(({ data }) => {
      const i = data.internship;
      setForm({ title: i.title, company: i.company, description: i.description, skills: i.skills.join(', '), location: i.location, stipend: i.stipend, openings: i.openings || 1, duration: i.duration, deadline: i.deadline ? i.deadline.slice(0, 10) : '', status: i.status });
    }).catch((e) => setError(errorMessage(e)));
  }, [id]);

  const submit = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    const payload = { ...form, skills: parseSkills(form.skills), stipend: Number(form.stipend) || 0, openings: Number(form.openings), deadline: form.deadline || undefined };
    try {
      if (id) await api.put(`/internships/${id}`, payload); else await api.post('/internships', payload);
      navigate('/recruiter');
    } catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  };

  return (
    <form className="card form narrow" onSubmit={submit}>
      <h2>{id ? 'Edit internship' : 'Post an internship'}</h2>
      <Alert error={error} />
      <label>Title<input required value={form.title} onChange={set('title')} /></label>
      <label>Company<input required value={form.company} onChange={set('company')} /></label>
      <label>Description<textarea required rows={6} value={form.description} onChange={set('description')} /></label>
      <label>Skills (comma separated)<input value={form.skills} onChange={set('skills')} /></label>
      <label>Location<input value={form.location} onChange={set('location')} /></label>
      <label>Number of openings<input type="number" min={1} max={1000} required value={form.openings} onChange={set('openings')} /></label>
      <label>Stipend per month (₹)<input type="number" min={0} value={form.stipend} onChange={set('stipend')} /></label>
      <label>Duration<input placeholder="3 months" value={form.duration} onChange={set('duration')} /></label>
      <label>Application deadline<input type="date" value={form.deadline} onChange={set('deadline')} /></label>
      {id && <label>Status<select value={form.status} onChange={set('status')}><option value="open">Open</option><option value="closed">Closed</option></select></label>}
      <button className="btn" disabled={busy}>{busy ? 'Saving…' : id ? 'Save changes' : 'Publish internship'}</button>
    </form>
  );
}
