import { useMemo, useState } from 'react';
import { Button, Col, Form, Modal, Row, Table } from 'react-bootstrap';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import { useAdminData } from '../context/AdminDataContext';
import './FeedbackComplaints.css';

/**
 * Feedback & Complaints page: review user submissions and update ticket resolution status & notes.
 */
function FeedbackComplaints() {
  const { feedbacks, updateFeedback } = useAdminData();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [selectedTicket, setSelectedTicket] = useState(null);
  const [draftStatus, setDraftStatus] = useState('Open');
  const [draftNote, setDraftNote] = useState('');

  const counts = useMemo(
    () => ({
      total: feedbacks.length,
      open: feedbacks.filter((f) => f.status === 'Open').length,
      inProgress: feedbacks.filter((f) => f.status === 'In Progress').length,
      resolved: feedbacks.filter((f) => f.status === 'Resolved').length,
    }),
    [feedbacks]
  );

  const filteredFeedbacks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return feedbacks.filter((item) => {
      const matchesQ =
        !q ||
        item.subject.toLowerCase().includes(q) ||
        item.userName.toLowerCase().includes(q) ||
        item.district.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q);
      const matchesType = typeFilter === 'All' || item.type === typeFilter;
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
      return matchesQ && matchesType && matchesStatus;
    });
  }, [feedbacks, search, typeFilter, statusFilter]);

  const openTicket = (ticket) => {
    setSelectedTicket(ticket);
    setDraftStatus(ticket.status);
    setDraftNote(ticket.adminNote || '');
  };

  const handleSaveTicket = (e) => {
    e.preventDefault();
    if (!selectedTicket) return;
    updateFeedback(selectedTicket.id, draftStatus, draftNote.trim());
    setSelectedTicket(null);
  };

  return (
    <div>
      <PageHeader
        title="Feedback & Complaints"
        subtitle="Track entrepreneur feedback, support complaints, and resolution progress."
      />

      <Row className="g-3 mb-4">
        <Col xs={6} lg={3}>
          <StatCard label="Total Submissions" value={counts.total} icon="bi-chat-left-text-fill" tone="navy" />
        </Col>
        <Col xs={6} lg={3}>
          <StatCard label="Open Tickets" value={counts.open} icon="bi-exclamation-circle-fill" tone="danger" />
        </Col>
        <Col xs={6} lg={3}>
          <StatCard label="In Progress" value={counts.inProgress} icon="bi-clock-history" tone="warning" />
        </Col>
        <Col xs={6} lg={3}>
          <StatCard label="Resolved" value={counts.resolved} icon="bi-check-circle-fill" tone="success" />
        </Col>
      </Row>

      <section className="adm-panel">
        <div className="adm-panel-header">
          <div className="adm-filter-bar w-100">
            <div className="adm-search-input-wrap">
              <i className="bi bi-search" aria-hidden="true" />
              <Form.Control
                type="search"
                placeholder="Search subject, user name, or district..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <Form.Select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              style={{ maxWidth: 160 }}
              aria-label="Filter by type"
            >
              <option value="All">All Types</option>
              <option value="Feedback">Feedback</option>
              <option value="Complaint">Complaint</option>
            </Form.Select>

            <Form.Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ maxWidth: 165 }}
              aria-label="Filter by status"
            >
              <option value="All">All Statuses</option>
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </Form.Select>
          </div>
        </div>

        {filteredFeedbacks.length === 0 ? (
          <EmptyState
            icon="bi-chat-square-text"
            title="No tickets matched"
            message="Try adjusting your filters or search query."
          />
        ) : (
          <div className="table-responsive">
            <Table className="adm-table" hover>
              <thead>
                <tr>
                  <th>Ticket</th>
                  <th>User & District</th>
                  <th>Type</th>
                  <th>Priority</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th className="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredFeedbacks.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="fw-semibold text-dark">{item.subject}</div>
                      <div className="small text-muted">{item.id}</div>
                    </td>
                    <td>
                      <div>{item.userName}</div>
                      <div className="small text-muted">{item.district}</div>
                    </td>
                    <td>
                      <StatusBadge status={item.type} />
                    </td>
                    <td>
                      <StatusBadge status={item.priority} />
                    </td>
                    <td className="text-nowrap">{item.date}</td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="text-end">
                      <Button size="sm" variant="light" className="border" onClick={() => openTicket(item)}>
                        View & Update
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </section>

      {/* View & Update Status Modal */}
      <Modal show={Boolean(selectedTicket)} onHide={() => setSelectedTicket(null)} centered size="lg">
        <Form onSubmit={handleSaveTicket}>
          <Modal.Header closeButton>
            <Modal.Title className="h5 mb-0">
              {selectedTicket?.type} Details — {selectedTicket?.id}
            </Modal.Title>
          </Modal.Header>
          {selectedTicket && (
            <Modal.Body>
              <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                <div>
                  <h3 className="h6 fw-bold mb-1">{selectedTicket.subject}</h3>
                  <div className="small text-muted">
                    Submitted by {selectedTicket.userName} ({selectedTicket.district}) on{' '}
                    {selectedTicket.date}
                  </div>
                </div>
                <StatusBadge status={selectedTicket.priority} />
              </div>

              <div className="adm-fbk-message-box mb-3">{selectedTicket.message}</div>

              <Row className="g-3">
                <Col sm={5}>
                  <Form.Group controlId="fbk-status">
                    <Form.Label className="small fw-semibold">Update Status</Form.Label>
                    <Form.Select value={draftStatus} onChange={(e) => setDraftStatus(e.target.value)}>
                      <option value="Open">Open</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col xs={12}>
                  <Form.Group controlId="fbk-note">
                    <Form.Label className="small fw-semibold">Admin Resolution Note</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      value={draftNote}
                      onChange={(e) => setDraftNote(e.target.value)}
                      placeholder="Record follow-up action or response sent to user..."
                    />
                  </Form.Group>
                </Col>
              </Row>
            </Modal.Body>
          )}
          <Modal.Footer>
            <Button variant="light" className="border" onClick={() => setSelectedTicket(null)}>
              Cancel
            </Button>
            <Button type="submit" className="adm-btn-primary">
              Save Update
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}

export default FeedbackComplaints;
