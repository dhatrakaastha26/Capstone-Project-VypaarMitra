import { useState } from 'react';
import { Button, Col, Modal, Row } from 'react-bootstrap';
import PageHeader from '../components/common/PageHeader';
import { useCustomerData } from '../context/CustomerDataContext';
import './BusinessResources.css';

const GUIDES = [
  {
    id: 'guide-onboarding',
    category: 'Getting Started',
    title: 'Choosing Your Onboarding Journey',
    summary: 'How Existing Business, Have a Business Idea, and Need a Business Idea shape your dashboard.',
    steps: [
      'Open My Profile → Journey & Language Preferences anytime to switch your journey.',
      'Aspiring entrepreneurs do not need to register a business to generate ideas, evaluate them, or check schemes.',
      'Business Management and Financial Forecasting unlock automatically once you register an active business.',
    ],
  },
  {
    id: 'guide-finance',
    category: 'Financial Management',
    title: 'Recording Clean Daily Income & Expenses',
    summary: 'Best practices for accurate IST monthly reports and deterministic forecasts.',
    steps: [
      'Record every sale and purchase under Financial Management with Cash, UPI, Bank Transfer, or Other.',
      'Keep categories consistent (e.g., Sales, Stock, Rent) so expense breakdowns stay meaningful.',
      'Deterministic forecasting requires at least 2 recorded months; missing months are never treated as zero.',
    ],
  },
  {
    id: 'guide-schemes',
    category: 'Government Schemes',
    title: 'Understanding Preliminary Eligibility & Documents',
    summary: 'How Vyapaar Mitra matches businesses and ideas against scheme criteria.',
    steps: [
      'Check Eligibility evaluates state, business type, and category as a rule-based preliminary check.',
      'Always verify final eligibility and required documents on the official government portal linked on each scheme card.',
    ],
  },
  {
    id: 'guide-ai',
    category: 'AI Advisors',
    title: 'Using Four Separate Advisors & Shared Memory',
    summary: 'Keep advisor threads organized and control what the AI remembers about your goals.',
    steps: [
      'BusinessAdvisor, IdeaGenerator, IdeaEvaluator, and MarketAnalyst maintain separate conversation histories.',
      'View, confirm, edit, or permanently delete shared memories inside AI Advisors → Shared Memories.',
      'Financial figures always come from your Finance database records, never from AI memory.',
    ],
  },
];

function BusinessResources() {
  const { t } = useCustomerData();
  const [active, setActive] = useState(null);

  return (
    <div className="usr-resources-page">
      <PageHeader
        title={t.resources?.title || 'Business Resources'}
        subtitle="Practical self-service guides for rural entrepreneurs using Vyapaar Mitra."
        icon="bi-journal-bookmark-fill"
      />

      <Row className="g-3">
        {GUIDES.map((g) => (
          <Col key={g.id} xs={12} md={6}>
            <section className="usr-panel h-100">
              <div className="usr-panel-body d-flex flex-column h-100">
                <span className="badge bg-secondary-subtle text-dark align-self-start mb-2">{g.category}</span>
                <h2 className="h6 fw-semibold">{g.title}</h2>
                <p className="small text-muted flex-grow-1">{g.summary}</p>
                <div>
                  <Button size="sm" className="usr-btn-outline" onClick={() => setActive(g)}>
                    Read Guide
                  </Button>
                </div>
              </div>
            </section>
          </Col>
        ))}
      </Row>

      <Modal show={Boolean(active)} onHide={() => setActive(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="h5">{active?.title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="small text-muted">{active?.summary}</p>
          <ol className="small mb-0 ps-3">
            {(active?.steps || []).map((step, i) => (
              <li key={i} className="mb-2">{step}</li>
            ))}
          </ol>
        </Modal.Body>
      </Modal>
    </div>
  );
}

export default BusinessResources;
