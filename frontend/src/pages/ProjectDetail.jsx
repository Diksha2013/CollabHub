import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Alert, GithubLink, StatusPill, Tags, useFetch } from '../components/Ui';

export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, loading, error, reload } = useFetch(() => api.get(`/projects/${id}`).then((r) => r.data), [id, user?._id]);
  const [message, setMessage] = useState('');
  const [msg, setMsg] = useState({ error: '', success: '' });

  if (loading) return <p className="muted">Loading…</p>;
  if (error) return <Alert error={error} />;
  const { project, myApplication } = data;
  const isOwner = user && String(project.owner._id) === String(user._id);
  const isMember = user && project.members.some((m) => String(m._id) === String(user._id));
  const full = project.members.length >= project.maxMembers;

  const run = async (fn, success) => {
    setMsg({ error: '', success: '' });
    try { await fn(); setMsg({ error: '', success }); reload(); }
    catch (e) { setMsg({ error: errorMessage(e), success: '' }); }
  };

  const remove = async () => {
    if (!window.confirm('Delete this project and all its applications?')) return;
    try { await api.delete(`/projects/${id}`); navigate('/my-projects'); } catch (e) { setMsg({ error: errorMessage(e), success: '' }); }
  };

  return (
    <article className="card detail">
      <div className="between"><h2>{project.title}</h2><StatusPill status={project.status} /></div>
      <p className="muted small">Started by {project.owner.name}{project.owner.college && ` · ${project.owner.college}`}</p>
      <p className="pre">{project.description}</p>
      <p>Repository: {project.githubRepo ? <GithubLink href={project.githubRepo} label={project.githubRepo.replace('https://github.com/', '')} /> : <span className="muted">not linked yet</span>}</p>
      <h4>Skills wanted</h4><Tags items={project.skills} />
      <h4>Team ({project.members.length}/{project.maxMembers})</h4>
      <ul className="plain">
        {project.members.map((m) => <li key={m._id}>{user ? <Link to={`/profile/${m._id}`}>{m.name}</Link> : m.name}{m._id === project.owner._id && <span className="muted"> (owner)</span>}</li>)}
      </ul>
      <Alert error={msg.error} success={msg.success} />

      {isOwner && (
        <div className="row">
          <Link className="btn" to={`/projects/${id}/manage`}>Review applicants</Link>
          <Link className="btn ghost" to={`/projects/${id}/edit`}>Edit</Link>
          <button className="btn danger" onClick={remove}>Delete</button>
        </div>
      )}
      {isMember && !isOwner && <button className="btn ghost" onClick={() => run(() => api.post(`/projects/${id}/leave`), 'You left the project')}>Leave project</button>}
      {!user && <p className="muted"><Link to="/login">Log in</Link> as a student to apply.</p>}
      {user?.role === 'student' && !isMember && (
        myApplication ? <p>Your application is <StatusPill status={myApplication.status} />.</p>
        : project.status === 'completed' ? <p className="muted">This project is completed.</p>
        : full ? <p className="muted">This team is full.</p>
        : !user.githubLink ? (
          <div className="alert err">Add your GitHub profile link before applying, so the owner can invite you as a collaborator. <Link to="/profile">Go to your profile</Link></div>
        ) : (
          <form className="form" onSubmit={(e) => { e.preventDefault(); run(() => api.post(`/projects/${id}/apply`, { message }), 'Application sent'); }}>
            <label>Why do you want to join?<textarea rows={3} maxLength={1000} value={message} onChange={(e) => setMessage(e.target.value)} /></label>
            <button className="btn">Apply to join</button>
          </form>
        )
      )}
    </article>
  );
}
