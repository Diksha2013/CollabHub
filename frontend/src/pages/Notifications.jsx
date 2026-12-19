import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api/client';
import { Alert, Empty, useFetch } from '../components/Ui';

const refreshBell = () => window.dispatchEvent(new Event('notifications-changed'));

export default function Notifications() {
  const { data, loading, error, reload } = useFetch(() => api.get('/notifications').then((r) => r.data));
  const [msg, setMsg] = useState('');

  const run = async (fn) => {
    setMsg('');
    try { await fn(); reload(); refreshBell(); } catch (e) { setMsg(errorMessage(e)); }
  };

  return (
    <>
      <div className="head">
        <h2>Notifications</h2>
        <div className="row">
          <button className="btn ghost" onClick={() => run(() => api.patch('/notifications/read-all'))}>Mark all read</button>
          <Link className="btn ghost" to="/settings">Preferences</Link>
        </div>
      </div>
      <Alert error={error || msg} />
      {loading ? <p className="muted">Loading…</p> : data?.notifications.length === 0 ? (
        <Empty title="You're all caught up" hint="Updates about projects, internships and applications will appear here." />
      ) : data?.notifications.map((n) => (
        <div key={n._id} className={`card item between ${n.read ? 'read' : 'unread'}`}>
          <div>
            <p>{n.link ? <Link to={n.link} onClick={() => !n.read && api.patch(`/notifications/${n._id}/read`).then(refreshBell)}>{n.message}</Link> : n.message}</p>
            <p className="muted small">{n.category} · {new Date(n.createdAt).toLocaleString()}</p>
          </div>
          <div className="row">
            {!n.read && <button className="btn ghost small" onClick={() => run(() => api.patch(`/notifications/${n._id}/read`))}>Mark read</button>}
            <button className="btn danger small" onClick={() => run(() => api.delete(`/notifications/${n._id}`))}>Delete</button>
          </div>
        </div>
      ))}
    </>
  );
}
