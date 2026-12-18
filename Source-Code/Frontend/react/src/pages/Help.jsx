import { useEffect, useMemo, useState } from 'react';
import {
  Accordion,
  Button,
  Col,
  Container,
  Form,
  InputGroup,
  Modal,
  Row,
} from 'react-bootstrap';
import { Link, useLocation } from 'react-router-dom';
import { getHelpContent } from '../data/helpData';
import { useLanguage } from '../hooks/usePortalContext';
import './Help.css';

/**
 * Help Centre Page — self-service guides, live topic/FAQ search,
 * 7 interactive category cards, 9 FAQs, 4 working resources, and bottom CTA.
 * Accessible to rural entrepreneurs without any contact forms or fake phone/email info.
 */
function Help() {
  const { language, t } = useLanguage();
  const location = useLocation();
  const localizedHelp = useMemo(() => getHelpContent(language), [language]);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeGuide, setActiveGuide] = useState(null);

  // Smoothly scroll to anchored sections (#help-faq, #help-resources, #help-categories)
  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      }
    }
  }, [location.hash]);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return localizedHelp.categories;
    return localizedHelp.categories.filter(
      (cat) =>
        cat.title.toLowerCase().includes(q) ||
        cat.summary.toLowerCase().includes(q) ||
        cat.topics.some((topic) => topic.toLowerCase().includes(q)) ||
        cat.steps.some((step) => step.toLowerCase().includes(q))
    );
  }, [localizedHelp.categories, searchQuery]);

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return localizedHelp.faqs;
    return localizedHelp.faqs.filter(
      (faq) =>
        faq.question.toLowerCase().includes(q) ||
        faq.answer.toLowerCase().includes(q)
    );
  }, [localizedHelp.faqs, searchQuery]);

  const scrollToCategories = () => {
    const el = document.getElementById('help-categories');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="vm-help">
      {/* ================= A. HERO SECTION WITH SEARCH ================= */}
      <section className="vm-help__hero">
        <Container>
          <div className="vm-help__hero-inner text-center mx-auto">
            <span className="vm-eyebrow vm-eyebrow-dark">{t.help.heroEyebrow}</span>
            <h1 className="vm-help__hero-title">{t.help.heroTitle}</h1>
            <p className="vm-help__hero-desc mx-auto">{t.help.heroDescription}</p>

            <div className="vm-help__search-wrap mx-auto mt-4">
              <InputGroup className="vm-help__search-group">
                <InputGroup.Text className="vm-help__search-icon">
                  <i className="bi bi-search"></i>
                </InputGroup.Text>
                <Form.Control
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.help.searchPlaceholder}
                  aria-label={t.help.searchAria}
                  className="vm-help__search-input"
                />
                {searchQuery.trim() && (
                  <Button
                    type="button"
                    variant="light"
                    onClick={() => setSearchQuery('')}
                    className="vm-help__clear-btn"
                  >
                    {t.help.clearSearch}
                  </Button>
                )}
              </InputGroup>
            </div>
          </div>
        </Container>
      </section>

      {/* ================= B. BROWSE HELP CATEGORIES ================= */}
      <section id="help-categories" className="vm-section vm-section-light">
        <Container>
          <div className="text-center mx-auto mb-5 vm-help__heading-wrap">
            <span className="vm-eyebrow">{t.help.categoriesEyebrow}</span>
            <h2 className="vm-section-title">{t.help.categoriesTitle}</h2>
            <p className="vm-section-subtitle mx-auto">{t.help.categoriesSubtitle}</p>
          </div>

          {filteredCategories.length === 0 && filteredFaqs.length === 0 ? (
            <div className="vm-card text-center py-5 px-3">
              <div className="vm-help__empty-icon mb-3">
                <i className="bi bi-search"></i>
              </div>
              <h3 className="h5 mb-2">{t.help.noSearchTitle}</h3>
              <p className="text-muted mb-4">{t.help.noSearchDesc}</p>
              <Button
                type="button"
                className="btn-vm-primary"
                onClick={() => setSearchQuery('')}
              >
                {t.help.resetSearchBtn}
              </Button>
            </div>
          ) : (
            <Row className="g-4">
              {filteredCategories.map((cat) => (
                <Col key={cat.id} md={6} lg={4}>
                  <div className="vm-card vm-help__category-card h-100 p-4 d-flex flex-column">
                    <div className="d-flex align-items-center gap-3 mb-3">
                      <div className="vm-help__cat-icon">
                        <i className={`bi ${cat.icon}`}></i>
                      </div>
                      <h3 className="h5 mb-0">{cat.title}</h3>
                    </div>

                    <p className="vm-help__cat-summary mb-3">{cat.summary}</p>

                    <div className="vm-help__topics-label mb-2">{t.help.topicsLabel}</div>
                    <ul className="vm-help__topic-list mb-4">
                      {cat.topics.map((topic) => (
                        <li key={topic}>
                          <i className="bi bi-check2-circle me-2"></i>
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>

                    <Button
                      type="button"
                      className="btn-vm-outline-dark btn-sm mt-auto align-self-start"
                      onClick={() => setActiveGuide(cat)}
                    >
                      <span>{t.help.readGuideBtn}</span>
                      <i className="bi bi-arrow-right"></i>
                    </Button>
                  </div>
                </Col>
              ))}
            </Row>
          )}
        </Container>
      </section>

      {/* ================= C. FREQUENTLY ASKED QUESTIONS ================= */}
      <section id="help-faq" className="vm-section vm-section-white">
        <Container>
          <Row className="justify-content-center">
            <Col lg={9}>
              <div className="text-center mb-4">
                <span className="vm-eyebrow">{t.help.faqEyebrow}</span>
                <h2 className="vm-section-title">{t.help.faqTitle}</h2>
                <p className="vm-section-subtitle mx-auto">{t.help.faqSubtitle}</p>
              </div>

              {filteredFaqs.length > 0 && (
                <Accordion defaultActiveKey="0" className="vm-help__accordion">
                  {filteredFaqs.map((faq, idx) => (
                    <Accordion.Item
                      key={faq.question}
                      eventKey={String(idx)}
                      className="vm-help__accordion-item"
                    >
                      <Accordion.Header>{faq.question}</Accordion.Header>
                      <Accordion.Body className="vm-help__accordion-body">
                        {faq.answer}
                      </Accordion.Body>
                    </Accordion.Item>
                  ))}
                </Accordion>
              )}
            </Col>
          </Row>
        </Container>
      </section>

      {/* ================= D. HELPFUL RESOURCES ================= */}
      <section id="help-resources" className="vm-section vm-section-light">
        <Container>
          <div className="text-center mx-auto mb-5 vm-help__heading-wrap">
            <span className="vm-eyebrow">{t.help.resourcesEyebrow}</span>
            <h2 className="vm-section-title">{t.help.resourcesTitle}</h2>
            <p className="vm-section-subtitle mx-auto">{t.help.resourcesSubtitle}</p>
          </div>

          <Row className="g-4">
            {localizedHelp.resources.map((resource) => (
              <Col key={resource.id} sm={6} lg={3}>
                <div className="vm-card vm-help__resource-card h-100 p-4 d-flex flex-column">
                  <div className="vm-help__res-icon mb-3">
                    <i className={`bi ${resource.icon}`}></i>
                  </div>
                  <h3 className="h5 mb-2">{resource.title}</h3>
                  <p className="vm-help__res-desc mb-4">{resource.description}</p>
                  <Button
                    type="button"
                    className="btn-vm-primary btn-sm mt-auto align-self-start"
                    onClick={() => setActiveGuide(resource)}
                  >
                    <span>{t.help.openResourceBtn}</span>
                    <i className="bi bi-book"></i>
                  </Button>
                </div>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* ================= E. BOTTOM CTA SECTION ================= */}
      <section className="vm-section-sm vm-section-white">
        <Container>
          <div className="vm-help__bottom-cta">
            <Row className="align-items-center gy-4">
              <Col lg={8}>
                <h2 className="vm-help__bottom-title mb-2">{t.help.bottomTitle}</h2>
                <p className="vm-help__bottom-desc mb-0">{t.help.bottomDesc}</p>
              </Col>
              <Col lg={4} className="d-flex flex-wrap justify-content-lg-end gap-2">
                <Button
                  type="button"
                  onClick={scrollToCategories}
                  className="btn-vm-gold"
                >
                  <i className="bi bi-grid-fill"></i>
                  <span>{t.help.bottomBtn}</span>
                </Button>
                <Link to="/schemes" className="btn-vm-outline-light">
                  <span>{t.help.bottomSchemesBtn}</span>
                </Link>
              </Col>
            </Row>
          </div>
        </Container>
      </section>

      {/* ================= INTERACTIVE GUIDE READER MODAL ================= */}
      <Modal
        show={Boolean(activeGuide)}
        onHide={() => setActiveGuide(null)}
        size="lg"
        centered
        contentClassName="vm-help__modal"
      >
        {activeGuide && (
          <>
            <Modal.Header closeButton closeVariant="white" className="vm-help__modal-header">
              <div className="d-flex align-items-center gap-3">
                <div className="vm-help__modal-icon">
                  <i className={`bi ${activeGuide.icon}`}></i>
                </div>
                <Modal.Title className="text-white fw-bold">
                  {activeGuide.title}
                </Modal.Title>
              </div>
            </Modal.Header>
            <Modal.Body className="p-4">
              <p className="vm-help__modal-summary mb-4">
                {activeGuide.summary || activeGuide.description}
              </p>

              <h4 className="h6 text-uppercase fw-bold mb-3 vm-help__modal-steps-heading">
                <i className="bi bi-list-check me-2"></i>
                {t.help.modalStepsTitle}
              </h4>
              <ol className="vm-help__modal-steps mb-4">
                {activeGuide.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>

              {activeGuide.tip && (
                <div className="vm-help__modal-tip p-3">
                  <strong className="d-block mb-1">
                    <i className="bi bi-lightbulb-fill me-2"></i>
                    {t.help.modalTipTitle}
                  </strong>
                  <span>{activeGuide.tip}</span>
                </div>
              )}
            </Modal.Body>
            <Modal.Footer className="bg-light">
              <Button
                type="button"
                className="btn-vm-primary"
                onClick={() => setActiveGuide(null)}
              >
                {t.help.modalCloseBtn}
              </Button>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </div>
  );
}

export default Help;
