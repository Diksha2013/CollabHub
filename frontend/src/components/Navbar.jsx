import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);

  // Poll for unread notifications every 30s (simple alternative to websockets).
  useEffect(() => {
    if (!user) return undefined;
    const load = () => api.get('/notifications').then((r) => setUnread(r.data.unread)).catch(() => {});
    load();
    const t = setInterval(load, 30000);
    window.addEventListener('notifications-changed', load);
    return () => { clearInterval(t); window.removeEventListener('notifications-changed', load); };
  }, [user]);

  return (
    <header className="nav">
      <Link to="/" className="brand">Collab<span>Hub</span></Link>
      <nav>
        <NavLink to="/projects">Projects</NavLink>
        <NavLink to="/internships">Internships</NavLink>
        {user?.role === 'student' && <NavLink to="/my-projects">My projects</NavLink>}
        {user?.role === 'student' && <NavLink to="/my-applications">My applications</NavLink>}
        {user?.role === 'recruiter' && <NavLink to="/recruiter">Dashboard</NavLink>}
      </nav>
      <div className="nav-right">
        {user ? (
          <>
            <NavLink to="/notifications" className="bell">Notifications{unread > 0 && <b className="badge">{unread}</b>}</NavLink>
            <NavLink to="/profile">{user.name.split(' ')[0]}</NavLink>
            <NavLink to="/settings">Settings</NavLink>
            <button className="btn ghost" onClick={() => { logout(); navigate('/'); }}>Log out</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Log in</NavLink>
            <Link to="/register" className="btn">Sign up</Link>
          </>
        )}
      </div>
    </header>
  );
}
