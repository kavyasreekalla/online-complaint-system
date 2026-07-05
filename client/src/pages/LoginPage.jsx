import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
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
      const user = await login(form);

      if (user?.role === 'agent' || user?.role === 'admin') {
        navigate('/track');
        return;
      }

      navigate('/dashboard');
    } catch (loginError) {
      setError(loginError.response?.data?.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-layout">
      <div className="auth-card hero-card">
        <p className="eyebrow">Citizen services</p>
        <h1>Register complaints without the paperwork maze.</h1>
        <p>
          Track issues, get assignment updates, and follow resolution progress inside a single,
          role-aware workspace.
        </p>
      </div>
      <form className="auth-card form-card" onSubmit={handleSubmit}>
        <div className="stack">
          <h2>Login</h2>
          <p className="muted">Access your complaint dashboard.</p>
        </div>
        {error ? <div className="alert error">{error}</div> : null}
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={handleChange} required />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            required
          />
        </label>
        <button className="button button-primary" type="submit" disabled={submitting}>
          {submitting ? 'Signing in...' : 'Login'}
        </button>
        <p className="muted small-text">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </section>
  );
};

export default LoginPage;
