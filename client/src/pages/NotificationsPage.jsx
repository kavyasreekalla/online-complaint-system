import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import api from '../services/api';

const NotificationsPage = () => {
  const { reloadNotifications } = useOutletContext() || {};
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    try {
      const { data } = await api.get('/notifications');
      setNotifications(data);
    } finally {
      setLoading(false);
      if (reloadNotifications) {
        await reloadNotifications();
      }
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const markRead = async (notificationId) => {
    const { data } = await api.patch(`/notifications/${notificationId}/read`);
    setNotifications((current) => current.map((item) => (item._id === notificationId ? data : item)));

    if (reloadNotifications) {
      await reloadNotifications();
    }
  };

  const markAllRead = async () => {
    await api.patch('/notifications/read-all');
    setNotifications((current) => current.map((item) => ({ ...item, read: true })));

    if (reloadNotifications) {
      await reloadNotifications();
    }
  };

  return (
    <section className="content-grid single-column">
      <div className="panel card">
        <div className="section-header">
          <div className="stack">
            <p className="eyebrow">Inbox</p>
            <h1>Notifications</h1>
          </div>
          <button className="button button-secondary" type="button" onClick={markAllRead}>
            Mark all read
          </button>
        </div>
        {loading ? (
          <p className="muted">Loading notifications...</p>
        ) : notifications.length ? (
          <div className="stack-list">
            {notifications.map((notification) => (
              <article className={`list-card ${notification.read ? 'read-card' : ''}`} key={notification._id}>
                <div className="section-header tight">
                  <div>
                    <h3>{notification.read ? 'Read' : 'Unread'}</h3>
                    <p>{notification.message}</p>
                  </div>
                  {!notification.read ? (
                    <button
                      className="button button-primary"
                      type="button"
                      onClick={() => markRead(notification._id)}
                    >
                      Mark read
                    </button>
                  ) : null}
                </div>
                <p className="muted small-text">{new Date(notification.createdAt).toLocaleString()}</p>
              </article>
            ))}
          </div>
        ) : (
          <p className="muted">No notifications yet.</p>
        )}
      </div>
    </section>
  );
};

export default NotificationsPage;
