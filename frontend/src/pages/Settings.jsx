import { useEffect, useState } from 'react';
import api, { errorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Alert } from '../components/Ui';

const toggles = [
  ['email', 'Email notifications', 'Also send me an email for updates'],
  ['project', 'Project updates', 'Team changes such as being removed or a member leaving'],
  ['internship', 'Internship alerts', 'New internships that match my skills'],
  ['application', 'Application status', 'Applications received, accepted or rejected'],
];

export default function Settings() {
  const { user, setUser } = useAuth();
  const [prefs, setPrefs] = useState(user.settings.notifications);
  const [msg, setMsg] = useState({ error: '', success: '' });
  useEffect(() => setPrefs(user.settings.notifications), [user]);

  const flip = async (key) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next); setMsg({ error: '', success: '' });
    try {
      await api.put('/notifications/settings', { [key]: next[key] });
      setUser({ ...user, settings: { ...user.settings, notifications: next } });
      setMsg({ error: '', success: 'Preferences saved' });
    } catch (e) { setPrefs(prefs); setMsg({ error: errorMessage(e), success: '' }); }
  };

  return (
    <div className="narrow">
      <h2>Notification settings</h2>
      <Alert error={msg.error} success={msg.success} />
      <p className="muted">Looking for your name, bio and skills? <Link to="/profile">Open your profile</Link>.</p>
      <div className="card">
        <h3>Notification preferences</h3>
        {toggles.map(([key, label, hint]) => (
          <label className="toggle" key={key}>
            <span><b>{label}</b><br /><span className="muted small">{hint}</span></span>
            <input type="checkbox" checked={prefs[key]} onChange={() => flip(key)} />
          </label>
        ))}
      </div>
    </div>
  );
}
