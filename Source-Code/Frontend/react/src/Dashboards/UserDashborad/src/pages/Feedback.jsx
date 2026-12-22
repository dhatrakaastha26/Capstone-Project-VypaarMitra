import { useMemo, useState } from 'react';
import { Button, Col, Form, Row } from 'react-bootstrap';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import { useCustomerData } from '../context/CustomerDataContext';
import './Feedback.css';

/**
 * Feedback & Support page: allows entrepreneurs to rate their experience,
 * submit suggestions or complaints, and view submission statuses.
 */
function Feedback() {
  const { feedbacks, submitFeedback, deleteFeedback, t } = useCustomerData();

  const [typeFilter, setTypeFilter] = useState('All');
  const [formState, setFormState] = useState({
    type: 'Feedback',
    rating: 5,
    message: '',
  });

  const filteredFeedbacks = useMemo(() => {
    if (typeFilter === 'All') return feedbacks;
    return feedbacks.filter((item) => item.type === typeFilter);
  }, [feedbacks, typeFilter]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formState.message.trim()) return;
    submitFeedback(formState);
    setFormState({
      type: 'Feedback',
      rating: 5,
      message: '',
    });
  };

  return (
    <div className="usr-feedback-page">
      <PageHeader
        title={t.feedback.title}
        subtitle={t.feedback.subtitle}
        icon="bi-chat-left-text-fill"
      />

      <Row className="g-3">
        {/* Left: Submit Feedback Form */}
        <Col xs={12} lg={5}>
          <section className="usr-panel h-100">
            <div className="usr-panel-header">
              <div className="usr-panel-heading-wrap">
                <span className="usr-panel-icon" aria-hidden="true">
                  <i className="bi bi-pencil-square" />
                </span>
                <div>
                  <h2 className="usr-panel-title">{t.feedback.formTitle}</h2>
                  <p className="usr-panel-subtitle">{t.feedback.formSub}</p>
                </div>
              </div>
            </div>

            <div className="usr-panel-body">
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">{t.feedback.typeLabel}</Form.Label>
                  <div className="usr-fb-type-grid">
                    <button
                      type="button"
                      className={`usr-fb-type-btn ${
                        formState.type === 'Feedback' ? 'usr-fb-type-btn--active' : ''
                      }`}
                      onClick={() => setFormState((p) => ({ ...p, type: 'Feedback' }))}
                    >
                      <i className="bi bi-hand-thumbs-up-fill" aria-hidden="true" />
                      <span>{t.feedback.typeFeedback}</span>
                    </button>
                    <button
                      type="button"
                      className={`usr-fb-type-btn ${
                        formState.type === 'Complaint' ? 'usr-fb-type-btn--complaint' : ''
                      }`}
                      onClick={() => setFormState((p) => ({ ...p, type: 'Complaint' }))}
                    >
                      <i className="bi bi-exclamation-circle-fill" aria-hidden="true" />
                      <span>{t.feedback.typeComplaint}</span>
                    </button>
                  </div>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">{t.feedback.ratingLabel}</Form.Label>
                  <div className="usr-star-row" role="radiogroup" aria-label={t.feedback.ratingLabel}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        className={`usr-star-btn ${formState.rating >= star ? 'usr-star-btn--filled' : ''}`}
                        onClick={() => setFormState((p) => ({ ...p, rating: star }))}
                        aria-label={`${star} star${star > 1 ? 's' : ''}`}
                      >
                        <i className={`bi ${formState.rating >= star ? 'bi-star-fill' : 'bi-star'}`} />
                      </button>
                    ))}
                  </div>
                </Form.Group>

                <Form.Group className="mb-4" controlId="fb-message">
                  <Form.Label className="small fw-semibold">{t.feedback.messageLabel}</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={5}
                    required
                    placeholder={t.feedback.messagePlaceholder}
                    value={formState.message}
                    onChange={(e) => setFormState((p) => ({ ...p, message: e.target.value }))}
                  />
                </Form.Group>

                <Button type="submit" className="usr-btn-primary w-100">
                  <i className="bi bi-send-fill" aria-hidden="true" />
                  <span>{t.feedback.submitBtn}</span>
                </Button>
              </Form>
            </div>
          </section>
        </Col>

        {/* Right: Submitted Feedback History */}
        <Col xs={12} lg={7}>
          <section className="usr-panel h-100">
            <div className="usr-panel-header">
              <div className="usr-panel-heading-wrap">
                <span className="usr-panel-icon" aria-hidden="true">
                  <i className="bi bi-chat-left-text-fill" />
                </span>
                <div>
                  <h2 className="usr-panel-title">{t.feedback.historyTitle}</h2>
                  <p className="usr-panel-subtitle">{t.feedback.historySub}</p>
                </div>
              </div>

              {feedbacks.length > 0 && (
                <div className="usr-filter-pills">
                  {['All', 'Feedback', 'Complaint'].map((filterKey) => (
                    <button
                      key={filterKey}
                      type="button"
                      className={`usr-filter-pill ${typeFilter === filterKey ? 'usr-filter-pill--active' : ''}`}
                      onClick={() => setTypeFilter(filterKey)}
                    >
                      {filterKey === 'All'
                        ? t.feedback.all
                        : filterKey === 'Feedback'
                        ? t.feedback.typeFeedback
                        : t.feedback.typeComplaint}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="usr-panel-body">
              {filteredFeedbacks.length === 0 ? (
                <EmptyState
                  icon="bi-chat-left-text"
                  title={t.feedback.emptyTitle}
                  message={t.feedback.emptyMsg}
                />
              ) : (
                <ul className="usr-fb-list">
                  {filteredFeedbacks.map((item) => (
                    <li key={item.id} className="usr-fb-item">
                      <div className="d-flex align-items-start justify-content-between gap-2 mb-2">
                        <div className="d-flex align-items-center flex-wrap gap-2">
                          <span className="usr-fb-id">{item.id}</span>
                          <StatusBadge status={item.type} />
                          <StatusBadge status={item.status} />
                        </div>

                        <div className="d-flex align-items-center gap-2">
                          <span className="usr-fb-stars" aria-label={`${item.rating} out of 5 stars`}>
                            {[1, 2, 3, 4, 5].map((s) => (
                              <i
                                key={s}
                                className={`bi ${s <= item.rating ? 'bi-star-fill' : 'bi-star'}`}
                              />
                            ))}
                          </span>
                          <button
                            type="button"
                            className="usr-txn-del-btn"
                            aria-label={`Delete ${item.id}`}
                            onClick={() => deleteFeedback(item.id)}
                          >
                            <i className="bi bi-trash" />
                          </button>
                        </div>
                      </div>

                      <p className="usr-fb-item__msg">{item.message}</p>
                      <div className="usr-fb-item__meta">
                        <span>{item.submittedAt}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </Col>
      </Row>
    </div>
  );
}

export default Feedback;
