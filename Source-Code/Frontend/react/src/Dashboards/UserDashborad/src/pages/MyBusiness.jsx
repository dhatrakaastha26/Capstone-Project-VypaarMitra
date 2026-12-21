import { useState } from 'react';
import { Button, Col, Form, Row } from 'react-bootstrap';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import { useCustomerData } from '../context/CustomerDataContext';
import './MyBusiness.css';

const BUSINESS_CATEGORIES = [
  'Agri-Inputs & Rural Retail',
  'Dairy & Animal Husbandry',
  'Kirana & General Store',
  'Handloom & Handicrafts',
  'Tailoring & Apparel',
  'Food Processing & Flour Mill',
  'Hardware & Farm Tools',
];

/**
 * My Business page: view and edit core business profile, location, products, and verification status.
 */
function MyBusiness() {
  const { business, updateBusiness } = useCustomerData();
  const [isEditing, setIsEditing] = useState(false);
  const [formState, setFormState] = useState({
    ...business,
    productsText: (business.productsOffered || []).join(', '),
  });

  const hasBusinessDetails = Boolean(business.name?.trim());

  const handleFieldChange = (field, value) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const handleStartEdit = () => {
    setFormState({
      ...business,
      category: business.category || BUSINESS_CATEGORIES[0],
      productsText: (business.productsOffered || []).join(', '),
    });
    setIsEditing(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const productsOffered = formState.productsText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    updateBusiness({
      name: formState.name.trim(),
      category: formState.category,
      ownerName: formState.ownerName.trim(),
      registrationType: formState.registrationType.trim(),
      establishedYear: formState.establishedYear.trim(),
      employeesCount: formState.employeesCount.trim(),
      village: formState.village.trim(),
      taluka: formState.taluka.trim(),
      district: formState.district.trim(),
      state: formState.state.trim(),
      pincode: formState.pincode.trim(),
      gstNumber: formState.gstNumber.trim(),
      phone: formState.phone.trim(),
      openingHours: formState.openingHours.trim(),
      upiEnabled: Boolean(formState.upiEnabled),
      description: formState.description.trim(),
      productsOffered,
    });
    setIsEditing(false);
  };

  return (
    <div className="usr-my-business">
      <PageHeader
        title="My Business"
        subtitle="Manage your store details, location, products, and verification records."
        icon="bi-shop"
        actions={
          !isEditing ? (
            <Button className="usr-btn-primary" onClick={handleStartEdit}>
              <i className="bi bi-pencil-square" aria-hidden="true" />
              <span>{hasBusinessDetails ? 'Edit Business Details' : 'Add Business Details'}</span>
            </Button>
          ) : (
            <Button className="usr-btn-outline" onClick={() => setIsEditing(false)}>
              <i className="bi bi-x-lg" aria-hidden="true" />
              <span>Cancel</span>
            </Button>
          )
        }
      />

      <Row className="g-3">
        {/* Left: Business Details / Edit Form */}
        <Col xs={12} lg={8}>
          <section className="usr-panel">
            <div className="usr-panel-header">
              <div className="usr-panel-heading-wrap">
                <span className="usr-panel-icon" aria-hidden="true">
                  <i className="bi bi-shop" />
                </span>
                <div>
                  <h2 className="usr-panel-title">{business.name || 'Business Profile'}</h2>
                  <p className="usr-panel-subtitle">
                    {business.category || 'Add your business name, category, and location'}
                  </p>
                </div>
              </div>
              <StatusBadge status={business.status || 'Pending'} size="lg" />
            </div>

            <div className="usr-panel-body">
              {isEditing ? (
                <Form onSubmit={handleSave}>
                  <Row className="g-3">
                    <Col xs={12} md={6}>
                      <Form.Group controlId="biz-name">
                        <Form.Label className="small fw-semibold">Business Name</Form.Label>
                        <Form.Control
                          type="text"
                          required
                          placeholder="Enter business name"
                          value={formState.name}
                          onChange={(e) => handleFieldChange('name', e.target.value)}
                        />
                      </Form.Group>
                    </Col>

                    <Col xs={12} md={6}>
                      <Form.Group controlId="biz-category">
                        <Form.Label className="small fw-semibold">Business Category</Form.Label>
                        <Form.Select
                          value={formState.category}
                          onChange={(e) => handleFieldChange('category', e.target.value)}
                        >
                          {BUSINESS_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </Form.Select>
                      </Form.Group>
                    </Col>

                    <Col xs={12} md={6}>
                      <Form.Group controlId="biz-owner">
                        <Form.Label className="small fw-semibold">Owner Full Name</Form.Label>
                        <Form.Control
                          type="text"
                          required
                          placeholder="Enter owner name"
                          value={formState.ownerName}
                          onChange={(e) => handleFieldChange('ownerName', e.target.value)}
                        />
                      </Form.Group>
                    </Col>

                    <Col xs={12} md={6}>
                      <Form.Group controlId="biz-phone">
                        <Form.Label className="small fw-semibold">Business Contact Number</Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="Enter contact number"
                          value={formState.phone}
                          onChange={(e) => handleFieldChange('phone', e.target.value)}
                        />
                      </Form.Group>
                    </Col>

                    <Col xs={12} sm={6} md={4}>
                      <Form.Group controlId="biz-village">
                        <Form.Label className="small fw-semibold">Village / Town</Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="Village or town"
                          value={formState.village}
                          onChange={(e) => handleFieldChange('village', e.target.value)}
                        />
                      </Form.Group>
                    </Col>

                    <Col xs={12} sm={6} md={4}>
                      <Form.Group controlId="biz-taluka">
                        <Form.Label className="small fw-semibold">Taluka / Block</Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="Taluka or block"
                          value={formState.taluka}
                          onChange={(e) => handleFieldChange('taluka', e.target.value)}
                        />
                      </Form.Group>
                    </Col>

                    <Col xs={12} sm={6} md={4}>
                      <Form.Group controlId="biz-district">
                        <Form.Label className="small fw-semibold">District</Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="District"
                          value={formState.district}
                          onChange={(e) => handleFieldChange('district', e.target.value)}
                        />
                      </Form.Group>
                    </Col>

                    <Col xs={12} sm={6} md={4}>
                      <Form.Group controlId="biz-state">
                        <Form.Label className="small fw-semibold">State</Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="State"
                          value={formState.state}
                          onChange={(e) => handleFieldChange('state', e.target.value)}
                        />
                      </Form.Group>
                    </Col>

                    <Col xs={12} sm={6} md={4}>
                      <Form.Group controlId="biz-year">
                        <Form.Label className="small fw-semibold">Established Year</Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="e.g., 2021"
                          value={formState.establishedYear}
                          onChange={(e) => handleFieldChange('establishedYear', e.target.value)}
                        />
                      </Form.Group>
                    </Col>

                    <Col xs={12} sm={6} md={4}>
                      <Form.Group controlId="biz-employees">
                        <Form.Label className="small fw-semibold">Staff / Helpers</Form.Label>
                        <Form.Control
                          type="number"
                          min="1"
                          placeholder="Number of staff"
                          value={formState.employeesCount}
                          onChange={(e) => handleFieldChange('employeesCount', e.target.value)}
                        />
                      </Form.Group>
                    </Col>

                    <Col xs={12} md={6}>
                      <Form.Group controlId="biz-hours">
                        <Form.Label className="small fw-semibold">Opening Hours</Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="e.g., 08:00 AM - 08:00 PM"
                          value={formState.openingHours}
                          onChange={(e) => handleFieldChange('openingHours', e.target.value)}
                        />
                      </Form.Group>
                    </Col>

                    <Col xs={12} md={6}>
                      <Form.Group controlId="biz-gst">
                        <Form.Label className="small fw-semibold">GST / Registration ID</Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="Optional registration number"
                          value={formState.gstNumber}
                          onChange={(e) => handleFieldChange('gstNumber', e.target.value)}
                        />
                      </Form.Group>
                    </Col>

                    <Col xs={12}>
                      <Form.Group controlId="biz-products">
                        <Form.Label className="small fw-semibold">
                          Products & Services Offered (comma-separated)
                        </Form.Label>
                        <Form.Control
                          type="text"
                          placeholder="e.g., Seeds, Fertilizers, Kirana"
                          value={formState.productsText}
                          onChange={(e) => handleFieldChange('productsText', e.target.value)}
                        />
                      </Form.Group>
                    </Col>

                    <Col xs={12}>
                      <Form.Group controlId="biz-desc">
                        <Form.Label className="small fw-semibold">Business Description</Form.Label>
                        <Form.Control
                          as="textarea"
                          rows={3}
                          placeholder="Describe your products, customers, and services"
                          value={formState.description}
                          onChange={(e) => handleFieldChange('description', e.target.value)}
                        />
                      </Form.Group>
                    </Col>

                    <Col xs={12}>
                      <Form.Check
                        type="switch"
                        id="biz-upi-switch"
                        label="UPI Digital Payments Enabled at Shop Counter"
                        checked={formState.upiEnabled}
                        onChange={(e) => handleFieldChange('upiEnabled', e.target.checked)}
                      />
                    </Col>

                    <Col xs={12} className="d-flex justify-content-end gap-2 pt-2">
                      <Button variant="light" className="border" onClick={() => setIsEditing(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" className="usr-btn-primary">
                        <i className="bi bi-check2-circle" aria-hidden="true" />
                        <span>Save Changes</span>
                      </Button>
                    </Col>
                  </Row>
                </Form>
              ) : !hasBusinessDetails ? (
                <EmptyState
                  icon="bi-shop"
                  title="No business details added yet"
                  message="Add your business name, location, and products to unlock personalized recommendations and schemes."
                  action={
                    <Button className="usr-btn-primary" onClick={handleStartEdit}>
                      <i className="bi bi-plus-lg" aria-hidden="true" />
                      <span>Add Business Details</span>
                    </Button>
                  }
                />
              ) : (
                <div>
                  {business.description && <p className="usr-biz-desc">{business.description}</p>}

                  <Row className="g-3 mt-1">
                    <Col xs={12} sm={6}>
                      <div className="usr-detail-box">
                        <span className="usr-detail-box__label">
                          <i className="bi bi-person-fill me-1" aria-hidden="true" />
                          Owner
                        </span>
                        <span className="usr-detail-box__val">{business.ownerName || '—'}</span>
                      </div>
                    </Col>
                    <Col xs={12} sm={6}>
                      <div className="usr-detail-box">
                        <span className="usr-detail-box__label">
                          <i className="bi bi-geo-alt-fill me-1" aria-hidden="true" />
                          Location
                        </span>
                        <span className="usr-detail-box__val">
                          {[business.village, business.taluka, business.district, business.state]
                            .filter(Boolean)
                            .join(', ') || '—'}
                        </span>
                      </div>
                    </Col>
                    <Col xs={12} sm={6}>
                      <div className="usr-detail-box">
                        <span className="usr-detail-box__label">
                          <i className="bi bi-telephone-fill me-1" aria-hidden="true" />
                          Contact Number
                        </span>
                        <span className="usr-detail-box__val">{business.phone || '—'}</span>
                      </div>
                    </Col>
                    <Col xs={12} sm={6}>
                      <div className="usr-detail-box">
                        <span className="usr-detail-box__label">
                          <i className="bi bi-file-earmark-text-fill me-1" aria-hidden="true" />
                          GST / Tax Reference
                        </span>
                        <span className="usr-detail-box__val">{business.gstNumber || '—'}</span>
                      </div>
                    </Col>
                    <Col xs={12} sm={6}>
                      <div className="usr-detail-box">
                        <span className="usr-detail-box__label">
                          <i className="bi bi-clock-fill me-1" aria-hidden="true" />
                          Operating Hours
                        </span>
                        <span className="usr-detail-box__val">{business.openingHours || '—'}</span>
                      </div>
                    </Col>
                    <Col xs={12} sm={6}>
                      <div className="usr-detail-box">
                        <span className="usr-detail-box__label">
                          <i className="bi bi-people-fill me-1" aria-hidden="true" />
                          Team & Established
                        </span>
                        <span className="usr-detail-box__val">
                          {business.employeesCount ? `${business.employeesCount} members` : '—'}
                          {business.establishedYear ? ` · Since ${business.establishedYear}` : ''}
                        </span>
                      </div>
                    </Col>
                  </Row>

                  {business.productsOffered?.length > 0 && (
                    <div className="mt-4">
                      <h3 className="usr-subhead">Products & Services Offered</h3>
                      <div className="d-flex flex-wrap gap-2 mt-2">
                        {business.productsOffered.map((item) => (
                          <span key={item} className="usr-product-tag">
                            <i className="bi bi-check2 text-success me-1" aria-hidden="true" />
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        </Col>

        {/* Right: Verification Checklist */}
        <Col xs={12} lg={4}>
          <section className="usr-panel h-100">
            <div className="usr-panel-header">
              <div className="usr-panel-heading-wrap">
                <span className="usr-panel-icon" aria-hidden="true">
                  <i className="bi bi-patch-check-fill" />
                </span>
                <div>
                  <h2 className="usr-panel-title">Verification Checklist</h2>
                  <p className="usr-panel-subtitle">Required steps for full verification</p>
                </div>
              </div>
            </div>

            <div className="usr-panel-body">
              <ul className="usr-check-list">
                <li className="usr-check-item">
                  <i
                    className={`bi ${
                      hasBusinessDetails ? 'bi-check-circle-fill text-success' : 'bi-hourglass-split text-warning'
                    }`}
                    aria-hidden="true"
                  />
                  <div>
                    <div className="fw-semibold small">Business Profile Details</div>
                    <div className="text-muted small">
                      {hasBusinessDetails ? 'Store details submitted' : 'Pending business details'}
                    </div>
                  </div>
                </li>
                <li className="usr-check-item">
                  <i
                    className={`bi ${
                      business.upiEnabled ? 'bi-check-circle-fill text-success' : 'bi-clock-fill text-warning'
                    }`}
                    aria-hidden="true"
                  />
                  <div>
                    <div className="fw-semibold small">Digital UPI Acceptance</div>
                    <div className="text-muted small">
                      {business.upiEnabled ? 'Active QR counter settlement' : 'Not yet enabled'}
                    </div>
                  </div>
                </li>
                <li className="usr-check-item">
                  <i
                    className={`bi ${
                      business.status === 'Verified'
                        ? 'bi-check-circle-fill text-success'
                        : business.status === 'Rejected'
                        ? 'bi-x-circle-fill text-danger'
                        : 'bi-hourglass-split text-warning'
                    }`}
                    aria-hidden="true"
                  />
                  <div>
                    <div className="fw-semibold small">District Advisory Verification</div>
                    <div className="text-muted small">Status: {business.status || 'Pending'}</div>
                  </div>
                </li>
              </ul>
            </div>
          </section>
        </Col>
      </Row>
    </div>
  );
}

export default MyBusiness;
