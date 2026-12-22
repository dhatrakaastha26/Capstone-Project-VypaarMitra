import { useMemo, useState } from 'react';
import { Button, Col, Form, Modal, Row, Table } from 'react-bootstrap';
import ConfirmModal from '../components/common/ConfirmModal';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import { useAdminData } from '../context/AdminDataContext';
import './UserManagement.css';

/**
 * User Management page: list all users, search/filter, inspect details, and toggle account status.
 */
function UserManagement() {
  const { users, toggleUserStatus } = useAdminData();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');
  const [selectedUser, setSelectedUser] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const roles = useMemo(() => ['All', ...new Set(users.map((u) => u.role))], [users]);

  const userStats = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => u.status === 'Active').length;
    const inactive = users.filter((u) => u.status === 'Inactive').length;
    const linkedBusinesses = users.reduce((sum, u) => sum + (Number(u.businessesCount) || 0), 0);
    return {
      total,
      active,
      inactive,
      linkedBusinesses,
      rolesCount: Math.max(0, roles.length - 1),
    };
  }, [users, roles]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesQuery =
        !q ||
        (u.name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.village || '').toLowerCase().includes(q) ||
        (u.district || '').toLowerCase().includes(q) ||
        (u.id || '').toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || u.status === statusFilter;
      const matchesRole = roleFilter === 'All' || u.role === roleFilter;
      return matchesQuery && matchesStatus && matchesRole;
    });
  }, [users, search, statusFilter, roleFilter]);

  const getInitials = (name) =>
    String(name || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'U';

  const handleConfirmToggle = () => {
    if (confirmTarget) {
      toggleUserStatus(confirmTarget.id);
      if (selectedUser && selectedUser.id === confirmTarget.id) {
        setSelectedUser((prev) =>
          prev ? { ...prev, status: prev.status === 'Active' ? 'Inactive' : 'Active' } : null
        );
      }
    }
    setConfirmTarget(null);
  };

  return (
    <div>
      <PageHeader
        title="User Management"
        subtitle="Manage registered rural entrepreneurs, SHG leaders, and account access statuses."
      />

      <Row className="g-3 mb-4">
        <Col xs={12} sm={6} xl={3}>
          <StatCard
            label="Total Users"
            value={userStats.total}
            icon="bi-people-fill"
            tone="navy"
            helper={
              userStats.total > 0 && userStats.rolesCount > 0
                ? `${userStats.rolesCount} roles`
                : 'Registered accounts'
            }
          />
        </Col>
        <Col xs={12} sm={6} xl={3}>
          <StatCard
            label="Active Users"
            value={userStats.active}
            icon="bi-person-check-fill"
            tone="success"
            helper={
              userStats.total > 0
                ? `${Math.round((userStats.active / userStats.total) * 100)}% of total`
                : 'Currently active'
            }
          />
        </Col>
        <Col xs={12} sm={6} xl={3}>
          <StatCard
            label="Inactive Users"
            value={userStats.inactive}
            icon="bi-person-dash-fill"
            tone="danger"
            helper={userStats.inactive > 0 ? 'Deactivated accounts' : 'None deactivated'}
          />
        </Col>
        <Col xs={12} sm={6} xl={3}>
          <StatCard
            label="Linked Businesses"
            value={userStats.linkedBusinesses}
            icon="bi-shop"
            tone="gold"
            helper="Owned by registered users"
          />
        </Col>
      </Row>

      <section className="adm-panel">
        <div className="adm-panel-header">
          <div className="adm-filter-bar w-100">
            <div className="adm-search-input-wrap">
              <i className="bi bi-search" aria-hidden="true" />
              <Form.Control
                type="search"
                placeholder="Search by name, email, village or district..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <Form.Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ maxWidth: 160 }}
              aria-label="Filter by status"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </Form.Select>

            <Form.Select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              style={{ maxWidth: 190 }}
              aria-label="Filter by role"
            >
              {roles.map((role) => (
                <option key={role} value={role}>
                  {role === 'All' ? 'All Roles' : role}
                </option>
              ))}
            </Form.Select>

            <span className="small text-muted ms-auto">
              Showing {filteredUsers.length} of {users.length} users
            </span>
          </div>
        </div>

        {filteredUsers.length === 0 ? (
          <EmptyState icon="bi-people" title="No matching users" message="Adjust your search term or status filter." />
        ) : (
          <div className="table-responsive">
            <Table className="adm-table" hover>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Location</th>
                  <th>Role</th>
                  <th>Businesses</th>
                  <th>AI Queries</th>
                  <th>Joined</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="adm-user-cell">
                        <span className="adm-avatar">{getInitials(user.name)}</span>
                        <div>
                          <div className="fw-semibold text-dark">{user.name}</div>
                          <div className="small text-muted">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div>{user.village}</div>
                      <div className="small text-muted">
                        {user.district}, {user.state}
                      </div>
                    </td>
                    <td>{user.role}</td>
                    <td>{user.businessesCount}</td>
                    <td>{user.aiQueriesCount}</td>
                    <td className="text-nowrap">{user.joinedDate}</td>
                    <td>
                      <StatusBadge status={user.status} />
                    </td>
                    <td className="text-end text-nowrap">
                      <div className="d-inline-flex gap-1">
                        <button
                          type="button"
                          className="adm-icon-btn"
                          title="View user details"
                          onClick={() => setSelectedUser(user)}
                        >
                          <i className="bi bi-eye" />
                        </button>
                        <button
                          type="button"
                          className={`adm-icon-btn ${
                            user.status === 'Active' ? 'text-danger' : 'text-success'
                          }`}
                          title={user.status === 'Active' ? 'Deactivate account' : 'Activate account'}
                          onClick={() => setConfirmTarget(user)}
                        >
                          <i className={`bi ${user.status === 'Active' ? 'bi-person-slash' : 'bi-person-check'}`} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </section>

      {/* User Details Modal */}
      <Modal show={Boolean(selectedUser)} onHide={() => setSelectedUser(null)} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title className="h5 mb-0">User Profile Details</Modal.Title>
        </Modal.Header>
        {selectedUser && (
          <Modal.Body>
            <div className="d-flex align-items-center gap-3 pb-3 mb-3 border-bottom">
              <span className="adm-avatar adm-avatar-gold" style={{ width: 48, height: 48, fontSize: '1rem' }}>
                {getInitials(selectedUser.name)}
              </span>
              <div className="flex-grow-1">
                <h3 className="h6 mb-1 fw-bold">{selectedUser.name}</h3>
                <div className="small text-muted">{selectedUser.id} · {selectedUser.role}</div>
              </div>
              <StatusBadge status={selectedUser.status} />
            </div>

            <div className="adm-detail-grid">
              <div>
                <p className="adm-detail-label">Email Address</p>
                <p className="adm-detail-value">{selectedUser.email}</p>
              </div>
              <div>
                <p className="adm-detail-label">Phone Number</p>
                <p className="adm-detail-value">{selectedUser.phone}</p>
              </div>
              <div>
                <p className="adm-detail-label">Village & District</p>
                <p className="adm-detail-value">
                  {selectedUser.village}, {selectedUser.district}
                </p>
              </div>
              <div>
                <p className="adm-detail-label">State</p>
                <p className="adm-detail-value">{selectedUser.state}</p>
              </div>
              <div>
                <p className="adm-detail-label">Registered Businesses</p>
                <p className="adm-detail-value">{selectedUser.businessesCount}</p>
              </div>
              <div>
                <p className="adm-detail-label">AI Advisory Requests</p>
                <p className="adm-detail-value">{selectedUser.aiQueriesCount} queries</p>
              </div>
              <div>
                <p className="adm-detail-label">Joined On</p>
                <p className="adm-detail-value">{selectedUser.joinedDate}</p>
              </div>
            </div>
          </Modal.Body>
        )}
        <Modal.Footer>
          {selectedUser && (
            <Button
              variant={selectedUser.status === 'Active' ? 'outline-danger' : 'outline-success'}
              onClick={() => setConfirmTarget(selectedUser)}
            >
              {selectedUser.status === 'Active' ? 'Deactivate Account' : 'Activate Account'}
            </Button>
          )}
          <Button variant="secondary" onClick={() => setSelectedUser(null)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Activate / Deactivate Confirmation */}
      <ConfirmModal
        show={Boolean(confirmTarget)}
        title={confirmTarget?.status === 'Active' ? 'Deactivate User Account' : 'Activate User Account'}
        message={
          confirmTarget
            ? `Are you sure you want to ${
                confirmTarget.status === 'Active' ? 'deactivate' : 'activate'
              } ${confirmTarget.name}'s account?`
            : ''
        }
        confirmLabel={confirmTarget?.status === 'Active' ? 'Deactivate' : 'Activate'}
        confirmVariant={confirmTarget?.status === 'Active' ? 'danger' : 'success'}
        onConfirm={handleConfirmToggle}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  );
}

export default UserManagement;
