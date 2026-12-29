import { useState } from 'react';
import { Alert, Button, Col, Form, Row, Spinner } from 'react-bootstrap';
import { SUPPORTED_LANGUAGES } from '../../../../utils/languages';
import PageHeader from '../components/common/PageHeader';
import { useCustomerData } from '../context/CustomerDataContext';
import './MyProfile.css';

const JOURNEYS = [
  { value: 'ExistingBusiness', label: 'Existing Business' },
  { value: 'HasIdea', label: 'Have a Business Idea' },
  { value: 'NeedIdea', label: 'Need a Business Idea' },
];

function MyProfile() {
  const {
    profile,
    userApi,
    updateUserLocal,
    saveOnboarding,
    getApiErrorMessage,
    showToast,
  } = useCustomerData();

  const [name, setName] = useState(profile.fullName || '');
  const [phone, setPhone] = useState(profile.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [journey, setJourney] = useState(profile.onboardingJourney || 'NeedIdea');
  const [prefLang, setPrefLang] = useState(profile.preferredLanguage || 'en');
  const [savingOb, setSavingOb] = useState(false);
  const [error, setError] = useState('');

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError('');
    setSavingProfile(true);
    try {
      const res = await userApi.updateProfile({ name: name.trim(), phone: phone.trim() });
      if (res?.user) updateUserLocal(res.user);
      showToast('Profile updated successfully.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to update profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveJourney = async (e) => {
    e.preventDefault();
    setError('');
    setSavingOb(true);
    try {
      await saveOnboarding({ onboardingJourney: journey, preferredLanguage: prefLang });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to update journey preferences.'));
    } finally {
      setSavingOb(false);
    }
  };

  return (
    <div className="usr-profile-page">
      <PageHeader
        title="My Profile"
        subtitle="Manage your account details, onboarding journey, and preferred language."
        icon="bi-person-fill"
      />

      {error && <Alert variant="danger" className="small">{error}</Alert>}

      <Row className="g-3">
        <Col xs={12} lg={6}>
          <section className="usr-panel h-100">
            <div className="usr-panel-header">
              <h2 className="usr-panel-title mb-0">Account Information</h2>
            </div>
            <div className="usr-panel-body">
              <Form onSubmit={handleSaveProfile}>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">Full Name</Form.Label>
                  <Form.Control value={name} onChange={(e) => setName(e.target.value)} required />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">Email (read-only)</Form.Label>
                  <Form.Control value={profile.email} disabled />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">Mobile Number (10 digits)</Form.Label>
                  <Form.Control
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    required
                  />
                </Form.Group>
                <Button type="submit" className="usr-btn-primary" disabled={savingProfile}>
                  {savingProfile ? <Spinner animation="border" size="sm" /> : 'Save Profile'}
                </Button>
              </Form>
            </div>
          </section>
        </Col>

        <Col xs={12} lg={6}>
          <section className="usr-panel h-100">
            <div className="usr-panel-header">
              <h2 className="usr-panel-title mb-0">Journey & Language Preferences</h2>
            </div>
            <div className="usr-panel-body">
              <Form onSubmit={handleSaveJourney}>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">Onboarding Journey</Form.Label>
                  <Form.Select value={journey} onChange={(e) => setJourney(e.target.value)}>
                    {JOURNEYS.map((j) => <option key={j.value} value={j.value}>{j.label}</option>)}
                  </Form.Select>
                  <Form.Text className="text-muted">
                    This tailors your dashboard experience — Business Management unlocks automatically once you register an active business.
                  </Form.Text>
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">Preferred Language (6 languages)</Form.Label>
                  <Form.Select value={prefLang} onChange={(e) => setPrefLang(e.target.value)}>
                    {SUPPORTED_LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
                  </Form.Select>
                </Form.Group>
                <Button type="submit" className="usr-btn-primary" disabled={savingOb}>
                  {savingOb ? <Spinner animation="border" size="sm" /> : 'Save Preferences'}
                </Button>
              </Form>
            </div>
          </section>
        </Col>
      </Row>
    </div>
  );
}

export default MyProfile;
