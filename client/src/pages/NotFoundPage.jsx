import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <section className="page-shell center-panel">
    <div className="panel card" style={{ maxWidth: '520px' }}>
      <p className="eyebrow">404</p>
      <h1>Page not found</h1>
      <p className="muted">The route you requested does not exist in this workspace.</p>
      <Link className="button button-primary" to="/dashboard">
        Return to dashboard
      </Link>
    </div>
  </section>
);

export default NotFoundPage;
