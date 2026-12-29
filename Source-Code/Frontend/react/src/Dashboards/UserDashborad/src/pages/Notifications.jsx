import { useEffect, useMemo, useState } from 'react';
import { Alert, Badge, Button, Spinner } from 'react-bootstrap';
import { getCommonLabels } from '../../../../data/dashboardCommonLabels';
import { useDynamicTranslation } from '../../../../hooks/useDynamicTranslation';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import { useCustomerData } from '../context/CustomerDataContext';
import './Notifications.css';

function Notifications() {
  const {
    notifications,
    unreadNotifications,
    fetchNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    language,
    t,
  } = useCustomerData();

  const labels = getCommonLabels(language);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all | unread

  const textsToTranslate = useMemo(() => {
    const out = [];
    for (const n of notifications) {
      if (n.title) out.push(n.title);
      if (n.message) out.push(n.message);
    }
    return out;
  }, [notifications]);
  const { tr, unavailable: translationUnavailable } = useDynamicTranslation(textsToTranslate, language);

  useEffect(() => {
    setLoading(true);
    fetchNotifications(filter === 'unread' ? { isRead: 'false' } : {})
      .finally(() => setLoading(false));
  }, [fetchNotifications, filter]);

  return (
    <div className="usr-notifications-page">
      <PageHeader
        title={t.nav?.notifications || 'Notifications'}
        subtitle={`${unreadNotifications} unread alert${unreadNotifications === 1 ? '' : 's'}`}
        icon="bi-bell-fill"
        actions={
          <div className="d-flex gap-2">
            <Button size="sm" variant={filter === 'all' ? 'primary' : 'outline-secondary'} onClick={() => setFilter('all')}>
              All
            </Button>
            <Button size="sm" variant={filter === 'unread' ? 'primary' : 'outline-secondary'} onClick={() => setFilter('unread')}>
              Unread ({unreadNotifications})
            </Button>
            {unreadNotifications > 0 && (
              <Button size="sm" className="usr-btn-outline" onClick={markAllNotificationsRead}>
                {t.topbar?.markAllRead || 'Mark All Read'}
              </Button>
            )}
          </div>
        }
      />

      {translationUnavailable && language !== 'en' && (
        <Alert variant="warning" className="small py-2">{labels.translationUnavailable}</Alert>
      )}

      <section className="usr-panel">
        <div className="usr-panel-body">
          {loading ? (
            <div className="text-center py-4"><Spinner animation="border" size="sm" /></div>
          ) : notifications.length === 0 ? (
            <EmptyState
              icon="bi-bell-slash"
              title="No notifications"
              message={filter === 'unread' ? 'You are all caught up!' : 'System, verification, evaluation, and market alerts will appear here.'}
            />
          ) : (
            <div className="d-flex flex-column gap-2">
              {notifications.map((n) => {
                const isRead = Boolean(n.isRead ?? n.read);
                return (
                  <div
                    key={n.id}
                    className={`p-3 rounded-3 border d-flex justify-content-between align-items-start gap-3 ${
                      isRead ? 'bg-white' : 'bg-primary bg-opacity-10 border-primary-subtle'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="d-flex align-items-center gap-2 flex-wrap">
                        <span className="fw-semibold text-dark text-break">{tr(n.title)}</span>
                        {!isRead && <Badge bg="primary">New</Badge>}
                        <Badge bg="secondary">{n.type}</Badge>
                      </div>
                      <p className="small text-muted mb-1 mt-1 text-break">{tr(n.message)}</p>
                      <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                        {n.createdAt ? new Date(n.createdAt).toLocaleString('en-IN') : ''}
                      </span>
                    </div>
                    <div className="d-flex gap-1 flex-shrink-0">
                      {!isRead && (
                        <Button size="sm" variant="outline-primary" onClick={() => markNotificationRead(n.id)}>
                          Mark Read
                        </Button>
                      )}
                      <Button size="sm" variant="outline-danger" onClick={() => deleteNotification(n.id)}>
                        <i className="bi bi-trash" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default Notifications;
