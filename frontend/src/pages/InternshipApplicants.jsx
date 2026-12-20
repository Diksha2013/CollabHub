import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errorMessage } from '../api/client';
import { Alert, Empty, GithubLink, StatusPill, Tags, useFetch } from '../components/Ui';

export default function InternshipApplicants() {
  const { id } = useParams();
  const { data, loading, error, reload } = useFetch(() => api.get(`/internships/${id}/applications`).then((r) => r.data), [id]);
  const [msg, setMsg] = useState('');

  const decide = async (appId, status) => {
    setMsg('');
    try { await api.patch(`/internships/applications/${appId}`, { status }); reload(); } catch (e) { setMsg(errorMessage(e)); }
  };

  if (loading) return <p className="muted">Loading…</p>;
  if (error) return <Alert error={error} />;
  return (
    <>
      <div className="head"><div><h2>Applicants for “{data.internship.title}”</h2><p className="muted">{data.applications.filter((a) => a.status === 'accepted').length} of {data.internship.openings} opening{data.internship.openings === 1 ? '' : 's'} filled</p></div><Link className="btn ghost" to="/recruiter">Back</Link></div>
      <Alert error={msg} />
      {data.applications.length === 0 ? <Empty title="No applicants yet" hint="They'll show up here as students apply." /> : data.applications.map((a) => (
        <div className="card item" key={a._id}>
          <div className="between"><h4><Link to={`/profile/${a.applicant._id}`}>{a.applicant.name}</Link></h4><StatusPill status={a.status} /></div>
          <p className="muted small">{a.applicant.email}{a.applicant.college && ` · ${a.applicant.college}`}</p>
          <Tags items={a.applicant.skills} />
          <p>GitHub: <GithubLink href={a.applicant.githubLink} /></p>
          {a.coverLetter && <p className="pre">{a.coverLetter}</p>}
          <p><Link to={`/profile/${a.applicant._id}`}>View profile &amp; project history</Link></p>
          {a.resumeLink && <p><a href={a.resumeLink} target="_blank" rel="noreferrer">View resume</a></p>}
          {a.status === 'pending' && (
            <div className="row">
              <button className="btn" onClick={() => decide(a._id, 'accepted')}>Accept</button>
              <button className="btn danger" onClick={() => decide(a._id, 'rejected')}>Reject</button>
            </div>
          )}
        </div>
      ))}
    </>
  );
}
