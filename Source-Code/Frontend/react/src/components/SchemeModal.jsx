import { Button, Modal } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAppData, useLanguage } from '../hooks/usePortalContext';
import './SchemeModal.css';

/**
 * Reusable Scheme Detail Modal displaying localized eligibility criteria,
 * required documents checklist, turnaround timeline, and authenticated bookmark action.
 */
function SchemeModal({ scheme, show, onHide }) {
  const { isAuthenticated, isSchemeSaved, toggleSaveScheme } = useAppData();
  const { t } = useLanguage();
  const navigate = useNavigate();

  if (!scheme) return null;

  const saved = isSchemeSaved(scheme.id);

  const handleSaveClick = () => {
    if (!isAuthenticated) {
      onHide();
      navigate('/login', { state: { from: { pathname: '/schemes' }, authRequired: true } });
      return;
    }
    toggleSaveScheme(scheme.id);
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      size="lg"
      centered
      contentClassName="vm-scheme-modal"
    >
      <Modal.Header closeButton closeVariant="white" className="vm-scheme-modal__header">
        <div>
          <span className="vm-badge-gold d-inline-block mb-2">
            {scheme.category}
          </span>
          <Modal.Title className="vm-scheme-modal__title">
            {scheme.title}
          </Modal.Title>
          <p className="vm-scheme-modal__ministry mb-0">{scheme.ministry}</p>
        </div>
      </Modal.Header>

      <Modal.Body className="p-4">
        <p className="vm-scheme-modal__summary">{scheme.summary}</p>

        {/* Key Metrics Grid */}
        <div className="vm-scheme-modal__metrics my-4">
          <div className="vm-scheme-modal__metric">
            <span>{t.schemes.modal.maxBenefit}</span>
            <strong>{scheme.maxBenefit}</strong>
          </div>
          <div className="vm-scheme-modal__metric">
            <span>{t.schemes.modal.rateStructure}</span>
            <strong>{scheme.interestRate}</strong>
          </div>
          <div className="vm-scheme-modal__metric">
            <span>{t.schemes.modal.collateral}</span>
            <strong>{scheme.collateralRequired}</strong>
          </div>
          <div className="vm-scheme-modal__metric">
            <span>{t.schemes.modal.turnaround}</span>
            <strong>{scheme.turnaroundDays}</strong>
          </div>
        </div>

        {/* Eligibility & Required Documents */}
        <div className="row g-4">
          <div className="col-md-6">
            <h4 className="vm-scheme-modal__section-title">
              <i className="bi bi-check2-circle me-2"></i>
              {t.schemes.modal.eligibilityTitle}
            </h4>
            <ul className="vm-scheme-modal__list">
              {scheme.eligibility.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="col-md-6">
            <h4 className="vm-scheme-modal__section-title">
              <i className="bi bi-file-earmark-text me-2"></i>
              {t.schemes.modal.documentsTitle}
            </h4>
            <ul className="vm-scheme-modal__list">
              {scheme.documents.map((doc) => (
                <li key={doc}>{doc}</li>
              ))}
            </ul>
          </div>
        </div>
      </Modal.Body>

      <Modal.Footer className="vm-scheme-modal__footer justify-content-between flex-wrap gap-2">
        <Button
          type="button"
          className={saved ? 'btn-vm-gold' : 'btn-vm-outline-dark'}
          onClick={handleSaveClick}
        >
          <i className={`bi ${saved ? 'bi-bookmark-check-fill' : 'bi-bookmark-plus'}`}></i>
          <span>
            {!isAuthenticated
              ? t.schemes.modal.loginToSave
              : saved
                ? t.schemes.modal.savedBtn
                : t.schemes.modal.saveBtn}
          </span>
        </Button>

        <a
          href={scheme.officialUrl}
          target="_blank"
          rel="noreferrer"
          className="btn-vm-primary"
        >
          <span>{t.schemes.modal.officialPortal}</span>
          <i className="bi bi-box-arrow-up-right"></i>
        </a>
      </Modal.Footer>
    </Modal>
  );
}

export default SchemeModal;
