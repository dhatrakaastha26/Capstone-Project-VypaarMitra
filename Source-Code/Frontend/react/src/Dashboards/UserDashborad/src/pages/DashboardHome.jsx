import { useMemo, useState } from 'react';
import { Col, Row } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import IncomeExpenseChart from '../components/charts/IncomeExpenseChart';
import EmptyState from '../components/common/EmptyState';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import { useCustomerData } from '../context/CustomerDataContext';
import { AI_SUGGESTED_QUESTIONS } from '../data/customerMockData';
import './DashboardHome.css';

/**
 * Customer Dashboard Homepage following the exact 5-section layout order:
 * 1. Welcome message and profile section
 * 2. Four business summary cards (Total Income, Total Expenses, Estimated Profit, Business Status)
 * 3. Business Performance (Income vs Expenses chart)
 * 4. AI Business Advisor (Ask AI button + suggested questions)
 * 5. Recommended for You (maximum 3 recommendation cards)
 */
function DashboardHome() {
  const navigate = useNavigate();
  const {
    profile,
    business,
    monthlyPerformance,
    recommendations,
    summary,
    setPendingAiPrompt,
  } = useCustomerData();

  const [chartRange, setChartRange] = useState('6m');

  const displayName = profile.fullName?.trim() || 'Entrepreneur';
  const displayBizName = business.name?.trim() || 'Set up your business profile';
  const displayLocation = [business.village, business.district, business.state]
    .filter(Boolean)
    .join(', ');

  const initials = useMemo(() => {
    const name = profile.fullName?.trim();
    if (!name) return 'EN';
    return name
      .split(/\s+/)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }, [profile.fullName]);

  const chartData = useMemo(() => {
    if (chartRange === '3m') {
      return monthlyPerformance.slice(-3);
    }
    return monthlyPerformance;
  }, [monthlyPerformance, chartRange]);

  const topRecommendations = useMemo(() => recommendations.slice(0, 3), [recommendations]);

  const statusTone =
    business.status === 'Verified'
      ? 'success'
      : business.status === 'Rejected'
      ? 'danger'
      : 'warning';

  const statusIcon =
    business.status === 'Verified'
      ? 'bi-patch-check-fill'
      : business.status === 'Rejected'
      ? 'bi-x-circle-fill'
      : 'bi-hourglass-split';

  const handleSuggestedQuestion = (question) => {
    setPendingAiPrompt(question);
    navigate('/ai-advisor');
  };

  return (
    <div className="usr-home">
      {/* 1. Welcome Message & Profile Section */}
      <section className="usr-welcome-card mb-4">
        <div className="usr-welcome-card__profile">
          <span className="usr-welcome-card__avatar" aria-hidden="true">
            {initials}
          </span>
          <div className="min-w-0">
            <h1 className="usr-welcome-card__title">Welcome, {displayName}</h1>
            <p className="usr-welcome-card__subtitle">
              <strong>{displayBizName}</strong>
              {displayLocation && (
                <span>
                  {' '}
                  · <i className="bi bi-geo-alt-fill text-danger me-1" aria-hidden="true" />
                  {displayLocation}
                </span>
              )}
            </p>
            <div className="usr-welcome-card__meta">
              <span className="usr-welcome-card__chip">
                <i className="bi bi-shop me-1" aria-hidden="true" />
                {business.category || 'Category not set'}
              </span>
              <StatusBadge status={business.status || 'Pending'} />
            </div>
          </div>
        </div>

        <div className="usr-welcome-card__actions">
          <Link to="/profile" className="btn usr-btn-outline">
            <i className="bi bi-person-fill" aria-hidden="true" />
            <span>My Profile</span>
          </Link>
          <Link to="/my-business" className="btn usr-btn-primary">
            <i className="bi bi-shop" aria-hidden="true" />
            <span>My Business</span>
          </Link>
        </div>
      </section>

      {/* 2. Four Business Summary Cards */}
      <section className="mb-4" aria-label="Business Financial and Status Summary">
        <Row className="g-3">
          <Col xs={12} sm={6} xl={3}>
            <StatCard
              label="Total Income"
              value={`₹${summary.totalIncome.toLocaleString('en-IN')}`}
              icon="bi-cash-stack"
              tone="income"
              helper={summary.totalIncome > 0 ? 'Recorded business inflows' : 'No income recorded yet'}
            />
          </Col>

          <Col xs={12} sm={6} xl={3}>
            <StatCard
              label="Total Expenses"
              value={`₹${summary.totalExpenses.toLocaleString('en-IN')}`}
              icon="bi-receipt-cutoff"
              tone="expense"
              helper={summary.totalExpenses > 0 ? 'Recorded business outflows' : 'No expenses recorded yet'}
            />
          </Col>

          <Col xs={12} sm={6} xl={3}>
            <StatCard
              label="Estimated Profit"
              value={`₹${summary.estimatedProfit.toLocaleString('en-IN')}`}
              icon="bi-graph-up-arrow"
              tone={summary.estimatedProfit >= 0 ? 'profit' : 'danger'}
              helper={
                summary.totalIncome > 0
                  ? `${summary.profitMargin}% net margin`
                  : 'Add entries to calculate profit'
              }
            />
          </Col>

          <Col xs={12} sm={6} xl={3}>
            <StatCard
              label="Business Status"
              icon={statusIcon}
              tone={statusTone}
              badge={<StatusBadge status={business.status || 'Pending'} size="lg" />}
              helper={
                business.status === 'Verified'
                  ? 'Verified business account'
                  : business.status === 'Rejected'
                  ? 'Update details for re-verification'
                  : 'Pending verification'
              }
            />
          </Col>
        </Row>
      </section>

      {/* 3. Business Performance — Simple Income vs Expenses Chart */}
      <section className="usr-panel mb-4">
        <div className="usr-panel-header">
          <div className="usr-panel-heading-wrap">
            <span className="usr-panel-icon" aria-hidden="true">
              <i className="bi bi-bar-chart-line-fill" />
            </span>
            <div>
              <h2 className="usr-panel-title">Business Performance</h2>
              <p className="usr-panel-subtitle">Simple comparison of income versus expenses</p>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2 flex-wrap">
            {monthlyPerformance.length > 0 && (
              <div className="usr-range-group" role="group" aria-label="Chart timeframe">
                <button
                  type="button"
                  className={`usr-range-btn ${chartRange === '3m' ? 'usr-range-btn--active' : ''}`}
                  onClick={() => setChartRange('3m')}
                >
                  3 Months
                </button>
                <button
                  type="button"
                  className={`usr-range-btn ${chartRange === '6m' ? 'usr-range-btn--active' : ''}`}
                  onClick={() => setChartRange('6m')}
                >
                  6 Months
                </button>
              </div>
            )}
            <Link to="/financial-management" className="btn usr-btn-outline btn-sm">
              <i className="bi bi-wallet2" aria-hidden="true" />
              <span>Manage Finances</span>
            </Link>
          </div>
        </div>

        <div className="usr-panel-body">
          {chartData.length === 0 ? (
            <EmptyState
              icon="bi-bar-chart-line-fill"
              title="No performance data yet"
              message="Record income and expense entries in Financial Management or connect your backend API to view the chart."
              action={
                <Link to="/financial-management" className="btn usr-btn-primary btn-sm">
                  <i className="bi bi-plus-circle-fill" aria-hidden="true" />
                  <span>Add Financial Entry</span>
                </Link>
              }
            />
          ) : (
            <IncomeExpenseChart data={chartData} height={275} />
          )}
        </div>
      </section>

      {/* 4. AI Business Advisor Section */}
      <section className="usr-ai-spotlight mb-4">
        <div className="usr-ai-spotlight__top">
          <div className="usr-ai-spotlight__intro">
            <span className="usr-ai-spotlight__icon" aria-hidden="true">
              <i className="bi bi-robot" />
            </span>
            <div>
              <span className="usr-ai-spotlight__eyebrow">Smart Advisory</span>
              <h2 className="usr-ai-spotlight__title">AI Business Advisor</h2>
              <p className="usr-ai-spotlight__desc">
                Get instant, practical guidance on seasonal stock planning, profit margins, and rural loan schemes.
              </p>
            </div>
          </div>

          <Link to="/ai-advisor" className="btn usr-btn-gold usr-ai-spotlight__cta">
            <i className="bi bi-chat-dots-fill" aria-hidden="true" />
            <span>Ask AI</span>
          </Link>
        </div>

        <div className="usr-ai-spotlight__prompts">
          <p className="usr-ai-spotlight__prompts-label">Suggested questions:</p>
          <div className="usr-ai-spotlight__chips">
            {AI_SUGGESTED_QUESTIONS.map((question) => (
              <button
                key={question}
                type="button"
                className="usr-ai-chip"
                onClick={() => handleSuggestedQuestion(question)}
              >
                <i className="bi bi-chat-left-text-fill" aria-hidden="true" />
                <span>{question}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Recommended for You — Maximum 3 Recommendation Cards */}
      <section aria-label="Recommended for You">
        <div className="usr-home-section-head">
          <div className="usr-panel-heading-wrap">
            <span className="usr-panel-icon" aria-hidden="true">
              <i className="bi bi-graph-up-arrow" />
            </span>
            <div>
              <h2 className="usr-panel-title">Recommended for You</h2>
              <p className="usr-panel-subtitle">Personalized actions to grow your business earnings</p>
            </div>
          </div>
          <Link to="/growth-recommendations" className="small fw-semibold text-decoration-none">
            View all <i className="bi bi-arrow-right" aria-hidden="true" />
          </Link>
        </div>

        {topRecommendations.length === 0 ? (
          <section className="usr-panel">
            <EmptyState
              icon="bi-graph-up-arrow"
              title="No recommendations available yet"
              message="Personalized growth suggestions will appear here once your business profile and advisory feed are connected."
              action={
                <Link to="/growth-recommendations" className="btn usr-btn-outline btn-sm">
                  <i className="bi bi-graph-up-arrow" aria-hidden="true" />
                  <span>Explore Growth Recommendations</span>
                </Link>
              }
            />
          </section>
        ) : (
          <Row className="g-3">
            {topRecommendations.map((rec) => (
              <Col key={rec.id} xs={12} md={4}>
                <article className="usr-rec-card">
                  <div className="usr-rec-card__top">
                    <StatusBadge status={rec.priority} />
                    <span className="usr-rec-card__gain">{rec.estimatedGain}</span>
                  </div>
                  <h3 className="usr-rec-card__title">{rec.title}</h3>
                  <p className="usr-rec-card__summary">{rec.summary}</p>
                  <div className="usr-rec-card__footer">
                    <span className="usr-rec-card__cat">
                      <i className="bi bi-graph-up-arrow me-1" aria-hidden="true" />
                      {rec.category}
                    </span>
                    <Link to="/growth-recommendations" className="usr-rec-card__link">
                      View Steps <i className="bi bi-chevron-right" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </Col>
            ))}
          </Row>
        )}
      </section>
    </div>
  );
}

export default DashboardHome;
