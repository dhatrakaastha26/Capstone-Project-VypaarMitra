import { useState } from 'react';
import { Alert, Button, Col, Form, Row, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { SUPPORTED_LANGUAGES } from '../../../../utils/languages';
import PageHeader from '../components/common/PageHeader';
import { useAdminData } from '../context/AdminDataContext';
import './AdminSettings.css';

function AdminSettings() {
  const navigate = useNavigate();
  const { adminProfile, language, setLanguage, userApi, updateUserLocal, logout, getApiErrorMessage, showToast } =
    useAdminData();

  const [name, setName] = useState(adminProfile.name || '');
  const [phone, setPhone] = useState(adminProfile.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPwd, setSavingPwd] = useState(false);
  const [error, setError] = useState('');

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setError('');
    setSavingProfile(true);
    try {
      const res = await userApi.updateProfile({ name: name.trim(), phone: phone.trim() });
      if (res?.user) updateUserLocal(res.user);
      showToast('Admin profile updated.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to update profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePwdSave = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    setError('');
    setSavingPwd(true);
    try {
      await userApi.changePassword({ currentPassword, newPassword });
      showToast('Password updated. Please sign in again.');
      logout();
      navigate('/admin/login', { replace: true });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to change password.'));
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div>
      <PageHeader title="Admin Profile & Settings" subtitle="Update your profile, language preference, and password." />
      {error && <Alert variant="danger" className="small">{error}</Alert>}

      <Row className="g-3">
        <Col xs={12} lg={6}>
          <section className="adm-panel h-100">
            <div className="adm-panel-header"><h2 className="adm-panel-title mb-0">Profile Information</h2></div>
            <div className="adm-panel-body">
              <Form onSubmit={handleProfileSave}>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">Full Name</Form.Label>
                  <Form.Control value={name} onChange={(e) => setName(e.target.value)} required />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">Email</Form.Label>
                  <Form.Control value={adminProfile.email} disabled />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">Mobile</Form.Label>
                  <Form.Control maxLength={10} value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} required />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">Preferred Language</Form.Label>
                  <Form.Select value={language} onChange={(e) => setLanguage(e.target.value)}>
                    {SUPPORTED_LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
                  </Form.Select>
                </Form.Group>
                <Button type="submit" className="adm-btn-primary" disabled={savingProfile}>
                  {savingProfile ? <Spinner animation="border" size="sm" /> : 'Save Profile'}
                </Button>
              </Form>
            </div>
          </section>
        </Col>

        <Col xs={12} lg={6}>
          <section className="adm-panel h-100">
            <div className="adm-panel-header"><h2 className="adm-panel-title mb-0">Change Password</h2></div>
            <div className="adm-panel-body">
              <Form onSubmit={handlePwdSave}>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">Current Password</Form.Label>
                  <Form.Control type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">New Password (min 8 chars)</Form.Label>
                  <Form.Control type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
                </Form.Group>
                <Button type="submit" className="adm-btn-primary" disabled={savingPwd}>
                  {savingPwd ? <Spinner animation="border" size="sm" /> : 'Update Password'}
                </Button>
              </Form>
            </div>
          </section>
        </Col>
      </Row>
    </div>
  );
}

export default AdminSettings;
