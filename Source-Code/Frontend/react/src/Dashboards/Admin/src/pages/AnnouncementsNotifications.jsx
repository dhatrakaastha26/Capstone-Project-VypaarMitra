import { useMemo, useState } from 'react';
import { Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import { useAdminData } from '../context/AdminDataContext';
import './AnnouncementsNotifications.css';

/**
 * Notifications page: view all system notifications, filter unread alerts,
 * and mark individual or all notifications as read.
 */
function AnnouncementsNotifications() {
  const navigate = useNavigate();
  const { notifications, summary, markNotificationRead, markAllNotificationsRead } = useAdminData();
  const [filter, setFilter] = useState('All');

  const visibleNotifications = useMemo(() => {
    if (filter === 'Unread') {
      return notifications.filter((item) => !item.read);
    }
    return notifications;
  }, [notifications, filter]);

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle="Stay updated with new user registrations, business submissions, and system alerts."
        actions={
          summary.unreadNotifications > 0 && (
            <Button className="adm-btn-outline" onClick={markAllNotificationsRead}>
              <i className="bi bi-check2-all" />
              <span>Mark all read</span>
            </Button>
          )
        }
      />

      <section className="adm-panel">
        <div className="adm-panel-header">
          <div>
            <h2 className="adm-panel-title">All Notifications</h2>
            <p className="adm-panel-subtitle">
              {summary.unreadNotifications} unread of {notifications.length} total alerts
            </p>
          </div>

          <div className="adm-notif-filters" role="group" aria-label="Filter notifications">
            {['All', 'Unread'].map((key) => (
              <button
                key={key}
                type="button"
                className={`adm-notif-filter-btn ${filter === key ? 'adm-notif-filter-btn--active' : ''}`}
                onClick={() => setFilter(key)}
              >
                {key}
                {key === 'Unread' && summary.unreadNotifications > 0 && (
                  <span className="adm-notif-filter-count">{summary.unreadNotifications}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {visibleNotifications.length === 0 ? (
          <EmptyState
            icon="bi-bell"
            title={filter === 'Unread' ? 'No unread notifications' : 'No notifications yet'}
            message={
              filter === 'Unread'
                ? 'You are all caught up on alerts.'
                : 'New system notifications will appear here automatically.'
            }
          />
        ) : (
          <div>
            {visibleNotifications.map((item) => (
              <article
                key={item.id}
                className={`adm-ann-item adm-notif-row ${!item.read ? 'adm-notif-row--unread' : ''}`}
              >
                <div className="adm-notif-row__lead">
                  <span
                    className={`adm-notif-dot ${!item.read ? 'adm-notif-dot--unread' : ''}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-grow-1">
                    <div className="d-flex justify-content-between align-items-start gap-2 flex-wrap">
                      <h3 className="adm-ann-title">{item.title}</h3>
                      <span className="small text-muted text-nowrap">{item.time}</span>
                    </div>
                    {item.subtitle && <p className="adm-ann-message mb-2">{item.subtitle}</p>}
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                      {item.link && (
                        <Button
                          size="sm"
                          variant="light"
                          className="border"
                          onClick={() => {
                            if (!item.read) markNotificationRead(item.id);
                            navigate(item.link);
                          }}
                        >
                          Open
                        </Button>
                      )}
                      {!item.read && (
                        <Button
                          size="sm"
                          variant="link"
                          className="text-decoration-none p-0 px-1"
                          onClick={() => markNotificationRead(item.id)}
                        >
                          Mark as read
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default AnnouncementsNotifications;
