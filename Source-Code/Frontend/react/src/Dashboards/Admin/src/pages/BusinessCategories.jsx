import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Col, Form, Modal, Row, Spinner, Table } from 'react-bootstrap';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import { useAdminData } from '../context/AdminDataContext';
import './BusinessCategories.css';

const EMPTY = {
  schemeName: '',
  description: '',
  benefits: '',
  eligibilityText: '',
  requiredDocumentsText: '',
  applicableStatesText: 'All',
  applicableBusinessTypesText: '',
  applicableCategoriesText: '',
  officialWebsite: '',
  applicationUrl: '',
};

/**
 * Admin Schemes Manager (uses existing /admin/categories slot -> real /api/schemes CRUD).
 */
function BusinessCategories() {
  const { schemeApi, getApiErrorMessage, showToast } = useAdminData();
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await schemeApi.list({ page: 1, limit: 100 });
      setSchemes(res?.schemes || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load schemes.'));
    } finally {
      setLoading(false);
    }
  }, [schemeApi, getApiErrorMessage]);

  useEffect(() => {
    load();
  }, [load]);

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
      eligibility: toList(form.eligibilityText),
      requiredDocuments: toList(form.requiredDocumentsText),
      applicableStates: toList(form.applicableStatesText).length ? toList(form.applicableStatesText) : ['All'],
      applicableBusinessTypes: toList(form.applicableBusinessTypesText),
      applicableCategories: toList(form.applicableCategoriesText),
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

  const handleDelete = async (s) => {
    try {
      await schemeApi.remove(s.id);
      showToast('Scheme deleted.');
      await load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to delete scheme.'), 'danger');
    }
  };

  return (
    <div>
      <PageHeader
        title="Government Schemes Manager"
        subtitle="Create, update, and remove active government schemes including requiredDocuments."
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
            <EmptyState icon="bi-bank2" title="No active schemes" message="Add a government scheme to make it available for customer discovery and eligibility checks." />
          ) : (
            <div className="table-responsive">
              <Table hover className="align-middle mb-0">
                <thead>
                  <tr>
                    <th>Scheme</th>
                    <th>States</th>
                    <th>Required Documents</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {schemes.map((s) => (
                    <tr key={s.id}>
                      <td>
                        <div className="fw-semibold">{s.schemeName}</div>
                        <div className="small text-muted">{s.benefits}</div>
                      </td>
                      <td className="small">{(s.applicableStates || []).join(', ')}</td>
                      <td className="small">{(s.requiredDocuments || []).join(', ') || '—'}</td>
                      <td className="text-end">
                        <div className="d-inline-flex gap-1">
                          <Button
                            size="sm"
                            variant="outline-secondary"
                            onClick={() => {
                              setEditing(s);
                              setForm({
                                schemeName: s.schemeName || '',
                                description: s.description || '',
                                benefits: s.benefits || '',
                                eligibilityText: (s.eligibility || []).join(', '),
                                requiredDocumentsText: (s.requiredDocuments || []).join(', '),
                                applicableStatesText: (s.applicableStates || ['All']).join(', '),
                                applicableBusinessTypesText: (s.applicableBusinessTypes || []).join(', '),
                                applicableCategoriesText: (s.applicableCategories || []).join(', '),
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

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title className="h5">{editing ? 'Edit Scheme' : 'Add Government Scheme'}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSave}>
          <Modal.Body>
            <Row className="g-3">
              <Col xs={12}>
                <Form.Label className="small fw-semibold">Scheme Name *</Form.Label>
                <Form.Control value={form.schemeName} onChange={(e) => setForm({ ...form, schemeName: e.target.value })} required />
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
              <Col xs={12}>
                <Form.Label className="small fw-semibold">Benefits *</Form.Label>
                <Form.Control value={form.benefits} onChange={(e) => setForm({ ...form, benefits: e.target.value })} required />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Required Documents (comma-separated)</Form.Label>
                <Form.Control value={form.requiredDocumentsText} onChange={(e) => setForm({ ...form, requiredDocumentsText: e.target.value })} placeholder="Aadhaar, PAN, Udyam" />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Applicable States (comma-separated)</Form.Label>
                <Form.Control value={form.applicableStatesText} onChange={(e) => setForm({ ...form, applicableStatesText: e.target.value })} />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Business Types (comma-separated)</Form.Label>
                <Form.Control value={form.applicableBusinessTypesText} onChange={(e) => setForm({ ...form, applicableBusinessTypesText: e.target.value })} placeholder="Retail, Service" />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Categories (comma-separated)</Form.Label>
                <Form.Control value={form.applicableCategoriesText} onChange={(e) => setForm({ ...form, applicableCategoriesText: e.target.value })} />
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
    </div>
  );
}

export default BusinessCategories;
