import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Badge, Button, Col, Form, Modal, Row, Spinner } from 'react-bootstrap';
import { getCommonLabels } from '../../../../data/dashboardCommonLabels';
import { useDynamicTranslation } from '../../../../hooks/useDynamicTranslation';
import ConfirmModal from '../components/common/ConfirmModal';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import { useCustomerData } from '../context/CustomerDataContext';
import './GrowthRecommendations.css';

const BUSINESS_TYPES = ['', 'Retail', 'Wholesale', 'Manufacturing', 'Service', 'Other'];

/**
 * Business Ideas & Evaluations module:
 * - Fixed separated Budget & Location card layout (no concatenated text / mobile overflow)
 * - Full 6-language static labels + cached dynamic content translation
 * - Preserves original DB records unchanged when switching languages
 */
function GrowthRecommendations() {
  const {
    ideas,
    fetchIdeas,
    fetchDashboard,
    fetchBusinesses,
    ideaApi,
    language,
    apiLanguage,
    profile,
    getApiErrorMessage,
    showToast,
  } = useCustomerData();

  const labels = getCommonLabels(language);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [includeArchived, setIncludeArchived] = useState(false);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingIdea, setEditingIdea] = useState(null);
  const [form, setForm] = useState({
    title: '',
    category: '',
    businessType: '',
    description: '',
    estimatedBudget: '',
    village: '',
    taluka: '',
    district: '',
    state: 'Maharashtra',
    pincode: '',
  });
  const [saving, setSaving] = useState(false);

  const [showGenModal, setShowGenModal] = useState(false);
  const [genForm, setGenForm] = useState({
    skills: '',
    interests: '',
    budget: '',
    district: '',
    state: 'Maharashtra',
    count: 3,
    saveIdeas: true,
  });
  const [generating, setGenerating] = useState(false);
  const [genResults, setGenResults] = useState([]);

  const [evaluatingId, setEvaluatingId] = useState(null);
  const [evalModal, setEvalModal] = useState({ show: false, idea: null, list: [] });

  const [convertTarget, setConvertTarget] = useState(null);
  const [convertForm, setConvertForm] = useState({
    businessName: '',
    village: '',
    taluka: '',
    district: '',
    state: 'Maharashtra',
    pincode: '',
    contactNumber: '',
  });
  const [converting, setConverting] = useState(false);
  const [permDeleteTarget, setPermDeleteTarget] = useState(null);

  const loadIdeas = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      await fetchIdeas({ includeArchived });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load business ideas.'));
    } finally {
      setLoading(false);
    }
  }, [fetchIdeas, includeArchived, getApiErrorMessage]);

  useEffect(() => {
    loadIdeas();
  }, [loadIdeas]);

  // Dynamic translation batch for visible ideas & evaluations (cached, never alters DB originals)
  const textsToTranslate = useMemo(() => {
    const out = [];
    for (const idea of ideas) {
      if (idea.title) out.push(idea.title);
      if (idea.category) out.push(idea.category);
      if (idea.description) out.push(idea.description);
    }
    for (const g of genResults) {
      if (g.title) out.push(g.title);
      if (g.category) out.push(g.category);
      if (g.description) out.push(g.description);
    }
    for (const ev of evalModal.list) {
      if (ev.summary) out.push(ev.summary);
      for (const s of ev.strengths || []) out.push(s);
      for (const w of ev.weaknesses || []) out.push(w);
      for (const r of ev.risks || []) out.push(r);
      for (const imp of ev.improvementSuggestions || []) out.push(imp);
    }
    return out;
  }, [ideas, genResults, evalModal.list]);

  const { tr, unavailable: translationUnavailable, loading: translating } =
    useDynamicTranslation(textsToTranslate, language);

  const enumLabel = (val) => labels.enums[val] || val;

  const openCreate = () => {
    setEditingIdea(null);
    setForm({
      title: '',
      category: '',
      businessType: '',
      description: '',
      estimatedBudget: '',
      village: '',
      taluka: '',
      district: '',
      state: 'Maharashtra',
      pincode: '',
    });
    setShowCreateModal(true);
  };

  const openEdit = (idea) => {
    setEditingIdea(idea);
    setForm({
      title: idea.title || '',
      category: idea.category || '',
      businessType: idea.businessType || '',
      description: idea.description || '',
      estimatedBudget: idea.estimatedBudget ?? '',
      village: idea.village || '',
      taluka: idea.taluka || '',
      district: idea.district || '',
      state: idea.state || 'Maharashtra',
      pincode: idea.pincode || '',
    });
    setShowCreateModal(true);
  };

  const handleSaveIdea = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.category.trim()) {
      showToast('Title and category are required.', 'danger');
      return;
    }
    setSaving(true);
    const payload = {
      title: form.title.trim(),
      category: form.category.trim(),
      businessType: form.businessType || undefined,
      description: form.description.trim() || undefined,
      estimatedBudget: form.estimatedBudget === '' ? undefined : Number(form.estimatedBudget),
      village: form.village.trim() || undefined,
      taluka: form.taluka.trim() || undefined,
      district: form.district.trim() || undefined,
      state: form.state.trim() || undefined,
      pincode: form.pincode.trim() || undefined,
    };
    try {
      if (editingIdea) {
        await ideaApi.update(editingIdea.id, payload);
        showToast('Idea updated.');
      } else {
        await ideaApi.create(payload);
        showToast('Idea saved.');
      }
      setShowCreateModal(false);
      await loadIdeas();
      fetchDashboard();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to save idea.'), 'danger');
    } finally {
      setSaving(false);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenerating(true);
    setGenResults([]);
    try {
      const res = await ideaApi.generate({
        skills: genForm.skills.trim() || undefined,
        interests: genForm.interests.trim() || undefined,
        budget: genForm.budget ? Number(genForm.budget) : undefined,
        district: genForm.district.trim() || undefined,
        state: genForm.state.trim() || undefined,
        count: Number(genForm.count) || 3,
        language: apiLanguage,
        saveIdeas: Boolean(genForm.saveIdeas),
      });
      setGenResults(res?.ideas || []);
      showToast(`Generated ${res?.ideas?.length || 0} ideas in ${apiLanguage}.`);
      if (genForm.saveIdeas) {
        await loadIdeas();
        fetchDashboard();
      }
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to generate ideas right now.'), 'danger');
    } finally {
      setGenerating(false);
    }
  };

  const handleEvaluate = async (idea) => {
    setEvaluatingId(idea.id);
    try {
      await ideaApi.evaluate(idea.id, { language: apiLanguage });
      showToast('Idea evaluation saved.');
      await loadIdeas();
      fetchDashboard();
      const hist = await ideaApi.getEvaluations(idea.id);
      setEvalModal({ show: true, idea, list: hist?.evaluations || [] });
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to evaluate idea.'), 'danger');
    } finally {
      setEvaluatingId(null);
    }
  };

  const openHistory = async (idea) => {
    try {
      const hist = await ideaApi.getEvaluations(idea.id);
      setEvalModal({ show: true, idea, list: hist?.evaluations || [] });
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to load evaluation history.'), 'danger');
    }
  };

  const handleArchive = async (idea) => {
    try {
      await ideaApi.archive(idea.id);
      showToast('Idea archived. Evaluation history preserved.');
      await loadIdeas();
      fetchDashboard();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to archive idea.'), 'danger');
    }
  };

  const handlePermanentDelete = async () => {
    if (!permDeleteTarget) return;
    try {
      await ideaApi.permanentDelete(permDeleteTarget.id);
      showToast('Idea permanently deleted.');
      setPermDeleteTarget(null);
      await loadIdeas();
      fetchDashboard();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to delete idea.'), 'danger');
      setPermDeleteTarget(null);
    }
  };

  const handleConvert = async (e) => {
    e.preventDefault();
    if (!convertTarget) return;
    setConverting(true);
    try {
      await ideaApi.convertToBusiness(convertTarget.id, {
        businessName: convertForm.businessName.trim(),
        category: convertTarget.category,
        businessType: convertTarget.businessType || 'Retail',
        address: {
          village: convertForm.village.trim(),
          taluka: convertForm.taluka.trim(),
          district: convertForm.district.trim(),
          state: convertForm.state.trim() || 'Maharashtra',
          pincode: convertForm.pincode.trim(),
        },
        contactNumber: convertForm.contactNumber.trim(),
      });
      showToast('Idea converted to a registered business!');
      setConvertTarget(null);
      await Promise.all([loadIdeas(), fetchBusinesses(), fetchDashboard()]);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to convert idea.'), 'danger');
    } finally {
      setConverting(false);
    }
  };

  return (
    <div className="usr-growth-page">
      <PageHeader
        title={labels.ideasTitle}
        subtitle={labels.ideasSubtitle}
        icon="bi-lightbulb-fill"
        actions={
          <div className="d-flex gap-2 flex-wrap">
            <Button className="usr-btn-outline" onClick={() => { setGenResults([]); setShowGenModal(true); }}>
              <i className="bi bi-stars me-1" />
              {labels.aiGenerateIdeas}
            </Button>
            <Button className="usr-btn-primary" onClick={openCreate}>
              <i className="bi bi-plus-lg me-1" />
              {labels.addIdea}
            </Button>
          </div>
        }
      />

      {translating && (
        <div className="small text-muted mb-2">
          <Spinner animation="border" size="sm" className="me-2" />
          {labels.translatingContent}
        </div>
      )}

      {translationUnavailable && language !== 'en' && (
        <Alert variant="warning" className="small py-2">
          <i className="bi bi-translate me-2" />
          {labels.translationUnavailable}
        </Alert>
      )}

      <div className="d-flex justify-content-end mb-3">
        <Form.Check
          type="switch"
          id="show-archived-ideas"
          label={labels.showArchivedIdeas}
          checked={includeArchived}
          onChange={(e) => setIncludeArchived(e.target.checked)}
        />
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : ideas.length === 0 ? (
        <section className="usr-panel">
          <EmptyState
            icon="bi-lightbulb"
            title={labels.noIdeasTitle}
            message={labels.noIdeasMsg}
            action={
              <Button className="usr-btn-primary" onClick={() => setShowGenModal(true)}>
                {labels.aiGenerateIdeas}
              </Button>
            }
          />
        </section>
      ) : (
        <Row className="g-3">
          {ideas.map((idea) => {
            const locationText = [idea.village, idea.district, idea.state]
              .map((x) => (x ? x.trim() : ''))
              .filter(Boolean)
              .join(', ');

            return (
              <Col key={idea.id} xs={12} lg={6}>
                <section className="usr-panel h-100 overflow-hidden">
                  <div className="usr-panel-header align-items-start gap-2">
                    <div className="min-w-0 flex-grow-1">
                      <h2 className="usr-panel-title text-break">{tr(idea.title)}</h2>
                      <div className="usr-meta-grid text-muted mt-1" style={{ fontSize: '0.8rem' }}>
                        <span className="usr-meta-item">
                          <span className="usr-meta-label">{labels.category}:</span>
                          <span>{tr(idea.category)}</span>
                        </span>
                        {idea.businessType && (
                          <span className="usr-meta-item">
                            <span className="usr-meta-label">{labels.type}:</span>
                            <span>{enumLabel(idea.businessType)}</span>
                          </span>
                        )}
                        <span className="usr-meta-item">
                          <span className="usr-meta-label">{labels.source}:</span>
                          <span>{enumLabel(idea.source)}</span>
                        </span>
                      </div>
                    </div>
                    <Badge
                      bg={
                        idea.status === 'Converted'
                          ? 'success'
                          : idea.status === 'Archived'
                            ? 'secondary'
                            : 'primary'
                      }
                      className="flex-shrink-0"
                    >
                      {enumLabel(idea.status)}
                    </Badge>
                  </div>

                  <div className="usr-panel-body">
                    {idea.description && (
                      <p className="small text-muted mb-3 text-break">{tr(idea.description)}</p>
                    )}

                    {/* Clearly separated Budget and Location fields */}
                    <Row className="g-2 mb-3">
                      <Col xs={12} sm={6}>
                        <div className="p-2 px-3 rounded border bg-light-subtle h-100">
                          <div className="text-muted" style={{ fontSize: '0.72rem', fontWeight: 600 }}>
                            <i className="bi bi-wallet2 me-1" />
                            {labels.budget}
                          </div>
                          <div className="small fw-semibold text-dark text-break mt-1">
                            {idea.estimatedBudget != null
                              ? `₹${Number(idea.estimatedBudget).toLocaleString('en-IN')}`
                              : labels.notSpecified}
                          </div>
                        </div>
                      </Col>
                      <Col xs={12} sm={6}>
                        <div className="p-2 px-3 rounded border bg-light-subtle h-100">
                          <div className="text-muted" style={{ fontSize: '0.72rem', fontWeight: 600 }}>
                            <i className="bi bi-geo-alt-fill me-1" />
                            {labels.location}
                          </div>
                          <div className="small fw-semibold text-dark text-break mt-1">
                            {locationText || labels.notSpecified}
                          </div>
                        </div>
                      </Col>
                    </Row>

                    <div className="d-flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        className="usr-btn-primary"
                        disabled={evaluatingId === idea.id || idea.status === 'Archived'}
                        onClick={() => handleEvaluate(idea)}
                      >
                        {evaluatingId === idea.id ? (
                          <Spinner animation="border" size="sm" />
                        ) : (
                          labels.evaluateAi
                        )}
                      </Button>
                      <Button size="sm" className="usr-btn-outline" onClick={() => openHistory(idea)}>
                        {labels.evaluations}
                      </Button>
                      {idea.status !== 'Converted' && idea.status !== 'Archived' && (
                        <>
                          <Button size="sm" variant="outline-secondary" onClick={() => openEdit(idea)}>
                            {labels.edit}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-success"
                            onClick={() => {
                              setConvertTarget(idea);
                              setConvertForm({
                                businessName:
                                  idea.title.length >= 6 ? idea.title : `${idea.title} Shop`,
                                village: idea.village || '',
                                taluka: idea.taluka || '',
                                district: idea.district || '',
                                state: idea.state || 'Maharashtra',
                                pincode: idea.pincode || '',
                                contactNumber: profile.phone || '',
                              });
                            }}
                          >
                            {labels.convertToBusiness}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-warning"
                            onClick={() => handleArchive(idea)}
                          >
                            {labels.archive}
                          </Button>
                        </>
                      )}
                      <Button
                        size="sm"
                        variant="outline-danger"
                        onClick={() => setPermDeleteTarget(idea)}
                      >
                        {labels.delete}
                      </Button>
                    </div>
                  </div>
                </section>
              </Col>
            );
          })}
        </Row>
      )}

      {/* Manual Create/Edit Modal */}
      <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title className="h5">{editingIdea ? labels.edit : labels.addIdea}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSaveIdea}>
          <Modal.Body>
            <Row className="g-3">
              <Col md={6}>
                <Form.Label className="small fw-semibold">Title *</Form.Label>
                <Form.Control value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">{labels.category} *</Form.Label>
                <Form.Control value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">{labels.type}</Form.Label>
                <Form.Select value={form.businessType} onChange={(e) => setForm({ ...form, businessType: e.target.value })}>
                  {BUSINESS_TYPES.map((bt) => (
                    <option key={bt} value={bt}>
                      {bt ? enumLabel(bt) : 'Optional'}
                    </option>
                  ))}
                </Form.Select>
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">{labels.budget} (₹)</Form.Label>
                <Form.Control type="number" min="0" value={form.estimatedBudget} onChange={(e) => setForm({ ...form, estimatedBudget: e.target.value })} />
              </Col>
              <Col md={4}>
                <Form.Label className="small fw-semibold">District</Form.Label>
                <Form.Control value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} />
              </Col>
              <Col md={4}>
                <Form.Label className="small fw-semibold">State</Form.Label>
                <Form.Control value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
              </Col>
              <Col md={4}>
                <Form.Label className="small fw-semibold">Pincode</Form.Label>
                <Form.Control maxLength={6} value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} />
              </Col>
              <Col xs={12}>
                <Form.Label className="small fw-semibold">Description</Form.Label>
                <Form.Control as="textarea" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setShowCreateModal(false)}>
              {labels.cancel}
            </Button>
            <Button type="submit" className="usr-btn-primary" disabled={saving}>
              {saving ? <Spinner animation="border" size="sm" /> : labels.save}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* AI Generator Modal */}
      <Modal show={showGenModal} onHide={() => setShowGenModal(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title className="h5">
            {labels.aiGenerateIdeas} ({apiLanguage})
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleGenerate}>
          <Modal.Body>
            <Row className="g-3">
              <Col md={6}>
                <Form.Label className="small fw-semibold">Skills</Form.Label>
                <Form.Control value={genForm.skills} onChange={(e) => setGenForm({ ...genForm, skills: e.target.value })} placeholder="e.g., Tailoring, farming" />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Interests</Form.Label>
                <Form.Control value={genForm.interests} onChange={(e) => setGenForm({ ...genForm, interests: e.target.value })} placeholder="e.g., Dairy, retail" />
              </Col>
              <Col md={4}>
                <Form.Label className="small fw-semibold">{labels.budget} (₹)</Form.Label>
                <Form.Control type="number" min="0" value={genForm.budget} onChange={(e) => setGenForm({ ...genForm, budget: e.target.value })} />
              </Col>
              <Col md={4}>
                <Form.Label className="small fw-semibold">District</Form.Label>
                <Form.Control value={genForm.district} onChange={(e) => setGenForm({ ...genForm, district: e.target.value })} />
              </Col>
              <Col md={4}>
                <Form.Label className="small fw-semibold">Count (1–5)</Form.Label>
                <Form.Select value={genForm.count} onChange={(e) => setGenForm({ ...genForm, count: Number(e.target.value) })}>
                  {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
                </Form.Select>
              </Col>
              <Col xs={12}>
                <Form.Check type="checkbox" id="save-gen-ideas" label="Save generated ideas automatically" checked={genForm.saveIdeas} onChange={(e) => setGenForm({ ...genForm, saveIdeas: e.target.checked })} />
              </Col>
            </Row>
            {genResults.length > 0 && (
              <div className="mt-3">
                {genResults.map((g, i) => (
                  <div key={g.id || i} className="p-2 px-3 rounded border mb-2 bg-light">
                    <div className="fw-semibold small text-break">{tr(g.title)} ({tr(g.category)})</div>
                    <div className="small text-muted text-break">{tr(g.description)}</div>
                  </div>
                ))}
              </div>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setShowGenModal(false)}>
              {labels.close}
            </Button>
            <Button type="submit" className="usr-btn-primary" disabled={generating}>
              {generating ? <Spinner animation="border" size="sm" /> : labels.aiGenerateIdeas}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Evaluations History Modal */}
      <Modal show={evalModal.show} onHide={() => setEvalModal({ show: false, idea: null, list: [] })} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title className="h5">
            {labels.evaluations} — {tr(evalModal.idea?.title || '')}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {evalModal.list.length === 0 ? (
            <p className="text-muted small mb-0">No evaluations yet.</p>
          ) : (
            evalModal.list.map((ev) => (
              <div key={ev.id} className="p-3 rounded-3 border mb-3">
                <div className="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
                  <span className="fw-semibold">Score: {ev.overallScore ?? 'N/A'}/100 ({ev.language})</span>
                  <span className="small text-muted">{new Date(ev.createdAt).toLocaleString('en-IN')}</span>
                </div>
                <p className="small mb-2 text-break">{tr(ev.summary)}</p>
                {ev.strengths?.length > 0 && <div className="small mb-1 text-break"><strong>Strengths:</strong> {ev.strengths.map(tr).join('; ')}</div>}
                {ev.weaknesses?.length > 0 && <div className="small mb-1 text-break"><strong>Weaknesses:</strong> {ev.weaknesses.map(tr).join('; ')}</div>}
                {ev.risks?.length > 0 && <div className="small mb-1 text-break"><strong>Risks:</strong> {ev.risks.map(tr).join('; ')}</div>}
                {ev.improvementSuggestions?.length > 0 && <div className="small text-break"><strong>Suggestions:</strong> {ev.improvementSuggestions.map(tr).join('; ')}</div>}
              </div>
            ))
          )}
        </Modal.Body>
      </Modal>

      {/* Convert Modal */}
      <Modal show={Boolean(convertTarget)} onHide={() => setConvertTarget(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="h5">{labels.convertToBusiness}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleConvert}>
          <Modal.Body>
            <Row className="g-2">
              <Col xs={12}>
                <Form.Label className="small fw-semibold">Business Name (6+ chars) *</Form.Label>
                <Form.Control value={convertForm.businessName} onChange={(e) => setConvertForm({ ...convertForm, businessName: e.target.value })} required />
              </Col>
              <Col md={4}><Form.Label className="small fw-semibold">Village *</Form.Label><Form.Control value={convertForm.village} onChange={(e) => setConvertForm({ ...convertForm, village: e.target.value })} required /></Col>
              <Col md={4}><Form.Label className="small fw-semibold">Taluka *</Form.Label><Form.Control value={convertForm.taluka} onChange={(e) => setConvertForm({ ...convertForm, taluka: e.target.value })} required /></Col>
              <Col md={4}><Form.Label className="small fw-semibold">District *</Form.Label><Form.Control value={convertForm.district} onChange={(e) => setConvertForm({ ...convertForm, district: e.target.value })} required /></Col>
              <Col md={4}><Form.Label className="small fw-semibold">State *</Form.Label><Form.Control value={convertForm.state} onChange={(e) => setConvertForm({ ...convertForm, state: e.target.value })} required /></Col>
              <Col md={4}><Form.Label className="small fw-semibold">Pincode *</Form.Label><Form.Control maxLength={6} value={convertForm.pincode} onChange={(e) => setConvertForm({ ...convertForm, pincode: e.target.value })} required /></Col>
              <Col md={4}><Form.Label className="small fw-semibold">Mobile *</Form.Label><Form.Control maxLength={10} value={convertForm.contactNumber} onChange={(e) => setConvertForm({ ...convertForm, contactNumber: e.target.value })} required /></Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setConvertTarget(null)}>{labels.cancel}</Button>
            <Button type="submit" className="usr-btn-primary" disabled={converting}>
              {converting ? <Spinner animation="border" size="sm" /> : labels.convertToBusiness}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <ConfirmModal
        show={Boolean(permDeleteTarget)}
        title={labels.delete}
        message={`Permanently delete "${permDeleteTarget?.title}" and its evaluation history?`}
        confirmLabel={labels.delete}
        confirmVariant="danger"
        onConfirm={handlePermanentDelete}
        onCancel={() => setPermDeleteTarget(null)}
      />
    </div>
  );
}

export default GrowthRecommendations;
