import { useCallback, useEffect, useState } from 'react';
import { Alert, Badge, Button, Col, Form, Row, Spinner, Table } from 'react-bootstrap';
import { getAdminLabels } from '../../../../data/adminUiTranslations';
import { getCommonLabels } from '../../../../data/dashboardCommonLabels';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import { useAdminData } from '../context/AdminDataContext';
import './FeedbackComplaints.css';

const STATUSES = ['Pending', 'Reviewed', 'Resolved', 'Rejected'];
const CATEGORIES = [
  'General Experience',
  'Dashboard Usability',
  'AI Business Advisor',
  'Business Ideas',
  'Financial Management',
  'Government Schemes',
  'Local Market Insights',
  'My Business Profile',
  'Language & Translation',
  'Other',
];

function FeedbackComplaints() {
  const { adminApi, language, getApiErrorMessage, showToast } = useAdminData();
  const adm = getAdminLabels(language);
  const common = getCommonLabels(language);

  const [items, setItems] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [rating, setRating] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.listFeedback({
        page: 1,
        limit: 100,
        category,
        status,
        rating,
        dateFrom,
        dateTo,
      });
      setItems(res?.feedback || []);
      setTotalCount(res?.totalCount ?? (res?.feedback || []).length);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load customer feedback.'));
    } finally {
      setLoading(false);
    }
  }, [adminApi, category, status, rating, dateFrom, dateTo, getApiErrorMessage]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusChange = async (item, nextStatus) => {
    setBusyId(item.id);
    try {
      await adminApi.updateFeedbackStatus(item.id, { status: nextStatus });
      showToast(`Marked as ${nextStatus}.`);
      await load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to update status.'), 'danger');
    } finally {
      setBusyId(null);
    }
  };

  const handleVisibility = async (item, nextPublic) => {
    setBusyId(item.id);
    try {
      await adminApi.updateFeedbackVisibility(item.id, nextPublic);
      showToast(nextPublic ? 'Approved for public homepage.' : 'Removed from public homepage.');
      await load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to update visibility.'), 'danger');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <PageHeader
        title={`${adm.feedback.title} (${totalCount})`}
        subtitle={adm.feedback.subtitle}
        actions={
          <Button className="adm-btn-outline" onClick={load}>
            <i className="bi bi-arrow-clockwise me-1" />
            {common.refresh}
          </Button>
        }
      />

      {error && <Alert variant="danger" className="small">{error}</Alert>}

      <section className="adm-panel mb-3">
        <div className="adm-panel-body">
          <Row className="g-2 align-items-end">
            <Col xs={12} sm={6} md={3}>
              <Form.Label className="small fw-semibold">{common.category}</Form.Label>
              <Form.Select size="sm" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">{adm.feedback.filterCategory}</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </Form.Select>
            </Col>
            <Col xs={6} md={2}>
              <Form.Label className="small fw-semibold">{common.status}</Form.Label>
              <Form.Select size="sm" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="">{adm.feedback.filterStatus}</option>
                {STATUSES.map((s) => <option key={s} value={s}>{common.enums[s] || s}</option>)}
              </Form.Select>
            </Col>
            <Col xs={6} md={2}>
              <Form.Label className="small fw-semibold">Rating</Form.Label>
              <Form.Select size="sm" value={rating} onChange={(e) => setRating(e.target.value)}>
                <option value="">{adm.feedback.filterRating}</option>
                {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{r} ★</option>)}
              </Form.Select>
            </Col>
            <Col xs={6} md={2}>
              <Form.Label className="small fw-semibold">From</Form.Label>
              <Form.Control size="sm" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            </Col>
            <Col xs={6} md={2}>
              <Form.Label className="small fw-semibold">To</Form.Label>
              <Form.Control size="sm" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            </Col>
            <Col xs={12} md={1} className="d-grid">
              <Button
                size="sm"
                className="adm-btn-outline"
                onClick={() => { setCategory(''); setStatus(''); setRating(''); setDateFrom(''); setDateTo(''); }}
              >
                Reset
              </Button>
            </Col>
          </Row>
        </div>
      </section>

      <section className="adm-panel">
        <div className="adm-panel-body">
          {loading ? (
            <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>
          ) : items.length === 0 ? (
            <EmptyState
              icon="bi-chat-left-text"
              title={adm.feedback.emptyTitle}
              message={adm.feedback.emptyMsg}
            />
          ) : (
            <div className="table-responsive">
              <Table hover className="align-middle mb-0">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Feedback</th>
                    <th>Rating</th>
                    <th>Status</th>
                    <th>Public</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td className="small">
                        <div className="fw-semibold">{item.customer?.name || 'Customer'}</div>
                        <div className="text-muted">{item.customer?.email || ''}</div>
                      </td>
                      <td className="small" style={{ maxWidth: 320 }}>
                        <div className="fw-semibold text-break">{item.subject}</div>
                        <div className="text-muted text-break">{item.message}</div>
                        <div className="text-muted mt-1" style={{ fontSize: '0.72rem' }}>
                          {item.category} · {item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-IN') : ''}
                        </div>
                      </td>
                      <td className="small text-nowrap">{'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)}</td>
                      <td>
                        <Form.Select
                          size="sm"
                          style={{ width: 128 }}
                          disabled={busyId === item.id}
                          value={item.status}
                          onChange={(e) => handleStatusChange(item, e.target.value)}
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>{common.enums[s] || s}</option>
                          ))}
                        </Form.Select>
                      </td>
                      <td>
                        <Badge bg={item.isPublic ? 'success' : 'secondary'}>
                          {item.isPublic ? adm.feedback.publicBadge : adm.feedback.privateBadge}
                        </Badge>
                      </td>
                      <td className="text-end text-nowrap">
                        {item.isPublic ? (
                          <Button
                            size="sm"
                            variant="outline-danger"
                            disabled={busyId === item.id}
                            onClick={() => handleVisibility(item, false)}
                          >
                            {adm.feedback.revokePublic}
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            className="adm-btn-primary"
                            disabled={busyId === item.id || (item.status !== 'Reviewed' && item.status !== 'Resolved')}
                            title={item.status !== 'Reviewed' && item.status !== 'Resolved' ? 'Mark Reviewed or Resolved first' : undefined}
                            onClick={() => handleVisibility(item, true)}
                          >
                            {adm.feedback.approvePublic}
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default FeedbackComplaints;
