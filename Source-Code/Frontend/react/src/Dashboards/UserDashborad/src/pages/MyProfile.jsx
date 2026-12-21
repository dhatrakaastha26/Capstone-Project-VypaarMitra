import { useMemo, useState } from 'react';
import { Button, Col, Form, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import { useCustomerData } from '../context/CustomerDataContext';
import './MyProfile.css';

/**
 * My Profile page: personal entrepreneur details, KYC/Udyam summary, and linked business card.
 */
function MyProfile() {
  const { profile, business, updateProfile } = useCustomerData();
  const [formState, setFormState] = useState(profile);

  const displayName = profile.fullName?.trim() || 'Entrepreneur';
  const displayLocation = [profile.village, profile.district, profile.state]
    .filter(Boolean)
    .join(', ');

  const initials = useMemo(() => {
    const name = profile.fullName?.trim();
    if (!name) return 'EN';
    return name
      .split(/\s+/)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }, [profile.fullName]);

  const handleSave = (e) => {
    e.preventDefault();
    updateProfile({
      fullName: formState.fullName.trim(),
      phone: formState.phone.trim(),
      email: formState.email.trim(),
      village: formState.village.trim(),
      taluka: formState.taluka.trim(),
      district: formState.district.trim(),
      state: formState.state.trim(),
      pincode: formState.pincode.trim(),
    });
  };

  return (
    <div className="usr-profile-page">
      <PageHeader
        title="My Profile"
        subtitle="Manage your personal entrepreneur details and view your linked business status."
        icon="bi-person-fill"
      />

      <Row className="g-3">
        {/* Left Summary Card */}
        <Col xs={12} lg={4}>
          <section className="usr-panel h-100">
            <div className="usr-panel-body text-center">
              <div className="usr-profile-avatar mx-auto mb-3">{initials}</div>
              <h2 className="usr-panel-title">{displayName}</h2>
              <p className="small text-muted mb-2">{displayLocation || 'Location not set'}</p>
              <div className="d-flex justify-content-center gap-2 flex-wrap mb-3">
                <StatusBadge
                  status={`KYC ${profile.kycStatus || 'Pending'}`}
                  tone={profile.kycStatus === 'Verified' ? 'success' : 'warning'}
                />
              </div>

              <div className="usr-profile-meta text-start">
                <div className="usr-profile-meta__row">
                  <span>
                    <i className="bi bi-calendar-check me-1" aria-hidden="true" />
                    Member Since
                  </span>
                  <strong>{profile.memberSince || '—'}</strong>
                </div>
                <div className="usr-profile-meta__row">
                  <span>
                    <i className="bi bi-card-checklist me-1" aria-hidden="true" />
                    Udyam ID
                  </span>
                  <strong>{profile.udyamNumber || '—'}</strong>
                </div>
                <div className="usr-profile-meta__row">
                  <span>
                    <i className="bi bi-shop me-1" aria-hidden="true" />
                    Linked Business
                  </span>
                  <strong>{business.name || 'Not added'}</strong>
                </div>
              </div>

              <Link to="/my-business" className="btn usr-btn-outline w-100 mt-3">
                <i className="bi bi-shop" aria-hidden="true" />
                <span>Go to My Business</span>
              </Link>
            </div>
          </section>
        </Col>

        {/* Right Edit Form */}
        <Col xs={12} lg={8}>
          <section className="usr-panel">
            <div className="usr-panel-header">
              <div className="usr-panel-heading-wrap">
                <span className="usr-panel-icon" aria-hidden="true">
                  <i className="bi bi-person-vcard-fill" />
                </span>
                <div>
                  <h2 className="usr-panel-title">Personal Information</h2>
                  <p className="usr-panel-subtitle">Keep your contact and address details up to date</p>
                </div>
              </div>
            </div>

            <div className="usr-panel-body">
              <Form onSubmit={handleSave}>
                <Row className="g-3">
                  <Col xs={12} md={6}>
                    <Form.Group controlId="prof-name">
                      <Form.Label className="small fw-semibold">Full Name</Form.Label>
                      <Form.Control
                        type="text"
                        required
                        placeholder="Enter full name"
                        value={formState.fullName}
                        onChange={(e) => setFormState((p) => ({ ...p, fullName: e.target.value }))}
                      />
                    </Form.Group>
                  </Col>

                  <Col xs={12} md={6}>
                    <Form.Group controlId="prof-phone">
                      <Form.Label className="small fw-semibold">Mobile Number</Form.Label>
                      <Form.Control
                        type="text"
                        required
                        placeholder="Enter mobile number"
                        value={formState.phone}
                        onChange={(e) => setFormState((p) => ({ ...p, phone: e.target.value }))}
                      />
                    </Form.Group>
                  </Col>

                  <Col xs={12} md={6}>
                    <Form.Group controlId="prof-email">
                      <Form.Label className="small fw-semibold">Email Address</Form.Label>
                      <Form.Control
                        type="email"
                        placeholder="Enter email address"
                        value={formState.email}
                        onChange={(e) => setFormState((p) => ({ ...p, email: e.target.value }))}
                      />
                    </Form.Group>
                  </Col>

                  <Col xs={12} md={6}>
                    <Form.Group controlId="prof-village">
                      <Form.Label className="small fw-semibold">Village / Town</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Enter village or town"
                        value={formState.village}
                        onChange={(e) => setFormState((p) => ({ ...p, village: e.target.value }))}
                      />
                    </Form.Group>
                  </Col>

                  <Col xs={12} sm={6} md={4}>
                    <Form.Group controlId="prof-taluka">
                      <Form.Label className="small fw-semibold">Taluka</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Enter taluka"
                        value={formState.taluka}
                        onChange={(e) => setFormState((p) => ({ ...p, taluka: e.target.value }))}
                      />
                    </Form.Group>
                  </Col>

                  <Col xs={12} sm={6} md={4}>
                    <Form.Group controlId="prof-district">
                      <Form.Label className="small fw-semibold">District</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Enter district"
                        value={formState.district}
                        onChange={(e) => setFormState((p) => ({ ...p, district: e.target.value }))}
                      />
                    </Form.Group>
                  </Col>

                  <Col xs={12} sm={6} md={4}>
                    <Form.Group controlId="prof-pincode">
                      <Form.Label className="small fw-semibold">PIN Code</Form.Label>
                      <Form.Control
                        type="text"
                        placeholder="Enter PIN code"
                        value={formState.pincode}
                        onChange={(e) => setFormState((p) => ({ ...p, pincode: e.target.value }))}
                      />
                    </Form.Group>
                  </Col>

                  <Col xs={12} className="d-flex justify-content-end pt-2">
                    <Button type="submit" className="usr-btn-primary">
                      <i className="bi bi-check2-circle" aria-hidden="true" />
                      <span>Save Profile</span>
                    </Button>
                  </Col>
                </Row>
              </Form>
            </div>
          </section>
        </Col>
      </Row>
    </div>
  );
}

export default MyProfile;
