import { Link, NavLink, Outlet } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Layout = () => {
  const { user, logout } = useAuth();
  const [notifications, setNotifications] = useState([]);

  const loadNotifications = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data);
    } catch (error) {
      setNotifications([]);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, [user]);

  const unreadCount = notifications.filter((item) => !item.read).length;

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/dashboard">
          ComplaintOS
        </Link>
        <nav className="nav-links">
          {user?.role === 'agent' || user?.role === 'admin' ? (
            <NavLink to="/track">Tracker</NavLink>
          ) : (
            <NavLink to="/dashboard">Dashboard</NavLink>
          )}
          <NavLink to="/complaints/new">Submit Complaint</NavLink>
          {user?.role === 'agent' || user?.role === 'admin' ? (
            <NavLink to="/agent">{user?.role === 'admin' ? 'Admin Overview' : 'Overview'}</NavLink>
          ) : (
            <NavLink to="/track">Tracker</NavLink>
          )}
          <NavLink to="/notifications">
            Notifications
            {unreadCount > 0 ? <span className="badge">{unreadCount}</span> : null}
          </NavLink>
        </nav>
        <div className="topbar-meta">
          <span>{user?.name}</span>
          <button type="button" className="button button-secondary" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      <main className="page-shell">
        <Outlet context={{ reloadNotifications: loadNotifications }} />
      </main>
    </div>
  );
};

export default Layout;
