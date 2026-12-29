import { Alert, Button, Col, Row, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import IncomeExpenseChart from '../components/charts/IncomeExpenseChart';
import EmptyState from '../components/common/EmptyState';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import { useCustomerData } from '../context/CustomerDataContext';
import './DashboardHome.css';

const JOURNEY_META = {
  ExistingBusiness: {
    label: 'Existing Business',
    icon: 'bi-shop',
    nextTitle: 'Manage finances & growth',
    nextText: 'Track daily income/expenses, view forecasts, and explore verified schemes.',
    nextTo: '/dashboard/financial-management',
    nextBtn: 'Open Finance',
  },
  HasIdea: {
    label: 'Have a Business Idea',
    icon: 'bi-lightbulb-fill',
    nextTitle: 'Evaluate & validate your idea',
    nextText: 'Run an AI evaluation, inspect market availability, and review matching schemes.',
    nextTo: '/dashboard/growth-recommendations',
    nextBtn: 'Review My Ideas',
  },
  NeedIdea: {
    label: 'Need a Business Idea',
    icon: 'bi-stars',
    nextTitle: 'Generate tailored business ideas',
    nextText: 'Discover rural micro-enterprise ideas suited to your skills, location, and budget.',
    nextTo: '/dashboard/growth-recommendations',
    nextBtn: 'Generate Ideas',
  },
};

function DashboardHome() {
  const {
    profile,
    dashboardData,
    dashboardLoading,
    dashboardError,
    fetchDashboard,
    hasActiveBusiness,
    t,
  } = useCustomerData();

  if (dashboardLoading && !dashboardData) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
        <p className="text-muted small mt-2 mb-0">Loading your dashboard…</p>
      </div>
    );
  }

  if (dashboardError && !dashboardData) {
    return (
      <Alert variant="danger" className="d-flex justify-content-between align-items-center flex-wrap gap-2">
        <span>
          <i className="bi bi-exclamation-circle-fill me-2" />
          {dashboardError}
        </span>
        <Button size="sm" variant="outline-danger" onClick={() => fetchDashboard()}>
          Retry
        </Button>
      </Alert>
    );
  }

  const overview = dashboardData?.overview || {
    totalSavedIdeas: 0,
    totalEvaluations: 0,
    totalRegisteredBusinesses: 0,
    activeBusinesses: 0,
    pendingBusinessVerifications: 0,
    unreadNotifications: 0,
  };
  const fin = dashboardData?.financialSummary;
  const hasRealFinData = Boolean(fin && fin.status !== 'no_data' && typeof fin.totalIncome === 'number');
  const journeyKey = dashboardData?.profile?.onboardingJourney || profile.onboardingJourney || 'NeedIdea';
  const journeyMeta = JOURNEY_META[journeyKey] || JOURNEY_META.NeedIdea;

  const recentIdeas = dashboardData?.ideas || [];
  const recentBusinesses = dashboardData?.businesses || [];
  const recentMarket = dashboardData?.marketAnalyses || [];
  const savedSchemes = dashboardData?.governmentSchemes || [];
  const recentChats = dashboardData?.recentAdvisorActivity || [];

  const displayName = dashboardData?.profile?.name || profile.fullName || t.brand.entrepreneur;
  const initials = displayName
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const monthlyChartData = Array.isArray(fin?.monthlyPerformance)
    ? fin.monthlyPerformance.map((m) => ({
        month: m.label || m.period || `M${m.month}`,
        income: Number(m.totalIncome || 0),
        expenses: Number(m.totalExpenses || 0),
      }))
    : [];

  return (
    <div className="usr-home">
      {/* 1. Welcome & Journey Context */}
      <section className="usr-welcome-card mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 w-100">
          <div className="usr-welcome-card__profile">
            <span className="usr-welcome-card__avatar" aria-hidden="true">
              {initials}
            </span>
            <div className="min-w-0">
              <h1 className="usr-welcome-card__title">
                {t.home.welcomePrefix} {displayName}
              </h1>
              <p className="usr-welcome-card__subtitle mb-0">
                <i className={`bi ${journeyMeta.icon} me-1`} />
                {journeyMeta.label}
                {dashboardData?.profile?.preferredLanguage
                  ? ` · ${dashboardData.profile.preferredLanguage}`
                  : ''}
              </p>
            </div>
          </div>
          <div className="d-flex gap-2 flex-wrap">
            <Button variant="outline-light" size="sm" onClick={() => fetchDashboard()}>
              <i className="bi bi-arrow-clockwise me-1" />
              Refresh
            </Button>
            <Link to={journeyMeta.nextTo} className="btn btn-sm btn-warning fw-semibold">
              {journeyMeta.nextBtn}
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Real Overview KPI Cards */}
      <section className="mb-4" aria-label="Dashboard Overview">
        <Row className="g-3">
          <Col xs={6} lg={3}>
            <StatCard
              label="Active Businesses"
              value={overview.activeBusinesses}
              icon="bi-shop"
              tone="navy"
              helper={`${overview.pendingBusinessVerifications} pending verification`}
            />
          </Col>
          <Col xs={6} lg={3}>
            <StatCard
              label="Saved Ideas"
              value={overview.totalSavedIdeas}
              icon="bi-lightbulb-fill"
              tone="gold"
              helper={`${overview.totalEvaluations} evaluations`}
            />
          </Col>
          <Col xs={6} lg={3}>
            <StatCard
              label="Unread Alerts"
              value={overview.unreadNotifications}
              icon="bi-bell-fill"
              tone="warning"
              helper="In-app notifications"
            />
          </Col>
          <Col xs={6} lg={3}>
            <StatCard
              label="Saved Schemes"
              value={savedSchemes.length}
              icon="bi-bank2"
              tone="info"
              helper="Recent bookmarks"
            />
          </Col>
        </Row>
      </section>

      {/* 3. Financial Summary (ONLY when customer has an active registered business) */}
      {hasActiveBusiness && (
        <section className="usr-panel mb-4">
          <div className="usr-panel-header">
            <div className="usr-panel-heading-wrap">
              <span className="usr-panel-icon">
                <i className="bi bi-wallet2" />
              </span>
              <div>
                <h2 className="usr-panel-title">Financial Summary</h2>
                <p className="usr-panel-subtitle">Actual recorded IST totals from your Finance ledger</p>
              </div>
            </div>
            <Link to="/dashboard/financial-management" className="btn btn-sm usr-btn-outline">
              Manage Finances
            </Link>
          </div>
          <div className="usr-panel-body">
            {!hasRealFinData ? (
              <EmptyState
                icon="bi-wallet2"
                title="No financial records yet"
                message="Add your first income or expense entry to view actual profit and monthly trends."
                action={
                  <Link to="/dashboard/financial-management" className="btn btn-sm usr-btn-primary">
                    Add First Entry
                  </Link>
                }
              />
            ) : (
              <>
                <Row className="g-3 mb-3">
                  <Col xs={12} md={4}>
                    <StatCard
                      label={t.home.totalIncome}
                      value={`₹${fin.totalIncome.toLocaleString('en-IN')}`}
                      icon="bi-cash-stack"
                      tone="income"
                    />
                  </Col>
                  <Col xs={12} md={4}>
                    <StatCard
                      label={t.home.totalExpenses}
                      value={`₹${fin.totalExpenses.toLocaleString('en-IN')}`}
                      icon="bi-receipt-cutoff"
                      tone="expense"
                    />
                  </Col>
                  <Col xs={12} md={4}>
                    <StatCard
                      label={t.home.estimatedProfit}
                      value={`₹${fin.estimatedProfit.toLocaleString('en-IN')}`}
                      icon="bi-graph-up-arrow"
                      tone={fin.estimatedProfit >= 0 ? 'profit' : 'danger'}
                    />
                  </Col>
                </Row>
                {monthlyChartData.length > 0 && <IncomeExpenseChart data={monthlyChartData} />}
              </>
            )}
          </div>
        </section>
      )}

      {/* 4. Journey Next Step + Ideas / Businesses */}
      <Row className="g-3 mb-4">
        <Col xs={12} lg={6}>
          <section className="usr-panel h-100">
            <div className="usr-panel-header">
              <div className="usr-panel-heading-wrap">
                <span className="usr-panel-icon">
                  <i className="bi bi-lightbulb-fill" />
                </span>
                <div>
                  <h2 className="usr-panel-title">Recent Business Ideas</h2>
                  <p className="usr-panel-subtitle">Your saved concepts and latest evaluation scores</p>
                </div>
              </div>
              <Link to="/dashboard/growth-recommendations" className="btn btn-sm usr-btn-outline">
                View All
              </Link>
            </div>
            <div className="usr-panel-body">
              {recentIdeas.length === 0 ? (
                <EmptyState
                  icon="bi-lightbulb"
                  title="No business ideas yet"
                  message="Generate AI ideas or add your own concept to begin evaluating."
                  action={
                    <Link to="/dashboard/growth-recommendations" className="btn btn-sm usr-btn-primary">
                      {journeyMeta.nextBtn}
                    </Link>
                  }
                />
              ) : (
                <div className="d-flex flex-column gap-2">
                  {recentIdeas.map((idea) => (
                    <div key={idea.id} className="p-3 rounded-3 border bg-light-subtle d-flex justify-content-between align-items-start gap-2">
                      <div className="min-w-0">
                        <div className="fw-semibold text-dark text-truncate">{idea.title}</div>
                        <div className="small text-muted">
                          {idea.category} · {idea.status}
                        </div>
                      </div>
                      {idea.latestEvaluation?.overallScore != null && (
                        <span className="badge bg-primary">{idea.latestEvaluation.overallScore}/100</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </Col>

        <Col xs={12} lg={6}>
          <section className="usr-panel h-100">
            <div className="usr-panel-header">
              <div className="usr-panel-heading-wrap">
                <span className="usr-panel-icon">
                  <i className="bi bi-shop" />
                </span>
                <div>
                  <h2 className="usr-panel-title">Registered Businesses</h2>
                  <p className="usr-panel-subtitle">Verification status and operating state</p>
                </div>
              </div>
              <Link to="/dashboard/my-business" className="btn btn-sm usr-btn-outline">
                Manage
              </Link>
            </div>
            <div className="usr-panel-body">
              {recentBusinesses.length === 0 ? (
                <EmptyState
                  icon="bi-shop"
                  title="No registered business yet"
                  message="Aspiring entrepreneurs do not need a business to explore ideas, schemes, or AI guidance."
                  action={
                    <Link to="/dashboard/my-business" className="btn btn-sm usr-btn-outline">
                      Register When Ready
                    </Link>
                  }
                />
              ) : (
                <div className="d-flex flex-column gap-2">
                  {recentBusinesses.map((biz) => (
                    <div key={biz.id} className="p-3 rounded-3 border d-flex justify-content-between align-items-center gap-2">
                      <div className="min-w-0">
                        <div className="fw-semibold text-dark text-truncate">{biz.businessName}</div>
                        <div className="small text-muted">
                          {biz.category} · {biz.isActive === false ? 'Inactive' : 'Active'}
                        </div>
                      </div>
                      <StatusBadge status={biz.verificationStatus || 'Pending'} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </Col>
      </Row>

      {/* 5. Recent Market Analyses & AI Advisor Activity */}
      <Row className="g-3">
        <Col xs={12} lg={6}>
          <section className="usr-panel h-100">
            <div className="usr-panel-header">
              <h2 className="usr-panel-title mb-0">
                <i className="bi bi-geo-alt-fill me-2" />
                Recent Market Analyses
              </h2>
              <Link to="/dashboard/local-market-insights" className="btn btn-sm usr-btn-outline">
                Open
              </Link>
            </div>
            <div className="usr-panel-body">
              {recentMarket.length === 0 ? (
                <p className="small text-muted mb-0">No market analyses recorded yet.</p>
              ) : (
                <div className="d-flex flex-column gap-2">
                  {recentMarket.map((m) => (
                    <div key={m.id} className="p-2 px-3 rounded border d-flex justify-content-between align-items-center">
                      <div>
                        <div className="small fw-semibold text-dark">{m.targetName || m.category}</div>
                        <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                          {m.targetType} · {m.district}, {m.state}
                        </div>
                      </div>
                      <span className="badge bg-secondary-subtle text-dark">{m.dataAvailability}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </Col>

        <Col xs={12} lg={6}>
          <section className="usr-panel h-100">
            <div className="usr-panel-header">
              <h2 className="usr-panel-title mb-0">
                <i className="bi bi-robot me-2" />
                Recent Advisor Activity
              </h2>
              <Link to="/dashboard/ai-advisor" className="btn btn-sm usr-btn-outline">
                Open AI
              </Link>
            </div>
            <div className="usr-panel-body">
              {recentChats.length === 0 ? (
                <p className="small text-muted mb-0">No advisor conversations yet.</p>
              ) : (
                <div className="d-flex flex-column gap-2">
                  {recentChats.map((c) => (
                    <div key={c.id} className="p-2 px-3 rounded border d-flex justify-content-between align-items-center">
                      <div className="min-w-0">
                        <div className="small fw-semibold text-dark text-truncate">{c.title}</div>
                        <div className="text-muted" style={{ fontSize: '0.75rem' }}>{c.advisorType}</div>
                      </div>
                      <span className="text-muted small">
                        {c.lastMessageAt ? new Date(c.lastMessageAt).toLocaleDateString('en-IN') : ''}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </Col>
      </Row>
    </div>
  );
}

export default DashboardHome;
