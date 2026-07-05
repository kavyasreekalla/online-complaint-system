import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const AgentTrackerPage = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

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

  const filteredComplaints = useMemo(() => {
    return complaints.filter((complaint) => {
      const matchesStatus = statusFilter === 'all' || complaint.status === statusFilter;
      const text = `${complaint.title} ${complaint.description} ${complaint.category}`.toLowerCase();
      const matchesSearch = !searchTerm || text.includes(searchTerm.toLowerCase());

      return matchesStatus && matchesSearch;
    });
  }, [complaints, searchTerm, statusFilter]);

  const updateStatus = async (complaintId, status) => {
    setSavingId(complaintId);
    try {
      const { data } = await api.patch(`/complaints/${complaintId}/status`, { status });
      setComplaints((current) => current.map((item) => (item._id === complaintId ? data : item)));
    } finally {
      setSavingId('');
    }
  };

  return (
    <section className="content-grid single-column">
      <div className="panel card intro-card accent-card">
        <div className="stack">
          <p className="eyebrow">{isAdmin ? 'Admin tracker' : 'Agent tracker'}</p>
          <h1>{isAdmin ? 'Review and manage all complaints' : 'Review and update assigned complaints'}</h1>
          <p className="muted">
            {isAdmin
              ? 'This view provides full complaint oversight with filters and status actions.'
              : 'This view is focused on the active queue, with quick filters and status actions.'}
          </p>
        </div>
        <div className="filter-row">
          <input
            type="search"
            placeholder={isAdmin ? 'Search complaints' : 'Search assigned complaints'}
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In progress</option>
            <option value="resolved">Resolved</option>
          </select>
          <button className="button button-secondary" type="button" onClick={loadComplaints}>
            {isAdmin ? 'Refresh complaints' : 'Refresh queue'}
          </button>
        </div>
      </div>

      <div className="panel card">
        <div className="section-header">
          <h2>{isAdmin ? 'All complaints' : 'Assigned complaints'}</h2>
          <span className="muted">{filteredComplaints.length} items</span>
        </div>
        {loading ? (
          <p className="muted">{isAdmin ? 'Loading complaints...' : 'Loading assigned complaints...'}</p>
        ) : filteredComplaints.length ? (
          <div className="stack-list">
            {filteredComplaints.map((complaint) => (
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
                <p>{complaint.description}</p>
                <div className="meta-grid">
                  <span>Citizen: {complaint.createdBy?.name}</span>
                  <span>Created: {new Date(complaint.createdAt).toLocaleString()}</span>
                  <span>Updated: {new Date(complaint.updatedAt).toLocaleString()}</span>
                </div>
                <div className="action-row wrap">
                  {complaint.status === 'pending' ? (
                    <button
                      type="button"
                      className="button button-secondary"
                      disabled={savingId === complaint._id}
                      onClick={() => updateStatus(complaint._id, 'in-progress')}
                    >
                      Start work
                    </button>
                  ) : null}
                  {complaint.status !== 'resolved' ? (
                    <button
                      type="button"
                      className="button button-primary"
                      disabled={savingId === complaint._id}
                      onClick={() => updateStatus(complaint._id, 'resolved')}
                    >
                      Mark resolved
                    </button>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="muted">
            {isAdmin ? 'No complaints match the selected filters.' : 'No assigned complaints match the selected filters.'}
          </p>
        )}
      </div>
    </section>
  );
};

export default AgentTrackerPage;
