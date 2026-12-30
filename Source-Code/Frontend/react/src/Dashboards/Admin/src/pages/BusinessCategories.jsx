import { useCallback, useEffect, useState } from 'react';
import { Alert, Badge, Button, Col, Form, Modal, Row, Spinner, Table } from 'react-bootstrap';
import { knowledgeBaseApi } from '../../../../api/apiClient';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import { useAdminData } from '../context/AdminDataContext';
import './BusinessCategories.css';

const EMPTY = {
  schemeName: '',
  description: '',
  benefits: '',
  department: '',
  schemeLevel: 'Central',
  financialAssistance: '',
  applicationProcedure: '',
  eligibilityText: '',
  requiredDocumentsText: '',
  applicableStatesText: 'All',
  applicableDistrictsText: '',
  applicableBusinessTypesText: '',
  applicableCategoriesText: '',
  minAge: '',
  maxAge: '',
  maxAnnualIncome: '',
  minInvestment: '',
  maxInvestment: '',
  allowedSocialCategoriesText: '',
  allowedGendersText: '',
  requiresRegistration: '',
  validUntil: '',
  officialWebsite: '',
  applicationUrl: '',
};

const OPERATORS = [
  'EQ', 'NEQ', 'GT', 'GTE', 'LT', 'LTE', 'BETWEEN',
  'IN', 'NOT_IN', 'CONTAINS', 'IS_TRUE', 'IS_FALSE', 'EXISTS',
];

function statusBadge(status) {
  switch (status) {
    case 'Verified':
    case 'Active':
      return 'success';
    case 'Draft':
      return 'warning';
    case 'Expired':
      return 'danger';
    default:
      return 'secondary';
  }
}

/**
 * Admin Schemes Manager (structured scheme metadata, status lifecycle,
 * deterministic eligibility rules, and supporting knowledge documents).
 */
function BusinessCategories() {
  const { schemeApi, getApiErrorMessage, showToast } = useAdminData();
  const [schemes, setSchemes] = useState([]);
  const [kbDocs, setKbDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  // Rules modal
  const [rulesScheme, setRulesScheme] = useState(null);
  const [rulesList, setRulesList] = useState([]);
  const [savingRules, setSavingRules] = useState(false);

  // Linked KB documents modal
  const [docsScheme, setDocsScheme] = useState(null);
  const [selectedDocIds, setSelectedDocIds] = useState([]);
  const [savingDocs, setSavingDocs] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const [schemeRes, kbRes] = await Promise.all([
        schemeApi.adminList(),
        knowledgeBaseApi.listDocuments({ verificationStatus: 'Verified', lifecycleStatus: 'Active', limit: 100 }).catch(() => ({ documents: [] })),
      ]);
      setSchemes(schemeRes?.schemes || []);
      setKbDocs(kbRes?.documents || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load schemes.'));
    } finally {
      setLoading(false);
    }
  }, [schemeApi, getApiErrorMessage]);

  useEffect(() => {
    let active = true;
    Promise.all([
      schemeApi.adminList(),
      knowledgeBaseApi.listDocuments({ verificationStatus: 'Verified', lifecycleStatus: 'Active', limit: 100 }).catch(() => ({ documents: [] })),
    ])
      .then(([schemeRes, kbRes]) => {
        if (!active) return;
        setSchemes(schemeRes?.schemes || []);
        setKbDocs(kbRes?.documents || []);
        setError('');
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, 'Unable to load schemes.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [schemeApi, getApiErrorMessage]);

  const toList = (s) =>
    String(s || '')
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      schemeName: form.schemeName.trim(),
      description: form.description.trim(),
      benefits: form.benefits.trim(),
      department: form.department.trim() || null,
      schemeLevel: form.schemeLevel,
      financialAssistance: form.financialAssistance.trim() || null,
      applicationProcedure: form.applicationProcedure.trim() || null,
      eligibility: toList(form.eligibilityText),
      requiredDocuments: toList(form.requiredDocumentsText),
      applicableStates: toList(form.applicableStatesText).length ? toList(form.applicableStatesText) : ['All'],
      applicableDistricts: toList(form.applicableDistrictsText),
      applicableBusinessTypes: toList(form.applicableBusinessTypesText),
      applicableCategories: toList(form.applicableCategoriesText),
      minAge: form.minAge !== '' ? Number(form.minAge) : null,
      maxAge: form.maxAge !== '' ? Number(form.maxAge) : null,
      maxAnnualIncome: form.maxAnnualIncome !== '' ? Number(form.maxAnnualIncome) : null,
      minInvestment: form.minInvestment !== '' ? Number(form.minInvestment) : null,
      maxInvestment: form.maxInvestment !== '' ? Number(form.maxInvestment) : null,
      allowedSocialCategories: toList(form.allowedSocialCategoriesText),
      allowedGenders: toList(form.allowedGendersText),
      requiresRegistration:
        form.requiresRegistration === 'true' ? true : form.requiresRegistration === 'false' ? false : null,
      validUntil: form.validUntil || null,
      officialWebsite: form.officialWebsite.trim(),
      applicationUrl: form.applicationUrl.trim(),
    };
    try {
      if (editing) {
        await schemeApi.update(editing.id, payload);
        showToast('Scheme updated.');
      } else {
        await schemeApi.create(payload);
        showToast('Scheme created.');
      }
      setShowModal(false);
      await load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to save scheme.'), 'danger');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (scheme, status) => {
    try {
      await schemeApi.updateStatus(scheme.id, status);
      showToast(`Scheme marked as ${status}.`);
      await load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to update scheme status.'), 'danger');
    }
  };

  const handleDelete = async (s) => {
    try {
      await schemeApi.remove(s.id);
      showToast('Scheme deleted.');
      await load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to delete scheme.'), 'danger');
    }
  };

  const openRulesModal = (s) => {
    setRulesScheme(s);
    setRulesList(
      (s.conditions || []).map((c) => ({
        field: c.field,
        operator: c.operator,
        valueText: typeof c.valueJson === 'string' ? c.valueJson : JSON.stringify(c.valueJson),
        isMandatory: c.isMandatory !== false,
        alternativeGroup: c.alternativeGroup || '',
        label: c.label,
      }))
    );
  };

  const handleSaveRules = async (e) => {
    e.preventDefault();
    if (!rulesScheme) return;
    setSavingRules(true);
    try {
      const formatted = rulesList.map((r) => {
        let parsedVal = r.valueText;
        try {
          parsedVal = JSON.parse(r.valueText);
        } catch {
          // keep as string
        }
        return {
          field: r.field.trim(),
          operator: r.operator,
          valueJson: parsedVal,
          isMandatory: Boolean(r.isMandatory),
          alternativeGroup: r.alternativeGroup.trim() || null,
          label: r.label.trim(),
        };
      });
      await schemeApi.updateConditions(rulesScheme.id, formatted);
      showToast('Eligibility rules updated.');
      setRulesScheme(null);
      await load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to save eligibility rules.'), 'danger');
    } finally {
      setSavingRules(false);
    }
  };

  const openDocsModal = (s) => {
    setDocsScheme(s);
    setSelectedDocIds((s.documents || []).map((d) => d.document?.id || d.documentId).filter(Boolean));
  };

  const handleSaveDocs = async () => {
    if (!docsScheme) return;
    setSavingDocs(true);
    try {
      await schemeApi.linkDocuments(docsScheme.id, selectedDocIds);
      showToast('Supporting documents linked.');
      setDocsScheme(null);
      await load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to link documents.'), 'danger');
    } finally {
      setSavingDocs(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Government Schemes Manager"
        subtitle="Manage structured scheme details, verification lifecycle, deterministic eligibility rules, and supporting knowledge documents."
        actions={
          <Button
            className="adm-btn-primary"
            onClick={() => {
              setEditing(null);
              setForm(EMPTY);
              setShowModal(true);
            }}
          >
            + Add Scheme
          </Button>
        }
      />

      {error && <Alert variant="danger" className="small">{error}</Alert>}

      <section className="adm-panel">
        <div className="adm-panel-body">
          {loading ? (
            <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>
          ) : schemes.length === 0 ? (
            <EmptyState icon="bi-bank2" title="No schemes found" message="Add a government scheme to make it available for customer discovery and eligibility checks." />
          ) : (
            <div className="table-responsive">
              <Table hover className="align-middle mb-0">
                <thead>
                  <tr>
                    <th>Scheme</th>
                    <th>Level / States</th>
                    <th>Status</th>
                    <th>Rules & Docs</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {schemes.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <div className="fw-semibold">{s.schemeName}</div>
                        <div className="small text-muted">{s.department || s.benefits}</div>
                      </td>
                      <td className="small">
                        <Badge bg="light" text="dark" className="me-1">{s.schemeLevel || 'Central'}</Badge>
                        {(s.applicableStates || []).join(', ')}
                      </td>
                      <td>
                        <Badge bg={statusBadge(s.status)}>{s.status || (s.isActive ? 'Active' : 'Inactive')}</Badge>
                        <div className="small text-muted">v{s.schemeVersion || 1} · r{s.ruleVersion || 1}</div>
                      </td>
                      <td className="small">
                        <div>{(s.conditions || []).length} rules</div>
                        <div className="text-muted">{(s.documents || []).length} KB docs</div>
                      </td>
                      <td className="text-end">
                        <div className="d-inline-flex flex-wrap gap-1 justify-content-end">
                          <Button size="sm" variant="outline-primary" onClick={() => openRulesModal(s)}>Rules</Button>
                          <Button size="sm" variant="outline-info" onClick={() => openDocsModal(s)}>Docs</Button>
                          {s.status !== 'Verified' && (
                            <Button size="sm" variant="outline-success" onClick={() => handleStatusChange(s, 'Verified')}>Verify</Button>
                          )}
                          {s.status !== 'Inactive' ? (
                            <Button size="sm" variant="outline-warning" onClick={() => handleStatusChange(s, 'Inactive')}>Deactivate</Button>
                          ) : (
                            <Button size="sm" variant="outline-success" onClick={() => handleStatusChange(s, 'Active')}>Activate</Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline-secondary"
                            onClick={() => {
                              setEditing(s);
                              setForm({
                                schemeName: s.schemeName || '',
                                description: s.description || '',
                                benefits: s.benefits || '',
                                department: s.department || '',
                                schemeLevel: s.schemeLevel || 'Central',
                                financialAssistance: s.financialAssistance || '',
                                applicationProcedure: s.applicationProcedure || '',
                                eligibilityText: (s.eligibility || []).join(', '),
                                requiredDocumentsText: (s.requiredDocuments || []).join(', '),
                                applicableStatesText: (s.applicableStates || ['All']).join(', '),
                                applicableDistrictsText: (s.applicableDistricts || []).join(', '),
                                applicableBusinessTypesText: (s.applicableBusinessTypes || []).join(', '),
                                applicableCategoriesText: (s.applicableCategories || []).join(', '),
                                minAge: s.minAge ?? '',
                                maxAge: s.maxAge ?? '',
                                maxAnnualIncome: s.maxAnnualIncome ?? '',
                                minInvestment: s.minInvestment ?? '',
                                maxInvestment: s.maxInvestment ?? '',
                                allowedSocialCategoriesText: (s.allowedSocialCategories || []).join(', '),
                                allowedGendersText: (s.allowedGenders || []).join(', '),
                                requiresRegistration:
                                  s.requiresRegistration === true ? 'true' : s.requiresRegistration === false ? 'false' : '',
                                validUntil: s.validUntil ? String(s.validUntil).slice(0, 10) : '',
                                officialWebsite: s.officialWebsite || '',
                                applicationUrl: s.applicationUrl || '',
                              });
                              setShowModal(true);
                            }}
                          >
                            Edit
                          </Button>
                          <Button size="sm" variant="outline-danger" onClick={() => handleDelete(s)}>Delete</Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </div>
      </section>

      {/* Create / Edit Scheme Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="xl" centered>
        <Modal.Header closeButton>
          <Modal.Title className="h5">{editing ? 'Edit Scheme' : 'Add Government Scheme'}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSave}>
          <Modal.Body>
            <Row className="g-3">
              <Col md={6}>
                <Form.Label className="small fw-semibold">Scheme Name *</Form.Label>
                <Form.Control value={form.schemeName} onChange={(e) => setForm({ ...form, schemeName: e.target.value })} required />
              </Col>
              <Col md={4}>
                <Form.Label className="small fw-semibold">Government Department</Form.Label>
                <Form.Control value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} placeholder="Ministry of MSME" />
              </Col>
              <Col md={2}>
                <Form.Label className="small fw-semibold">Level</Form.Label>
                <Form.Select value={form.schemeLevel} onChange={(e) => setForm({ ...form, schemeLevel: e.target.value })}>
                  <option value="Central">Central</option>
                  <option value="State">State</option>
                  <option value="District">District</option>
                </Form.Select>
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Official Website *</Form.Label>
                <Form.Control type="url" value={form.officialWebsite} onChange={(e) => setForm({ ...form, officialWebsite: e.target.value })} required />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Application URL</Form.Label>
                <Form.Control type="url" value={form.applicationUrl} onChange={(e) => setForm({ ...form, applicationUrl: e.target.value })} />
              </Col>
              <Col xs={12}>
                <Form.Label className="small fw-semibold">Description *</Form.Label>
                <Form.Control as="textarea" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Benefits *</Form.Label>
                <Form.Control value={form.benefits} onChange={(e) => setForm({ ...form, benefits: e.target.value })} required />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Financial Assistance Details</Form.Label>
                <Form.Control value={form.financialAssistance} onChange={(e) => setForm({ ...form, financialAssistance: e.target.value })} placeholder="Up to Rs. 10 Lakh collateral-free loan" />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Required Documents (comma-separated)</Form.Label>
                <Form.Control value={form.requiredDocumentsText} onChange={(e) => setForm({ ...form, requiredDocumentsText: e.target.value })} placeholder="Aadhaar, PAN, Udyam" />
              </Col>
              <Col md={3}>
                <Form.Label className="small fw-semibold">Applicable States</Form.Label>
                <Form.Control value={form.applicableStatesText} onChange={(e) => setForm({ ...form, applicableStatesText: e.target.value })} />
              </Col>
              <Col md={3}>
                <Form.Label className="small fw-semibold">Applicable Districts</Form.Label>
                <Form.Control value={form.applicableDistrictsText} onChange={(e) => setForm({ ...form, applicableDistrictsText: e.target.value })} />
              </Col>
              <Col md={4}>
                <Form.Label className="small fw-semibold">Business Types</Form.Label>
                <Form.Control value={form.applicableBusinessTypesText} onChange={(e) => setForm({ ...form, applicableBusinessTypesText: e.target.value })} placeholder="Retail, Manufacturing, Service" />
              </Col>
              <Col md={4}>
                <Form.Label className="small fw-semibold">Categories</Form.Label>
                <Form.Control value={form.applicableCategoriesText} onChange={(e) => setForm({ ...form, applicableCategoriesText: e.target.value })} />
              </Col>
              <Col md={4}>
                <Form.Label className="small fw-semibold">Valid Until</Form.Label>
                <Form.Control type="date" value={form.validUntil} onChange={(e) => setForm({ ...form, validUntil: e.target.value })} />
              </Col>
              <Col md={2}>
                <Form.Label className="small fw-semibold">Min Age</Form.Label>
                <Form.Control type="number" value={form.minAge} onChange={(e) => setForm({ ...form, minAge: e.target.value })} />
              </Col>
              <Col md={2}>
                <Form.Label className="small fw-semibold">Max Age</Form.Label>
                <Form.Control type="number" value={form.maxAge} onChange={(e) => setForm({ ...form, maxAge: e.target.value })} />
              </Col>
              <Col md={3}>
                <Form.Label className="small fw-semibold">Max Annual Income (₹)</Form.Label>
                <Form.Control type="number" value={form.maxAnnualIncome} onChange={(e) => setForm({ ...form, maxAnnualIncome: e.target.value })} />
              </Col>
              <Col md={2}>
                <Form.Label className="small fw-semibold">Min Investment (₹)</Form.Label>
                <Form.Control type="number" value={form.minInvestment} onChange={(e) => setForm({ ...form, minInvestment: e.target.value })} />
              </Col>
              <Col md={3}>
                <Form.Label className="small fw-semibold">Registration Required</Form.Label>
                <Form.Select value={form.requiresRegistration} onChange={(e) => setForm({ ...form, requiresRegistration: e.target.value })}>
                  <option value="">Not specified</option>
                  <option value="true">Yes (Registered only)</option>
                  <option value="false">No (Unregistered allowed)</option>
                </Form.Select>
              </Col>
              <Col xs={12}>
                <Form.Label className="small fw-semibold">Application Procedure</Form.Label>
                <Form.Control as="textarea" rows={2} value={form.applicationProcedure} onChange={(e) => setForm({ ...form, applicationProcedure: e.target.value })} />
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" className="adm-btn-primary" disabled={saving}>
              {saving ? <Spinner animation="border" size="sm" /> : 'Save Scheme'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Structured Eligibility Rules Modal */}
      <Modal show={Boolean(rulesScheme)} onHide={() => setRulesScheme(null)} size="xl" centered>
        <Form onSubmit={handleSaveRules}>
          <Modal.Header closeButton>
            <Modal.Title className="h5">Eligibility Rules — {rulesScheme?.schemeName}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Alert variant="info" className="small">
              Define deterministic rules (e.g. <code>age</code> <code>GTE</code> <code>18</code>, <code>annualFamilyIncome</code> <code>LTE</code> <code>300000</code>, <code>state</code> <code>IN</code> <code>[&quot;Maharashtra&quot;]</code>). Rules sharing an Alternative Group act as OR conditions.
            </Alert>
            {rulesList.map((rule, idx) => (
              <Row key={idx} className="g-2 align-items-end mb-2 pb-2 border-bottom">
                <Col md={2}>
                  <Form.Label className="small">Field</Form.Label>
                  <Form.Control size="sm" value={rule.field} onChange={(e) => setRulesList((prev) => prev.map((r, i) => (i === idx ? { ...r, field: e.target.value } : r)))} required />
                </Col>
                <Col md={2}>
                  <Form.Label className="small">Operator</Form.Label>
                  <Form.Select size="sm" value={rule.operator} onChange={(e) => setRulesList((prev) => prev.map((r, i) => (i === idx ? { ...r, operator: e.target.value } : r)))}>
                    {OPERATORS.map((op) => <option key={op} value={op}>{op}</option>)}
                  </Form.Select>
                </Col>
                <Col md={2}>
                  <Form.Label className="small">Value (JSON)</Form.Label>
                  <Form.Control size="sm" value={rule.valueText} onChange={(e) => setRulesList((prev) => prev.map((r, i) => (i === idx ? { ...r, valueText: e.target.value } : r)))} />
                </Col>
                <Col md={3}>
                  <Form.Label className="small">Label</Form.Label>
                  <Form.Control size="sm" value={rule.label} onChange={(e) => setRulesList((prev) => prev.map((r, i) => (i === idx ? { ...r, label: e.target.value } : r)))} required />
                </Col>
                <Col md={1}>
                  <Form.Label className="small">Alt Grp</Form.Label>
                  <Form.Control size="sm" value={rule.alternativeGroup} onChange={(e) => setRulesList((prev) => prev.map((r, i) => (i === idx ? { ...r, alternativeGroup: e.target.value } : r)))} />
                </Col>
                <Col md={1}>
                  <Form.Check type="checkbox" label="Req" checked={rule.isMandatory} onChange={(e) => setRulesList((prev) => prev.map((r, i) => (i === idx ? { ...r, isMandatory: e.target.checked } : r)))} />
                </Col>
                <Col md={1}>
                  <Button size="sm" variant="outline-danger" onClick={() => setRulesList((prev) => prev.filter((_, i) => i !== idx))}>×</Button>
                </Col>
              </Row>
            ))}
            <Button
              size="sm"
              variant="outline-primary"
              onClick={() =>
                setRulesList((prev) => [
                  ...prev,
                  { field: 'age', operator: 'GTE', valueText: '18', isMandatory: true, alternativeGroup: '', label: 'Minimum age 18' },
                ])
              }
            >
              + Add Condition
            </Button>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setRulesScheme(null)}>Cancel</Button>
            <Button type="submit" className="adm-btn-primary" disabled={savingRules}>
              {savingRules ? 'Saving...' : 'Save Rules'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Link Supporting Knowledge Documents Modal */}
      <Modal show={Boolean(docsScheme)} onHide={() => setDocsScheme(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="h5">Link Verified KB Documents</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {kbDocs.length === 0 ? (
            <p className="text-muted small mb-0">No verified, active Knowledge Base documents are available yet.</p>
          ) : (
            kbDocs.map((d) => (
              <Form.Check
                key={d.id}
                type="checkbox"
                id={`kb-doc-${d.id}`}
                label={`${d.title} (${d.language})`}
                checked={selectedDocIds.includes(d.id)}
                onChange={(e) =>
                  setSelectedDocIds((prev) =>
                    e.target.checked ? [...prev, d.id] : prev.filter((id) => id !== d.id)
                  )
                }
                className="mb-2"
              />
            ))
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setDocsScheme(null)}>Cancel</Button>
          <Button className="adm-btn-primary" onClick={handleSaveDocs} disabled={savingDocs}>
            {savingDocs ? 'Saving...' : 'Save Links'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default BusinessCategories;
