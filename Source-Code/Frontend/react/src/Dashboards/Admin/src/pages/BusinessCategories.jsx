import { useMemo, useState } from 'react';
import { Button, Col, Form, Modal, Row } from 'react-bootstrap';
import ConfirmModal from '../components/common/ConfirmModal';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import { useAdminData } from '../context/AdminDataContext';
import './BusinessCategories.css';

/**
 * Business Categories management page: add, edit, and delete business sector categories.
 */
function BusinessCategories() {
  const { categories, businesses, addCategory, updateCategory, deleteCategory } = useAdminData();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', status: 'Active' });
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categories.filter(
      (cat) =>
        !q ||
        cat.name.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q)
    );
  }, [categories, search]);

  const countListings = (catName) => businesses.filter((b) => b.category === catName).length;

  const openAddModal = () => {
    setEditingCat(null);
    setFormData({ name: '', description: '', status: 'Active' });
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCat(cat);
    setFormData({ name: cat.name, description: cat.description, status: cat.status });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.description.trim()) {
      setFormError('Both category name and description are required.');
      return;
    }
    if (editingCat) {
      updateCategory(editingCat.id, formData);
    } else {
      addCategory(formData);
    }
    setModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (deleteTarget) {
      deleteCategory(deleteTarget.id);
    }
    setDeleteTarget(null);
  };

  return (
    <div>
      <PageHeader
        title="Business Categories"
        subtitle="Configure rural enterprise sectors used across registration forms, filters, and analytics."
        actions={
          <Button className="adm-btn-primary" onClick={openAddModal}>
            <i className="bi bi-plus-lg" />
            <span>Add Category</span>
          </Button>
        }
      />

      <div className="adm-panel mb-4">
        <div className="adm-panel-header border-bottom-0">
          <div className="adm-filter-bar w-100">
            <div className="adm-search-input-wrap">
              <i className="bi bi-search" aria-hidden="true" />
              <Form.Control
                type="search"
                placeholder="Search category name or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <span className="small text-muted ms-auto">
              {filteredCategories.length} categories available
            </span>
          </div>
        </div>
      </div>

      {filteredCategories.length === 0 ? (
        <div className="adm-panel">
          <EmptyState
            icon="bi-tags"
            title="No categories found"
            message="Try another search term or add a new business category."
          />
        </div>
      ) : (
        <Row className="g-3">
          {filteredCategories.map((cat) => (
            <Col key={cat.id} xs={12} md={6} xl={4}>
              <div className="adm-category-card">
                <div>
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <h2 className="adm-category-card__title">{cat.name}</h2>
                    <StatusBadge status={cat.status} />
                  </div>
                  <p className="adm-category-card__desc">{cat.description}</p>
                </div>

                <div className="adm-category-card__footer">
                  <span>
                    <i className="bi bi-shop me-1" />
                    {countListings(cat.name)} businesses
                  </span>
                  <div className="d-inline-flex gap-1">
                    <button
                      type="button"
                      className="adm-icon-btn"
                      title="Edit category"
                      onClick={() => openEditModal(cat)}
                    >
                      <i className="bi bi-pencil" />
                    </button>
                    <button
                      type="button"
                      className="adm-icon-btn text-danger"
                      title="Delete category"
                      onClick={() => setDeleteTarget(cat)}
                    >
                      <i className="bi bi-trash" />
                    </button>
                  </div>
                </div>
              </div>
            </Col>
          ))}
        </Row>
      )}

      {/* Add / Edit Category Modal */}
      <Modal show={modalOpen} onHide={() => setModalOpen(false)} centered>
        <Form onSubmit={handleSave}>
          <Modal.Header closeButton>
            <Modal.Title className="h5 mb-0">
              {editingCat ? 'Edit Business Category' : 'Add Business Category'}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {formError && <div className="alert alert-danger py-2 small">{formError}</div>}

            <Form.Group className="mb-3" controlId="cat-name">
              <Form.Label className="small fw-semibold">Category Name</Form.Label>
              <Form.Control
                value={formData.name}
                onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., Cold Storage & Grain Trading"
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="cat-desc">
              <Form.Label className="small fw-semibold">Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Briefly describe the rural businesses covered under this category."
              />
            </Form.Group>

            <Form.Group controlId="cat-status">
              <Form.Label className="small fw-semibold">Status</Form.Label>
              <Form.Select
                value={formData.status}
                onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.value }))}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </Form.Select>
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="light" className="border" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" className="adm-btn-primary">
              {editingCat ? 'Save Category' : 'Create Category'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmModal
        show={Boolean(deleteTarget)}
        title="Delete Business Category"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.name}"? Existing businesses under this label will stay intact until reassigned.`
            : ''
        }
        confirmLabel="Delete"
        confirmVariant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

export default BusinessCategories;
