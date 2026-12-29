import { useEffect, useState } from 'react';
import { Alert, Badge, Button, Form, Modal, Spinner, Table } from 'react-bootstrap';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import { useAdminData } from '../context/AdminDataContext';
import './BusinessManagement.css';

function BusinessManagement() {
  const { businesses, fetchBusinesses, verifyBusiness, getApiErrorMessage, showToast } =
    useAdminData();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [viewBiz, setViewBiz] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetchBusinesses({ page: 1, limit: 100 })
      .catch((err) => setError(getApiErrorMessage(err, 'Unable to load businesses.')))
      .finally(() => setLoading(false));
  }, [fetchBusinesses, getApiErrorMessage]);

  const handleDecision = async (biz, decision) => {
    setUpdatingId(biz.id);
    try {
      await verifyBusiness(biz.id, decision);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to update verification.'), 'danger');
    } finally {
      setUpdatingId(null);
    }
  };

  const q = search.trim().toLowerCase();
  const filtered = businesses.filter((b) => {
    const matchesStatus = statusFilter === 'All' || b.verificationStatus === statusFilter;
    const matchesQ =
      !q ||
      (b.businessName || '').toLowerCase().includes(q) ||
      (b.category || '').toLowerCase().includes(q) ||
      (b.address?.district || '').toLowerCase().includes(q) ||
      (b.owner?.name || '').toLowerCase().includes(q);
    return matchesStatus && matchesQ;
  });

  return (
    <div>
      <PageHeader
        title="Business Management & Verification"
        subtitle="Review registered businesses and approve or reject verification requests."
      />

      {error && <Alert variant="danger" className="small">{error}</Alert>}

      <section className="adm-panel mb-3">
        <div className="adm-panel-body d-flex flex-wrap gap-2 justify-content-between">
          <Form.Control
            type="search"
            size="sm"
            style={{ maxWidth: 300 }}
            placeholder="Search business, owner, district…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="d-flex gap-2">
            {['All', 'Pending', 'Verified', 'Rejected'].map((st) => (
              <Button
                key={st}
                size="sm"
                variant={statusFilter === st ? 'primary' : 'outline-secondary'}
                onClick={() => setStatusFilter(st)}
              >
                {st}
              </Button>
            ))}
          </div>
        </div>
      </section>

      <section className="adm-panel">
        <div className="adm-panel-body">
          {loading ? (
            <div className="text-center py-5"><Spinner animation="border" variant="primary" /></div>
          ) : filtered.length === 0 ? (
            <EmptyState icon="bi-shop" title="No businesses found" message="Registered businesses appear here." />
          ) : (
            <div className="table-responsive">
              <Table hover className="align-middle mb-0">
                <thead>
                  <tr>
                    <th>Business</th>
                    <th>Owner</th>
                    <th>Location</th>
                    <th>State</th>
                    <th>Verification</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((b) => (
                    <tr key={b.id}>
                      <td>
                        <div className="fw-semibold">{b.businessName}</div>
                        <div className="small text-muted">{b.category} · {b.businessType}</div>
                      </td>
                      <td className="small">
                        <div>{b.owner?.name || '—'}</div>
                        <div className="text-muted">{b.owner?.email || ''}</div>
                      </td>
                      <td className="small">
                        {[b.address?.village, b.address?.district, b.address?.state].filter(Boolean).join(', ')}
                      </td>
                      <td>
                        <Badge bg={b.isActive ? 'success' : 'secondary'}>{b.isActive ? 'Active' : 'Inactive'}</Badge>
                      </td>
                      <td>
                        <StatusBadge status={b.verificationStatus || 'Pending'} />
                      </td>
                      <td className="text-end">
                        <div className="d-inline-flex gap-1">
                          <Button size="sm" variant="outline-secondary" onClick={() => setViewBiz(b)}>View</Button>
                          {b.isActive && b.verificationStatus !== 'Verified' && (
                            <Button
                              size="sm"
                              variant="outline-success"
                              disabled={updatingId === b.id}
                              onClick={() => handleDecision(b, 'Verified')}
                            >
                              Verify
                            </Button>
                          )}
                          {b.isActive && b.verificationStatus !== 'Rejected' && (
                            <Button
                              size="sm"
                              variant="outline-danger"
                              disabled={updatingId === b.id}
                              onClick={() => handleDecision(b, 'Rejected')}
                            >
                              Reject
                            </Button>
                          )}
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

      <Modal show={Boolean(viewBiz)} onHide={() => setViewBiz(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="h5">{viewBiz?.businessName}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="small">
          {viewBiz && (
            <>
              <p><strong>Category / Type:</strong> {viewBiz.category} / {viewBiz.businessType}</p>
              <p><strong>Owner:</strong> {viewBiz.owner?.name} ({viewBiz.owner?.email})</p>
              <p><strong>Phone:</strong> {viewBiz.contactNumber}</p>
              <p><strong>Address:</strong> {[viewBiz.address?.village, viewBiz.address?.taluka, viewBiz.address?.district, viewBiz.address?.state, viewBiz.address?.pincode].filter(Boolean).join(', ')}</p>
              <p className="mb-0"><strong>Status:</strong> {viewBiz.verificationStatus} ({viewBiz.isActive ? 'Active' : 'Inactive'})</p>
            </>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
}

export default BusinessManagement;
