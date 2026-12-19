import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { Alert, Empty, Tags, useFetch } from '../components/Ui';

export default function Internships() {
  const [q, setQ] = useState('');
  const [location, setLocation] = useState('');
  const [page, setPage] = useState(1);
  const [applied, setApplied] = useState({ q: '', location: '' });
  const { data, loading, error } = useFetch(() => api.get('/internships', { params: { ...applied, page } }).then((r) => r.data), [applied, page]);

  return (
    <>
      <div className="head"><h2>Internships</h2></div>
      <form className="filters" onSubmit={(e) => { e.preventDefault(); setPage(1); setApplied({ q, location }); }}>
        <input placeholder="Search role, company or skill" value={q} onChange={(e) => setQ(e.target.value)} />
        <input placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} />
        <button className="btn">Search</button>
      </form>
      <Alert error={error} />
      {loading ? <p className="muted">Loading internships…</p> : data?.internships.length === 0 ? (
        <Empty title="No open internships found" hint="Check back soon or widen your search." />
      ) : (
        <div className="grid">
          {data?.internships.map((i) => (
            <Link to={`/internships/${i._id}`} className="card item" key={i._id}>
              <h3>{i.title}</h3>
              <p className="muted">{i.company} · {i.location}</p>
              <Tags items={i.skills} />
              <p className="small">{i.openings} opening{i.openings === 1 ? '' : 's'} · {i.stipend ? `₹${i.stipend.toLocaleString('en-IN')}/month` : 'Unpaid'}{i.duration && ` · ${i.duration}`}</p>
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
