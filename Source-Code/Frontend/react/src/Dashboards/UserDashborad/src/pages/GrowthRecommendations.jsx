import { useMemo, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import { useCustomerData } from '../context/CustomerDataContext';
import './GrowthRecommendations.css';

/**
 * Growth Recommendations page: personalized business actions with category filters,
 * action steps, completion toggle, and direct Ask AI follow-up.
 */
function GrowthRecommendations() {
  const navigate = useNavigate();
  const { recommendations, toggleRecommendationApplied, setPendingAiPrompt } = useCustomerData();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(recommendations.map((r) => r.category)))],
    [recommendations]
  );

  const visibleRecommendations = useMemo(() => {
    if (selectedCategory === 'All') return recommendations;
    return recommendations.filter((r) => r.category === selectedCategory);
  }, [recommendations, selectedCategory]);

  const appliedCount = recommendations.filter((r) => r.applied).length;

  const handleAskAi = (rec) => {
    setPendingAiPrompt(`Give me a practical implementation plan for: ${rec.title}`);
    navigate('/ai-advisor');
  };

  return (
    <div className="usr-growth-page">
      <PageHeader
        title="Growth Recommendations"
        subtitle="Tailored, step-by-step suggestions to increase revenue and reduce store waste."
        icon="bi-graph-up-arrow"
        actions={
          recommendations.length > 0 && (
            <span className="usr-growth-progress">
              <i className="bi bi-check2-circle text-success me-1" aria-hidden="true" />
              {appliedCount} of {recommendations.length} Actions Applied
            </span>
          )
        }
      />

      {recommendations.length === 0 ? (
        <section className="usr-panel">
          <EmptyState
            icon="bi-graph-up-arrow"
            title="No growth recommendations yet"
            message="Connect your advisory API or complete your business profile to receive personalized growth recommendations."
            action={
              <Button className="usr-btn-primary" onClick={() => navigate('/ai-advisor')}>
                <i className="bi bi-robot" aria-hidden="true" />
                <span>Ask AI Advisor</span>
              </Button>
            }
          />
        </section>
      ) : (
        <>
          <div className="usr-filter-pills mb-4" role="tablist" aria-label="Filter recommendations by category">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`usr-filter-pill ${selectedCategory === cat ? 'usr-filter-pill--active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <Row className="g-3">
            {visibleRecommendations.map((rec) => (
              <Col key={rec.id} xs={12} lg={6}>
                <article className={`usr-growth-card ${rec.applied ? 'usr-growth-card--applied' : ''}`}>
                  <div className="usr-growth-card__top">
                    <div className="d-flex align-items-center flex-wrap gap-2">
                      <StatusBadge status={rec.priority} />
                      <span className="usr-growth-card__category">{rec.category}</span>
                    </div>
                    <span className="usr-growth-card__gain">{rec.estimatedGain}</span>
                  </div>

                  <h2 className="usr-growth-card__title">{rec.title}</h2>
                  <p className="usr-growth-card__summary">{rec.summary}</p>

                  <div className="usr-growth-card__steps">
                    <p className="usr-growth-card__steps-label">Action Steps:</p>
                    <ul>
                      {rec.steps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="usr-growth-card__actions">
                    <Button
                      className={rec.applied ? 'usr-btn-outline' : 'usr-btn-primary'}
                      size="sm"
                      onClick={() => toggleRecommendationApplied(rec.id)}
                    >
                      <i className={`bi ${rec.applied ? 'bi-check-circle-fill text-success' : 'bi-check2'}`} />
                      <span>{rec.applied ? 'Applied' : 'Mark as Applied'}</span>
                    </Button>

                    <Button className="usr-btn-gold" size="sm" onClick={() => handleAskAi(rec)}>
                      <i className="bi bi-robot" aria-hidden="true" />
                      <span>Ask AI</span>
                    </Button>
                  </div>
                </article>
              </Col>
            ))}
          </Row>
        </>
      )}
    </div>
  );
}

export default GrowthRecommendations;
