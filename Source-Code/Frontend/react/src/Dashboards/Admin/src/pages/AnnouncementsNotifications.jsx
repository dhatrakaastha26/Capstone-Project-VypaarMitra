import { useState } from 'react';
import { Button, Col, Form, Row } from 'react-bootstrap';
import ConfirmModal from '../components/common/ConfirmModal';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import { useAdminData } from '../context/AdminDataContext';
import './AnnouncementsNotifications.css';

/**
 * Announcements & Notifications page: create/publish broadcasts and manage previously published notices.
 */
function AnnouncementsNotifications() {
  const { announcements, publishAnnouncement, toggleAnnouncementStatus, deleteAnnouncement } =
    useAdminData();

  const [form, setForm] = useState({
    title: '',
    message: '',
    audience: 'All Users',
    channel: 'In-App & SMS',
    priority: 'Medium',
  });
  const [formError, setFormError] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const visibleAnnouncements = announcements.filter(
    (item) => filterStatus === 'All' || item.status === filterStatus
  );

  const handlePublish = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.message.trim()) {
      setFormError('Please provide both an announcement title and message.');
      return;
    }
    setFormError('');
    publishAnnouncement(form);
    setForm({
      title: '',
      message: '',
      audience: 'All Users',
      channel: 'In-App & SMS',
      priority: 'Medium',
    });
  };

  const handleConfirmDelete = () => {
    if (deleteTarget) {
      deleteAnnouncement(deleteTarget.id);
    }
    setDeleteTarget(null);
  };

  return (
    <div>
      <PageHeader
        title="Announcements & Notifications"
        subtitle="Create platform updates, scheme deadlines, and maintenance alerts for rural users."
      />

      <Row className="g-4">
        {/* Create & Publish Form */}
        <Col xs={12} xl={5}>
          <section className="adm-panel">
            <div className="adm-panel-header">
              <div>
                <h2 className="adm-panel-title">Create Announcement</h2>
                <p className="adm-panel-subtitle">Published notices also appear in topbar notifications</p>
              </div>
            </div>
            <div className="adm-panel-body">
              {formError && <div className="alert alert-danger py-2 small">{formError}</div>}

              <Form onSubmit={handlePublish}>
                <Form.Group className="mb-3" controlId="ann-title">
                  <Form.Label className="small fw-semibold">Title</Form.Label>
                  <Form.Control
                    value={form.title}
                    onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                    placeholder="e.g., Updated Mudra Loan Interest Guidance"
                  />
                </Form.Group>

                <Form.Group className="mb-3" controlId="ann-message">
                  <Form.Label className="small fw-semibold">Message</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
                    placeholder="Write clear, actionable details for entrepreneurs..."
                  />
                </Form.Group>

                <Row className="g-3 mb-3">
                  <Col sm={6}>
                    <Form.Group controlId="ann-audience">
                      <Form.Label className="small fw-semibold">Target Audience</Form.Label>
                      <Form.Select
                        value={form.audience}
                        onChange={(e) => setForm((prev) => ({ ...prev, audience: e.target.value }))}
                      >
                        <option>All Users</option>
                        <option>All Business Owners</option>
                        <option>SHG Leaders</option>
                        <option>Pending Applicants</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col sm={6}>
                    <Form.Group controlId="ann-channel">
                      <Form.Label className="small fw-semibold">Channel</Form.Label>
                      <Form.Select
                        value={form.channel}
                        onChange={(e) => setForm((prev) => ({ ...prev, channel: e.target.value }))}
                      >
                        <option>In-App & SMS</option>
                        <option>In-App Banner</option>
                        <option>In-App & Email</option>
                        <option>Email Digest</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-4" controlId="ann-priority">
                  <Form.Label className="small fw-semibold">Priority</Form.Label>
                  <Form.Select
                    value={form.priority}
                    onChange={(e) => setForm((prev) => ({ ...prev, priority: e.target.value }))}
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </Form.Select>
                </Form.Group>

                <Button type="submit" className="adm-btn-primary w-100 justify-content-center py-2">
                  <i className="bi bi-send" />
                  <span>Publish Announcement</span>
                </Button>
              </Form>
            </div>
          </section>
        </Col>

        {/* Published List */}
        <Col xs={12} xl={7}>
          <section className="adm-panel">
            <div className="adm-panel-header">
              <div>
                <h2 className="adm-panel-title">Published Announcements</h2>
                <p className="adm-panel-subtitle">Previously issued alerts and active broadcasts</p>
              </div>
              <Form.Select
                size="sm"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                style={{ width: 135 }}
                aria-label="Filter announcements"
              >
                <option value="All">All</option>
                <option value="Active">Active</option>
                <option value="Archived">Archived</option>
              </Form.Select>
            </div>

            {visibleAnnouncements.length === 0 ? (
              <EmptyState icon="bi-megaphone" title="No announcements" message="Create a new announcement using the form." />
            ) : (
              <div>
                {visibleAnnouncements.map((item) => (
                  <article key={item.id} className="adm-ann-item">
                    <div className="d-flex justify-content-between align-items-start gap-2 flex-wrap">
                      <h3 className="adm-ann-title">{item.title}</h3>
                      <div className="d-flex align-items-center gap-1">
                        <StatusBadge status={item.priority} />
                        <StatusBadge status={item.status} />
                      </div>
                    </div>

                    <p className="adm-ann-message">{item.message}</p>

                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                      <div className="adm-ann-meta">
                        <span>
                          <i className="bi bi-people me-1" />
                          {item.audience}
                        </span>
                        <span>
                          <i className="bi bi-broadcast me-1" />
                          {item.channel}
                        </span>
                        <span>
                          <i className="bi bi-calendar3 me-1" />
                          {item.publishedAt}
                        </span>
                      </div>

                      <div className="d-inline-flex gap-1">
                        <Button
                          size="sm"
                          variant="light"
                          className="border"
                          onClick={() => toggleAnnouncementStatus(item.id)}
                        >
                          {item.status === 'Active' ? 'Archive' : 'Restore'}
                        </Button>
                        <button
                          type="button"
                          className="adm-icon-btn text-danger"
                          title="Delete announcement"
                          onClick={() => setDeleteTarget(item)}
                        >
                          <i className="bi bi-trash" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </Col>
      </Row>

      <ConfirmModal
        show={Boolean(deleteTarget)}
        title="Delete Announcement"
        message={deleteTarget ? `Remove "${deleteTarget.title}" permanently?` : ''}
        confirmLabel="Delete"
        confirmVariant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default AnnouncementsNotifications;
