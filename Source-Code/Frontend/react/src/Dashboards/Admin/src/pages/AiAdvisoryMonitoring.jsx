import { Alert, Col, Row } from 'react-bootstrap';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import { useAdminData } from '../context/AdminDataContext';
import './AiAdvisoryMonitoring.css';

function AiAdvisoryMonitoring() {
  const { summary } = useAdminData();

  return (
    <div>
      <PageHeader
        title="AI Advisory Monitoring"
        subtitle="Privacy-preserving aggregate counts from GET /api/admin/dashboard-stats."
      />

      <Row xs={1} md={3} className="g-3 mb-4">
        <Col>
          <StatCard label="AI Conversations" value={summary.totalConversations} icon="bi-robot" tone="navy" />
        </Col>
        <Col>
          <StatCard label="Idea Evaluations" value={summary.totalEvaluations} icon="bi-clipboard-check" tone="gold" />
        </Col>
        <Col>
          <StatCard label="Market Analyses" value={summary.totalMarketAnalyses} icon="bi-geo-alt-fill" tone="info" />
        </Col>
      </Row>

      <Alert variant="info" className="small mb-0">
        <i className="bi bi-shield-lock-fill me-2" />
        Individual customer AI conversation transcripts and memories are strictly private and not exposed to the Admin API. No mock error logs or synthetic usage series are displayed.
      </Alert>
    </div>
  );
}

export default AiAdvisoryMonitoring;
