import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Form, Modal, Spinner, Table } from 'react-bootstrap';
import ConfirmModal from '../components/common/ConfirmModal';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import { useAdminData } from '../context/AdminDataContext';
import './UserManagement.css';

function UserManagement() {
  const { users, totalCustomers, fetchUsers, toggleUserStatus, getApiErrorMessage, showToast } =
    useAdminData();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetchUsers({ page: 1, limit: 100 })
      .catch((err) => setError(getApiErrorMessage(err, 'Unable to load customers.')))
      .finally(() => setLoading(false));
  }, [fetchUsers, getApiErrorMessage]);

  const q = search.trim().toLowerCase();
  const filtered = users.filter(
    (u) =>
      !q ||
      (u.name || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.phone || '').includes(q)
  );

  const handleConfirmToggle = async () => {
    if (!confirmTarget) return;
    try {
      await toggleUserStatus(confirmTarget);
      setConfirmTarget(null);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to update user status.'), 'danger');
      setConfirmTarget(null);
    }
  };

  return (
    <div>
      <PageHeader
        title="User Management"
        subtitle={`Manage registered customer accounts (${totalCustomers} total in database).`}
      />

      {error && <Alert variant="danger" className="small">{error}</Alert>}

      <section className="adm-panel mb-3">
        <div className="adm-panel-body d-flex justify-content-between flex-wrap gap-2">
          <Form.Control
            type="search"
            size="sm"
            style={{ maxWidth: 320 }}
            placeholder="Search by name, email, or phone…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Button size="sm" className="adm-btn-outline" onClick={() => fetchUsers({ page: 1, limit: 100 })}>
            Refresh
          </Button>
        </div>
      </section>

      <section className="adm-panel">
        <div className="adm-panel-body">
          {loading ? (
            <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>
          ) : filtered.length === 0 ? (
            <EmptyState icon="bi-people" title="No customers found" message="Registered customers will appear here." />
          ) : (
            <div className="table-responsive">
              <Table hover className="align-middle mb-0">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Journey</th>
                    <th>Language</th>
                    <th>Status</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u) => (
                    <tr key={u.id}>
                      <td className="fw-semibold">{u.name}</td>
                      <td className="small">{u.email}</td>
                      <td className="small">{u.phone}</td>
                      <td className="small">{u.onboardingJourney || 'Not set'}</td>
                      <td className="small">{u.preferredLanguage || 'English'}</td>
                      <td>
                        <Badge bg={u.isActive ? 'success' : 'secondary'}>
                          {u.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </td>
                      <td className="text-end">
                        <div className="d-inline-flex gap-1">
                          <Button size="sm" variant="outline-secondary" onClick={() => setSelectedUser(u)}>
                            Details
                          </Button>
                          <Button
                            size="sm"
                            variant={u.isActive ? 'outline-danger' : 'outline-success'}
                            onClick={() => setConfirmTarget(u)}
                          >
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </Button>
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

      <Modal show={Boolean(selectedUser)} onHide={() => setSelectedUser(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="h5">Customer Details</Modal.Title>
        </Modal.Header>
        <Modal.Body className="small">
          {selectedUser && (
            <>
              <p><strong>ID:</strong> {selectedUser.id}</p>
              <p><strong>Name:</strong> {selectedUser.name}</p>
              <p><strong>Email:</strong> {selectedUser.email}</p>
              <p><strong>Phone:</strong> {selectedUser.phone}</p>
              <p><strong>Journey:</strong> {selectedUser.onboardingJourney || 'Not set'}</p>
              <p><strong>Language:</strong> {selectedUser.preferredLanguage || 'English'}</p>
              <p className="mb-0"><strong>Status:</strong> {selectedUser.isActive ? 'Active' : 'Inactive'}</p>
            </>
          )}
        </Modal.Body>
      </Modal>

      <ConfirmModal
        show={Boolean(confirmTarget)}
        title={confirmTarget?.isActive ? 'Deactivate Customer Account' : 'Activate Customer Account'}
        message={
          confirmTarget?.isActive
            ? `Deactivating "${confirmTarget?.name}" immediately revokes their active sessions (tokenVersion incremented).`
            : `Re-activate "${confirmTarget?.name}" so they can sign in again?`
        }
        confirmLabel={confirmTarget?.isActive ? 'Deactivate' : 'Activate'}
        confirmVariant={confirmTarget?.isActive ? 'danger' : 'primary'}
        onConfirm={handleConfirmToggle}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  );
}

export default UserManagement;
