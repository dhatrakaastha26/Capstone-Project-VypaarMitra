import './StatusBadge.css';

const STATUS_TONE_MAP = {
  verified: 'success',
  approved: 'success',
  active: 'success',
  eligible: 'success',
  applied: 'success',
  income: 'success',
  completed: 'success',
  resolved: 'success',

  pending: 'warning',
  'pending verification': 'warning',
  'check fit': 'warning',
  'eligible for co-owner': 'warning',
  'in progress': 'warning',
  complaint: 'warning',
  medium: 'warning',

  expense: 'expense',

  rejected: 'danger',
  failed: 'danger',
  inactive: 'danger',
  high: 'danger',

  open: 'info',
  feedback: 'info',
  recommended: 'info',
  'high impact': 'navy',
  'quick win': 'gold',
  strategic: 'info',
};

/**
 * Semantic status pill badge used consistently across all Customer Dashboard pages.
 */
function StatusBadge({ status, tone, size = 'sm' }) {
  const resolvedTone = tone || STATUS_TONE_MAP[String(status || '').toLowerCase()] || 'neutral';

  return (
    <span className={`usr-status-badge usr-status-badge--${resolvedTone} usr-status-badge--${size}`}>
      <span className="usr-status-badge__dot" aria-hidden="true" />
      {status}
    </span>
  );
}

export default StatusBadge;
