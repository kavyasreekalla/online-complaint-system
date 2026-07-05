import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const AgentDashboardPage = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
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
      <div className="panel card intro-card accent-card">
        <div className="stack">
          <p className="eyebrow">{isAdmin ? 'Admin dashboard' : 'Agent dashboard'}</p>
          <h1>{isAdmin ? 'Admin complaint overview' : 'Agent queue overview'}</h1>
          <p className="muted">
            {isAdmin
              ? 'Monitor system-wide complaint activity and jump into the tracker for status updates.'
              : 'Monitor your assigned workload and jump into the full tracker for status updates.'}
          </p>
        </div>
        <div className="action-row wrap">
          <Link className="button button-secondary" to="/track">
            Open tracker
          </Link>
          <button className="button button-secondary" type="button" onClick={loadComplaints}>
            Refresh queue
          </button>
        </div>
      </div>

      <div className="panel card">
        {loading ? (
          <p className="muted">{isAdmin ? 'Loading complaint summary...' : 'Loading queue summary...'}</p>
        ) : (
          <div className="stack-list">
            <div className="meta-grid">
              <span>{isAdmin ? 'Total complaints' : 'Total assigned'}: {summary.total}</span>
              <span>Pending: {summary.pending}</span>
              <span>In progress: {summary['in-progress']}</span>
              <span>Resolved: {summary.resolved}</span>
            </div>
            <div className="section-header">
              <h2>{isAdmin ? 'Recent complaints' : 'Recent assignments'}</h2>
              <span className="muted">{complaints.length} items</span>
            </div>
            {latestComplaints.length ? (
              <div className="stack-list">
                {latestComplaints.map((complaint) => (
                  <article className="list-card" key={complaint._id}>
                    <div className="section-header tight">
                      <div>
                        <h3>{complaint.title}</h3>
                        <p className="muted small-text">
                          {complaint.category} - {complaint.priority}
                        </p>
                      </div>
                      <span className="status-pill tone-info">{complaint.status}</span>
                    </div>
                    <p className="muted">{complaint.description}</p>
                  </article>
                ))}
              </div>
            ) : (
              <p className="muted">
                {isAdmin ? 'No complaints are available at the moment.' : 'No complaints are currently assigned to you.'}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default AgentDashboardPage;
