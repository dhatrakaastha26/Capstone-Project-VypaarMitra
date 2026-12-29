import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Badge, Button, Col, Form, Modal, Row, Spinner } from 'react-bootstrap';
import { getCommonLabels } from '../../../../data/dashboardCommonLabels';
import { useDynamicTranslation } from '../../../../hooks/useDynamicTranslation';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import { useCustomerData } from '../context/CustomerDataContext';
import './GovernmentSchemes.css';

function GovernmentSchemes() {
  const {
    schemes,
    savedSchemeIds,
    activeBusinesses,
    ideas,
    fetchSchemes,
    fetchBusinesses,
    fetchIdeas,
    schemeApi,
    language,
    getApiErrorMessage,
    showToast,
    t,
  } = useCustomerData();

  const labels = getCommonLabels(language);

  const [tab, setTab] = useState('all'); // all | recommended | saved
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [recommended, setRecommended] = useState([]);
  const [targetValue, setTargetValue] = useState('');
  const [selectedScheme, setSelectedScheme] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      await Promise.all([fetchSchemes(), fetchBusinesses(), fetchIdeas()]);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load government schemes.'));
    } finally {
      setLoading(false);
    }
  }, [fetchSchemes, fetchBusinesses, fetchIdeas, getApiErrorMessage]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleLoadRecommended = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { includeIneligible: 'true' };
      if (targetValue.startsWith('biz:')) params.businessId = targetValue.slice(4);
      if (targetValue.startsWith('idea:')) params.ideaId = targetValue.slice(5);
      const res = await schemeApi.recommended(params);
      setRecommended(res?.schemes || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to evaluate scheme recommendations.'));
    } finally {
      setLoading(false);
    }
  };

  const toggleSave = async (schemeId) => {
    const isSaved = savedSchemeIds.includes(schemeId);
    try {
      if (isSaved) {
        await schemeApi.unsave(schemeId);
        showToast('Removed from saved schemes.');
      } else {
        await schemeApi.save(schemeId);
        showToast('Scheme saved.');
      }
      await fetchSchemes();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to update saved scheme.'), 'danger');
    }
  };

  const baseList =
    tab === 'saved'
      ? schemes.filter((s) => savedSchemeIds.includes(s.id))
      : tab === 'recommended'
        ? recommended
        : schemes;

  const q = searchQuery.trim().toLowerCase();
  const filtered = baseList.filter(
    (s) =>
      !q ||
      (s.schemeName || '').toLowerCase().includes(q) ||
      (s.description || '').toLowerCase().includes(q) ||
      (s.benefits || '').toLowerCase().includes(q)
  );

  const textsToTranslate = useMemo(() => {
    const out = [];
    for (const s of filtered) {
      if (s.schemeName) out.push(s.schemeName);
      if (s.description) out.push(s.description);
      if (s.benefits) out.push(s.benefits);
      if (s.eligibilityAssessment?.eligibilityStatus) out.push(s.eligibilityAssessment.eligibilityStatus);
      if (s.eligibilityAssessment?.note) out.push(s.eligibilityAssessment.note);
    }
    return out;
  }, [filtered]);
  const { tr, unavailable: translationUnavailable } = useDynamicTranslation(textsToTranslate, language);

  return (
    <div className="usr-schemes-page">
      <PageHeader
        title={t.schemes.title}
        subtitle="Browse active schemes, inspect required documents, and check preliminary (non-guaranteed) eligibility."
        icon="bi-bank2"
      />

      <Alert variant="info" className="small">
        <i className="bi bi-info-circle-fill me-2" />
        Eligibility assessments are preliminary rule-based matches only — approval is never guaranteed. Verify final criteria on official government portals.
      </Alert>

      <div className="usr-panel mb-4">
        <div className="usr-panel-body d-flex flex-wrap gap-3 align-items-center justify-content-between">
          <div className="d-flex gap-2 flex-wrap">
            <Button size="sm" variant={tab === 'all' ? 'primary' : 'outline-secondary'} onClick={() => setTab('all')}>
              All Schemes ({schemes.length})
            </Button>
            <Button size="sm" variant={tab === 'saved' ? 'primary' : 'outline-secondary'} onClick={() => setTab('saved')}>
              Saved ({savedSchemeIds.length})
            </Button>
            <Button
              size="sm"
              variant={tab === 'recommended' ? 'primary' : 'outline-secondary'}
              onClick={() => {
                setTab('recommended');
                handleLoadRecommended();
              }}
            >
              Check Eligibility
            </Button>
          </div>

          <Form.Control
            type="search"
            size="sm"
            style={{ maxWidth: 280 }}
            placeholder="Search schemes…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {tab === 'recommended' && (
          <div className="px-3 pb-3 d-flex flex-wrap gap-2 align-items-center">
            <Form.Select
              size="sm"
              style={{ maxWidth: 320 }}
              value={targetValue}
              onChange={(e) => setTargetValue(e.target.value)}
            >
              <option value="">First Active Business (default)</option>
              {activeBusinesses.map((b) => (
                <option key={b.id} value={`biz:${b.id}`}>Business: {b.businessName}</option>
              ))}
              {ideas.map((i) => (
                <option key={i.id} value={`idea:${i.id}`}>Idea: {i.title}</option>
              ))}
            </Form.Select>
            <Button size="sm" className="usr-btn-primary" onClick={handleLoadRecommended}>
              Run Match
            </Button>
          </div>
        )}
      </div>

      {translationUnavailable && language !== 'en' && (
        <Alert variant="warning" className="small py-2">{labels.translationUnavailable}</Alert>
      )}
      {error && <Alert variant="danger">{error}</Alert>}

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : filtered.length === 0 ? (
        <section className="usr-panel">
          <EmptyState
            icon="bi-bank2"
            title="No schemes available"
            message={tab === 'saved' ? 'You have not saved any schemes yet.' : 'No active government schemes matched your query.'}
          />
        </section>
      ) : (
        <Row className="g-3">
          {filtered.map((s) => {
            const isSaved = savedSchemeIds.includes(s.id);
            const elig = s.eligibilityAssessment;
            return (
              <Col key={s.id} xs={12} lg={6}>
                <article className="usr-scheme-card h-100">
                  <div className="usr-scheme-card__top">
                    <div className="d-flex gap-2 flex-wrap align-items-center">
                      {elig ? (
                        <Badge
                          bg={
                            elig.eligibilityStatus === 'Appears eligible'
                              ? 'success'
                              : elig.eligibilityStatus === 'Appears ineligible'
                                ? 'danger'
                                : 'warning'
                          }
                        >
                          {tr(elig.eligibilityStatus)}
                        </Badge>
                      ) : (
                        <Badge bg="secondary">{labels.enums.Active}</Badge>
                      )}
                    </div>
                    <button
                      type="button"
                      className={`usr-bookmark-btn ${isSaved ? 'usr-bookmark-btn--saved' : ''}`}
                      onClick={() => toggleSave(s.id)}
                      aria-label={isSaved ? 'Remove saved scheme' : 'Save scheme'}
                    >
                      <i className={`bi ${isSaved ? 'bi-bookmark-fill' : 'bi-bookmark'}`} />
                    </button>
                  </div>
                  <h2 className="usr-scheme-card__title text-break">{tr(s.schemeName)}</h2>
                  <p className="usr-scheme-card__desc text-break">{tr(s.description)}</p>
                  <p className="small mb-2 text-break"><strong>Benefits:</strong> {tr(s.benefits)}</p>
                  {s.requiredDocuments?.length > 0 && (
                    <p className="small text-muted mb-3">
                      <strong>Documents:</strong> {s.requiredDocuments.join(', ')}
                    </p>
                  )}
                  <div className="d-flex gap-2 flex-wrap">
                    <Button size="sm" className="usr-btn-outline" onClick={() => setSelectedScheme(s)}>
                      Details
                    </Button>
                    {s.officialWebsite && (
                      <a href={s.officialWebsite} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline-primary">
                        Official Portal
                      </a>
                    )}
                  </div>
                </article>
              </Col>
            );
          })}
        </Row>
      )}

      <Modal show={Boolean(selectedScheme)} onHide={() => setSelectedScheme(null)} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title className="h5">{selectedScheme?.schemeName}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>{selectedScheme?.description}</p>
          <p><strong>Benefits:</strong> {selectedScheme?.benefits}</p>
          {selectedScheme?.eligibility?.length > 0 && (
            <>
              <h6>Eligibility Notes</h6>
              <ul>
                {selectedScheme.eligibility.map((e, i) => <li key={i} className="small">{e}</li>)}
              </ul>
            </>
          )}
          {selectedScheme?.requiredDocuments?.length > 0 && (
            <>
              <h6>Required Documents</h6>
              <ul>
                {selectedScheme.requiredDocuments.map((d, i) => <li key={i} className="small">{d}</li>)}
              </ul>
            </>
          )}
          {selectedScheme?.eligibilityAssessment?.note && (
            <Alert variant="warning" className="small mb-0">{selectedScheme.eligibilityAssessment.note}</Alert>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
}

export default GovernmentSchemes;
