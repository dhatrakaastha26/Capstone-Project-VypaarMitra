import { Col, Container, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useLanguage } from '../hooks/usePortalContext';
import BrandLogo from './BrandLogo';
import './Footer.css';

/**
 * Consistent 4-column Footer across the entire website.
 * Contains Brand summary, Quick Links, Our Services, and Resources without any social/email/contact clutter.
 */
function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="vm-footer">
      <Container>
        <Row className="gy-4 pb-4 vm-footer__top">
          {/* Column 1: VyapaarMitra Brand */}
          <Col lg={4} md={6}>
            <div className="vm-footer__brand">
              <BrandLogo variant="light" size="lg" />
            </div>
            <p className="vm-footer__tagline mt-3 mb-2">{t.footer.description}</p>
            <p className="vm-footer__motto mb-0">
              <i className="bi bi-stars me-2"></i>
              {t.footer.tagline}
            </p>
          </Col>

          {/* Column 2: Quick Links */}
          <Col lg={2} md={6} sm={6}>
            <h3 className="vm-footer__heading">{t.footer.quickLinksTitle}</h3>
            <ul className="vm-footer__list">
              <li>
                <Link to="/" className="vm-footer__link">
                  {t.footer.quickLinks.home}
                </Link>
              </li>
              <li>
                <Link to="/about" className="vm-footer__link">
                  {t.footer.quickLinks.about}
                </Link>
              </li>
              <li>
                <Link to="/schemes" className="vm-footer__link">
                  {t.footer.quickLinks.schemes}
                </Link>
              </li>
              <li>
                <Link to="/help" className="vm-footer__link">
                  {t.footer.quickLinks.help}
                </Link>
              </li>
            </ul>
          </Col>

          {/* Column 3: Our Services */}
          <Col lg={3} md={6} sm={6}>
            <h3 className="vm-footer__heading">{t.footer.servicesTitle}</h3>
            <ul className="vm-footer__list">
              <li>
                <Link to="/help#help-categories" className="vm-footer__link">
                  {t.footer.services.advisor}
                </Link>
              </li>
              <li>
                <Link to="/help#help-categories" className="vm-footer__link">
                  {t.footer.services.recommendations}
                </Link>
              </li>
              <li>
                <Link to="/help#help-categories" className="vm-footer__link">
                  {t.footer.services.profit}
                </Link>
              </li>
              <li>
                <Link to="/help#help-categories" className="vm-footer__link">
                  {t.footer.services.planning}
                </Link>
              </li>
            </ul>
          </Col>

          {/* Column 4: Resources */}
          <Col lg={3} md={6}>
            <h3 className="vm-footer__heading">{t.footer.resourcesTitle}</h3>
            <ul className="vm-footer__list">
              <li>
                <Link to="/help#help-faq" className="vm-footer__link">
                  {t.footer.resources.faqs}
                </Link>
              </li>
              <li>
                <Link to="/help#help-categories" className="vm-footer__link">
                  {t.footer.resources.guide}
                </Link>
              </li>
              <li>
                <Link to="/schemes" className="vm-footer__link">
                  {t.footer.resources.msme}
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="vm-footer__link">
                  {t.footer.resources.privacy}
                </Link>
              </li>
              <li>
                <Link to="/terms" className="vm-footer__link">
                  {t.footer.resources.terms}
                </Link>
              </li>
            </ul>
          </Col>
        </Row>

        {/* Bottom Legal Bar */}
        <div className="vm-footer__bottom d-flex flex-column flex-md-row justify-content-between align-items-center gap-2 text-center text-md-start">
          <p className="mb-0">
            {t.footer.copyright} {t.footer.allRights}
          </p>
          <div className="vm-footer__meta d-flex align-items-center gap-2">
            <Link to="/privacy-policy" className="vm-footer__meta-link">
              {t.footer.privacy}
            </Link>
            <span aria-hidden="true">|</span>
            <Link to="/terms" className="vm-footer__meta-link">
              {t.footer.terms}
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}

export default Footer;
