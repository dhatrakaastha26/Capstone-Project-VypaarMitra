import { useMemo, useState } from 'react';
import { Button, Col, Modal, Row } from 'react-bootstrap';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import { useCustomerData } from '../context/CustomerDataContext';
import './BusinessResources.css';

/**
 * Business Resources page: practical guides, checklists, and rural business playbooks
 * with reader modal and completion tracking.
 */
function BusinessResources() {
  const { resources, toggleResourceCompleted, toggleResourceBookmark, t } = useCustomerData();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeResource, setActiveResource] = useState(null);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(resources.map((r) => r.category)))],
    [resources]
  );

  const visibleResources = useMemo(() => {
    if (selectedCategory === 'All') return resources;
    return resources.filter((r) => r.category === selectedCategory);
  }, [resources, selectedCategory]);

  return (
    <div className="usr-resources-page">
      <PageHeader
        title={t.resources.title}
        subtitle={t.resources.subtitle}
        icon="bi-journal-bookmark-fill"
      />

      {resources.length === 0 ? (
        <section className="usr-panel">
          <EmptyState
            icon="bi-journal-bookmark"
            title={t.resources.emptyTitle}
            message={t.resources.emptyMsg}
          />
        </section>
      ) : (
        <>
          <div className="usr-filter-pills mb-4">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`usr-filter-pill ${selectedCategory === cat ? 'usr-filter-pill--active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat === 'All' ? t.growth.all : cat}
              </button>
            ))}
          </div>

          <Row className="g-3">
            {visibleResources.map((res) => (
              <Col key={res.id} xs={12} md={6}>
                <article className="usr-res-card">
                  <div className="usr-res-card__top">
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                      <span className="usr-res-card__icon" aria-hidden="true">
                        <i className="bi bi-journal-bookmark-fill" />
                      </span>
                      <StatusBadge
                        status={res.completed ? t.resources.completed : res.format}
                        tone={res.completed ? 'success' : 'navy'}
                      />
                    </div>

                    <button
                      type="button"
                      className={`usr-bookmark-btn ${res.bookmarked ? 'usr-bookmark-btn--saved' : ''}`}
                      onClick={() => toggleResourceBookmark(res.id)}
                      aria-label={res.bookmarked ? 'Remove saved guide' : 'Save guide'}
                    >
                      <i className={`bi ${res.bookmarked ? 'bi-bookmark-fill' : 'bi-bookmark'}`} />
                    </button>
                  </div>

                  <h2 className="usr-res-card__title">{res.title}</h2>
                  <div className="usr-res-card__meta">
                    <span>{res.category}</span>
                    <span>·</span>
                    <span>{res.duration}</span>
                  </div>
                  <p className="usr-res-card__summary">{res.summary}</p>

                  <div className="usr-res-card__footer">
                    <Button className="usr-btn-primary" size="sm" onClick={() => setActiveResource(res)}>
                      <i className="bi bi-book" aria-hidden="true" />
                      <span>{t.resources.readGuide}</span>
                    </Button>

                    <Button
                      className="usr-btn-outline"
                      size="sm"
                      onClick={() => toggleResourceCompleted(res.id)}
                    >
                      <i className={`bi ${res.completed ? 'bi-check-circle-fill text-success' : 'bi-circle'}`} />
                      <span>{res.completed ? t.resources.completed : t.resources.markCompleted}</span>
                    </Button>
                  </div>
                </article>
              </Col>
            ))}
          </Row>
        </>
      )}

      <Modal show={Boolean(activeResource)} onHide={() => setActiveResource(null)} centered>
        {activeResource && (
          <>
            <Modal.Header closeButton>
              <Modal.Title className="fs-6 fw-bold">{activeResource.title}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <div className="small text-muted mb-2">
                {activeResource.category} · {activeResource.duration}
              </div>
              <p className="small mb-3">{activeResource.summary}</p>
              <div className="usr-res-modal-box">
                <h3 className="usr-res-modal-box__title">{t.resources.keyChecklist}</h3>
                <ul>
                  {activeResource.keyTakeaways.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="light" className="border" onClick={() => setActiveResource(null)}>
                {t.resources.close}
              </Button>
              <Button
                className="usr-btn-primary"
                onClick={() => {
                  if (!activeResource.completed) {
                    toggleResourceCompleted(activeResource.id);
                  }
                  setActiveResource(null);
                }}
              >
                {activeResource.completed ? t.resources.done : t.resources.completeClose}
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </div>
  );
}

export default BusinessResources;
