import { Col, Container, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { useAppData, useLanguage } from '../hooks/usePortalContext';
import './Home.css';

const PILLAR_ICONS = ['bi-search-heart', 'bi-bar-chart-line', 'bi-clipboard2-check'];
const FEEDBACK_STORAGE_KEY = 'vm_home_user_feedback';

const DEFAULT_FEEDBACKS = [
  {
    id: 'fb-1',
    name: 'Ramesh Patel',
    business: 'Patel Agro Processing, Anand',
    rating: 5,
    message:
      'VyapaarMitra made comparing Mudra and PMEGP eligibility straightforward. We prepared our documents in one weekend without confusion.',
    date: 'Recent',
  },
  {
    id: 'fb-2',
    name: 'Sunita Deshmukh',
    business: 'Shakti Handloom Collective, Kolhapur',
    rating: 5,
    message:
      'Having clear scheme summaries in our regional language saved us multiple trips and helped our self-help group plan funding better.',
    date: 'Recent',
  },
  {
    id: 'fb-3',
    name: 'Vikram Yadav',
    business: 'Yadav Dairy & Feed, Varanasi',
    rating: 4,
    message:
      'Very clean portal with practical guidance. The Help Centre and scheme checklists make it easy for small business owners to get started.',
    date: 'Recent',
  },
];

function loadInitialFeedbacks() {
  try {
    const saved = localStorage.getItem(FEEDBACK_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Fallback to default feedback entries if storage is unavailable
  }
  return DEFAULT_FEEDBACKS;
}

/**
 * Home Page — preserves the exact wireframe Hero Section & visual identity
 * while translating every element dynamically via LanguageContext.
 */
function Home() {
  const { t } = useLanguage();
  const { isAuthenticated } = useAppData();

  const feedbacks = loadInitialFeedbacks();

  const getInitials = (name) =>
    String(name || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'U';

  return (
    <div className="vm-home">
      {/* ================= HERO SECTION (Wireframe Match) ================= */}
      <section className="vm-hero">
        <Container>
          <Row className="align-items-center">
            <Col lg={8} xl={7}>
              <span className="vm-eyebrow vm-eyebrow-dark">
                <i className="bi bi-stars"></i>
                <span>{t.home.eyebrow}</span>
              </span>

              <h1 className="vm-hero__title">{t.home.title}</h1>
              <h2 className="vm-hero__subtitle">{t.home.subtitle}</h2>

              <p className="vm-hero__description">{t.home.description}</p>

              {/* Primary & Secondary CTA Buttons */}
              <div className="vm-hero__actions d-flex flex-wrap gap-3 mt-4">
                <Link to="/register" className="btn-vm-gold vm-hero__cta-primary">
                  <span>{t.home.ctaRegister}</span>
                  <i className="bi bi-arrow-right"></i>
                </Link>
                <Link to="/schemes" className="btn-vm-outline-light vm-hero__cta-secondary">
                  <span>{t.home.ctaExplore}</span>
                </Link>
                <Link to="/about" className="btn-vm-outline-light vm-hero__cta-secondary vm-hero__cta-story">
                  <span>Explore Our Story</span>
                  <i className="bi bi-arrow-right"></i>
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

      {/* ================= USER FEEDBACK SECTION ================= */}
      <section className="vm-section vm-section-white">
        <Container>
          <div className="text-center mx-auto mb-5 vm-home__heading-wrap">
            <span className="vm-eyebrow">
              <i className="bi bi-chat-square-quote"></i>
              <span>User Feedback</span>
            </span>
            <h2 className="vm-section-title">What Entrepreneurs Say</h2>
            <p className="vm-section-subtitle mx-auto">
              Read experiences from business owners using VyapaarMitra to discover schemes and plan smarter growth.
            </p>
          </div>

          <Row className="g-4">
            {feedbacks.slice(0, 6).map((item) => (
              <Col key={item.id} xs={12} md={6} lg={4}>
                <article className="vm-card vm-feedback-card h-100 p-4">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                    <div className="vm-feedback-stars" aria-label={`${item.rating} out of 5 stars`}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <i
                          key={star}
                          className={`bi ${star <= item.rating ? 'bi-star-fill' : 'bi-star'}`}
                        ></i>
                      ))}
                    </div>
                    <span className="vm-feedback-date">{item.date}</span>
                  </div>

                  <p className="vm-feedback-text mb-4">“{item.message}”</p>

                  <div className="d-flex align-items-center gap-3 mt-auto min-w-0">
                    <span className="vm-feedback-avatar">{getInitials(item.name)}</span>
                    <div className="min-w-0 flex-grow-1">
                      <h3 className="vm-feedback-name mb-0 text-truncate">{item.name}</h3>
                      <p className="vm-feedback-meta mb-0 text-truncate">{item.business}</p>
                    </div>
                  </div>
                </article>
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

    </div>
  );
}

export default Home;
