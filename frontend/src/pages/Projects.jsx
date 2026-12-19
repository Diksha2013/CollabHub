import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Alert, Empty, StatusPill, Tags, useFetch } from '../components/Ui';

export default function Projects() {
  const { user } = useAuth();
  const [q, setQ] = useState('');
  const [skill, setSkill] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [applied, setApplied] = useState({ q: '', skill: '', status: '' });

  const { data, loading, error } = useFetch(
    () => api.get('/projects', { params: { ...applied, page } }).then((r) => r.data),
    [applied, page]
  );

  const search = (e) => { e.preventDefault(); setPage(1); setApplied({ q, skill, status }); };

  return (
    <>
      <div className="head">
        <h2>Projects</h2>
        {user?.role === 'student' && <Link className="btn" to="/projects/new">New project</Link>}
      </div>
      <form className="filters" onSubmit={search}>
        <input placeholder="Search title or description" value={q} onChange={(e) => setQ(e.target.value)} />
        <input placeholder="Skill, e.g. React" value={skill} onChange={(e) => setSkill(e.target.value)} />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Any status</option><option value="open">Open</option>
          <option value="in-progress">In progress</option><option value="completed">Completed</option>
        </select>
        <button className="btn">Search</button>
      </form>
      <Alert error={error} />
      {loading ? <p className="muted">Loading projects…</p> : data?.projects.length === 0 ? (
        <Empty title="No projects match" hint="Try fewer filters, or start the project yourself." />
      ) : (
        <div className="grid">
          {data?.projects.map((p) => (
            <Link to={`/projects/${p._id}`} className="card item" key={p._id}>
              <div className="between"><h3>{p.title}</h3><StatusPill status={p.status} /></div>
              <p className="clamp">{p.description}</p>
              <Tags items={p.skills} />
              <p className="muted small">{p.members.length}/{p.maxMembers} members · by {p.owner?.name}</p>
            </Link>
          ))}
        </div>
      )}
      {data?.pages > 1 && (
        <div className="pager">
          <button className="btn ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="muted">Page {data.page} of {data.pages}</span>
          <button className="btn ghost" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </>
  );
}
