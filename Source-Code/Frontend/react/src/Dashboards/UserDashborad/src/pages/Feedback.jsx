import { useCallback, useEffect, useState } from 'react';
import { Alert, Badge, Button, Col, Form, Row, Spinner } from 'react-bootstrap';
import { feedbackApi, getApiErrorMessage } from '../../../../api/apiClient';
import { getCommonLabels } from '../../../../data/dashboardCommonLabels';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import { useCustomerData } from '../context/CustomerDataContext';
import './Feedback.css';

const FEEDBACK_CATEGORIES = [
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

function Feedback() {
  const { language, showToast, t } = useCustomerData();
  const labels = getCommonLabels(language);

  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState(FEEDBACK_CATEGORIES[0]);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadMine = useCallback(async () => {
    setLoading(true);
    try {
      const res = await feedbackApi.listMine({ page: 1, limit: 50 });
      setItems(res?.feedback || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load your feedback submissions.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMine();
  }, [loadMine]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (subject.trim().length < 3 || message.trim().length < 5) {
      setError('Please enter a subject (3+ chars) and message (5+ chars).');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await feedbackApi.submit({
        rating,
        category,
        subject: subject.trim(),
        message: message.trim(),
      });
      showToast(res?.message || 'Feedback submitted.');
      setSubject('');
      setMessage('');
      setRating(5);
      await loadMine();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to submit feedback right now.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="usr-feedback-page">
      <PageHeader
        title={t.feedback?.title || 'Feedback & Support'}
        subtitle={t.feedback?.subtitle || 'Share your experience and track moderation status of your submissions.'}
        icon="bi-chat-left-text-fill"
      />

      {error && <Alert variant="danger" className="small">{error}</Alert>}

      <Row className="g-3">
        <Col xs={12} lg={5}>
          <section className="usr-panel h-100">
            <div className="usr-panel-header">
              <h2 className="usr-panel-title mb-0">{t.feedback?.formTitle || 'Submit Feedback'}</h2>
            </div>
            <div className="usr-panel-body">
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">{t.feedback?.ratingLabel || 'Rating'}</Form.Label>
                  <div className="d-flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Button
                        key={star}
                        type="button"
                        size="sm"
                        className={star <= rating ? 'usr-btn-gold' : 'usr-btn-primary'}
                        onClick={() => setRating(star)}
                        aria-label={`${star} star`}
                      >
                        <i className="bi bi-star-fill" />
                      </Button>
                    ))}
                  </div>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">{labels.category}</Form.Label>
                  <Form.Select value={category} onChange={(e) => setCategory(e.target.value)}>
                    {FEEDBACK_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">{t.feedback?.subjectLabel || 'Subject'}</Form.Label>
                  <Form.Control
                    maxLength={120}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={t.feedback?.subjectPlaceholder || 'Brief summary'}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">{t.feedback?.messageLabel || 'Message'}</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    maxLength={1000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t.feedback?.messagePlaceholder || 'Share details…'}
                    required
                  />
                </Form.Group>

                <Button type="submit" className="usr-btn-primary w-100" disabled={submitting}>
                  {submitting ? <Spinner animation="border" size="sm" /> : (t.feedback?.submitBtn || 'Submit Feedback')}
                </Button>
              </Form>
            </div>
          </section>
        </Col>

        <Col xs={12} lg={7}>
          <section className="usr-panel h-100">
            <div className="usr-panel-header">
              <h2 className="usr-panel-title mb-0">{t.feedback?.historyTitle || 'My Submissions'}</h2>
            </div>
            <div className="usr-panel-body">
              {loading ? (
                <div className="text-center py-5"><Spinner animation="border" size="sm" /></div>
              ) : items.length === 0 ? (
                <EmptyState
                  icon="bi-chat-left-text"
                  title={t.feedback?.emptyTitle || 'No feedback submitted yet'}
                  message={t.feedback?.emptyMsg || 'Submit the form to share your suggestions.'}
                />
              ) : (
                <div className="d-flex flex-column gap-2">
                  {items.map((item) => (
                    <div key={item.id} className="p-3 rounded-3 border">
                      <div className="d-flex justify-content-between align-items-start gap-2 flex-wrap">
                        <div className="min-w-0">
                          <div className="fw-semibold small text-break">{item.subject}</div>
                          <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                            {item.category} · {'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)}
                          </div>
                        </div>
                        <div className="d-flex gap-1 align-items-center">
                          <Badge bg={item.status === 'Resolved' ? 'success' : item.status === 'Rejected' ? 'danger' : item.status === 'Reviewed' ? 'info' : 'warning'}>
                            {labels.enums[item.status] || item.status}
                          </Badge>
                          {item.isPublic && <Badge bg="success">Public</Badge>}
                        </div>
                      </div>
                      <p className="small text-muted mb-1 mt-2 text-break">{item.message}</p>
                      <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                        {item.createdAt ? new Date(item.createdAt).toLocaleString('en-IN') : ''}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </Col>
      </Row>
    </div>
  );
}

export default Feedback;
