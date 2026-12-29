import './StatusBadge.css';

const STATUS_TONE_MAP = {
  active: 'success',
  approved: 'success',
  verified: 'success',
  resolved: 'success',
  reviewed: 'success',
  low: 'neutral',

  pending: 'warning',
  'pending review': 'warning',
  'in progress': 'warning',
  retried: 'info',
  medium: 'warning',

  rejected: 'danger',
  inactive: 'danger',
  failed: 'danger',
  high: 'danger',
  open: 'danger',

  archived: 'neutral',
  dismissed: 'neutral',
  escalated: 'info',
  feedback: 'info',
  complaint: 'warning',
};

/**
 * Semantic status pill badge used across tables, verification cards, and modals.
 */
function StatusBadge({ status, tone }) {
  const resolvedTone = tone || STATUS_TONE_MAP[String(status || '').toLowerCase()] || 'neutral';

  return (
    <span className={`adm-status-badge adm-status-badge--${resolvedTone}`}>
      <span className="adm-status-badge__dot" aria-hidden="true" />
      {status}
    </span>
  );
}

export default StatusBadge;
