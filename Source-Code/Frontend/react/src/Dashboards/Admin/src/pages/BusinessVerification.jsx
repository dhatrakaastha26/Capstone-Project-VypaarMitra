import { useMemo, useState } from 'react';
import { Button, Col, Form, Modal, Row, Table } from 'react-bootstrap';
import ConfirmModal from '../components/common/ConfirmModal';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import { useAdminData } from '../context/AdminDataContext';
import './BusinessVerification.css';

/**
 * Business Verification page: review pending applications, inspect submitted documents,
 * and Approve or Reject applications with review notes.
 */
function BusinessVerification() {
  const { businesses, summary, verifyBusiness } = useAdminData();

  const [tab, setTab] = useState('Pending');
  const [inspectBiz, setInspectBiz] = useState(null);
  const [actionTarget, setActionTarget] = useState(null); // { biz, decision }
  const [reviewNote, setReviewNote] = useState('');

  const filteredList = useMemo(() => {
    if (tab === 'All') return businesses;
    return businesses.filter((biz) => biz.status === tab);
  }, [businesses, tab]);

  const openActionModal = (biz, decision) => {
    setActionTarget({ biz, decision });
    setReviewNote(
      decision === 'Approved'
        ? 'KYC and submitted documents verified successfully.'
        : ''
    );
  };

  const handleConfirmAction = () => {
    if (actionTarget) {
      verifyBusiness(actionTarget.biz.id, actionTarget.decision, reviewNote.trim());
      if (inspectBiz && inspectBiz.id === actionTarget.biz.id) {
        setInspectBiz((prev) =>
          prev ? { ...prev, status: actionTarget.decision, reviewNotes: reviewNote.trim() || prev.reviewNotes } : null
        );
      }
    }
    setActionTarget(null);
    setReviewNote('');
  };

  const tabs = [
    { key: 'Pending', label: 'Pending Review', count: summary.pendingBusinesses },
    { key: 'Approved', label: 'Approved', count: summary.approvedBusinesses },
    { key: 'Rejected', label: 'Rejected', count: summary.rejectedBusinesses },
    { key: 'All', label: 'All Applications', count: summary.totalBusinesses },
  ];

  return (
    <div>
      <PageHeader
        title="Business Verification"
        subtitle="Inspect submitted rural enterprise applications and issue Approve or Reject decisions."
      />

      <Row className="g-3 mb-4">
        <Col xs={12} sm={4}>
          <StatCard
            label="Pending Applications"
            value={summary.pendingBusinesses}
            icon="bi-hourglass-split"
            tone="warning"
            helper="Awaiting document review"
          />
        </Col>
        <Col xs={12} sm={4}>
          <StatCard
            label="Approved Businesses"
            value={summary.approvedBusinesses}
            icon="bi-patch-check-fill"
            tone="success"
            helper="Verified & visible on platform"
          />
        </Col>
        <Col xs={12} sm={4}>
          <StatCard
            label="Rejected Applications"
            value={summary.rejectedBusinesses}
            icon="bi-x-circle-fill"
            tone="danger"
            helper="Returned for corrections"
          />
        </Col>
      </Row>

      <section className="adm-panel">
        <div className="adm-panel-header">
          <div className="adm-verif-tabs">
            {tabs.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`adm-verif-tab ${tab === item.key ? 'adm-verif-tab--active' : ''}`}
                onClick={() => setTab(item.key)}
              >
                <span>{item.label}</span>
                <span className="adm-verif-tab__count">{item.count}</span>
              </button>
            ))}
          </div>
        </div>

        {filteredList.length === 0 ? (
          <EmptyState
            icon="bi-patch-check"
            title={`No ${tab.toLowerCase()} applications`}
            message="All applications in this queue have been processed."
          />
        ) : (
          <div className="table-responsive">
            <Table className="adm-table" hover>
              <thead>
                <tr>
                  <th>Application</th>
                  <th>Owner & Contact</th>
                  <th>Location</th>
                  <th>Documents</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredList.map((biz) => (
                  <tr key={biz.id}>
                    <td>
                      <div className="fw-semibold text-dark">{biz.name}</div>
                      <div className="small text-muted">
                        {biz.id} · {biz.category}
                      </div>
                    </td>
                    <td>
                      <div>{biz.ownerName}</div>
                      <div className="small text-muted">{biz.ownerPhone}</div>
                    </td>
                    <td>
                      <div>{biz.village}</div>
                      <div className="small text-muted">{biz.district}</div>
                    </td>
                    <td>
                      <span className="badge bg-light text-dark border">
                        {(biz.documents || []).length} files
                      </span>
                    </td>
                    <td className="text-nowrap">{biz.registeredDate}</td>
                    <td>
                      <StatusBadge status={biz.status} />
                    </td>
                    <td className="text-end text-nowrap">
                      <div className="d-inline-flex gap-1">
                        <Button
                          size="sm"
                          variant="light"
                          className="border"
                          onClick={() => setInspectBiz(biz)}
                        >
                          View
                        </Button>
                        {biz.status !== 'Approved' && (
                          <Button
                            size="sm"
                            variant="success"
                            onClick={() => openActionModal(biz, 'Approved')}
                          >
                            Approve
                          </Button>
                        )}
                        {biz.status !== 'Rejected' && (
                          <Button
                            size="sm"
                            variant="outline-danger"
                            onClick={() => openActionModal(biz, 'Rejected')}
                          >
                            Reject
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </section>

      {/* Application Inspection Modal */}
      <Modal show={Boolean(inspectBiz)} onHide={() => setInspectBiz(null)} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title className="h5 mb-0">Application Review — {inspectBiz?.id}</Modal.Title>
        </Modal.Header>
        {inspectBiz && (
          <Modal.Body>
            <div className="d-flex justify-content-between align-items-start gap-2 pb-3 mb-3 border-bottom">
              <div>
                <h3 className="h6 fw-bold mb-1">{inspectBiz.name}</h3>
                <div className="small text-muted">
                  {inspectBiz.category} · Reg No: {inspectBiz.registrationNo}
                </div>
              </div>
              <StatusBadge status={inspectBiz.status} />
            </div>

            <Row className="g-3 mb-3">
              <Col sm={6}>
                <p className="adm-detail-label">Applicant Name</p>
                <p className="adm-detail-value">{inspectBiz.ownerName}</p>
              </Col>
              <Col sm={6}>
                <p className="adm-detail-label">Phone / Email</p>
                <p className="adm-detail-value">
                  {inspectBiz.ownerPhone} ({inspectBiz.ownerEmail})
                </p>
              </Col>
              <Col sm={6}>
                <p className="adm-detail-label">Village & District</p>
                <p className="adm-detail-value">
                  {inspectBiz.village}, {inspectBiz.district}, {inspectBiz.state}
                </p>
              </Col>
              <Col sm={6}>
                <p className="adm-detail-label">Declared Turnover</p>
                <p className="adm-detail-value">
                  {inspectBiz.monthlyTurnover} / month · {inspectBiz.employees} staff
                </p>
              </Col>
            </Row>

            <div className="mb-3">
              <p className="adm-detail-label mb-2">Submitted Verification Documents</p>
              <div className="d-flex flex-column gap-2">
                {(inspectBiz.documents || []).map((doc) => (
                  <div key={doc} className="adm-doc-check">
                    <span>
                      <i className="bi bi-file-earmark-text me-2 text-secondary" />
                      {doc}
                    </span>
                    <span className="small text-success fw-medium">
                      <i className="bi bi-check-circle me-1" />
                      Uploaded
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3 rounded bg-light border">
              <p className="adm-detail-label mb-1">Current Verification Note</p>
              <p className="small mb-0 text-secondary">
                {inspectBiz.reviewNotes || 'No review remarks recorded yet.'}
              </p>
            </div>
          </Modal.Body>
        )}
        <Modal.Footer>
          {inspectBiz && inspectBiz.status !== 'Rejected' && (
            <Button
              variant="outline-danger"
              onClick={() => openActionModal(inspectBiz, 'Rejected')}
            >
              Reject
            </Button>
          )}
          {inspectBiz && inspectBiz.status !== 'Approved' && (
            <Button
              variant="success"
              onClick={() => openActionModal(inspectBiz, 'Approved')}
            >
              Approve
            </Button>
          )}
          <Button variant="secondary" onClick={() => setInspectBiz(null)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Approve / Reject Confirmation Modal with Remarks */}
      <ConfirmModal
        show={Boolean(actionTarget)}
        title={
          actionTarget?.decision === 'Approved'
            ? 'Approve Business Application'
            : 'Reject Business Application'
        }
        message={
          actionTarget
            ? `Confirm marking "${actionTarget.biz.name}" as ${actionTarget.decision}.`
            : ''
        }
        confirmLabel={actionTarget?.decision === 'Approved' ? 'Approve Application' : 'Reject Application'}
        confirmVariant={actionTarget?.decision === 'Approved' ? 'success' : 'danger'}
        onConfirm={handleConfirmAction}
        onCancel={() => setActionTarget(null)}
      >
        <Form.Group controlId="adm-review-note">
          <Form.Label className="small fw-semibold">
            {actionTarget?.decision === 'Rejected' ? 'Reason for Rejection' : 'Verification Note (Optional)'}
          </Form.Label>
          <Form.Control
            as="textarea"
            rows={2}
            value={reviewNote}
            onChange={(e) => setReviewNote(e.target.value)}
            placeholder={
              actionTarget?.decision === 'Rejected'
                ? 'e.g., Address proof blurry or missing license document.'
                : 'Add internal review remarks...'
            }
          />
        </Form.Group>
      </ConfirmModal>
    </div>
  );
}

export default BusinessVerification;
