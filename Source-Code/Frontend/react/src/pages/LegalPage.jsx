import { Container } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import { useLanguage } from '../hooks/usePortalContext';
import './LegalPage.css';

/**
 * Shared localized page component for Privacy Policy and Terms & Conditions.
 */
function LegalPage({ type = 'privacy' }) {
  const { t } = useLanguage();
  const isPrivacy = type === 'privacy';

  const eyebrow = isPrivacy ? t.legal.privacyEyebrow : t.legal.termsEyebrow;
  const title = isPrivacy ? t.legal.privacyTitle : t.legal.termsTitle;
  const subtitle = isPrivacy ? t.legal.privacySubtitle : t.legal.termsSubtitle;
  const sections = isPrivacy ? t.legal.privacySections : t.legal.termsSections;

  return (
    <div className="vm-legal">
      <PageHeader eyebrow={eyebrow} title={title} subtitle={subtitle} />

      <section className="vm-section vm-section-light">
        <Container>
          <div className="vm-card vm-legal__card mx-auto p-4 p-md-5">
            <p className="vm-legal__meta mb-4 pb-3 border-bottom">
              <i className="bi bi-calendar-check me-2"></i>
              {t.legal.effectiveDate}
            </p>
            <div className="d-flex flex-column gap-4">
              {sections.map((section) => (
                <div key={section.heading} className="vm-legal__block">
                  <h2 className="h5 mb-2">{section.heading}</h2>
                  <p className="vm-legal__body mb-0">{section.body}</p>
                </div>
              ))}
            </div>

            <div className="d-flex flex-wrap gap-3 mt-4 pt-3 border-top">
              <Link to="/" className="btn-vm-primary">
                <i className="bi bi-house-door"></i>
                <span>{t.legal.backHome}</span>
              </Link>
              <Link
                to={isPrivacy ? '/terms' : '/privacy-policy'}
                className="btn-vm-outline-dark"
              >
                <span>{isPrivacy ? t.footer.terms : t.footer.privacy}</span>
              </Link>
              <Link to="/help" className="btn-vm-outline-dark">
                <span>{t.legal.openHelp}</span>
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}

export default LegalPage;
