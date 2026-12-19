import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api/client';
import { Alert, Empty, StatusPill, Tags, useFetch } from '../components/Ui';
import { useState } from 'react';

export default function RecruiterDashboard() {
  const { data, loading, error, reload } = useFetch(() => api.get('/internships/mine').then((r) => r.data.internships));
  const [msg, setMsg] = useState('');

  const remove = async (id) => {
    if (!window.confirm('Delete this internship and its applications?')) return;
    try { await api.delete(`/internships/${id}`); reload(); } catch (e) { setMsg(errorMessage(e)); }
  };

  return (
    <>
      <div className="head"><h2>Your internships</h2><Link className="btn" to="/recruiter/internships/new">Post internship</Link></div>
      <Alert error={error || msg} />
      {loading ? <p className="muted">Loading…</p> : data?.length === 0 ? (
        <Empty title="Nothing published yet" hint="Post your first internship to start receiving applications." />
      ) : (
        <div className="grid">
          {data?.map((i) => (
            <div className="card item" key={i._id}>
              <div className="between"><h3>{i.title}</h3><StatusPill status={i.status} /></div>
              <Tags items={i.skills} />
              <p className="muted small">{i.applicantCount} applicant{i.applicantCount === 1 ? '' : 's'} · {i.filled}/{i.openings} opening{i.openings === 1 ? '' : 's'} filled</p>
              <div className="row">
                <Link className="btn" to={`/recruiter/internships/${i._id}`}>Applicants</Link>
                <Link className="btn ghost" to={`/recruiter/internships/${i._id}/edit`}>Edit</Link>
                <button className="btn danger" onClick={() => remove(i._id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
