import { useMemo, useRef, useState } from 'react';
import { Button, Col, Form, Row } from 'react-bootstrap';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import { useCustomerData } from '../context/CustomerDataContext';
import './Feedback.css';

const MAX_REVIEW_LENGTH = 500;

const FEEDBACK_CATEGORIES = [
  'General Experience',
  'Dashboard Usability',
  'AI Business Advisor',
  'Financial Management',
  'Government Schemes',
  'Local Market Insights',
  'My Business Profile',
  'Support & Complaints',
];

const RATING_LABELS = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};

function renderStars(score) {
  return [1, 2, 3, 4, 5].map((star) => (
    <i
      key={star}
      className={`bi ${star <= Math.round(score) ? 'bi-star-fill' : 'bi-star'}`}
      aria-hidden="true"
    />
  ));
}

function getInitials(name, fallback = 'EN') {
  const clean = String(name || '').trim();
  if (!clean) return fallback;
  return clean
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

/**
 * Feedback & Reviews page: compact, elegant summary strip, interactive review composer
 * with character counter, 5-to-1 rating breakdown bars, and filterable reviews feed.
 */
function Feedback() {
  const { feedbacks, profile, submitFeedback, deleteFeedback, t } = useCustomerData();

  const [typeFilter, setTypeFilter] = useState('All');
  const [starFilter, setStarFilter] = useState(0); // 0 = All
  const [hoverRating, setHoverRating] = useState(0);
  const [formState, setFormState] = useState({
    type: 'Feedback',
    category: FEEDBACK_CATEGORIES[0],
    rating: 5,
    message: '',
  });

  const composerRef = useRef(null);
  const messageRef = useRef(null);

  const stats = useMemo(() => {
    const total = feedbacks.length;
    if (total === 0) {
      return {
        total: 0,
        avg: 0,
        satisfaction: 0,
        breakdown: [5, 4, 3, 2, 1].map((star) => ({ star, count: 0, pct: 0 })),
      };
    }

    const sum = feedbacks.reduce((acc, item) => acc + (Number(item.rating) || 0), 0);
    const avg = sum / total;
    const positive = feedbacks.filter((item) => (Number(item.rating) || 0) >= 4).length;
    const satisfaction = Math.round((positive / total) * 100);
    const breakdown = [5, 4, 3, 2, 1].map((star) => {
      const count = feedbacks.filter((item) => Number(item.rating) === star).length;
      return {
        star,
        count,
        pct: Math.round((count / total) * 100),
      };
    });

    return { total, avg, satisfaction, breakdown };
  }, [feedbacks]);

  const filteredFeedbacks = useMemo(() => {
    return feedbacks.filter((item) => {
      const matchesType = typeFilter === 'All' || item.type === typeFilter;
      const matchesStar = starFilter === 0 || Number(item.rating) === starFilter;
      return matchesType && matchesStar;
    });
  }, [feedbacks, typeFilter, starFilter]);

  const activeRating = hoverRating || formState.rating;

  const scrollToComposer = () => {
    composerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => messageRef.current?.focus(), 300);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formState.message.trim()) return;
    submitFeedback({
      type: formState.type,
      category: formState.category,
      rating: formState.rating,
      message: formState.message,
    });
    setFormState({
      type: 'Feedback',
      category: FEEDBACK_CATEGORIES[0],
      rating: 5,
      message: '',
    });
    setHoverRating(0);
  };

  const defaultAuthor = profile.fullName?.trim() || t.brand.entrepreneur;

  return (
    <div className="usr-feedback-page">
      <PageHeader
        title={t.feedback.title}
        subtitle={t.feedback.subtitle}
        icon="bi-star-fill"
        actions={
          <Button type="button" className="usr-btn-gold btn-sm" onClick={scrollToComposer}>
            <i className="bi bi-pencil-square" aria-hidden="true" />
            <span>Write Review</span>
          </Button>
        }
      />

      {/* 1. Compact Rating Overview & KPI Strip */}
      <Row className="g-3 mb-3">
        <Col xs={12} md={5} xl={4}>
          <div className="usr-fb-hero-card">
            <div className="usr-fb-hero-card__score">
              {stats.total > 0 ? stats.avg.toFixed(1) : '0.0'}
            </div>
            <div className="usr-fb-hero-card__meta">
              <div className="usr-fb-hero-card__stars" aria-label={`${stats.avg.toFixed(1)} out of 5 stars`}>
                {renderStars(stats.avg)}
              </div>
              <p className="usr-fb-hero-card__caption">
                Based on {stats.total} {stats.total === 1 ? 'review' : 'reviews'}
              </p>
            </div>
          </div>
        </Col>

        <Col xs={12} md={7} xl={8}>
          <Row className="g-3 h-100">
            <Col xs={12} sm={4}>
              <div className="usr-fb-metric-card">
                <span className="usr-fb-metric-card__label">
                  <i className="bi bi-award-fill" aria-hidden="true" />
                  Average Rating
                </span>
                <div className="usr-fb-metric-card__value">
                  {stats.total > 0 ? stats.avg.toFixed(1) : '0.0'}
                  <span className="usr-fb-metric-card__unit"> / 5</span>
                </div>
              </div>
            </Col>
            <Col xs={12} sm={4}>
              <div className="usr-fb-metric-card">
                <span className="usr-fb-metric-card__label">
                  <i className="bi bi-chat-square-text-fill" aria-hidden="true" />
                  Total Reviews
                </span>
                <div className="usr-fb-metric-card__value">{stats.total}</div>
              </div>
            </Col>
            <Col xs={12} sm={4}>
              <div className="usr-fb-metric-card">
                <span className="usr-fb-metric-card__label">
                  <i className="bi bi-emoji-smile-fill" aria-hidden="true" />
                  Satisfaction
                </span>
                <div className="usr-fb-metric-card__value usr-fb-metric-card__value--success">
                  {stats.satisfaction}%
                </div>
              </div>
            </Col>
          </Row>
        </Col>
      </Row>

      {/* 2. Write Your Review (Full Width) */}
      <section className="usr-panel mb-3" ref={composerRef}>
        <div className="usr-fb-section-head">
          <div className="d-flex align-items-center gap-2">
            <span className="usr-fb-mini-icon" aria-hidden="true">
              <i className="bi bi-pencil-fill" />
            </span>
            <div>
              <h2 className="usr-fb-section-title">Write Your Review</h2>
              <p className="usr-fb-section-sub">{t.feedback.formSub}</p>
            </div>
          </div>

          <div className="usr-fb-type-toggle" role="group" aria-label={t.feedback.typeLabel}>
            <button
              type="button"
              className={`usr-fb-type-pill ${
                formState.type === 'Feedback' ? 'usr-fb-type-pill--active' : ''
              }`}
              onClick={() => setFormState((p) => ({ ...p, type: 'Feedback' }))}
            >
              <i className="bi bi-hand-thumbs-up-fill" aria-hidden="true" />
              <span>{t.feedback.typeFeedback}</span>
            </button>
            <button
              type="button"
              className={`usr-fb-type-pill ${
                formState.type === 'Complaint' ? 'usr-fb-type-pill--complaint' : ''
              }`}
              onClick={() => setFormState((p) => ({ ...p, type: 'Complaint' }))}
            >
              <i className="bi bi-exclamation-circle-fill" aria-hidden="true" />
              <span>{t.feedback.typeComplaint}</span>
            </button>
          </div>
        </div>

        <div className="usr-fb-section-body">
          <Form onSubmit={handleSubmit}>
            <Row className="g-2 align-items-end mb-2">
              <Col xs={12} md={6}>
                <Form.Group>
                  <Form.Label className="usr-fb-label">{t.feedback.ratingLabel}</Form.Label>
                  <div className="d-flex align-items-center gap-2">
                    <div
                      className="usr-star-row"
                      role="radiogroup"
                      aria-label={t.feedback.ratingLabel}
                      onMouseLeave={() => setHoverRating(0)}
                    >
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          className={`usr-star-btn ${
                            activeRating >= star ? 'usr-star-btn--filled' : ''
                          }`}
                          onMouseEnter={() => setHoverRating(star)}
                          onClick={() => setFormState((p) => ({ ...p, rating: star }))}
                          aria-label={`${star} star${star > 1 ? 's' : ''}`}
                        >
                          <i
                            className={`bi ${
                              activeRating >= star ? 'bi-star-fill' : 'bi-star'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <span className="usr-fb-rating-text">{RATING_LABELS[activeRating]}</span>
                  </div>
                </Form.Group>
              </Col>

              <Col xs={12} md={6}>
                <Form.Group controlId="fb-category">
                  <Form.Label className="usr-fb-label">{t.feedback.categoryLabel}</Form.Label>
                  <Form.Select
                    size="sm"
                    value={formState.category}
                    onChange={(e) => setFormState((p) => ({ ...p, category: e.target.value }))}
                  >
                    {FEEDBACK_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-1" controlId="fb-message">
              <Form.Label className="usr-fb-label">{t.feedback.messageLabel}</Form.Label>
              <Form.Control
                ref={messageRef}
                as="textarea"
                rows={3}
                maxLength={MAX_REVIEW_LENGTH}
                required
                className="usr-fb-textarea"
                placeholder={t.feedback.messagePlaceholder}
                value={formState.message}
                onChange={(e) => setFormState((p) => ({ ...p, message: e.target.value }))}
              />
              <div className="usr-fb-char-row">
                <Button type="submit" size="sm" className="usr-btn-primary">
                  <i className="bi bi-send-fill" aria-hidden="true" />
                  <span>{t.feedback.submitBtn}</span>
                </Button>
                <span className="usr-fb-char-count">
                  {formState.message.length} / {MAX_REVIEW_LENGTH}
                </span>
              </div>
            </Form.Group>
          </Form>
        </div>
      </section>

      {/* 3. Rating Breakdown (Below Write Your Review) */}
      <section className="usr-panel mb-3">
        <div className="usr-fb-section-head">
          <div className="d-flex align-items-center gap-2">
            <span className="usr-fb-mini-icon usr-fb-mini-icon--gold" aria-hidden="true">
              <i className="bi bi-bar-chart-fill" />
            </span>
            <div>
              <h2 className="usr-fb-section-title">Rating Breakdown</h2>
              <p className="usr-fb-section-sub">Distribution across star levels</p>
            </div>
          </div>
          {starFilter !== 0 && (
            <button
              type="button"
              className="usr-fb-reset-link"
              onClick={() => setStarFilter(0)}
            >
              <i className="bi bi-x-circle me-1" aria-hidden="true" />
              Clear {starFilter}-star filter
            </button>
          )}
        </div>

        <div className="usr-fb-section-body usr-fb-breakdown">
          {stats.breakdown.map((row) => (
            <button
              key={row.star}
              type="button"
              className={`usr-fb-bar-row ${
                starFilter === row.star ? 'usr-fb-bar-row--active' : ''
              }`}
              onClick={() => setStarFilter((prev) => (prev === row.star ? 0 : row.star))}
              title={`Filter by ${row.star}-star reviews`}
            >
              <span className="usr-fb-bar-stars" aria-label={`${row.star} stars`}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <i
                    key={s}
                    className={`bi ${s <= row.star ? 'bi-star-fill' : 'bi-star'}`}
                  />
                ))}
              </span>
              <span className="usr-fb-bar-track">
                <span className="usr-fb-bar-fill" style={{ width: `${row.pct}%` }} />
              </span>
              <span className="usr-fb-bar-pct">{row.pct}%</span>
            </button>
          ))}
        </div>
      </section>

      {/* 4. Filter Bar + Compact Reviews Feed */}
      <section className="usr-panel">
        <div className="usr-fb-section-head usr-fb-reviews-head">
          <div className="d-flex align-items-center gap-2 flex-wrap">
            <h2 className="usr-fb-section-title me-2">{t.feedback.historyTitle}</h2>

            <div className="usr-fb-star-filters" role="group" aria-label="Filter by star rating">
              <button
                type="button"
                className={`usr-fb-pill ${starFilter === 0 ? 'usr-fb-pill--active' : ''}`}
                onClick={() => setStarFilter(0)}
              >
                {t.feedback.all}
              </button>
              {[5, 4, 3, 2, 1].map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`usr-fb-pill ${starFilter === s ? 'usr-fb-pill--active' : ''}`}
                  onClick={() => setStarFilter(s)}
                >
                  <span>{s}</span>
                  <i className="bi bi-star-fill" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>

          <div className="usr-fb-type-toggle" role="group" aria-label="Filter by type">
            {['All', 'Feedback', 'Complaint'].map((key) => (
              <button
                key={key}
                type="button"
                className={`usr-fb-type-pill ${
                  typeFilter === key ? 'usr-fb-type-pill--active' : ''
                }`}
                onClick={() => setTypeFilter(key)}
              >
                {key === 'All'
                  ? t.feedback.all
                  : key === 'Feedback'
                  ? t.feedback.typeFeedback
                  : t.feedback.typeComplaint}
              </button>
            ))}
          </div>
        </div>

        <div className="usr-fb-section-body">
          {filteredFeedbacks.length === 0 ? (
            <EmptyState
              icon="bi-chat-left-text"
              title={feedbacks.length === 0 ? t.feedback.emptyTitle : 'No matching reviews'}
              message={
                feedbacks.length === 0
                  ? t.feedback.emptyMsg
                  : 'Try clearing the star rating or type filter to see all submissions.'
              }
            />
          ) : (
            <ul className="usr-fb-list">
              {filteredFeedbacks.map((item) => {
                const author = item.authorName?.trim() || defaultAuthor;
                return (
                  <li key={item.id} className="usr-fb-card">
                    <div className="usr-fb-card__top">
                      <div className="d-flex align-items-center gap-2 min-w-0">
                        <span className="usr-avatar usr-fb-card__avatar" aria-hidden="true">
                          {getInitials(author)}
                        </span>
                        <div className="min-w-0">
                          <div className="d-flex align-items-center flex-wrap gap-2">
                            <span className="usr-fb-card__author">{author}</span>
                            <span className="usr-fb-verified">
                              <i className="bi bi-patch-check-fill" aria-hidden="true" />
                              Entrepreneur
                            </span>
                            <StatusBadge status={item.type} />
                            <StatusBadge status={item.status} />
                          </div>
                        </div>
                      </div>

                      <div className="d-flex align-items-center gap-2 flex-shrink-0">
                        <span className="usr-fb-stars" aria-label={`${item.rating} out of 5 stars`}>
                          {renderStars(item.rating)}
                        </span>
                        <button
                          type="button"
                          className="usr-fb-del-btn"
                          aria-label={`Delete ${item.id}`}
                          title="Delete entry"
                          onClick={() => deleteFeedback(item.id)}
                        >
                          <i className="bi bi-trash" />
                        </button>
                      </div>
                    </div>

                    <p className="usr-fb-card__msg">{item.message}</p>

                    <div className="usr-fb-card__meta">
                      <div className="d-flex align-items-center flex-wrap gap-2">
                        <span className="usr-fb-id">{item.id}</span>
                        {item.category && (
                          <span className="usr-fb-cat-chip">
                            <i className="bi bi-tag-fill me-1" aria-hidden="true" />
                            {item.category}
                          </span>
                        )}
                      </div>
                      <span className="usr-fb-card__date">
                        <i className="bi bi-calendar3 me-1" aria-hidden="true" />
                        {item.submittedAt}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

export default Feedback;
