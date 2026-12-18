import { useMemo, useState } from 'react';
import { Col, Container, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import heroIllustration from '../assets/images/hero-illustration.svg';
import SchemeCard from '../components/SchemeCard';
import SchemeModal from '../components/SchemeModal';
import { getLocalizedSchemes } from '../data/schemesData';
import { useAppData, useLanguage } from '../hooks/usePortalContext';
import './Home.css';

const PILLAR_ICONS = ['bi-search-heart', 'bi-bar-chart-line', 'bi-clipboard2-check'];

/**
 * Home Page — preserves the exact wireframe Hero Section & visual identity
 * while translating every element dynamically via LanguageContext.
 */
function Home() {
  const { language, t } = useLanguage();
  const { isAuthenticated } = useAppData();
  const [selectedScheme, setSelectedScheme] = useState(null);

  const featuredSchemes = useMemo(() => {
    return getLocalizedSchemes(language)
      .filter((item) => item.featured)
      .slice(0, 3);
  }, [language]);

  return (
    <div className="vm-home">
      {/* ================= HERO SECTION (Wireframe Match) ================= */}
      <section className="vm-hero">
        <Container>
          <Row className="align-items-center gy-5">
            <Col lg={6}>
              <span className="vm-eyebrow vm-eyebrow-dark">
                <i className="bi bi-stars"></i>
                <span>{t.home.eyebrow}</span>
              </span>

              <h1 className="vm-hero__title">{t.home.title}</h1>
              <h2 className="vm-hero__subtitle">{t.home.subtitle}</h2>

              <p className="vm-hero__description">{t.home.description}</p>

              {/* Primary & Secondary CTA Buttons from Wireframe */}
              <div className="vm-hero__actions d-flex flex-wrap gap-3 mt-4">
                <Link to="/register" className="btn-vm-gold vm-hero__cta-primary">
                  <span>{t.home.ctaRegister}</span>
                  <i className="bi bi-arrow-right"></i>
                </Link>
                <Link to="/schemes" className="btn-vm-outline-light vm-hero__cta-secondary">
                  <span>{t.home.ctaExplore}</span>
                </Link>
              </div>

              {/* Trust Strip */}
              <div className="vm-hero__trust d-flex flex-wrap gap-4 mt-4 pt-2">
                <span>
                  <i className="bi bi-check-circle-fill me-2"></i>
                  {t.home.trust1}
                </span>
                <span>
                  <i className="bi bi-check-circle-fill me-2"></i>
                  {t.home.trust2}
                </span>
              </div>
            </Col>

            <Col lg={6}>
              <div className="vm-hero__visual-wrap">
                <img
                  src={heroIllustration}
                  alt={t.home.heroAlt}
                  className="vm-hero__visual"
                />
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* ================= CORE CAPABILITIES ================= */}
      <section className="vm-section vm-section-light">
        <Container>
          <div className="text-center mx-auto mb-5 vm-home__heading-wrap">
            <span className="vm-eyebrow">{t.home.pillarsEyebrow}</span>
            <h2 className="vm-section-title">{t.home.pillarsTitle}</h2>
            <p className="vm-section-subtitle mx-auto">{t.home.pillarsSubtitle}</p>
          </div>

          <Row className="g-4">
            {t.home.pillars.map((pillar, idx) => (
              <Col key={pillar.title} md={4}>
                <div className="vm-card vm-pillar-card h-100 p-4">
                  <div className="vm-pillar-card__icon mb-3">
                    <i className={`bi ${PILLAR_ICONS[idx]}`}></i>
                  </div>
                  <h3 className="h5 mb-2">{pillar.title}</h3>
                  <p className="vm-pillar-card__text mb-0">{pillar.description}</p>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* ================= FEATURED SCHEMES PREVIEW ================= */}
      <section className="vm-section vm-section-white">
        <Container>
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4">
            <div>
              <span className="vm-eyebrow">{t.home.featuredEyebrow}</span>
              <h2 className="vm-section-title mb-1">{t.home.featuredTitle}</h2>
              <p className="vm-section-subtitle mb-0">{t.home.featuredSubtitle}</p>
            </div>
            <Link to="/schemes" className="btn-vm-outline-dark align-self-start align-self-md-end">
              <span>{t.home.viewAllSchemes}</span>
              <i className="bi bi-arrow-right"></i>
            </Link>
          </div>

          <Row className="g-4 mt-1">
            {featuredSchemes.map((scheme) => (
              <Col key={scheme.id} lg={4} md={6}>
                <SchemeCard scheme={scheme} onSelect={setSelectedScheme} />
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* ================= 3-STEP WORKFLOW ================= */}
      <section className="vm-section vm-section-light">
        <Container>
          <div className="text-center mx-auto mb-5 vm-home__heading-wrap">
            <span className="vm-eyebrow">{t.home.howEyebrow}</span>
            <h2 className="vm-section-title">{t.home.howTitle}</h2>
          </div>

          <Row className="g-4">
            {t.home.steps.map((item) => (
              <Col key={item.step} md={4}>
                <div className="vm-step-card h-100">
                  <span className="vm-step-card__num">{item.step}</span>
                  <h3 className="h5 mt-3 mb-2">{item.title}</h3>
                  <p className="vm-step-card__text mb-0">{item.text}</p>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* ================= BOTTOM CTA BANNER ================= */}
      <section className="vm-section-sm vm-section-white">
        <Container>
          <div className="vm-cta-banner">
            <Row className="align-items-center gy-4">
              <Col lg={8}>
                <span className="vm-eyebrow vm-eyebrow-dark mb-2">
                  {t.home.ctaEyebrow}
                </span>
                <h2 className="vm-cta-banner__title mb-2">{t.home.ctaTitle}</h2>
                <p className="vm-cta-banner__subtitle mb-0">{t.home.ctaSubtitle}</p>
              </Col>
              <Col lg={4} className="d-flex flex-wrap justify-content-lg-end gap-2">
                <Link
                  to={isAuthenticated ? '/schemes' : '/register'}
                  className="btn-vm-gold"
                >
                  <i className={`bi ${isAuthenticated ? 'bi-compass' : 'bi-person-plus'}`}></i>
                  <span>
                    {isAuthenticated ? t.home.viewAllSchemes : t.home.ctaPrimaryGuest}
                  </span>
                </Link>
                <Link to="/help" className="btn-vm-outline-light">
                  <span>{t.home.ctaSecondary}</span>
                </Link>
              </Col>
            </Row>
          </div>
        </Container>
      </section>

      <SchemeModal
        scheme={selectedScheme}
        show={Boolean(selectedScheme)}
        onHide={() => setSelectedScheme(null)}
      />
    </div>
  );
}

export default Home;
