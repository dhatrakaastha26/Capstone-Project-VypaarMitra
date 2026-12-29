import { useEffect, useState } from 'react';
import { Badge, Button, Spinner } from 'react-bootstrap';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import { useAdminData } from '../context/AdminDataContext';
import './AnnouncementsNotifications.css';

function AnnouncementsNotifications() {
  const {
    notifications,
    unreadNotifications,
    fetchNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
  } = useAdminData();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchNotifications({ page: 1, limit: 50 }).finally(() => setLoading(false));
  }, [fetchNotifications]);

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle={`${unreadNotifications} unread notification${unreadNotifications === 1 ? '' : 's'}`}
        actions={
          unreadNotifications > 0 ? (
            <Button size="sm" className="adm-btn-outline" onClick={markAllNotificationsRead}>
              Mark All Read
            </Button>
          ) : null
        }
      />

      <section className="adm-panel">
        <div className="adm-panel-body">
          {loading ? (
            <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>
          ) : notifications.length === 0 ? (
            <EmptyState icon="bi-bell-slash" title="No notifications" message="Admin alerts will appear here when triggered." />
          ) : (
            <div className="d-flex flex-column gap-2">
              {notifications.map((n) => (
                <div key={n.id} className={`p-3 rounded border d-flex justify-content-between gap-2 ${n.isRead ? 'bg-white' : 'bg-primary bg-opacity-10'}`}>
                  <div>
                    <div className="fw-semibold small">
                      {n.title} {!n.isRead && <Badge bg="primary" className="ms-1">New</Badge>}
                    </div>
                    <div className="small text-muted">{n.message}</div>
                  </div>
                  <div className="d-flex gap-1">
                    {!n.isRead && (
                      <Button size="sm" variant="outline-primary" onClick={() => markNotificationRead(n.id)}>Read</Button>
                    )}
                    <Button size="sm" variant="outline-danger" onClick={() => deleteNotification(n.id)}>
                      <i className="bi bi-trash" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default AnnouncementsNotifications;
