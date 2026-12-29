import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Badge, Button, Col, Form, Row, Spinner } from 'react-bootstrap';
import { getCommonLabels } from '../../../../data/dashboardCommonLabels';
import { useDynamicTranslation } from '../../../../hooks/useDynamicTranslation';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import { useCustomerData } from '../context/CustomerDataContext';
import './LocalMarketInsights.css';

function LocalMarketInsights() {
  const {
    activeBusinesses,
    ideas,
    fetchBusinesses,
    fetchIdeas,
    marketApi,
    language,
    apiLanguage,
    getApiErrorMessage,
    showToast,
  } = useCustomerData();

  const labels = getCommonLabels(language);

  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [targetValue, setTargetValue] = useState('');
  const [includeGuidance, setIncludeGuidance] = useState(false);

  const textsToTranslate = useMemo(() => {
    const out = [];
    for (const a of analyses) {
      if (a.category) out.push(a.category);
      if (a.limitations) out.push(a.limitations);
    }
    return out;
  }, [analyses]);
  const { tr, unavailable: translationUnavailable } = useDynamicTranslation(textsToTranslate, language);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [mRes] = await Promise.all([
        marketApi.list({ page: 1, limit: 50 }),
        fetchBusinesses(),
        fetchIdeas(),
      ]);
      setAnalyses(mRes?.analyses || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load market analyses.'));
    } finally {
      setLoading(false);
    }
  }, [marketApi, fetchBusinesses, fetchIdeas, getApiErrorMessage]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!targetValue) {
      showToast('Select a business or idea to analyze.', 'warning');
      return;
    }
    setAnalyzing(true);
    setError('');
    try {
      const payload = {
        language: apiLanguage,
        includeQualitativeGuidance: includeGuidance,
      };
      if (targetValue.startsWith('biz:')) payload.businessId = targetValue.slice(4);
      if (targetValue.startsWith('idea:')) payload.ideaId = targetValue.slice(5);

      const res = await marketApi.analyze(payload);
      showToast(res?.message || 'Market analysis completed.');
      await loadData();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to run market analysis.'));
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="usr-market-page">
      <PageHeader
        title="Local Market Analysis"
        subtitle="Transparent source-backed market checks for businesses or ideas. Missing external metrics are never fabricated."
        icon="bi-geo-alt-fill"
      />

      <Alert variant="warning" className="small">
        <i className="bi bi-exclamation-triangle-fill me-2" />
        External live market-data providers are not currently configured. Analyses accurately return <strong>Unavailable</strong> instead of inventing competitor counts, demand, or market size.
      </Alert>

      <section className="usr-panel mb-4">
        <div className="usr-panel-body">
          <Form onSubmit={handleAnalyze} className="row g-3 align-items-end">
            <Col md={6}>
              <Form.Label className="small fw-semibold">Select Business or Business Idea</Form.Label>
              <Form.Select value={targetValue} onChange={(e) => setTargetValue(e.target.value)} required>
                <option value="">Choose target…</option>
                {activeBusinesses.map((b) => (
                  <option key={b.id} value={`biz:${b.id}`}>Business: {b.businessName} ({b.address?.district})</option>
                ))}
                {ideas.map((i) => (
                  <option key={i.id} value={`idea:${i.id}`}>Idea: {i.title} {i.district ? `(${i.district})` : '(add district/state)'}</option>
                ))}
              </Form.Select>
            </Col>
            <Col md={3}>
              <Form.Check
                type="checkbox"
                id="include-guidance"
                label="Include qualitative AI guidance"
                checked={includeGuidance}
                onChange={(e) => setIncludeGuidance(e.target.checked)}
              />
            </Col>
            <Col md={3} className="d-grid">
              <Button type="submit" className="usr-btn-primary" disabled={analyzing}>
                {analyzing ? <Spinner animation="border" size="sm" /> : 'Run Analysis'}
              </Button>
            </Col>
          </Form>
        </div>
      </section>

      {translationUnavailable && language !== 'en' && (
        <Alert variant="warning" className="small py-2">{labels.translationUnavailable}</Alert>
      )}
      {error && <Alert variant="danger">{error}</Alert>}

      {loading ? (
        <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>
      ) : analyses.length === 0 ? (
        <section className="usr-panel">
          <EmptyState
            icon="bi-geo-alt"
            title="No market analyses yet"
            message="Choose a registered business or an idea with district and state to record your first analysis."
          />
        </section>
      ) : (
        <Row className="g-3">
          {analyses.map((a) => (
            <Col key={a.id} xs={12} lg={6}>
              <section className="usr-panel h-100">
                <div className="usr-panel-header">
                  <div>
                    <h2 className="usr-panel-title mb-0 text-break">{tr(a.category)}</h2>
                    <p className="usr-panel-subtitle mb-0 text-break">
                      {a.targetType} · {a.district}, {a.state}
                    </p>
                  </div>
                  <Badge bg={a.dataAvailability === 'LiveData' ? 'success' : a.dataAvailability === 'CachedData' ? 'info' : 'secondary'}>
                    {labels.enums[a.dataAvailability] || a.dataAvailability}
                  </Badge>
                </div>
                <div className="usr-panel-body small">
                  <div className="text-muted mb-2">
                    <strong>Provider:</strong> {a.providerName || 'None configured'} ·{' '}
                    <strong>Fetched:</strong> {a.sourceFetchedAt ? new Date(a.sourceFetchedAt).toLocaleString('en-IN') : 'N/A'}
                  </div>
                  {a.sourceUrl && (
                    <div className="mb-2">
                      <strong>Source:</strong>{' '}
                      <a href={a.sourceUrl} target="_blank" rel="noopener noreferrer">{a.sourceUrl}</a>
                    </div>
                  )}
                  {a.limitations && <Alert variant="secondary" className="small py-2 mb-2 text-break">{tr(a.limitations)}</Alert>}
                  {a.marketMetrics && (
                    <pre className="p-2 bg-light rounded border small mb-2">{JSON.stringify(a.marketMetrics, null, 2)}</pre>
                  )}
                  {a.aiSummary && (
                    <div className="p-2 bg-light-subtle border rounded">
                      <strong>Qualitative AI Interpretation ({a.language}):</strong>
                      <p className="mb-0 mt-1" style={{ whiteSpace: 'pre-wrap' }}>{a.aiSummary}</p>
                    </div>
                  )}
                </div>
              </section>
            </Col>
          ))}
        </Row>
      )}
    </div>
  );
}

export default LocalMarketInsights;
