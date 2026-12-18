import { Container } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useLanguage } from '../hooks/usePortalContext';
import './NotFound.css';

/**
 * Localized Fallback 404 Page preserving VyapaarMitra visual consistency.
 */
function NotFound() {
  const { t } = useLanguage();

  return (
    <section className="vm-notfound vm-section">
      <Container className="text-center">
        <div className="vm-notfound__card mx-auto p-4 p-md-5">
          <span className="vm-eyebrow mb-3">{t.notFound.eyebrow}</span>
          <h1 className="vm-notfound__title">{t.notFound.title}</h1>
          <p className="vm-notfound__text mb-4">{t.notFound.description}</p>
          <div className="d-flex flex-wrap justify-content-center gap-3">
            <Link to="/" className="btn-vm-primary">
              <i className="bi bi-house-door"></i>
              <span>{t.notFound.backHome}</span>
            </Link>
            <Link to="/schemes" className="btn-vm-outline-dark">
              <span>{t.notFound.exploreSchemes}</span>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}

export default NotFound;
