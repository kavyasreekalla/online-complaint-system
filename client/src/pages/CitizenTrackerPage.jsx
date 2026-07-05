import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';

const statusTone = {
  pending: 'tone-warm',
  'in-progress': 'tone-info',
  resolved: 'tone-success'
};

const CitizenTrackerPage = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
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
      const matchesPriority = priorityFilter === 'all' || complaint.priority === priorityFilter;
      const text = `${complaint.title} ${complaint.description} ${complaint.category}`.toLowerCase();
      const matchesSearch = !searchTerm || text.includes(searchTerm.toLowerCase());

      return matchesStatus && matchesPriority && matchesSearch;
    });
  }, [complaints, priorityFilter, searchTerm, statusFilter]);

  return (
    <section className="content-grid single-column">
      <div className="panel card intro-card accent-card">
        <div className="stack">
          <p className="eyebrow">Complaint tracker</p>
          <h1>Track every complaint in one place</h1>
          <p className="muted">
            Search and filter the full complaint list, including assignment and status updates.
          </p>
        </div>
        <div className="filter-row">
          <input
            type="search"
            placeholder="Search complaints"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In progress</option>
            <option value="resolved">Resolved</option>
          </select>
          <select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}>
            <option value="all">All priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <button className="button button-secondary" type="button" onClick={loadComplaints}>
            Refresh
          </button>
        </div>
      </div>

      <div className="panel card">
        <div className="section-header">
          <h2>Complaint list</h2>
          <span className="muted">{filteredComplaints.length} matching items</span>
        </div>
        {loading ? (
          <p className="muted">Loading complaints...</p>
        ) : filteredComplaints.length ? (
          <div className="stack-list">
            {filteredComplaints.map((complaint) => (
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
                <p>{complaint.description}</p>
                <div className="meta-grid">
                  <span>Priority: {complaint.priority}</span>
                  <span>Agent: {complaint.assignedAgent?.name || 'Unassigned'}</span>
                  <span>Created: {new Date(complaint.createdAt).toLocaleString()}</span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="muted">No complaints match the selected filters.</p>
        )}
      </div>
    </section>
  );
};

export default CitizenTrackerPage;
