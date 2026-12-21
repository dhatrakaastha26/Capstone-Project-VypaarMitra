import { useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import { useCustomerData } from '../context/CustomerDataContext';
import './Notifications.css';

const TONE_ICON_MAP = {
  success: 'bi-patch-check-fill',
  warning: 'bi-exclamation-triangle-fill',
  info: 'bi-geo-alt-fill',
  navy: 'bi-bell-fill',
};

/**
 * Notifications page: view all updates, filter unread/all, mark read, or remove alerts.
 */
function Notifications() {
  const navigate = useNavigate();
  const {
    notifications,
    summary,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
  } = useCustomerData();

  const [tab, setTab] = useState('All');

  const visibleNotifications = useMemo(() => {
    if (tab === 'Unread') return notifications.filter((n) => !n.read);
    return notifications;
  }, [notifications, tab]);

  return (
    <div className="usr-notif-page">
      <PageHeader
        title="Notifications"
        subtitle="Stay updated on business verification, scheme deadlines, and local demand alerts."
        icon="bi-bell-fill"
        actions={
          summary.unreadNotifications > 0 && (
            <Button className="usr-btn-outline" onClick={markAllNotificationsRead}>
              <i className="bi bi-check2-all" aria-hidden="true" />
              <span>Mark All Read</span>
            </Button>
          )
        }
      />

      <div className="usr-filter-pills mb-3">
        <button
          type="button"
          className={`usr-filter-pill ${tab === 'All' ? 'usr-filter-pill--active' : ''}`}
          onClick={() => setTab('All')}
        >
          All ({notifications.length})
        </button>
        <button
          type="button"
          className={`usr-filter-pill ${tab === 'Unread' ? 'usr-filter-pill--active' : ''}`}
          onClick={() => setTab('Unread')}
        >
          Unread ({summary.unreadNotifications})
        </button>
      </div>

      <section className="usr-panel">
        {visibleNotifications.length === 0 ? (
          <EmptyState
            icon="bi-bell-slash"
            title="No notifications yet"
            message="Important account updates, scheme alerts, and verification notices will appear here."
          />
        ) : (
          <ul className="usr-notif-list">
            {visibleNotifications.map((item) => (
              <li
                key={item.id}
                className={`usr-notif-row ${!item.read ? 'usr-notif-row--unread' : ''}`}
              >
                <span className={`usr-notif-row__icon usr-notif-row__icon--${item.tone}`} aria-hidden="true">
                  <i className={`bi ${TONE_ICON_MAP[item.tone] || 'bi-bell-fill'}`} />
                </span>

                <div className="flex-grow-1 min-w-0">
                  <div className="d-flex align-items-center flex-wrap gap-2 mb-1">
                    <h2 className="usr-notif-row__title">{item.title}</h2>
                    <StatusBadge status={item.category} tone={item.tone === 'navy' ? 'navy' : item.tone} />
                    {!item.read && <span className="usr-unread-dot" title="Unread" />}
                  </div>
                  <p className="usr-notif-row__msg">{item.message}</p>
                  <span className="usr-notif-row__time">{item.time}</span>
                </div>

                <div className="usr-notif-row__actions">
                  {item.link && (
                    <Button
                      className="usr-btn-outline"
                      size="sm"
                      onClick={() => {
                        markNotificationRead(item.id);
                        navigate(item.link);
                      }}
                    >
                      Open
                    </Button>
                  )}
                  {!item.read && (
                    <Button
                      variant="light"
                      size="sm"
                      className="border"
                      onClick={() => markNotificationRead(item.id)}
                    >
                      Mark read
                    </Button>
                  )}
                  <button
                    type="button"
                    className="usr-txn-del-btn"
                    aria-label="Delete notification"
                    onClick={() => deleteNotification(item.id)}
                  >
                    <i className="bi bi-trash" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default Notifications;
