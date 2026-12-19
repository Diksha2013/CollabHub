import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();
  return (
    <section className="hero">
      <h1>Find the team for your next build.</h1>
      <p className="lead">Post a project, recruit people with the skills you're missing, and apply to internships from the same place.</p>
      <div className="row">
        <Link className="btn" to="/projects">Browse projects</Link>
        <Link className="btn ghost" to="/internships">See internships</Link>
        {!user && <Link className="btn ghost" to="/register">Create an account</Link>}
      </div>
      <div className="split">
        <div><h3>For students</h3><p className="muted">Start a project, accept teammates, and track every application you send.</p></div>
        <div><h3>For recruiters</h3><p className="muted">Publish internships, review applicants, and accept or reject with one click.</p></div>
      </div>
    </section>
  );
}
