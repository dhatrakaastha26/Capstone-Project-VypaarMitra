import { useMemo, useState } from 'react';
import { Button, Col, Form, Modal, Row, Table } from 'react-bootstrap';
import ConfirmModal from '../components/common/ConfirmModal';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import { useAdminData } from '../context/AdminDataContext';
import './BusinessManagement.css';

/**
 * Business Management page: search by name, category, village, or district;
 * view business & owner details; edit listings; and remove listings.
 */
function BusinessManagement() {
  const { businesses, categories, summary, updateBusiness, deleteBusiness } = useAdminData();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [viewBiz, setViewBiz] = useState(null);
  const [editBiz, setEditBiz] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filteredBusinesses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return businesses.filter((biz) => {
      const matchesQuery =
        !q ||
        (biz.name || '').toLowerCase().includes(q) ||
        (biz.category || '').toLowerCase().includes(q) ||
        (biz.village || '').toLowerCase().includes(q) ||
        (biz.district || '').toLowerCase().includes(q) ||
        (biz.ownerName || '').toLowerCase().includes(q);
      const matchesCat = categoryFilter === 'All' || biz.category === categoryFilter;
      const matchesStatus = statusFilter === 'All' || biz.status === statusFilter;
      return matchesQuery && matchesCat && matchesStatus;
    });
  }, [businesses, search, categoryFilter, statusFilter]);

  const openEditModal = (biz) => {
    setEditBiz(biz);
    setEditForm({
      name: biz.name,
      category: biz.category,
      village: biz.village,
      district: biz.district,
      ownerPhone: biz.ownerPhone,
      monthlyTurnover: biz.monthlyTurnover,
      employees: biz.employees,
      status: biz.status,
      description: biz.description,
    });
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editBiz || !editForm.name?.trim()) return;
    updateBusiness(editBiz.id, {
      ...editForm,
      employees: Number(editForm.employees) || 1,
    });
    setEditBiz(null);
  };

  const handleConfirmDelete = () => {
    if (deleteTarget) {
      deleteBusiness(deleteTarget.id);
    }
    setDeleteTarget(null);
  };

  return (
    <div>
      <PageHeader
        title="Business Management"
        subtitle="Browse, search, edit, and maintain registered rural enterprise listings."
      />

      <Row className="g-3 mb-4">
        <Col xs={12} sm={6} xl={3}>
          <StatCard
            label="Total Businesses"
            value={summary.totalBusinesses}
            icon="bi-shop"
            tone="navy"
            helper={categories.length > 0 ? `${categories.length} categories` : 'All listings'}
          />
        </Col>
        <Col xs={12} sm={6} xl={3}>
          <StatCard
            label="Approved Businesses"
            value={summary.approvedBusinesses}
            icon="bi-patch-check-fill"
            tone="success"
            helper={
              summary.totalBusinesses > 0
                ? `${Math.round((summary.approvedBusinesses / summary.totalBusinesses) * 100)}% of total`
                : 'Verified listings'
            }
          />
        </Col>
        <Col xs={12} sm={6} xl={3}>
          <StatCard
            label="Pending Approvals"
            value={summary.pendingBusinesses}
            icon="bi-hourglass-split"
            tone="warning"
            helper={summary.pendingBusinesses > 0 ? 'Awaiting review' : 'No pending items'}
          />
        </Col>
        <Col xs={12} sm={6} xl={3}>
          <StatCard
            label="Rejected Businesses"
            value={summary.rejectedBusinesses}
            icon="bi-x-circle-fill"
            tone="danger"
            helper="Returned listings"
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
                placeholder="Search business name, category, village, district..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <Form.Select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              style={{ maxWidth: 220 }}
              aria-label="Filter by category"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </Form.Select>

            <Form.Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ maxWidth: 160 }}
              aria-label="Filter by status"
            >
              <option value="All">All Statuses</option>
              <option value="Approved">Approved</option>
              <option value="Pending">Pending</option>
              <option value="Rejected">Rejected</option>
            </Form.Select>

            <span className="small text-muted ms-auto">
              Showing {filteredBusinesses.length} of {businesses.length} listings
            </span>
          </div>
        </div>

        {filteredBusinesses.length === 0 ? (
          <EmptyState
            icon="bi-shop"
            title="No businesses found"
            message="No listings matched your current search or category filters."
          />
        ) : (
          <div className="table-responsive">
            <Table className="adm-table" hover>
              <thead>
                <tr>
                  <th>Business Name</th>
                  <th>Category</th>
                  <th>Owner</th>
                  <th>Village / District</th>
                  <th>Turnover</th>
                  <th>Status</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredBusinesses.map((biz) => (
                  <tr key={biz.id}>
                    <td>
                      <div className="fw-semibold text-dark">{biz.name}</div>
                      <div className="small text-muted">{biz.id}</div>
                    </td>
                    <td>{biz.category}</td>
                    <td>
                      <div>{biz.ownerName}</div>
                      <div className="small text-muted">{biz.ownerPhone}</div>
                    </td>
                    <td>
                      <div>{biz.village}</div>
                      <div className="small text-muted">{biz.district}</div>
                    </td>
                    <td className="text-nowrap">{biz.monthlyTurnover}</td>
                    <td>
                      <StatusBadge status={biz.status} />
                    </td>
                    <td className="text-end text-nowrap">
                      <div className="d-inline-flex gap-1">
                        <button
                          type="button"
                          className="adm-icon-btn"
                          title="View business & owner details"
                          onClick={() => setViewBiz(biz)}
                        >
                          <i className="bi bi-eye" />
                        </button>
                        <button
                          type="button"
                          className="adm-icon-btn"
                          title="Edit listing"
                          onClick={() => openEditModal(biz)}
                        >
                          <i className="bi bi-pencil" />
                        </button>
                        <button
                          type="button"
                          className="adm-icon-btn text-danger"
                          title="Remove listing"
                          onClick={() => setDeleteTarget(biz)}
                        >
                          <i className="bi bi-trash" />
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

      {/* View Business & Owner Modal */}
      <Modal show={Boolean(viewBiz)} onHide={() => setViewBiz(null)} centered size="lg">
        <Modal.Header closeButton>
          <Modal.Title className="h5 mb-0">Business & Owner Details</Modal.Title>
        </Modal.Header>
        {viewBiz && (
          <Modal.Body>
            <div className="d-flex justify-content-between align-items-start gap-2 pb-3 mb-3 border-bottom">
              <div>
                <h3 className="h6 fw-bold mb-1">{viewBiz.name}</h3>
                <div className="small text-muted">
                  {viewBiz.id} · {viewBiz.category} · Reg: {viewBiz.registrationNo}
                </div>
              </div>
              <StatusBadge status={viewBiz.status} />
            </div>

            <p className="small text-secondary mb-3">{viewBiz.description}</p>

            <div className="adm-biz-meta-grid mb-3">
              <div>
                <p className="adm-detail-label">Owner Name</p>
                <p className="adm-detail-value">{viewBiz.ownerName}</p>
              </div>
              <div>
                <p className="adm-detail-label">Contact</p>
                <p className="adm-detail-value">
                  {viewBiz.ownerPhone}
                  <br />
                  <span className="small text-muted">{viewBiz.ownerEmail}</span>
                </p>
              </div>
              <div>
                <p className="adm-detail-label">Location</p>
                <p className="adm-detail-value">
                  {viewBiz.village}, {viewBiz.district}, {viewBiz.state}
                </p>
              </div>
              <div>
                <p className="adm-detail-label">Scale & Turnover</p>
                <p className="adm-detail-value">
                  {viewBiz.monthlyTurnover} / mo · {viewBiz.employees} staff
                </p>
              </div>
              <div>
                <p className="adm-detail-label">Registered Date</p>
                <p className="adm-detail-value">{viewBiz.registeredDate}</p>
              </div>
              <div>
                <p className="adm-detail-label">Review Notes</p>
                <p className="adm-detail-value">{viewBiz.reviewNotes || '—'}</p>
              </div>
            </div>

            <div>
              <p className="adm-detail-label mb-2">Submitted Documents</p>
              <div className="adm-biz-doc-list">
                {(viewBiz.documents || []).map((doc) => (
                  <span key={doc} className="adm-biz-doc-pill">
                    <i className="bi bi-file-earmark-check me-1 text-success" />
                    {doc}
                  </span>
                ))}
              </div>
            </div>
          </Modal.Body>
        )}
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setViewBiz(null)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Edit Listing Modal */}
      <Modal show={Boolean(editBiz)} onHide={() => setEditBiz(null)} centered size="lg">
        <Form onSubmit={handleSaveEdit}>
          <Modal.Header closeButton>
            <Modal.Title className="h5 mb-0">Edit Business Listing</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Row className="g-3">
              <Col md={6}>
                <Form.Group controlId="edit-biz-name">
                  <Form.Label className="small fw-semibold">Business Name</Form.Label>
                  <Form.Control
                    value={editForm.name || ''}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group controlId="edit-biz-cat">
                  <Form.Label className="small fw-semibold">Category</Form.Label>
                  <Form.Select
                    value={editForm.category || ''}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, category: e.target.value }))}
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="edit-biz-village">
                  <Form.Label className="small fw-semibold">Village</Form.Label>
                  <Form.Control
                    value={editForm.village || ''}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, village: e.target.value }))}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="edit-biz-district">
                  <Form.Label className="small fw-semibold">District</Form.Label>
                  <Form.Control
                    value={editForm.district || ''}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, district: e.target.value }))}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="edit-biz-status">
                  <Form.Label className="small fw-semibold">Status</Form.Label>
                  <Form.Select
                    value={editForm.status || 'Pending'}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, status: e.target.value }))}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group controlId="edit-biz-turnover">
                  <Form.Label className="small fw-semibold">Monthly Turnover</Form.Label>
                  <Form.Control
                    value={editForm.monthlyTurnover || ''}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, monthlyTurnover: e.target.value }))
                    }
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group controlId="edit-biz-employees">
                  <Form.Label className="small fw-semibold">Employees</Form.Label>
                  <Form.Control
                    type="number"
                    min="1"
                    value={editForm.employees ?? 1}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, employees: e.target.value }))}
                  />
                </Form.Group>
              </Col>
              <Col xs={12}>
                <Form.Group controlId="edit-biz-desc">
                  <Form.Label className="small fw-semibold">Description</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={editForm.description || ''}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, description: e.target.value }))}
                  />
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="light" className="border" onClick={() => setEditBiz(null)}>
              Cancel
            </Button>
            <Button type="submit" className="adm-btn-primary">
              Save Changes
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        show={Boolean(deleteTarget)}
        title="Remove Business Listing"
        message={
          deleteTarget
            ? `Are you sure you want to permanently remove "${deleteTarget.name}" from the directory?`
            : ''
        }
        confirmLabel="Remove Listing"
        confirmVariant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default BusinessManagement;
