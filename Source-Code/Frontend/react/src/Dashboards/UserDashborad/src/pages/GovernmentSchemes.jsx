import { useMemo, useState } from 'react';
import { Button, Col, Form, Modal, Row } from 'react-bootstrap';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import { useCustomerData } from '../context/CustomerDataContext';
import './GovernmentSchemes.css';

/**
 * Government Schemes page: browse central/state rural business schemes,
 * inspect eligibility criteria & required documents, bookmark, and track applications.
 */
function GovernmentSchemes() {
  const { schemes, toggleSchemeBookmark, markSchemeApplied, t } = useCustomerData();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedScheme, setSelectedScheme] = useState(null);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(schemes.map((s) => s.category)))],
    [schemes]
  );

  const filteredSchemes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return schemes.filter((s) => {
      const matchesCategory = categoryFilter === 'All' || s.category === categoryFilter;
      const matchesQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.ministry.toLowerCase().includes(q) ||
        s.benefit.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [schemes, categoryFilter, searchQuery]);

  return (
    <div className="usr-schemes-page">
      <PageHeader
        title={t.schemes.title}
        subtitle={t.schemes.subtitle}
        icon="bi-bank2"
      />

      {schemes.length > 0 && (
        <section className="usr-panel mb-4">
          <div className="usr-panel-body d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div className="usr-search-input-wrap">
              <i className="bi bi-search" aria-hidden="true" />
              <Form.Control
                type="search"
                placeholder={t.schemes.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label={t.schemes.searchPlaceholder}
              />
            </div>

            <div className="usr-filter-pills">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`usr-filter-pill ${categoryFilter === cat ? 'usr-filter-pill--active' : ''}`}
                  onClick={() => setCategoryFilter(cat)}
                >
                  {cat === 'All' ? t.growth.all : cat}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {filteredSchemes.length === 0 ? (
        <section className="usr-panel">
          <EmptyState
            icon="bi-bank2"
            title={t.schemes.emptyTitle}
            message={t.schemes.emptyMsg}
          />
        </section>
      ) : (
        <Row className="g-3">
          {filteredSchemes.map((scheme) => (
            <Col key={scheme.id} xs={12} lg={6}>
              <article className="usr-scheme-card">
                <div className="usr-scheme-card__top">
                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    <span className="usr-scheme-card__icon" aria-hidden="true">
                      <i className="bi bi-bank2" />
                    </span>
                    <StatusBadge status={scheme.applied ? 'Applied' : scheme.eligibilityStatus} />
                  </div>

                  <button
                    type="button"
                    className={`usr-bookmark-btn ${scheme.bookmarked ? 'usr-bookmark-btn--saved' : ''}`}
                    onClick={() => toggleSchemeBookmark(scheme.id)}
                    aria-label={scheme.bookmarked ? 'Remove bookmark' : 'Save scheme'}
                  >
                    <i className={`bi ${scheme.bookmarked ? 'bi-bookmark-fill' : 'bi-bookmark'}`} />
                  </button>
                </div>

                <h2 className="usr-scheme-card__title">{scheme.name}</h2>
                <p className="usr-scheme-card__ministry">{scheme.ministry}</p>
                <p className="usr-scheme-card__desc">{scheme.description}</p>

                <div className="usr-scheme-card__highlights">
                  <div>
                    <span className="usr-scheme-meta-label">{t.schemes.keyBenefit}</span>
                    <span className="usr-scheme-meta-val">{scheme.benefit}</span>
                  </div>
                  <div>
                    <span className="usr-scheme-meta-label">{t.schemes.rateSubsidy}</span>
                    <span className="usr-scheme-meta-val">{scheme.interestOrSubsidy}</span>
                  </div>
                  <div>
                    <span className="usr-scheme-meta-label">{t.schemes.deadline}</span>
                    <span className="usr-scheme-meta-val">{scheme.deadline}</span>
                  </div>
                </div>

                <div className="usr-scheme-card__footer">
                  <Button
                    className="usr-btn-outline"
                    size="sm"
                    onClick={() => setSelectedScheme(scheme)}
                  >
                    <i className="bi bi-file-earmark-text" aria-hidden="true" />
                    <span>{t.schemes.eligibilityDocs}</span>
                  </Button>

                  <Button
                    className={scheme.applied ? 'usr-btn-outline' : 'usr-btn-primary'}
                    size="sm"
                    disabled={scheme.applied}
                    onClick={() => markSchemeApplied(scheme.id)}
                  >
                    <i className={`bi ${scheme.applied ? 'bi-check-circle-fill text-success' : 'bi-send-check'}`} />
                    <span>{scheme.applied ? t.schemes.applicationTracked : t.schemes.markApplied}</span>
                  </Button>
                </div>
              </article>
            </Col>
          ))}
        </Row>
      )}

      <Modal show={Boolean(selectedScheme)} onHide={() => setSelectedScheme(null)} centered size="lg">
        {selectedScheme && (
          <>
            <Modal.Header closeButton>
              <Modal.Title className="fs-6 fw-bold">{selectedScheme.name}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <p className="small text-muted mb-2">{selectedScheme.ministry}</p>
              <p className="small mb-3">{selectedScheme.description}</p>

              <Row className="g-3">
                <Col xs={12} md={6}>
                  <div className="usr-scheme-modal-box">
                    <h3 className="usr-scheme-modal-heading">{t.schemes.eligibilityCriteria}</h3>
                    <ul>
                      {selectedScheme.eligibilityCriteria.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </Col>
                <Col xs={12} md={6}>
                  <div className="usr-scheme-modal-box">
                    <h3 className="usr-scheme-modal-heading">{t.schemes.requiredDocs}</h3>
                    <ul>
                      {selectedScheme.documents.map((doc) => (
                        <li key={doc}>{doc}</li>
                      ))}
                    </ul>
                  </div>
                </Col>
              </Row>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="light" className="border" onClick={() => setSelectedScheme(null)}>
                {t.schemes.close}
              </Button>
              {!selectedScheme.applied && (
                <Button
                  className="usr-btn-primary"
                  onClick={() => {
                    markSchemeApplied(selectedScheme.id);
                    setSelectedScheme(null);
                  }}
                >
                  {t.schemes.markApplied}
                </Button>
              )}
            </Modal.Footer>
          </>
        )}
      </Modal>
    </div>
  );
}

export default GovernmentSchemes;
