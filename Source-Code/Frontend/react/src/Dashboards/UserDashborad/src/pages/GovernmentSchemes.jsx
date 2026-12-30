import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Badge, Button, Col, Form, Modal, Row, Spinner, Table } from 'react-bootstrap';
import { getCommonLabels } from '../../../../data/dashboardCommonLabels';
import { useDynamicTranslation } from '../../../../hooks/useDynamicTranslation';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import { useCustomerData } from '../context/CustomerDataContext';
import './GovernmentSchemes.css';

function eligibilityBadgeBg(status) {
  switch (status) {
    case 'Potentially Eligible':
    case 'PotentiallyEligible':
    case 'Appears eligible':
      return 'success';
    case 'Not Eligible':
    case 'NotEligible':
    case 'Appears ineligible':
      return 'danger';
    case 'Scheme Expired or Inactive':
    case 'SchemeExpiredOrInactive':
      return 'dark';
    default:
      return 'warning';
  }
}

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
    apiLanguage,
    getApiErrorMessage,
    showToast,
    t,
  } = useCustomerData();

  const labels = getCommonLabels(language);

  const [tab, setTab] = useState('all'); // all | recommended | saved | history | ask
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [recommended, setRecommended] = useState([]);
  const [targetValue, setTargetValue] = useState('');
  const [selectedScheme, setSelectedScheme] = useState(null);

  // Deterministic Eligibility Modal
  const [eligScheme, setEligScheme] = useState(null);
  const [eligForm, setEligForm] = useState({
    target: '',
    age: '',
    annualFamilyIncome: '',
    socialCategory: '',
    gender: '',
    locationType: '',
    isRegistered: '',
    investmentBudget: '',
    includeAiExplanation: true,
  });
  const [eligLoading, setEligLoading] = useState(false);
  const [eligResult, setEligResult] = useState(null);

  // History tab
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  // RAG Q&A tab
  const [ragQuestion, setRagQuestion] = useState('');
  const [ragLoading, setRagLoading] = useState(false);
  const [ragAnswer, setRagAnswer] = useState(null);

  const loadAll = useCallback(async () => {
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

  const loadHistory = async () => {
    setHistoryLoading(true);
    try {
      const res = await schemeApi.eligibilityHistory();
      setHistory(res?.assessments || []);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to load eligibility history.'), 'danger');
    } finally {
      setHistoryLoading(false);
    }
  };

  const openEligChecker = (scheme) => {
    setEligScheme(scheme);
    setEligResult(null);
    setEligForm({
      target: activeBusinesses[0] ? `biz:${activeBusinesses[0].id}` : ideas[0] ? `idea:${ideas[0].id}` : '',
      age: '',
      annualFamilyIncome: '',
      socialCategory: '',
      gender: '',
      locationType: '',
      isRegistered: '',
      investmentBudget: '',
      includeAiExplanation: true,
    });
  };

  const handleRunEligibilityCheck = async (e) => {
    e.preventDefault();
    if (!eligScheme) return;
    setEligLoading(true);
    try {
      const payload = {
        includeAiExplanation: eligForm.includeAiExplanation,
        language: apiLanguage,
        profile: {
          ...(eligForm.age !== '' && { age: Number(eligForm.age) }),
          ...(eligForm.annualFamilyIncome !== '' && { annualFamilyIncome: Number(eligForm.annualFamilyIncome) }),
          ...(eligForm.socialCategory && { socialCategory: eligForm.socialCategory }),
          ...(eligForm.gender && { gender: eligForm.gender }),
          ...(eligForm.locationType && { locationType: eligForm.locationType }),
          ...(eligForm.isRegistered !== '' && { isRegistered: eligForm.isRegistered === 'true' }),
          ...(eligForm.investmentBudget !== '' && { investmentBudget: Number(eligForm.investmentBudget) }),
        },
      };
      if (eligForm.target.startsWith('biz:')) payload.businessId = eligForm.target.slice(4);
      if (eligForm.target.startsWith('idea:')) payload.ideaId = eligForm.target.slice(5);

      const res = await schemeApi.checkEligibility(eligScheme.id, payload);
      setEligResult(res?.assessment || null);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to run eligibility check.'), 'danger');
    } finally {
      setEligLoading(false);
    }
  };

  const handleAskRag = async (e) => {
    e.preventDefault();
    if (!ragQuestion.trim()) return;
    setRagLoading(true);
    try {
      const res = await schemeApi.askRag({
        question: ragQuestion.trim(),
        language: apiLanguage,
      });
      setRagAnswer(res);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to answer scheme question.'), 'danger');
    } finally {
      setRagLoading(false);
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
        subtitle="Browse verified schemes, run deterministic eligibility checks, review assessment history, and ask the verified Scheme Assistant."
        icon="bi-bank2"
      />

      <Alert variant="info" className="small">
        <i className="bi bi-info-circle-fill me-2" />
        Eligibility assessments are deterministic preliminary rule checks — government approval is never guaranteed. Always verify final criteria on official portals.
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
              Quick Match
            </Button>
            <Button
              size="sm"
              variant={tab === 'history' ? 'primary' : 'outline-secondary'}
              onClick={() => {
                setTab('history');
                loadHistory();
              }}
            >
              Assessment History
            </Button>
            <Button
              size="sm"
              variant={tab === 'ask' ? 'primary' : 'outline-secondary'}
              onClick={() => setTab('ask')}
            >
              Ask Scheme Assistant
            </Button>
          </div>

          {tab !== 'history' && tab !== 'ask' && (
            <Form.Control
              type="search"
              size="sm"
              style={{ maxWidth: 280 }}
              placeholder="Search schemes…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          )}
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

      {tab === 'ask' ? (
        <section className="usr-panel">
          <div className="usr-panel-body">
            <h2 className="h6 fw-bold mb-2">Verified Knowledge Base Scheme Assistant ({apiLanguage})</h2>
            <p className="small text-muted mb-3">
              Answers are grounded strictly in administrator-verified government scheme documents with page & official source citations.
            </p>
            <Form onSubmit={handleAskRag} className="d-flex gap-2 mb-3">
              <Form.Control
                value={ragQuestion}
                onChange={(e) => setRagQuestion(e.target.value)}
                placeholder="Ask about scheme benefits, required documents, subsidies, or application steps..."
                maxLength={1000}
              />
              <Button type="submit" className="usr-btn-primary text-nowrap" disabled={ragLoading || !ragQuestion.trim()}>
                {ragLoading ? <Spinner animation="border" size="sm" /> : 'Ask'}
              </Button>
            </Form>

            {ragAnswer && (
              <div className="p-3 bg-light rounded border">
                <div style={{ whiteSpace: 'pre-wrap' }} className="small mb-3">{ragAnswer.answer}</div>
                {ragAnswer.sources?.length > 0 ? (
                  <div className="border-top pt-2 small">
                    <strong>Verified Sources:</strong>
                    <ul className="mb-0 mt-1">
                      {ragAnswer.sources.map((src, i) => (
                        <li key={`${src.documentId}-${i}`}>
                          [{src.index}] {src.title}
                          {src.pageNumber ? ` — Page ${src.pageNumber}` : ''}
                          {src.officialSourceUrl && (
                            <> · <a href={src.officialSourceUrl} target="_blank" rel="noopener noreferrer">Official Link</a></>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div className="small text-muted">No verified knowledge base documents matched this query.</div>
                )}
              </div>
            )}
          </div>
        </section>
      ) : tab === 'history' ? (
        <section className="usr-panel">
          <div className="usr-panel-body">
            {historyLoading ? (
              <div className="text-center py-4"><Spinner animation="border" /></div>
            ) : history.length === 0 ? (
              <EmptyState icon="bi-clock-history" title="No eligibility checks yet" message="Run an eligibility check on any scheme to save an auditable assessment here." />
            ) : (
              <div className="table-responsive">
                <Table hover className="align-middle mb-0 small">
                  <thead>
                    <tr>
                      <th>Scheme</th>
                      <th>Status</th>
                      <th>Version</th>
                      <th>Summary</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((h) => (
                      <tr key={h.id}>
                        <td className="fw-semibold">{h.scheme?.schemeName || 'Scheme'}</td>
                        <td><Badge bg={eligibilityBadgeBg(h.status)}>{h.status}</Badge></td>
                        <td>Scheme v{h.schemeVersion} · Rules v{h.ruleVersion}</td>
                        <td>{h.explanation}</td>
                        <td>{new Date(h.createdAt).toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            )}
          </div>
        </section>
      ) : loading ? (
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
                        <Badge bg={eligibilityBadgeBg(elig.eligibilityStatus)}>
                          {tr(elig.eligibilityStatus)}
                        </Badge>
                      ) : (
                        <Badge bg="secondary">{s.status || labels.enums.Active}</Badge>
                      )}
                      {s.schemeLevel && <Badge bg="light" text="dark">{s.schemeLevel}</Badge>}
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
                    <Button size="sm" className="usr-btn-primary" onClick={() => openEligChecker(s)}>
                      Check Eligibility
                    </Button>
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

      {/* Scheme Details Modal */}
      <Modal show={Boolean(selectedScheme)} onHide={() => setSelectedScheme(null)} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title className="h5">{selectedScheme?.schemeName}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>{selectedScheme?.description}</p>
          <p><strong>Benefits:</strong> {selectedScheme?.benefits}</p>
          {selectedScheme?.financialAssistance && (
            <p><strong>Financial Assistance:</strong> {selectedScheme.financialAssistance}</p>
          )}
          {selectedScheme?.applicationProcedure && (
            <p><strong>Application Procedure:</strong> {selectedScheme.applicationProcedure}</p>
          )}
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

      {/* Deterministic Eligibility Check Modal */}
      <Modal show={Boolean(eligScheme)} onHide={() => setEligScheme(null)} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title className="h5">Eligibility Check — {eligScheme?.schemeName}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleRunEligibilityCheck} className="mb-3">
            <Row className="g-2">
              <Col md={6}>
                <Form.Label className="small fw-semibold">Business / Idea Profile</Form.Label>
                <Form.Select size="sm" value={eligForm.target} onChange={(e) => setEligForm({ ...eligForm, target: e.target.value })}>
                  <option value="">Manual / Profile Only</option>
                  {activeBusinesses.map((b) => <option key={b.id} value={`biz:${b.id}`}>Business: {b.businessName}</option>)}
                  {ideas.map((i) => <option key={i.id} value={`idea:${i.id}`}>Idea: {i.title}</option>)}
                </Form.Select>
              </Col>
              <Col md={3}>
                <Form.Label className="small fw-semibold">Applicant Age</Form.Label>
                <Form.Control size="sm" type="number" min="18" max="100" value={eligForm.age} onChange={(e) => setEligForm({ ...eligForm, age: e.target.value })} placeholder="Optional" />
              </Col>
              <Col md={3}>
                <Form.Label className="small fw-semibold">Annual Family Income (₹)</Form.Label>
                <Form.Control size="sm" type="number" min="0" value={eligForm.annualFamilyIncome} onChange={(e) => setEligForm({ ...eligForm, annualFamilyIncome: e.target.value })} placeholder="Optional" />
              </Col>
              <Col md={3}>
                <Form.Label className="small fw-semibold">Location Type</Form.Label>
                <Form.Select size="sm" value={eligForm.locationType} onChange={(e) => setEligForm({ ...eligForm, locationType: e.target.value })}>
                  <option value="">Not specified</option>
                  <option value="Rural">Rural</option>
                  <option value="Urban">Urban</option>
                </Form.Select>
              </Col>
              <Col md={3}>
                <Form.Label className="small fw-semibold">Registered?</Form.Label>
                <Form.Select size="sm" value={eligForm.isRegistered} onChange={(e) => setEligForm({ ...eligForm, isRegistered: e.target.value })}>
                  <option value="">Not specified</option>
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </Form.Select>
              </Col>
              <Col md={3}>
                <Form.Label className="small fw-semibold">Social Category</Form.Label>
                <Form.Select size="sm" value={eligForm.socialCategory} onChange={(e) => setEligForm({ ...eligForm, socialCategory: e.target.value })}>
                  <option value="">Only if required</option>
                  <option value="General">General</option>
                  <option value="OBC">OBC</option>
                  <option value="SC">SC</option>
                  <option value="ST">ST</option>
                </Form.Select>
              </Col>
              <Col md={3}>
                <Form.Label className="small fw-semibold">Investment Budget (₹)</Form.Label>
                <Form.Control size="sm" type="number" min="0" value={eligForm.investmentBudget} onChange={(e) => setEligForm({ ...eligForm, investmentBudget: e.target.value })} placeholder="Optional" />
              </Col>
              <Col xs={12}>
                <Form.Check
                  type="checkbox"
                  id="elig-ai-exp"
                  className="small"
                  label={`Generate AI explanation in ${apiLanguage} (never overrides deterministic result)`}
                  checked={eligForm.includeAiExplanation}
                  onChange={(e) => setEligForm({ ...eligForm, includeAiExplanation: e.target.checked })}
                />
              </Col>
            </Row>
            <Button type="submit" size="sm" className="usr-btn-primary mt-3" disabled={eligLoading}>
              {eligLoading ? <Spinner animation="border" size="sm" /> : 'Evaluate Eligibility'}
            </Button>
          </Form>

          {eligResult && (
            <div className="p-3 border rounded bg-light small">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <Badge bg={eligibilityBadgeBg(eligResult.status)} className="fs-6">{eligResult.status}</Badge>
                <span className="text-muted">Scheme v{eligResult.schemeVersion} · Rules v{eligResult.ruleVersion}</span>
              </div>
              <p className="mb-2">{eligResult.explanation}</p>

              {eligResult.matchedConditions?.length > 0 && (
                <div className="mb-2">
                  <strong className="text-success">Matched Conditions:</strong>
                  <ul className="mb-0">{eligResult.matchedConditions.map((c, i) => <li key={i}>{c.label}</li>)}</ul>
                </div>
              )}
              {eligResult.unmetConditions?.length > 0 && (
                <div className="mb-2">
                  <strong className="text-danger">Unmet Conditions:</strong>
                  <ul className="mb-0">{eligResult.unmetConditions.map((c, i) => <li key={i}>{c.label}</li>)}</ul>
                </div>
              )}
              {eligResult.missingFields?.length > 0 && (
                <div className="mb-2">
                  <strong className="text-warning">Missing Information:</strong> {eligResult.missingFields.join(', ')}
                </div>
              )}
              {eligResult.aiExplanation && (
                <div className="p-2 bg-white border rounded mt-2" style={{ whiteSpace: 'pre-wrap' }}>
                  <strong>AI Explanation ({eligResult.language}):</strong>
                  <div className="mt-1">{eligResult.aiExplanation}</div>
                </div>
              )}
              {eligResult.officialApplicationUrl && (
                <div className="mt-2">
                  <a href={eligResult.officialApplicationUrl} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline-primary">
                    Apply on Official Portal
                  </a>
                </div>
              )}
              <Alert variant="warning" className="small mt-2 mb-0">{eligResult.disclaimer}</Alert>
            </div>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
}

export default GovernmentSchemes;
