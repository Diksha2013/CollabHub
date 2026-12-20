import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errorMessage } from '../api/client';
import { Alert, Empty, GithubLink, StatusPill, Tags, githubUser, useFetch } from '../components/Ui';

export default function ManageProject() {
  const { id } = useParams();
  const { data, loading, error, reload } = useFetch(() => api.get(`/projects/${id}/applications`).then((r) => r.data), [id]);
  const [msg, setMsg] = useState('');
  const [invite, setInvite] = useState(null); // shown after accepting an applicant

  const act = async (fn) => {
    setMsg('');
    try { await fn(); reload(); } catch (e) { setMsg(errorMessage(e)); }
  };

  if (loading) return <p className="muted">Loading…</p>;
  if (error) return <Alert error={error} />;
  const { project, applications } = data;
  const accessUrl = project.githubRepo ? `${project.githubRepo.replace(/\.git$/, '').replace(/\/+$/, '')}/settings/access` : '';

  const decide = async (a, status) => {
    setInvite(null);
    await act(() => api.patch(`/projects/applications/${a._id}`, { status }));
    if (status === 'accepted') setInvite(a.applicant);
  };

  return (
    <>
      <div className="head"><h2>Manage “{project.title}”</h2><Link className="btn ghost" to={`/projects/${id}`}>Back to project</Link></div>
      <Alert error={msg} />
      {!project.githubRepo && <div className="alert err">No GitHub repository is linked. <Link to={`/projects/${id}/edit`}>Add one</Link> so you can invite teammates.</div>}
      {invite && (
        <div className="alert ok">
          {invite.name} was accepted. Next, invite <b>{githubUser(invite.githubLink)}</b> on GitHub:{' '}
          {accessUrl && <a href={accessUrl} target="_blank" rel="noreferrer">open repository access settings ↗</a>}
        </div>
      )}
      <h3>Team</h3>
      <ul className="plain card">
        {project.members.map((m) => {
          const isOwner = String(m._id) === String(project.owner);
          return (
            <li key={m._id} className="between">
              <span><Link to={`/profile/${m._id}`}>{m.name}</Link> <span className="muted small">{isOwner ? '(owner)' : m.email}</span></span>
              {!isOwner && <span className="row flush"><GithubLink href={m.githubLink} />{accessUrl && <a className="btn ghost small" href={accessUrl} target="_blank" rel="noreferrer">Invite on GitHub</a>}</span>}
              {!isOwner && <button className="btn danger small" onClick={() => window.confirm(`Remove ${m.name}?`) && act(() => api.delete(`/projects/${id}/members/${m._id}`))}>Remove</button>}
            </li>
          );
        })}
      </ul>
      <h3>Applications</h3>
      {applications.length === 0 ? <Empty title="No applications yet" hint="Share the project link to get applicants." /> : applications.map((a) => (
        <div key={a._id} className="card item">
          <div className="between"><h4><Link to={`/profile/${a.applicant._id}`}>{a.applicant.name}</Link></h4><StatusPill status={a.status} /></div>
          <p className="muted small">{a.applicant.email}{a.applicant.college && ` · ${a.applicant.college}`}</p>
          <Tags items={a.applicant.skills} />
          <p>GitHub: <GithubLink href={a.applicant.githubLink} /></p>
          {a.message && <p className="pre">{a.message}</p>}
          <p><Link to={`/profile/${a.applicant._id}`}>View profile &amp; project history</Link></p>
          {a.status === 'pending' && (
            <div className="row">
              <button className="btn" onClick={() => decide(a, 'accepted')}>Accept</button>
              <button className="btn danger" onClick={() => decide(a, 'rejected')}>Reject</button>
            </div>
          )}
        </div>
      ))}
    </>
  );
}
