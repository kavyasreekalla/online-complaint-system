import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const ComplaintFormPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    priority: 'medium'
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      await api.post('/complaints', form);
      navigate('/track');
    } catch (submitError) {
      setError(submitError.response?.data?.message || 'Complaint submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="content-grid single-column">
      <div className="panel card">
        <div className="stack">
          <p className="eyebrow">New complaint</p>
          <h1>Submit a complaint</h1>
          <p className="muted">Your complaint will be assigned automatically to the least busy agent.</p>
        </div>
        {error ? <div className="alert error">{error}</div> : null}
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            Title
            <input name="title" value={form.title} onChange={handleChange} required />
          </label>
          <label>
            Category
            <input name="category" value={form.category} onChange={handleChange} required />
          </label>
          <label>
            Priority
            <select name="priority" value={form.priority} onChange={handleChange}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>
          <label className="full-span">
            Description
            <textarea
              name="description"
              rows="6"
              value={form.description}
              onChange={handleChange}
              required
            />
          </label>
          <button className="button button-primary" type="submit" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Submit complaint'}
          </button>
        </form>
      </div>
    </section>
  );
};

export default ComplaintFormPage;
