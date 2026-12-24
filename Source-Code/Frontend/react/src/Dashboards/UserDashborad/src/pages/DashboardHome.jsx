import { useMemo, useState } from 'react';
import { Col, Row } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import IncomeExpenseChart from '../components/charts/IncomeExpenseChart';
import ChatbotLogo from '../components/common/ChatbotLogo';
import EmptyState from '../components/common/EmptyState';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import { useCustomerData } from '../context/CustomerDataContext';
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
    t,
  } = useCustomerData();

  const [chartRange, setChartRange] = useState('6m');

  const displayName = profile.fullName?.trim() || t.brand.entrepreneur;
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
            <h1 className="usr-welcome-card__title">
              {t.home.welcomePrefix} {displayName}
            </h1>
            <p className="usr-welcome-card__subtitle mb-0">
              Manage, Grow &amp; Succeed with Vyapar Mitra
              {displayLocation && (
                <span>
                  {' '}
                  · <i className="bi bi-geo-alt-fill text-danger me-1" aria-hidden="true" />
                  {displayLocation}
                </span>
              )}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Three Business Summary Cards */}
      <section className="mb-4" aria-label="Business Financial Summary">
        <Row className="g-3">
          <Col xs={12} md={4}>
            <StatCard
              label={t.home.totalIncome}
              value={`₹${summary.totalIncome.toLocaleString('en-IN')}`}
              icon="bi-cash-stack"
              tone="income"
              helper={summary.totalIncome > 0 ? t.home.incomeHelperHasData : t.home.incomeHelperEmpty}
            />
          </Col>

          <Col xs={12} md={4}>
            <StatCard
              label={t.home.totalExpenses}
              value={`₹${summary.totalExpenses.toLocaleString('en-IN')}`}
              icon="bi-receipt-cutoff"
              tone="expense"
              helper={summary.totalExpenses > 0 ? t.home.expenseHelperHasData : t.home.expenseHelperEmpty}
            />
          </Col>

          <Col xs={12} md={4}>
            <StatCard
              label={t.home.estimatedProfit}
              value={`₹${summary.estimatedProfit.toLocaleString('en-IN')}`}
              icon="bi-graph-up-arrow"
              tone={summary.estimatedProfit >= 0 ? 'profit' : 'danger'}
              helper={
                summary.totalIncome > 0
                  ? `${summary.profitMargin}% ${t.home.profitHelperMargin}`
                  : t.home.profitHelperEmpty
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
              <h2 className="usr-panel-title">{t.home.businessPerformance}</h2>
              <p className="usr-panel-subtitle">{t.home.performanceSub}</p>
            </div>
          </div>

          {monthlyPerformance.length > 0 && (
            <div className="usr-range-group" role="group" aria-label="Chart timeframe">
              <button
                type="button"
                className={`usr-range-btn ${chartRange === '3m' ? 'usr-range-btn--active' : ''}`}
                onClick={() => setChartRange('3m')}
              >
                {t.home.months3}
              </button>
              <button
                type="button"
                className={`usr-range-btn ${chartRange === '6m' ? 'usr-range-btn--active' : ''}`}
                onClick={() => setChartRange('6m')}
              >
                {t.home.months6}
              </button>
            </div>
          )}
        </div>

        <div className="usr-panel-body">
          {chartData.length === 0 ? (
            <EmptyState
              icon="bi-bar-chart-line-fill"
              title={t.home.noPerfTitle}
              message={t.home.noPerfMsg}
              action={
                <Link to="/financial-management" className="btn usr-btn-primary btn-sm">
                  <i className="bi bi-plus-circle-fill" aria-hidden="true" />
                  <span>{t.home.addFinancialEntry}</span>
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
              <ChatbotLogo size={56} />
            </span>
            <div>
              <span className="usr-ai-spotlight__eyebrow">{t.home.smartAdvisory}</span>
              <h2 className="usr-ai-spotlight__title">{t.home.aiAdvisorTitle}</h2>
              <p className="usr-ai-spotlight__desc">{t.home.aiAdvisorDesc}</p>
            </div>
          </div>

          <Link to="/ai-advisor" className="btn usr-btn-gold usr-ai-spotlight__cta">
            <i className="bi bi-chat-dots-fill" aria-hidden="true" />
            <span>{t.home.askAiBtn}</span>
          </Link>
        </div>

        <div className="usr-ai-spotlight__prompts">
          <p className="usr-ai-spotlight__prompts-label">{t.home.suggestedQuestionsLabel}</p>
          <div className="usr-ai-spotlight__chips">
            {t.aiSuggested.map((question) => (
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
      <section aria-label={t.home.recommendedTitle}>
        <div className="usr-home-section-head">
          <div className="usr-panel-heading-wrap">
            <span className="usr-panel-icon" aria-hidden="true">
              <i className="bi bi-graph-up-arrow" />
            </span>
            <div>
              <h2 className="usr-panel-title">{t.home.recommendedTitle}</h2>
              <p className="usr-panel-subtitle">{t.home.recommendedSub}</p>
            </div>
          </div>
          <Link to="/growth-recommendations" className="small fw-semibold text-decoration-none">
            {t.home.viewAll} <i className="bi bi-arrow-right" aria-hidden="true" />
          </Link>
        </div>

        {topRecommendations.length === 0 ? (
          <section className="usr-panel">
            <EmptyState
              icon="bi-graph-up-arrow"
              title={t.home.noRecTitle}
              message={t.home.noRecMsg}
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
                      {t.home.viewSteps} <i className="bi bi-chevron-right" aria-hidden="true" />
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
