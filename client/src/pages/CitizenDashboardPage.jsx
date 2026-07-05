import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const statusTone = {
  pending: 'tone-warm',
  'in-progress': 'tone-info',
  resolved: 'tone-success'
};

const CitizenDashboardPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const summary = useMemo(() => {
    return complaints.reduce(
      (accumulator, complaint) => {
        accumulator.total += 1;
        accumulator[complaint.status] += 1;
        return accumulator;
      },
      { total: 0, pending: 0, 'in-progress': 0, resolved: 0 }
    );
  }, [complaints]);

  const latestComplaints = useMemo(() => complaints.slice(0, 3), [complaints]);

  const loadComplaints = async () => {
    try {
      const { data } = await api.get('/complaints');
      setComplaints(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  return (
    <section className="content-grid">
      <div className="panel card intro-card">
        <div className="stack">
          <p className="eyebrow">Citizen dashboard</p>
          <h1>Citizen complaint overview</h1>
          <p className="muted">
            Review your overall complaint activity, recent updates, and quick actions.
          </p>
        </div>
        <div className="action-row">
          <Link className="button button-primary" to="/complaints/new">
            Submit complaint
          </Link>
          <Link className="button button-secondary" to="/track">
            Open tracker
          </Link>
        </div>
      </div>
      <div className="panel card">
        {loading ? (
          <p className="muted">Loading dashboard summary...</p>
        ) : (
          <div className="stack-list">
            <div className="meta-grid">
              <span>Total complaints: {summary.total}</span>
              <span>Pending: {summary.pending}</span>
              <span>In progress: {summary['in-progress']}</span>
              <span>Resolved: {summary.resolved}</span>
            </div>
            <div className="section-header">
              <h2>Recent complaints</h2>
              <button className="button button-secondary" type="button" onClick={loadComplaints}>
                Refresh
              </button>
            </div>
            {latestComplaints.length ? (
              <div className="stack-list">
                {latestComplaints.map((complaint) => (
                  <article className="list-card" key={complaint._id}>
                    <div className="section-header tight">
                      <div>
                        <h3>{complaint.title}</h3>
                        <p className="muted small-text">{complaint.category}</p>
                      </div>
                      <span className={`status-pill ${statusTone[complaint.status] || ''}`}>
                        {complaint.status}
                      </span>
                    </div>
                    <p className="muted">{complaint.description}</p>
                  </article>
                ))}
              </div>
            ) : (
              <p className="muted">No complaints yet. Start by submitting a request.</p>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default CitizenDashboardPage;
