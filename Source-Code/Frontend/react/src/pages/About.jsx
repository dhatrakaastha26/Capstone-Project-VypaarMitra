import { Accordion, Col, Container, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import aboutMissionImg from '../assets/images/about-mission-v2.jpg';
import PageHeader from '../components/PageHeader';
import { useLanguage } from '../hooks/usePortalContext';
import './About.css';

const ABOUT_ICONS = [
  'bi-compass',
  'bi-calculator',
  'bi-globe-central-south-asia',
];

/**
 * About Page — fully localized via LanguageContext.
 */
function About() {
  const { t } = useLanguage();

  return (
    <div className="vm-about">
      <PageHeader
        eyebrow={t.about.eyebrow}
        title={t.about.title}
        subtitle={t.about.subtitle}
      />

      {/* ================= MISSION & VISUAL ================= */}
      <section className="vm-section vm-about__mission">
        <Container className="vm-about__mission-container">
          <Row className="align-items-center gy-4 gy-lg-0 gx-lg-5">
            <Col lg={5} xl={4} className="vm-about__mission-content">
              <span className="vm-eyebrow">{t.about.missionEyebrow}</span>
              <h2 className="vm-section-title">{t.about.missionTitle}</h2>
              <p className="vm-about__lead">{t.about.missionLead}</p>
              <p className="vm-about__body">{t.about.missionBody}</p>
              <div className="d-flex flex-wrap gap-3 mt-4">
                <Link to="/schemes" className="btn-vm-primary">
                  <span>{t.about.exploreBtn}</span>
                  <i className="bi bi-arrow-right"></i>
                </Link>
                <Link to="/help" className="btn-vm-outline-dark">
                  <span>{t.about.helpBtn}</span>
                </Link>
              </div>
            </Col>

            <Col lg={7} xl={8}>
              <div className="vm-about__img-wrap">
                <img
                  src={aboutMissionImg}
                  alt={t.about.imgAlt}
                  className="vm-about__img"
                />
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      {/* ================= CORE PRINCIPLES ================= */}
      <section className="vm-section vm-section-light">
        <Container>
          <div className="text-center mx-auto mb-5 vm-about__heading-wrap">
            <span className="vm-eyebrow">{t.about.approachEyebrow}</span>
            <h2 className="vm-section-title">{t.about.approachTitle}</h2>
            <p className="vm-section-subtitle mx-auto">{t.about.approachSubtitle}</p>
          </div>

          <Row className="g-4">
            {t.about.pillars.map((item, idx) => (
              <Col key={item.title} md={4}>
                <div className="vm-card vm-about__pillar h-100 p-4">
                  <div className="vm-about__pillar-icon mb-3">
                    <i className={`bi ${ABOUT_ICONS[idx]}`}></i>
                  </div>
                  <h3 className="h5 mb-2">{item.title}</h3>
                  <p className="vm-about__body mb-0">{item.description}</p>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* ================= FREQUENTLY ASKED QUESTIONS ================= */}
      <section className="vm-section vm-section-white">
        <Container>
          <Row className="justify-content-center">
            <Col lg={9}>
              <div className="text-center mb-4">
                <span className="vm-eyebrow">{t.about.faqEyebrow}</span>
                <h2 className="vm-section-title">{t.about.faqTitle}</h2>
              </div>

              <Accordion defaultActiveKey="0" className="vm-about__accordion">
                {t.about.faqs.map((faq, idx) => (
                  <Accordion.Item
                    key={faq.question}
                    eventKey={String(idx)}
                    className="vm-about__accordion-item"
                  >
                    <Accordion.Header>{faq.question}</Accordion.Header>
                    <Accordion.Body className="vm-about__accordion-body">
                      {faq.answer}
                    </Accordion.Body>
                  </Accordion.Item>
                ))}
              </Accordion>
            </Col>
          </Row>
        </Container>
      </section>
    </div>
  );
}

export default About;
