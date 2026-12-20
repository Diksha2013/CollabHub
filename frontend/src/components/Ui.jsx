import { useEffect, useState } from 'react';
import { errorMessage } from '../api/client';

export const Alert = ({ error, success }) =>
  error || success ? <div className={`alert ${error ? 'err' : 'ok'}`} role="alert">{error || success}</div> : null;

export const Tags = ({ items = [] }) => (
  <div className="tags">{items.map((s) => <span key={s} className="tag">{s}</span>)}</div>
);

export const StatusPill = ({ status }) => <span className={`pill ${status}`}>{status}</span>;

export const Empty = ({ title, hint, children }) => (
  <div className="empty"><h3>{title}</h3><p className="muted">{hint}</p>{children}</div>
);

// Tiny data-loading hook: { data, loading, error, reload }.
export function useFetch(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: '' }));
    fn().then((data) => alive && setState({ data, loading: false, error: '' }))
      .catch((e) => alive && setState({ data: null, loading: false, error: errorMessage(e) }));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  return { ...state, reload: () => setTick((t) => t + 1) };
}

export const githubUser = (link = '') => link.replace(/\/+$/, '').split('/').pop();

export const GithubLink = ({ href, label }) =>
  href ? <a href={href} target="_blank" rel="noreferrer" className="gh">{label || `@${githubUser(href)}`} ↗</a> : <span className="muted small">No GitHub link</span>;

export const parseSkills = (text) => [...new Set(text.split(',').map((s) => s.trim()).filter(Boolean))];
