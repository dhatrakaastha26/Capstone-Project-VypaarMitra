import { Button, Modal } from 'react-bootstrap';
import './ConfirmModal.css';

/**
 * Reusable confirmation modal for destructive, status, or logout actions.
 */
function ConfirmModal({
  show,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  confirmVariant = 'danger',
  onConfirm,
  onCancel,
  children,
}) {
  return (
    <Modal show={show} onHide={onCancel} centered className="adm-confirm-modal">
      <Modal.Header closeButton>
        <Modal.Title>{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {message && <p className="mb-2">{message}</p>}
        {children}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="light" onClick={onCancel} className="border">
          {cancelLabel}
        </Button>
        <Button variant={confirmVariant} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

export default ConfirmModal;
