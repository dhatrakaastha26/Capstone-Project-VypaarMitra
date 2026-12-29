import { Alert, Button, Col, Row, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import { useAdminData } from '../context/AdminDataContext';
import './DashboardOverview.css';

function DashboardOverview() {
  const { summary, statsLoading, statsError, fetchStats } = useAdminData();

  return (
    <div>
      <PageHeader
        title="Dashboard Overview"
        subtitle="Live database statistics from GET /api/admin/dashboard-stats. Ideas are never counted as registered businesses."
        actions={
          <div className="d-flex gap-2 flex-wrap">
            <Button className="adm-btn-outline" onClick={() => fetchStats()}>
              <i className="bi bi-arrow-clockwise me-1" />
              Refresh
            </Button>
            <Link to="/admin/businesses" className="btn adm-btn-primary">
              <i className="bi bi-shop me-1" />
              Review Pending ({summary.pendingBusinesses})
            </Link>
          </div>
        }
      />

      {statsError && (
        <Alert variant="danger" className="small">
          {statsError}
        </Alert>
      )}

      {statsLoading && summary.totalUsers === 0 ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : (
        <>
          <h2 className="h6 text-muted text-uppercase fw-semibold mb-2">Users & Entrepreneurs</h2>
          <Row xs={1} sm={2} lg={4} className="g-3 mb-4">
            <Col>
              <StatCard label="Total Users" value={summary.totalUsers} icon="bi-people-fill" tone="navy" />
            </Col>
            <Col>
              <StatCard
                label="Total Customers"
                value={summary.totalCustomers}
                icon="bi-person-check-fill"
                tone="info"
                helper={`${summary.activeUsers} active · ${summary.inactiveUsers} inactive`}
              />
            </Col>
            <Col>
              <StatCard
                label="Aspiring Entrepreneurs"
                value={summary.aspiringEntrepreneurs}
                icon="bi-lightbulb-fill"
                tone="gold"
                helper="Customers without active business"
              />
            </Col>
            <Col>
              <StatCard
                label="Unread Notifications"
                value={summary.unreadNotifications}
                icon="bi-bell-fill"
                tone="warning"
              />
            </Col>
          </Row>

          <h2 className="h6 text-muted text-uppercase fw-semibold mb-2">Registered Businesses (Separate from Ideas)</h2>
          <Row xs={1} sm={2} lg={4} className="g-3 mb-4">
            <Col>
              <StatCard label="Total Businesses" value={summary.totalBusinesses} icon="bi-shop" tone="navy" />
            </Col>
            <Col>
              <StatCard label="Active Businesses" value={summary.activeBusinesses} icon="bi-check-circle-fill" tone="success" />
            </Col>
            <Col>
              <StatCard label="Pending Verifications" value={summary.pendingBusinesses} icon="bi-hourglass-split" tone="warning" />
            </Col>
            <Col>
              <StatCard label="Inactive Businesses" value={summary.inactiveBusinesses} icon="bi-archive-fill" tone="danger" />
            </Col>
          </Row>

          <h2 className="h6 text-muted text-uppercase fw-semibold mb-2">Ideas, AI, Market & Schemes</h2>
          <Row xs={1} sm={2} lg={5} className="g-3">
            <Col>
              <StatCard label="Saved Ideas" value={summary.savedIdeas} icon="bi-lightbulb" tone="gold" helper={`${summary.archivedIdeas} archived`} />
            </Col>
            <Col>
              <StatCard label="Idea Evaluations" value={summary.totalEvaluations} icon="bi-clipboard-check" tone="info" />
            </Col>
            <Col>
              <StatCard label="Market Analyses" value={summary.totalMarketAnalyses} icon="bi-geo-alt-fill" tone="navy" />
            </Col>
            <Col>
              <StatCard label="Active Schemes" value={summary.totalSchemes} icon="bi-bank2" tone="success" />
            </Col>
            <Col>
              <StatCard label="AI Conversations" value={summary.totalConversations} icon="bi-robot" tone="info" />
            </Col>
          </Row>
        </>
      )}
    </div>
  );
}

export default DashboardOverview;
