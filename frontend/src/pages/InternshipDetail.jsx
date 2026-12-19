import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Alert, StatusPill, Tags, useFetch } from '../components/Ui';

export default function InternshipDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch(() => api.get(`/internships/${id}`).then((r) => r.data), [id, user?._id]);
  const [form, setForm] = useState({ coverLetter: '', resumeLink: '' });
  const [msg, setMsg] = useState({ error: '', success: '' });

  if (loading) return <p className="muted">Loading…</p>;
  if (error) return <Alert error={error} />;
  const { internship: i, myApplication, filled } = data;

  const apply = async (e) => {
    e.preventDefault(); setMsg({ error: '', success: '' });
    try { await api.post(`/internships/${id}/apply`, form); setMsg({ error: '', success: 'Application sent' }); reload(); }
    catch (err) { setMsg({ error: errorMessage(err), success: '' }); }
  };

  return (
    <article className="card detail">
      <div className="between"><h2>{i.title}</h2><StatusPill status={i.status} /></div>
      <p className="muted">{i.company} · {i.location}{i.duration && ` · ${i.duration}`}</p>
      <p><b>{i.openings} opening{i.openings === 1 ? '' : 's'}</b> ({filled} filled) · {i.stipend ? `₹${i.stipend.toLocaleString('en-IN')}/month` : 'Unpaid'}{i.deadline && ` · apply by ${new Date(i.deadline).toLocaleDateString()}`}</p>
      <p className="pre">{i.description}</p>
      <h4>Skills</h4><Tags items={i.skills} />
      <Alert error={msg.error} success={msg.success} />
      {!user && <p className="muted"><Link to="/login">Log in</Link> as a student to apply.</p>}
      {user?.role === 'student' && (myApplication
        ? <p>Your application is <StatusPill status={myApplication.status} />.</p>
        : i.status !== 'open' ? <p className="muted">Applications are closed.</p>
        : (
          <form className="form" onSubmit={apply}>
            <label>Cover letter<textarea rows={4} maxLength={2000} value={form.coverLetter} onChange={(e) => setForm({ ...form, coverLetter: e.target.value })} /></label>
            <label>Resume link<input type="url" placeholder="https://drive.google.com/…" value={form.resumeLink} onChange={(e) => setForm({ ...form, resumeLink: e.target.value })} /></label>
            <button className="btn">Apply now</button>
          </form>
        ))}
    </article>
  );
}
