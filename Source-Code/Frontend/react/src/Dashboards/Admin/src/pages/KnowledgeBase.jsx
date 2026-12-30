import { useCallback, useEffect, useState } from 'react';
import { Alert, Badge, Button, Col, Form, Modal, Row, Spinner, Tab, Table, Tabs } from 'react-bootstrap';
import { knowledgeBaseApi } from '../../../../api/apiClient';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import { useAdminData } from '../context/AdminDataContext';
import './KnowledgeBase.css';

const CATEGORIES = [
  { value: 'GovernmentSchemes', label: 'Government Schemes' },
  { value: 'GovernmentPolicies', label: 'Government Policies' },
  { value: 'BusinessRegistration', label: 'Business Registration' },
  { value: 'RuralEntrepreneurship', label: 'Rural Entrepreneurship' },
  { value: 'AgricultureAndDairy', label: 'Agriculture and Dairy' },
  { value: 'SmallScaleManufacturing', label: 'Small-Scale Manufacturing' },
  { value: 'FinancialGuidance', label: 'Financial Guidance' },
  { value: 'BusinessOperations', label: 'Business Operations' },
  { value: 'Other', label: 'Other' },
];

const LANGUAGES = ['English', 'Marathi', 'Hindi', 'Gujarati', 'Tamil', 'Telugu'];

const EMPTY_UPLOAD = {
  title: '',
  description: '',
  category: 'GovernmentSchemes',
  language: 'English',
  officialSourceUrl: '',
  publicationDate: '',
  expiresAt: '',
  file: null,
};

function statusBadgeVariant(status) {
  switch (status) {
    case 'Verified':
    case 'Processed':
    case 'Active':
      return 'success';
    case 'Processing':
    case 'Pending':
      return 'warning';
    case 'Failed':
    case 'Rejected':
    case 'Expired':
      return 'danger';
    default:
      return 'secondary';
  }
}

function KnowledgeBase() {
  const { getApiErrorMessage, showToast } = useAdminData();

  const [overview, setOverview] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterLanguage, setFilterLanguage] = useState('');
  const [filterVerification, setFilterVerification] = useState('');
  const [filterProcessing, setFilterProcessing] = useState('');

  // Upload modal
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadForm, setUploadForm] = useState(EMPTY_UPLOAD);
  const [uploading, setUploading] = useState(false);

  // Detail & verification modal
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [verifyNotes, setVerifyNotes] = useState('');
  const [editMeta, setEditMeta] = useState({ title: '', description: '', category: 'GovernmentSchemes', language: 'English', officialSourceUrl: '' });
  const [replaceFile, setReplaceFile] = useState(null);
  const [actionBusy, setActionBusy] = useState(false);

  const loadData = useCallback(async () => {
    setError('');
    try {
      const [ovRes, listRes] = await Promise.all([
        knowledgeBaseApi.getOverview(),
        knowledgeBaseApi.listDocuments({
          search: search.trim() || undefined,
          category: filterCategory || undefined,
          language: filterLanguage || undefined,
          verificationStatus: filterVerification || undefined,
          processingStatus: filterProcessing || undefined,
          page: 1,
          limit: 50,
        }),
      ]);
      setOverview(ovRes?.overview || null);
      setDocuments(listRes?.documents || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load Knowledge Base documents.'));
    } finally {
      setLoading(false);
    }
  }, [search, filterCategory, filterLanguage, filterVerification, filterProcessing, getApiErrorMessage]);

  useEffect(() => {
    let active = true;
    knowledgeBaseApi
      .getOverview()
      .then((ovRes) => {
        if (active) setOverview(ovRes?.overview || null);
        return knowledgeBaseApi.listDocuments({
          search: search.trim() || undefined,
          category: filterCategory || undefined,
          language: filterLanguage || undefined,
          verificationStatus: filterVerification || undefined,
          processingStatus: filterProcessing || undefined,
          page: 1,
          limit: 50,
        });
      })
      .then((listRes) => {
        if (active) {
          setDocuments(listRes?.documents || []);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, 'Unable to load Knowledge Base documents.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, filterCategory, filterLanguage, filterVerification, filterProcessing, getApiErrorMessage]);

  const openDocumentDetails = async (doc) => {
    setDetailLoading(true);
    setSelectedDoc(doc);
    setVerifyNotes(doc.verificationNotes || '');
    setEditMeta({
      title: doc.title || '',
      description: doc.description || '',
      category: doc.category || 'GovernmentSchemes',
      language: doc.language || 'English',
      officialSourceUrl: doc.officialSourceUrl || '',
    });
    setReplaceFile(null);
    try {
      const res = await knowledgeBaseApi.getDocument(doc.id);
      if (res?.document) {
        setSelectedDoc(res.document);
        setVerifyNotes(res.document.verificationNotes || '');
      }
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to load full document details.'), 'danger');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!uploadForm.file) {
      showToast('Please select a PDF or text file to upload.', 'danger');
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', uploadForm.file);
      fd.append('title', uploadForm.title.trim());
      if (uploadForm.description.trim()) fd.append('description', uploadForm.description.trim());
      fd.append('category', uploadForm.category);
      fd.append('language', uploadForm.language);
      if (uploadForm.officialSourceUrl.trim()) fd.append('officialSourceUrl', uploadForm.officialSourceUrl.trim());
      if (uploadForm.publicationDate) fd.append('publicationDate', uploadForm.publicationDate);
      if (uploadForm.expiresAt) fd.append('expiresAt', uploadForm.expiresAt);

      await knowledgeBaseApi.uploadDocument(fd);
      showToast('Document uploaded and queued for processing.');
      setShowUploadModal(false);
      setUploadForm(EMPTY_UPLOAD);
      await loadData();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to upload document.'), 'danger');
    } finally {
      setUploading(false);
    }
  };

  const handleVerify = async (decision) => {
    if (!selectedDoc) return;
    setActionBusy(true);
    try {
      await knowledgeBaseApi.verifyDocument(selectedDoc.id, {
        decision,
        verificationNotes: verifyNotes.trim() || undefined,
      });
      showToast(`Document ${decision.toLowerCase()} successfully.`);
      await openDocumentDetails(selectedDoc);
      await loadData();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to update verification status.'), 'danger');
    } finally {
      setActionBusy(false);
    }
  };

  const handleRetry = async (docId) => {
    setActionBusy(true);
    try {
      const res = await knowledgeBaseApi.retryProcessing(docId);
      showToast(res?.message || 'Processing retried.');
      if (selectedDoc?.id === docId) await openDocumentDetails(selectedDoc);
      await loadData();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Retry failed.'), 'danger');
    } finally {
      setActionBusy(false);
    }
  };

  const handleLifecycle = async (docId, lifecycleStatus) => {
    setActionBusy(true);
    try {
      await knowledgeBaseApi.updateLifecycle(docId, lifecycleStatus);
      showToast(`Document marked as ${lifecycleStatus}.`);
      if (selectedDoc?.id === docId) await openDocumentDetails(selectedDoc);
      await loadData();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to update lifecycle status.'), 'danger');
    } finally {
      setActionBusy(false);
    }
  };

  const handleUpdateMeta = async (e) => {
    e.preventDefault();
    if (!selectedDoc) return;
    setActionBusy(true);
    try {
      await knowledgeBaseApi.updateMetadata(selectedDoc.id, editMeta);
      showToast('Document metadata updated.');
      await openDocumentDetails(selectedDoc);
      await loadData();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to update metadata.'), 'danger');
    } finally {
      setActionBusy(false);
    }
  };

  const handleReplaceFile = async (e) => {
    e.preventDefault();
    if (!selectedDoc || !replaceFile) return;
    setActionBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', replaceFile);
      await knowledgeBaseApi.replaceFile(selectedDoc.id, fd);
      showToast('Replacement file uploaded and queued for processing.');
      setReplaceFile(null);
      await openDocumentDetails(selectedDoc);
      await loadData();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to replace document file.'), 'danger');
    } finally {
      setActionBusy(false);
    }
  };

  const handleDelete = async (docId) => {
    setActionBusy(true);
    try {
      await knowledgeBaseApi.deleteDocument(docId);
      showToast('Document deleted safely.');
      if (selectedDoc?.id === docId) setSelectedDoc(null);
      await loadData();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to delete document.'), 'danger');
    } finally {
      setActionBusy(false);
    }
  };

  const latestVersion = selectedDoc?.versions?.[0] || null;

  return (
    <div className="adm-kb-page">
      <PageHeader
        title="Knowledge Base & RAG"
        subtitle="Upload official scheme PDFs/text, inspect extracted content, and verify authoritative sources for AI retrieval."
        icon="bi-journal-richtext"
        actions={
          <Button className="adm-btn-gold" onClick={() => setShowUploadModal(true)}>
            <i className="bi bi-cloud-upload me-1" /> Upload Document
          </Button>
        }
      />

      {/* Overview Stats */}
      {overview && (
        <div className="adm-kb-stats-grid mb-4">
          <div className="adm-kb-stat-card">
            <div className="adm-kb-stat-card__label">Total Documents</div>
            <div className="adm-kb-stat-card__value">{overview.totalDocuments}</div>
          </div>
          <div className="adm-kb-stat-card">
            <div className="adm-kb-stat-card__label">Verified & Active</div>
            <div className="adm-kb-stat-card__value text-success">{overview.verifiedDocuments}</div>
          </div>
          <div className="adm-kb-stat-card">
            <div className="adm-kb-stat-card__label">Pending Review</div>
            <div className="adm-kb-stat-card__value text-warning">{overview.pendingDocuments}</div>
          </div>
          <div className="adm-kb-stat-card">
            <div className="adm-kb-stat-card__label">Processing</div>
            <div className="adm-kb-stat-card__value">{overview.processingDocuments}</div>
          </div>
          <div className="adm-kb-stat-card">
            <div className="adm-kb-stat-card__label">Failed / OCR</div>
            <div className="adm-kb-stat-card__value text-danger">{overview.failedDocuments}</div>
          </div>
          <div className="adm-kb-stat-card">
            <div className="adm-kb-stat-card__label">Expired</div>
            <div className="adm-kb-stat-card__value text-muted">{overview.expiredDocuments}</div>
          </div>
        </div>
      )}

      {/* Search & Filters */}
      <section className="adm-panel mb-4">
        <div className="adm-panel__body">
          <Row className="g-2 align-items-end">
            <Col xs={12} md={4}>
              <Form.Label className="small fw-semibold">Search</Form.Label>
              <Form.Control
                size="sm"
                type="search"
                placeholder="Search title or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </Col>
            <Col xs={6} md={2}>
              <Form.Label className="small fw-semibold">Category</Form.Label>
              <Form.Select size="sm" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
                <option value="">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </Form.Select>
            </Col>
            <Col xs={6} md={2}>
              <Form.Label className="small fw-semibold">Language</Form.Label>
              <Form.Select size="sm" value={filterLanguage} onChange={(e) => setFilterLanguage(e.target.value)}>
                <option value="">All Languages</option>
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </Form.Select>
            </Col>
            <Col xs={6} md={2}>
              <Form.Label className="small fw-semibold">Verification</Form.Label>
              <Form.Select size="sm" value={filterVerification} onChange={(e) => setFilterVerification(e.target.value)}>
                <option value="">All</option>
                <option value="Pending">Pending</option>
                <option value="Verified">Verified</option>
                <option value="Rejected">Rejected</option>
              </Form.Select>
            </Col>
            <Col xs={6} md={2}>
              <Form.Label className="small fw-semibold">Processing</Form.Label>
              <Form.Select size="sm" value={filterProcessing} onChange={(e) => setFilterProcessing(e.target.value)}>
                <option value="">All</option>
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Processed">Processed</option>
                <option value="Failed">Failed</option>
              </Form.Select>
            </Col>
          </Row>
        </div>
      </section>

      {error && <Alert variant="danger">{error}</Alert>}

      <section className="adm-panel">
        <div className="adm-panel__body">
          {loading ? (
            <div className="text-center py-5">
              <Spinner animation="border" variant="primary" />
            </div>
          ) : documents.length === 0 ? (
            <EmptyState
              icon="bi-journal-x"
              title="No knowledge documents found"
              message="Upload official scheme PDFs or policy text files to build the verified RAG knowledge base."
            />
          ) : (
            <div className="table-responsive">
              <Table hover className="align-middle mb-0">
                <thead>
                  <tr>
                    <th>Document</th>
                    <th>Category</th>
                    <th>Language</th>
                    <th>Processing</th>
                    <th>Verification</th>
                    <th>Lifecycle</th>
                    <th>Chunks</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {documents.map((doc) => (
                    <tr key={doc.id}>
                      <td>
                        <div className="fw-semibold">{doc.title}</div>
                        <small className="text-muted">v{doc.currentVersionNumber}</small>
                        {doc.ocrRequired && (
                          <Badge bg="danger" className="ms-2">OCR Required</Badge>
                        )}
                      </td>
                      <td>{CATEGORIES.find((c) => c.value === doc.category)?.label || doc.category}</td>
                      <td>{doc.language}</td>
                      <td>
                        <Badge bg={statusBadgeVariant(doc.processingStatus)}>{doc.processingStatus}</Badge>
                      </td>
                      <td>
                        <Badge bg={statusBadgeVariant(doc.verificationStatus)}>{doc.verificationStatus}</Badge>
                      </td>
                      <td>
                        <Badge bg={statusBadgeVariant(doc.lifecycleStatus)}>{doc.lifecycleStatus}</Badge>
                      </td>
                      <td>{doc._count?.chunks ?? 0}</td>
                      <td className="text-end">
                        <Button size="sm" variant="outline-primary" className="me-1" onClick={() => openDocumentDetails(doc)}>
                          Inspect / Verify
                        </Button>
                        {doc.processingStatus === 'Failed' && (
                          <Button size="sm" variant="outline-warning" onClick={() => handleRetry(doc.id)} disabled={actionBusy}>
                            Retry
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </div>
      </section>

      {/* Upload Modal */}
      <Modal show={showUploadModal} onHide={() => setShowUploadModal(false)} centered size="lg">
        <Form onSubmit={handleUploadSubmit}>
          <Modal.Header closeButton>
            <Modal.Title className="h5">Upload Knowledge Base Document</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Row className="g-3">
              <Col xs={12}>
                <Form.Label>Document File (.pdf, .txt, .md — max 10 MB) *</Form.Label>
                <Form.Control
                  type="file"
                  accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown"
                  required
                  onChange={(e) => setUploadForm({ ...uploadForm, file: e.target.files?.[0] || null })}
                />
              </Col>
              <Col xs={12}>
                <Form.Label>Title *</Form.Label>
                <Form.Control
                  required
                  value={uploadForm.title}
                  onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                />
              </Col>
              <Col xs={12}>
                <Form.Label>Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={uploadForm.description}
                  onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
                />
              </Col>
              <Col xs={12} md={6}>
                <Form.Label>Category</Form.Label>
                <Form.Select
                  value={uploadForm.category}
                  onChange={(e) => setUploadForm({ ...uploadForm, category: e.target.value })}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </Form.Select>
              </Col>
              <Col xs={12} md={6}>
                <Form.Label>Language</Form.Label>
                <Form.Select
                  value={uploadForm.language}
                  onChange={(e) => setUploadForm({ ...uploadForm, language: e.target.value })}
                >
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </Form.Select>
              </Col>
              <Col xs={12}>
                <Form.Label>Official Source URL</Form.Label>
                <Form.Control
                  type="url"
                  placeholder="https://..."
                  value={uploadForm.officialSourceUrl}
                  onChange={(e) => setUploadForm({ ...uploadForm, officialSourceUrl: e.target.value })}
                />
              </Col>
              <Col xs={12} md={6}>
                <Form.Label>Publication Date</Form.Label>
                <Form.Control
                  type="date"
                  value={uploadForm.publicationDate}
                  onChange={(e) => setUploadForm({ ...uploadForm, publicationDate: e.target.value })}
                />
              </Col>
              <Col xs={12} md={6}>
                <Form.Label>Expiry Date</Form.Label>
                <Form.Control
                  type="date"
                  value={uploadForm.expiresAt}
                  onChange={(e) => setUploadForm({ ...uploadForm, expiresAt: e.target.value })}
                />
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setShowUploadModal(false)}>Cancel</Button>
            <Button type="submit" className="adm-btn-primary" disabled={uploading}>
              {uploading ? 'Uploading...' : 'Upload & Process'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Inspect / Verify / Manage Modal */}
      <Modal show={Boolean(selectedDoc)} onHide={() => setSelectedDoc(null)} centered size="xl">
        <Modal.Header closeButton>
          <Modal.Title className="h5">{selectedDoc?.title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {detailLoading ? (
            <div className="text-center py-4"><Spinner animation="border" /></div>
          ) : selectedDoc && (
            <Tabs defaultActiveKey="verify" className="mb-3">
              <Tab eventKey="verify" title="Extracted Text & Verification">
                <div className="d-flex flex-wrap gap-2 mb-3">
                  <Badge bg={statusBadgeVariant(selectedDoc.processingStatus)}>
                    Processing: {selectedDoc.processingStatus}
                  </Badge>
                  <Badge bg={statusBadgeVariant(selectedDoc.verificationStatus)}>
                    Verification: {selectedDoc.verificationStatus}
                  </Badge>
                  <Badge bg={statusBadgeVariant(selectedDoc.lifecycleStatus)}>
                    Lifecycle: {selectedDoc.lifecycleStatus}
                  </Badge>
                  {selectedDoc.ocrRequired && <Badge bg="danger">OCR Required</Badge>}
                </div>

                {selectedDoc.processingError && (
                  <Alert variant="danger" className="small">{selectedDoc.processingError}</Alert>
                )}

                <h6 className="small fw-bold text-uppercase text-muted">
                  Extracted Text Preview (v{latestVersion?.versionNumber || selectedDoc.currentVersionNumber}, {latestVersion?.pageCount || 0} pages)
                </h6>
                <div className="adm-kb-extracted-preview mb-3">
                  {latestVersion?.extractedText || 'No extracted text available yet.'}
                </div>

                <Form.Group className="mb-3">
                  <Form.Label className="small fw-semibold">Verification Notes</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    value={verifyNotes}
                    onChange={(e) => setVerifyNotes(e.target.value)}
                    placeholder="Record verification check notes or rejection reason..."
                  />
                </Form.Group>

                <div className="d-flex flex-wrap gap-2">
                  <Button
                    variant="success"
                    size="sm"
                    disabled={actionBusy || selectedDoc.processingStatus !== 'Processed'}
                    onClick={() => handleVerify('Verified')}
                  >
                    Approve & Verify
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    disabled={actionBusy}
                    onClick={() => handleVerify('Rejected')}
                  >
                    Reject Content
                  </Button>
                  <Button
                    variant="outline-warning"
                    size="sm"
                    disabled={actionBusy}
                    onClick={() => handleRetry(selectedDoc.id)}
                  >
                    Reprocess / Retry
                  </Button>
                  {selectedDoc.lifecycleStatus === 'Active' ? (
                    <Button variant="outline-secondary" size="sm" disabled={actionBusy} onClick={() => handleLifecycle(selectedDoc.id, 'Inactive')}>
                      Deactivate
                    </Button>
                  ) : (
                    <Button variant="outline-primary" size="sm" disabled={actionBusy} onClick={() => handleLifecycle(selectedDoc.id, 'Active')}>
                      Activate
                    </Button>
                  )}
                  <Button variant="outline-dark" size="sm" disabled={actionBusy} onClick={() => handleLifecycle(selectedDoc.id, 'Expired')}>
                    Mark Expired
                  </Button>
                  <Button variant="outline-danger" size="sm" className="ms-auto" disabled={actionBusy} onClick={() => handleDelete(selectedDoc.id)}>
                    Delete Document
                  </Button>
                </div>
              </Tab>

              <Tab eventKey="metadata" title="Edit Metadata & Replace File">
                <Form onSubmit={handleUpdateMeta} className="mb-4">
                  <Row className="g-2">
                    <Col xs={12} md={6}>
                      <Form.Label className="small">Title</Form.Label>
                      <Form.Control value={editMeta.title} onChange={(e) => setEditMeta({ ...editMeta, title: e.target.value })} required />
                    </Col>
                    <Col xs={12} md={3}>
                      <Form.Label className="small">Category</Form.Label>
                      <Form.Select value={editMeta.category} onChange={(e) => setEditMeta({ ...editMeta, category: e.target.value })}>
                        {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                      </Form.Select>
                    </Col>
                    <Col xs={12} md={3}>
                      <Form.Label className="small">Language</Form.Label>
                      <Form.Select value={editMeta.language} onChange={(e) => setEditMeta({ ...editMeta, language: e.target.value })}>
                        {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
                      </Form.Select>
                    </Col>
                    <Col xs={12}>
                      <Form.Label className="small">Official Source URL</Form.Label>
                      <Form.Control type="url" value={editMeta.officialSourceUrl} onChange={(e) => setEditMeta({ ...editMeta, officialSourceUrl: e.target.value })} />
                    </Col>
                    <Col xs={12}>
                      <Form.Label className="small">Description</Form.Label>
                      <Form.Control as="textarea" rows={2} value={editMeta.description} onChange={(e) => setEditMeta({ ...editMeta, description: e.target.value })} />
                    </Col>
                  </Row>
                  <Button type="submit" size="sm" className="adm-btn-primary mt-2" disabled={actionBusy}>Save Metadata</Button>
                </Form>

                <hr />
                <Form onSubmit={handleReplaceFile}>
                  <Form.Label className="small fw-bold">Upload Replacement File (creates new version & resets verification)</Form.Label>
                  <div className="d-flex gap-2">
                    <Form.Control type="file" size="sm" accept=".pdf,.txt,.md" onChange={(e) => setReplaceFile(e.target.files?.[0] || null)} />
                    <Button type="submit" size="sm" variant="warning" disabled={actionBusy || !replaceFile}>Replace</Button>
                  </div>
                </Form>
              </Tab>

              <Tab eventKey="audit" title="Version & Audit History">
                <h6 className="small fw-bold">Document Versions</h6>
                <Table size="sm" bordered className="mb-3">
                  <thead>
                    <tr><th>Version</th><th>Filename</th><th>Size</th><th>Embedding Model</th><th>Uploaded</th></tr>
                  </thead>
                  <tbody>
                    {(selectedDoc.versions || []).map((v) => (
                      <tr key={v.id}>
                        <td>v{v.versionNumber}</td>
                        <td>{v.originalFilename}</td>
                        <td>{Math.round((v.fileSizeBytes || 0) / 1024)} KB</td>
                        <td>{v.embeddingModel || '—'}</td>
                        <td>{new Date(v.createdAt).toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>

                <h6 className="small fw-bold">Audit Log</h6>
                <Table size="sm" bordered>
                  <thead>
                    <tr><th>Action</th><th>Actor</th><th>Timestamp</th><th>Details</th></tr>
                  </thead>
                  <tbody>
                    {(selectedDoc.auditLogs || []).map((log) => (
                      <tr key={log.id}>
                        <td><Badge bg="secondary">{log.action}</Badge></td>
                        <td>{log.actor?.name || 'System'}</td>
                        <td>{new Date(log.createdAt).toLocaleString('en-IN')}</td>
                        <td className="small text-muted">{log.details ? JSON.stringify(log.details) : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Tab>
            </Tabs>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
}

export default KnowledgeBase;
