import { Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Alert, Empty, StatusPill, Tags, useFetch } from '../components/Ui';

export default function MyProjects() {
  const { user } = useAuth();
  const { data, loading, error } = useFetch(() => api.get('/projects/mine').then((r) => r.data.projects));
  return (
    <>
      <div className="head"><h2>My projects</h2><Link className="btn" to="/projects/new">New project</Link></div>
      <Alert error={error} />
      {loading ? <p className="muted">Loading…</p> : data?.length === 0 ? (
        <Empty title="You're not on a team yet" hint="Create a project or apply to one.">
          <Link className="btn" to="/projects">Browse projects</Link>
        </Empty>
      ) : (
        <div className="grid">
          {data?.map((p) => (
            <div className="card item" key={p._id}>
              <div className="between"><h3><Link to={`/projects/${p._id}`}>{p.title}</Link></h3><StatusPill status={p.status} /></div>
              <Tags items={p.skills} />
              <p className="muted small">{p.members.length}/{p.maxMembers} members · {String(p.owner._id) === String(user._id) ? 'you own this' : 'you are a member'}</p>
              {String(p.owner._id) === String(user._id) && <Link className="btn ghost" to={`/projects/${p._id}/manage`}>Manage team</Link>}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
