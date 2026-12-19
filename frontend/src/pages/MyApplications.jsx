import { Link } from 'react-router-dom';
import api from '../api/client';
import { Alert, Empty, StatusPill, useFetch } from '../components/Ui';

export default function MyApplications() {
  const projects = useFetch(() => api.get('/projects/applications/mine').then((r) => r.data.applications));
  const internships = useFetch(() => api.get('/internships/applications/mine').then((r) => r.data.applications));
  return (
    <>
      <h2>My applications</h2>
      <Alert error={projects.error || internships.error} />
      <h3>Internships</h3>
      {internships.data?.length === 0 && <Empty title="No internship applications" hint="Find a role that fits your skills."><Link className="btn" to="/internships">Browse internships</Link></Empty>}
      {internships.data?.map((a) => (
        <div className="card item between" key={a._id}>
          <div><Link to={`/internships/${a.internship._id}`}><b>{a.internship.title}</b></Link><p className="muted small">{a.internship.company} · applied {new Date(a.createdAt).toLocaleDateString()}</p></div>
          <StatusPill status={a.status} />
        </div>
      ))}
      <h3>Project teams</h3>
      {projects.data?.length === 0 && <Empty title="No project applications" hint="Join a team that's building something you like."><Link className="btn" to="/projects">Browse projects</Link></Empty>}
      {projects.data?.map((a) => (
        <div className="card item between" key={a._id}>
          <div><Link to={`/projects/${a.project._id}`}><b>{a.project.title}</b></Link><p className="muted small">applied {new Date(a.createdAt).toLocaleDateString()}</p></div>
          <StatusPill status={a.status} />
        </div>
      ))}
    </>
  );
}
