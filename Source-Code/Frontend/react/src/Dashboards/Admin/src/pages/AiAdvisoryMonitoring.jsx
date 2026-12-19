import { useState } from 'react';
import { Button, Col, Form, Modal, Row, Table } from 'react-bootstrap';
import AdvisoryCategoryChart from '../components/charts/AdvisoryCategoryChart';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import { useAdminData } from '../context/AdminDataContext';
import './AiAdvisoryMonitoring.css';

/**
 * AI Advisory Monitoring page: chatbot KPIs, top advisory categories,
 * failed request logs, and flagged/reported AI responses review workflow.
 */
function AiAdvisoryMonitoring() {
  const {
    aiStats,
    advisoryCategories,
    failedAiRequests,
    reportedResponses,
    summary,
    updateAiRequestStatus,
    updateReportedResponse,
  } = useAdminData();

  const [selectedFailure, setSelectedFailure] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [reportNote, setReportNote] = useState('');

  const openReportModal = (rpt) => {
    setSelectedReport(rpt);
    setReportNote(rpt.correctionNote || '');
  };

  const handleUpdateReport = (nextStatus) => {
    if (!selectedReport) return;
    updateReportedResponse(selectedReport.id, nextStatus, reportNote.trim());
    setSelectedReport(null);
  };

  return (
    <div>
      <PageHeader
        title="AI Advisory Monitoring"
        subtitle="Track chatbot usage trends, frequently asked advisory topics, failed calls, and flagged responses."
      />

      {/* AI Monitoring KPIs */}
      <Row className="g-3 mb-4">
        <Col xs={12} sm={6} xl={3}>
          <StatCard
            label="Total Chatbot Requests"
            value={aiStats.totalRequests.toLocaleString('en-IN')}
            materialIcon="smart_toy"
            tone="navy"
          />
        </Col>
        <Col xs={12} sm={6} xl={3}>
          <StatCard
            label="Successful Response Rate"
            value={`${aiStats.successRate}%`}
            icon="bi-check2-circle"
            tone="success"
            helper={`Avg latency ${aiStats.avgResponseTimeSec}s`}
          />
        </Col>
        <Col xs={12} sm={6} xl={3}>
          <StatCard
            label="Open Failed Requests"
            value={summary.openAiFailures}
            icon="bi-exclamation-triangle-fill"
            tone="danger"
            helper={`${failedAiRequests.length} logged`}
          />
        </Col>
        <Col xs={12} sm={6} xl={3}>
          <StatCard
            label="Reported AI Responses"
            value={summary.pendingAiReports}
            icon="bi-flag-fill"
            tone="warning"
            helper="Pending admin review"
          />
        </Col>
      </Row>

      {/* Most Frequently Used Advisory Categories */}
      <Row className="g-3 mb-4">
        <Col xs={12} lg={7}>
          <section className="adm-panel h-100">
            <div className="adm-panel-header">
              <div>
                <h2 className="adm-panel-title">Top Advisory Categories</h2>
                <p className="adm-panel-subtitle">Most frequently queried business assistance topics</p>
              </div>
            </div>
            <div className="adm-panel-body">
              {advisoryCategories.length === 0 ? (
                <EmptyState
                  icon="bi-bar-chart-steps"
                  title="No advisory category data"
                  message="Category usage metrics will appear once AI logs are connected."
                />
              ) : (
                <AdvisoryCategoryChart data={advisoryCategories} />
              )}
            </div>
          </section>
        </Col>

        <Col xs={12} lg={5}>
          <section className="adm-panel h-100">
            <div className="adm-panel-header">
              <div>
                <h2 className="adm-panel-title">Category Breakdown</h2>
                <p className="adm-panel-subtitle">Share of total advisory volume</p>
              </div>
            </div>
            {advisoryCategories.length === 0 ? (
              <EmptyState
                icon="bi-list-ul"
                title="No breakdown available"
                message="No advisory requests have been recorded yet."
              />
            ) : (
              <div className="table-responsive">
                <Table className="adm-table" hover>
                  <thead>
                    <tr>
                      <th>Topic</th>
                      <th className="text-end">Requests</th>
                      <th className="text-end">Share</th>
                    </tr>
                  </thead>
                  <tbody>
                    {advisoryCategories.map((item) => (
                      <tr key={item.category}>
                        <td className="fw-medium">{item.category}</td>
                        <td className="text-end">{item.requests.toLocaleString('en-IN')}</td>
                        <td className="text-end">{item.share}%</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            )}
          </section>
        </Col>
      </Row>

      {/* Failed Requests Monitor */}
      <section className="adm-panel mb-4">
        <div className="adm-panel-header">
          <div>
            <h2 className="adm-panel-title">Failed Requests Monitor</h2>
            <p className="adm-panel-subtitle">Inspect errors, retry timed-out prompts, or mark resolved</p>
          </div>
          <span className="badge bg-light text-dark border">{failedAiRequests.length} records</span>
        </div>
        {failedAiRequests.length === 0 ? (
          <EmptyState
            icon="bi-check2-all"
            title="No failed requests logged"
            message="Failed AI advisory requests will appear here for troubleshooting."
          />
        ) : (
          <div className="table-responsive">
            <Table className="adm-table" hover>
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>User & Language</th>
                  <th>Category</th>
                  <th>Error Type</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {failedAiRequests.map((req) => (
                  <tr key={req.id}>
                    <td className="fw-semibold text-nowrap">{req.id}</td>
                    <td>
                      <div>{req.userName}</div>
                      <div className="small text-muted">{req.language}</div>
                    </td>
                    <td>{req.category}</td>
                    <td>
                      <span className="text-danger fw-medium small">{req.errorType}</span>
                    </td>
                    <td className="text-nowrap small">{req.timestamp}</td>
                    <td>
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="text-end text-nowrap">
                      <div className="d-inline-flex gap-1">
                        <Button
                          size="sm"
                          variant="light"
                          className="border"
                          onClick={() => setSelectedFailure(req)}
                        >
                          Inspect
                        </Button>
                        {req.status === 'Open' && (
                          <Button
                            size="sm"
                            variant="outline-primary"
                            onClick={() => updateAiRequestStatus(req.id, 'Retried')}
                          >
                            Retry
                          </Button>
                        )}
                        {req.status !== 'Resolved' && (
                          <Button
                            size="sm"
                            variant="outline-success"
                            onClick={() => updateAiRequestStatus(req.id, 'Resolved')}
                          >
                            Resolve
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

      {/* Reported AI Responses */}
      <section className="adm-panel">
        <div className="adm-panel-header">
          <div>
            <h2 className="adm-panel-title">Reported AI Responses</h2>
            <p className="adm-panel-subtitle">User-flagged answers requiring factual or policy review</p>
          </div>
        </div>
        {reportedResponses.length === 0 ? (
          <EmptyState
            icon="bi-flag"
            title="No reported responses"
            message="Responses flagged by users for review will appear here."
          />
        ) : (
          <div className="table-responsive">
            <Table className="adm-table" hover>
              <thead>
                <tr>
                  <th>Report ID</th>
                  <th>Reported By</th>
                  <th>Category</th>
                  <th>Reason</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th className="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {reportedResponses.map((rpt) => (
                  <tr key={rpt.id}>
                    <td className="fw-semibold">{rpt.id}</td>
                    <td>{rpt.userName}</td>
                    <td>{rpt.category}</td>
                    <td>{rpt.reason}</td>
                    <td className="text-nowrap">{rpt.date}</td>
                    <td>
                      <StatusBadge status={rpt.status} />
                    </td>
                    <td className="text-end">
                      <Button
                        size="sm"
                        variant="light"
                        className="border"
                        onClick={() => openReportModal(rpt)}
                      >
                        Review
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </section>

      {/* Failed Request Inspection Modal */}
      <Modal show={Boolean(selectedFailure)} onHide={() => setSelectedFailure(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="h5 mb-0">Failed Request — {selectedFailure?.id}</Modal.Title>
        </Modal.Header>
        {selectedFailure && (
          <Modal.Body>
            <div className="mb-3">
              <p className="adm-detail-label mb-1">User Prompt ({selectedFailure.language})</p>
              <div className="adm-ai-quote">{selectedFailure.prompt}</div>
            </div>
            <div className="mb-3">
              <p className="adm-detail-label mb-1">Error Detail ({selectedFailure.errorType})</p>
              <div className="adm-ai-quote adm-ai-quote--danger">{selectedFailure.errorMessage}</div>
            </div>
            <div className="d-flex justify-content-between small text-muted">
              <span>User: {selectedFailure.userName}</span>
              <span>{selectedFailure.timestamp}</span>
            </div>
          </Modal.Body>
        )}
        <Modal.Footer>
          {selectedFailure && selectedFailure.status !== 'Resolved' && (
            <Button
              variant="success"
              onClick={() => {
                updateAiRequestStatus(selectedFailure.id, 'Resolved');
                setSelectedFailure(null);
              }}
            >
              Mark Resolved
            </Button>
          )}
          <Button variant="secondary" onClick={() => setSelectedFailure(null)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Reported Response Review Modal */}
      <Modal show={Boolean(selectedReport)} onHide={() => setSelectedReport(null)} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title className="h5 mb-0">Review Reported AI Response — {selectedReport?.id}</Modal.Title>
        </Modal.Header>
        {selectedReport && (
          <Modal.Body>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <span className="small text-muted">
                Reported by <strong>{selectedReport.userName}</strong> on {selectedReport.date} · {selectedReport.reason}
              </span>
              <StatusBadge status={selectedReport.status} />
            </div>

            <div className="mb-3">
              <p className="adm-detail-label mb-1">User Question</p>
              <div className="adm-ai-quote">{selectedReport.prompt}</div>
            </div>
            <div className="mb-3">
              <p className="adm-detail-label mb-1">Flagged AI Response</p>
              <div className="adm-ai-quote adm-ai-quote--danger">{selectedReport.aiResponse}</div>
            </div>

            <Form.Group controlId="rpt-correction-note">
              <Form.Label className="small fw-semibold">Correction / Review Note</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={reportNote}
                onChange={(e) => setReportNote(e.target.value)}
                placeholder="Document factual correction for the knowledge base team..."
              />
            </Form.Group>
          </Modal.Body>
        )}
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => handleUpdateReport('Dismissed')}>
            Dismiss Flag
          </Button>
          <Button variant="outline-primary" onClick={() => handleUpdateReport('Escalated')}>
            Escalate
          </Button>
          <Button variant="success" onClick={() => handleUpdateReport('Reviewed')}>
            Mark Reviewed
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default AiAdvisoryMonitoring;
