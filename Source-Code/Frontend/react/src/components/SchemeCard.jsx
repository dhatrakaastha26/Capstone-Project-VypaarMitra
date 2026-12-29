import { Button, Card } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAppData, useLanguage } from '../hooks/usePortalContext';
import './SchemeCard.css';

/**
 * Reusable SchemeCard displayed on Home (featured) and Schemes (directory).
 * Directs authenticated customers to the live Dashboard Schemes module for backend bookmarking & eligibility.
 */
function SchemeCard({ scheme, onSelect }) {
  const { isAuthenticated, user } = useAppData();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleBookmarkClick = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/dashboard/government-schemes' }, authRequired: true } });
      return;
    }
    navigate(user?.role === 'admin' ? '/admin/categories' : '/dashboard/government-schemes');
  };

  return (
    <Card className="vm-card vm-scheme-card h-100">
      <Card.Body className="d-flex flex-column p-4">
        {/* Top Row: Category Badge & Bookmark Button */}
        <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
          <span className="vm-badge-gold">{scheme.category}</span>
          <Button
            variant="link"
            onClick={handleBookmarkClick}
            className="vm-scheme-card__bookmark"
            aria-label={t.schemes.card.saveAria}
            title={isAuthenticated ? 'Manage & bookmark in Dashboard' : t.schemes.card.saveTitle}
          >
            <i className="bi bi-bookmark"></i>
          </Button>
        </div>

        {/* Title & Ministry */}
        <h3 className="vm-scheme-card__title h5 mb-1">{scheme.title}</h3>
        <p className="vm-scheme-card__ministry mb-3">
          <i className="bi bi-building me-1"></i>
          {scheme.ministry}
        </p>

        {/* Description */}
        <p className="vm-scheme-card__summary mb-4">{scheme.summary}</p>

        {/* Key Facts Strip */}
        <div className="vm-scheme-card__facts mt-auto mb-3">
          <div className="vm-scheme-card__fact">
            <span className="vm-scheme-card__fact-label">{t.schemes.card.benefit}</span>
            <strong className="vm-scheme-card__fact-value">{scheme.maxBenefit}</strong>
          </div>
          <div className="vm-scheme-card__fact">
            <span className="vm-scheme-card__fact-label">{t.schemes.card.targetStage}</span>
            <strong className="vm-scheme-card__fact-value">{scheme.stage}</strong>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-2 border-top vm-scheme-card__footer">
          <span className="vm-scheme-card__collateral">
            <i className="bi bi-shield-check me-1"></i>
            {scheme.collateralRequired}
          </span>
          <Button
            type="button"
            className="btn-vm-primary btn-sm vm-scheme-card__btn"
            onClick={() => onSelect(scheme)}
          >
            <span>{t.schemes.card.details}</span>
            <i className="bi bi-arrow-right"></i>
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
}

export default SchemeCard;
