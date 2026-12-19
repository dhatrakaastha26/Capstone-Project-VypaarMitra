import { useEffect } from 'react';
import './ToastNotice.css';

const ICON_MAP = {
  success: 'bi-check-circle-fill text-success',
  warning: 'bi-exclamation-triangle-fill text-warning',
  danger: 'bi-x-circle-fill text-danger',
  info: 'bi-info-circle-fill text-info',
};

/**
 * Lightweight auto-dismissing feedback toast rendered after admin actions.
 */
function ToastNotice({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => {
      onDismiss();
    }, 3200);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const iconClass = ICON_MAP[toast.variant] || ICON_MAP.success;

  return (
    <div className="adm-toast-container adm-no-print" role="status" aria-live="polite">
      <div className={`adm-toast adm-toast--${toast.variant || 'success'}`}>
        <i className={`bi ${iconClass}`} aria-hidden="true" />
        <span>{toast.message}</span>
        <button
          type="button"
          className="adm-toast__close"
          aria-label="Close notification"
          onClick={onDismiss}
        >
          <i className="bi bi-x-lg" />
        </button>
      </div>
    </div>
  );
}

export default ToastNotice;
