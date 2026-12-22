import { useMemo, useState } from 'react';
import { Button, Col, Form, Row } from 'react-bootstrap';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import { useCustomerData } from '../context/CustomerDataContext';
import './MyProfile.css';

/**
 * My Profile page: personal entrepreneur details, KYC/verified contact summary, and linked business card.
 */
function MyProfile() {
  const { profile, business, updateProfile, t } = useCustomerData();
  const [formState, setFormState] = useState(profile);

  const displayName = profile.fullName?.trim() || t.brand.entrepreneur;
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
        title={t.profile.title}
        subtitle={t.profile.subtitle}
        icon="bi-person-fill"
      />

      <Row className="g-3">
        <Col xs={12} lg={4}>
          <section className="usr-panel h-100">
            <div className="usr-panel-body text-center">
              <div className="usr-profile-avatar mx-auto mb-3">{initials}</div>
              <h2 className="usr-panel-title">{displayName}</h2>
              <p className="small text-muted mb-2">{displayLocation || t.profile.locationNotSet}</p>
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
                    {t.profile.memberSince}
                  </span>
                  <strong>{profile.memberSince || '—'}</strong>
                </div>
                <div className="usr-profile-meta__row">
                  <span>
                    <i className="bi bi-card-checklist me-1" aria-hidden="true" />
                    {t.profile.udyamId}
                  </span>
                  <strong>{profile.udyamNumber || '—'}</strong>
                </div>
                <div className="usr-profile-meta__row">
                  <span>
                    <i className="bi bi-shop me-1" aria-hidden="true" />
                    {t.profile.linkedBusiness}
                  </span>
                  <strong>{business.name || t.profile.notAdded}</strong>
                </div>
              </div>
            </div>
          </section>
        </Col>

        <Col xs={12} lg={8}>
          <section className="usr-panel">
            <div className="usr-panel-header">
              <div className="usr-panel-heading-wrap">
                <span className="usr-panel-icon" aria-hidden="true">
                  <i className="bi bi-person-vcard-fill" />
                </span>
                <div>
                  <h2 className="usr-panel-title">{t.profile.personalInfo}</h2>
                  <p className="usr-panel-subtitle">{t.profile.personalInfoSub}</p>
                </div>
              </div>
            </div>

            <div className="usr-panel-body">
              <Form onSubmit={handleSave}>
                <Row className="g-3">
                  <Col xs={12} md={6}>
                    <Form.Group controlId="prof-name">
                      <Form.Label className="small fw-semibold">{t.profile.fullName}</Form.Label>
                      <Form.Control
                        type="text"
                        required
                        value={formState.fullName}
                        onChange={(e) => setFormState((p) => ({ ...p, fullName: e.target.value }))}
                      />
                    </Form.Group>
                  </Col>

                  <Col xs={12} md={6}>
                    <Form.Group controlId="prof-phone">
                      <Form.Label className="small fw-semibold">
                        {t.profile.mobileNumber}{' '}
                        {profile.phoneVerified && (
                          <span className="text-success small">({t.profile.verifiedBadge})</span>
                        )}
                      </Form.Label>
                      <Form.Control
                        type="text"
                        required
                        value={formState.phone}
                        onChange={(e) => setFormState((p) => ({ ...p, phone: e.target.value }))}
                      />
                    </Form.Group>
                  </Col>

                  <Col xs={12} md={6}>
                    <Form.Group controlId="prof-email">
                      <Form.Label className="small fw-semibold">
                        {t.profile.emailAddress}{' '}
                        {profile.emailVerified && (
                          <span className="text-success small">({t.profile.verifiedBadge})</span>
                        )}
                      </Form.Label>
                      <Form.Control
                        type="email"
                        value={formState.email}
                        onChange={(e) => setFormState((p) => ({ ...p, email: e.target.value }))}
                      />
                    </Form.Group>
                  </Col>

                  <Col xs={12} md={6}>
                    <Form.Group controlId="prof-village">
                      <Form.Label className="small fw-semibold">{t.profile.villageTown}</Form.Label>
                      <Form.Control
                        type="text"
                        value={formState.village}
                        onChange={(e) => setFormState((p) => ({ ...p, village: e.target.value }))}
                      />
                    </Form.Group>
                  </Col>

                  <Col xs={12} sm={6} md={4}>
                    <Form.Group controlId="prof-taluka">
                      <Form.Label className="small fw-semibold">{t.profile.taluka}</Form.Label>
                      <Form.Control
                        type="text"
                        value={formState.taluka}
                        onChange={(e) => setFormState((p) => ({ ...p, taluka: e.target.value }))}
                      />
                    </Form.Group>
                  </Col>

                  <Col xs={12} sm={6} md={4}>
                    <Form.Group controlId="prof-district">
                      <Form.Label className="small fw-semibold">{t.profile.district}</Form.Label>
                      <Form.Control
                        type="text"
                        value={formState.district}
                        onChange={(e) => setFormState((p) => ({ ...p, district: e.target.value }))}
                      />
                    </Form.Group>
                  </Col>

                  <Col xs={12} sm={6} md={4}>
                    <Form.Group controlId="prof-pincode">
                      <Form.Label className="small fw-semibold">{t.profile.pincode}</Form.Label>
                      <Form.Control
                        type="text"
                        value={formState.pincode}
                        onChange={(e) => setFormState((p) => ({ ...p, pincode: e.target.value }))}
                      />
                    </Form.Group>
                  </Col>

                  <Col xs={12} className="d-flex justify-content-end pt-2">
                    <Button type="submit" className="usr-btn-primary">
                      <i className="bi bi-check2-circle" aria-hidden="true" />
                      <span>{t.profile.saveProfile}</span>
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
