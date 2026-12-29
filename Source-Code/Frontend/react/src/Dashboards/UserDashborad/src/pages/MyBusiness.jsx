import { useEffect, useState } from 'react';
import { Alert, Button, Col, Form, Modal, Row, Spinner } from 'react-bootstrap';
import ConfirmModal from '../components/common/ConfirmModal';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import { useCustomerData } from '../context/CustomerDataContext';
import './MyBusiness.css';

const BUSINESS_TYPES = ['Retail', 'Wholesale', 'Manufacturing', 'Service', 'Other'];

const EMPTY_FORM = {
  businessName: '',
  category: '',
  businessType: 'Retail',
  description: '',
  village: '',
  taluka: '',
  district: '',
  state: 'Maharashtra',
  pincode: '',
  contactNumber: '',
};

function MyBusiness() {
  const {
    businesses,
    fetchBusinesses,
    fetchDashboard,
    businessApi,
    getApiErrorMessage,
    showToast,
    profile,
    t,
  } = useCustomerData();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingBiz, setEditingBiz] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      await fetchBusinesses();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load businesses.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreate = () => {
    setEditingBiz(null);
    setForm({ ...EMPTY_FORM, contactNumber: profile.phone || '' });
    setFormError('');
    setShowModal(true);
  };

  const openEdit = (biz) => {
    setEditingBiz(biz);
    setForm({
      businessName: biz.businessName || '',
      category: biz.category || '',
      businessType: biz.businessType || 'Retail',
      description: biz.description || '',
      village: biz.address?.village || '',
      taluka: biz.address?.taluka || '',
      district: biz.address?.district || '',
      state: biz.address?.state || 'Maharashtra',
      pincode: biz.address?.pincode || '',
      contactNumber: biz.contactNumber || '',
    });
    setFormError('');
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (form.businessName.trim().length < 6) {
      setFormError('Business name must be at least 6 characters.');
      return;
    }
    if (!form.category.trim() || !form.village.trim() || !form.taluka.trim() || !form.district.trim()) {
      setFormError('Category, village, taluka, and district are required.');
      return;
    }
    if (!/^\d{6}$/.test(form.pincode.trim())) {
      setFormError('Pincode must be a valid 6-digit number.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(form.contactNumber.trim())) {
      setFormError('Contact number must be a valid 10-digit Indian mobile number.');
      return;
    }

    setSaving(true);
    setFormError('');
    const payload = {
      businessName: form.businessName.trim(),
      category: form.category.trim(),
      businessType: form.businessType,
      description: form.description.trim() || undefined,
      address: {
        village: form.village.trim(),
        taluka: form.taluka.trim(),
        district: form.district.trim(),
        state: form.state.trim() || 'Maharashtra',
        pincode: form.pincode.trim(),
      },
      contactNumber: form.contactNumber.trim(),
    };

    try {
      if (editingBiz) {
        await businessApi.update(editingBiz.id, payload);
        showToast('Business updated successfully.');
      } else {
        await businessApi.register(payload);
        showToast('Business registered successfully! Pending admin verification.');
      }
      setShowModal(false);
      await fetchBusinesses();
      fetchDashboard();
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Unable to save business.'));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await businessApi.softDelete(deleteTarget.id);
      showToast('Business deactivated.');
      setDeleteTarget(null);
      await fetchBusinesses();
      fetchDashboard();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to deactivate business.'), 'danger');
      setDeleteTarget(null);
    }
  };

  return (
    <div className="usr-my-business">
      <PageHeader
        title={t.myBusiness.title}
        subtitle="Manage your registered businesses, nested address details, and verification status."
        icon="bi-shop"
        actions={
          <Button className="usr-btn-primary" onClick={openCreate}>
            <i className="bi bi-plus-lg" />
            <span>Register Business</span>
          </Button>
        }
      />

      {error && (
        <Alert variant="danger" className="d-flex justify-content-between align-items-center">
          <span>{error}</span>
          <Button size="sm" variant="outline-danger" onClick={load}>
            Retry
          </Button>
        </Alert>
      )}

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : businesses.length === 0 ? (
        <section className="usr-panel">
          <EmptyState
            icon="bi-shop"
            title="No active registered businesses"
            message="You do not need a registered business to explore ideas, schemes, or AI guidance. Register your first business when you are ready."
            action={
              <Button className="usr-btn-primary" onClick={openCreate}>
                Register Your First Business
              </Button>
            }
          />
        </section>
      ) : (
        <Row className="g-3">
          {businesses.map((biz) => (
            <Col key={biz.id} xs={12} lg={6}>
              <section className="usr-panel h-100">
                <div className="usr-panel-header">
                  <div className="usr-panel-heading-wrap min-w-0">
                    <span className="usr-panel-icon">
                      <i className="bi bi-shop" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="usr-panel-title text-truncate">{biz.businessName}</h2>
                      <p className="usr-panel-subtitle mb-0">
                        {biz.category} · {biz.businessType}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={biz.verificationStatus || 'Pending'} />
                </div>

                <div className="usr-panel-body">
                  {biz.description && <p className="small text-muted mb-3">{biz.description}</p>}
                  <div className="small mb-3">
                    <div className="mb-1">
                      <i className="bi bi-geo-alt me-2 text-muted" />
                      {[
                        biz.address?.village,
                        biz.address?.taluka,
                        biz.address?.district,
                        biz.address?.state,
                        biz.address?.pincode,
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    </div>
                    <div>
                      <i className="bi bi-telephone me-2 text-muted" />
                      {biz.contactNumber}
                    </div>
                  </div>

                  <div className="d-flex gap-2 flex-wrap">
                    <Button size="sm" className="usr-btn-outline" onClick={() => openEdit(biz)}>
                      <i className="bi bi-pencil-square me-1" />
                      Edit Details
                    </Button>
                    <Button
                      size="sm"
                      variant="outline-danger"
                      onClick={() => setDeleteTarget(biz)}
                    >
                      <i className="bi bi-archive me-1" />
                      Deactivate
                    </Button>
                  </div>
                </div>
              </section>
            </Col>
          ))}
        </Row>
      )}

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title className="h5">
            {editingBiz ? 'Edit Business Details' : 'Register a Business'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSave} noValidate>
          <Modal.Body>
            {formError && <Alert variant="danger" className="small">{formError}</Alert>}
            <Row className="g-3">
              <Col md={6}>
                <Form.Label className="small fw-semibold">Business Name (6–100 chars) *</Form.Label>
                <Form.Control
                  value={form.businessName}
                  onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                  required
                />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Category *</Form.Label>
                <Form.Control
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="e.g., Grocery, Dairy, Tailoring"
                  required
                />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Business Type *</Form.Label>
                <Form.Select
                  value={form.businessType}
                  onChange={(e) => setForm({ ...form, businessType: e.target.value })}
                >
                  {BUSINESS_TYPES.map((bt) => (
                    <option key={bt} value={bt}>{bt}</option>
                  ))}
                </Form.Select>
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Contact Number *</Form.Label>
                <Form.Control
                  value={form.contactNumber}
                  maxLength={10}
                  onChange={(e) =>
                    setForm({ ...form, contactNumber: e.target.value.replace(/\D/g, '').slice(0, 10) })
                  }
                  required
                />
              </Col>
              <Col md={4}>
                <Form.Label className="small fw-semibold">Village *</Form.Label>
                <Form.Control
                  value={form.village}
                  onChange={(e) => setForm({ ...form, village: e.target.value })}
                  required
                />
              </Col>
              <Col md={4}>
                <Form.Label className="small fw-semibold">Taluka *</Form.Label>
                <Form.Control
                  value={form.taluka}
                  onChange={(e) => setForm({ ...form, taluka: e.target.value })}
                  required
                />
              </Col>
              <Col md={4}>
                <Form.Label className="small fw-semibold">District *</Form.Label>
                <Form.Control
                  value={form.district}
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                  required
                />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">State *</Form.Label>
                <Form.Control
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  required
                />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Pincode (6 digits) *</Form.Label>
                <Form.Control
                  value={form.pincode}
                  maxLength={6}
                  onChange={(e) =>
                    setForm({ ...form, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })
                  }
                  required
                />
              </Col>
              <Col xs={12}>
                <Form.Label className="small fw-semibold">Description (optional)</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  maxLength={500}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setShowModal(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" className="usr-btn-primary" disabled={saving}>
              {saving ? <Spinner animation="border" size="sm" /> : editingBiz ? 'Save Changes' : 'Register'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <ConfirmModal
        show={Boolean(deleteTarget)}
        title="Deactivate Business"
        message={`Are you sure you want to deactivate "${deleteTarget?.businessName}"? Historical finance records are preserved safely as Inactive.`}
        confirmLabel="Deactivate"
        confirmVariant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default MyBusiness;
