import { useMemo } from 'react';
import { Col, Row, Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import BusinessRegistrationChart from '../components/charts/BusinessRegistrationChart';
import CategoryDistributionChart from '../components/charts/CategoryDistributionChart';
import UserGrowthChart from '../components/charts/UserGrowthChart';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import { useAdminData } from '../context/AdminDataContext';
import './DashboardOverview.css';

/**
 * Dashboard Overview page displaying the 6 core KPIs, growth & distribution charts,
 * recent business registrations table, and recent admin activity feed.
 */
function DashboardOverview() {
  const {
    businesses,
    categories,
    activities,
    aiStats,
    userGrowthSeries,
    businessGrowthSeries,
    summary,
  } = useAdminData();

  const categoryDistribution = useMemo(() => {
    const counts = categories.map((cat) => ({
      name: cat.name,
      count: businesses.filter((b) => b.category === cat.name).length,
    }));
    return counts.filter((item) => item.count > 0);
  }, [businesses, categories]);

  const recentBusinesses = useMemo(() => {
    return [...businesses]
      .sort((a, b) => (a.registeredDate < b.registeredDate ? 1 : -1))
      .slice(0, 6);
  }, [businesses]);

  return (
    <div>
      <PageHeader
        title="Dashboard Overview"
        subtitle="Monitor platform growth, rural business verifications, and AI advisory activity."
        actions={
          <>
            <Link to="/verification" className="btn adm-btn-outline">
              <i className="bi bi-patch-check" />
              <span>Review Pending ({summary.pendingBusinesses})</span>
            </Link>
            <Link to="/reports" className="btn adm-btn-primary">
              <i className="bi bi-file-earmark-bar-graph" />
              <span>View Reports</span>
            </Link>
          </>
        }
      />

      {/* Six Required KPI Statistic Cards */}
      <Row className="g-3 mb-4">
        <Col xs={12} sm={6} xl={4} xxl={2}>
          <StatCard
            label="Total Registered Users"
            value={summary.totalUsers}
            icon="bi-people-fill"
            tone="navy"
            helper={summary.totalUsers > 0 ? `${summary.activeUsers} active` : undefined}
          />
        </Col>
        <Col xs={12} sm={6} xl={4} xxl={2}>
          <StatCard
            label="Total Registered Businesses"
            value={summary.totalBusinesses}
            icon="bi-shop"
            tone="gold"
            helper={
              summary.totalBusinesses > 0 && categories.length > 0
                ? `${categories.length} categories`
                : undefined
            }
          />
        </Col>
        <Col xs={12} sm={6} xl={4} xxl={2}>
          <StatCard
            label="Pending Business Approvals"
            value={summary.pendingBusinesses}
            icon="bi-hourglass-split"
            tone="warning"
            helper={summary.pendingBusinesses > 0 ? 'Action needed' : 'No pending items'}
          />
        </Col>
        <Col xs={12} sm={6} xl={4} xxl={2}>
          <StatCard
            label="Approved Businesses"
            value={summary.approvedBusinesses}
            icon="bi-patch-check-fill"
            tone="success"
            helper={
              summary.totalBusinesses > 0
                ? `${Math.round((summary.approvedBusinesses / summary.totalBusinesses) * 100)}% of total`
                : undefined
            }
          />
        </Col>
        <Col xs={12} sm={6} xl={4} xxl={2}>
          <StatCard
            label="Rejected Businesses"
            value={summary.rejectedBusinesses}
            icon="bi-x-circle-fill"
            tone="danger"
            helper={
              summary.rejectedBusinesses > 0 && summary.totalBusinesses > 0
                ? `${Math.round((summary.rejectedBusinesses / summary.totalBusinesses) * 100)}% of total`
                : undefined
            }
          />
        </Col>
        <Col xs={12} sm={6} xl={4} xxl={2}>
          <StatCard
            label="Total AI Advisory Requests"
            value={summary.totalAiRequests.toLocaleString('en-IN')}
            materialIcon="smart_toy"
            tone="info"
            helper={summary.totalAiRequests > 0 ? `${aiStats.successRate}% success rate` : undefined}
          />
        </Col>
      </Row>

      {/* Growth & Registration Charts */}
      <Row className="g-3 mb-4">
        <Col xs={12} lg={6}>
          <section className="adm-panel h-100">
            <div className="adm-panel-header">
              <div>
                <h2 className="adm-panel-title">User Registration Growth</h2>
                <p className="adm-panel-subtitle">Monthly cumulative entrepreneurs onboarded</p>
              </div>
            </div>
            <div className="adm-panel-body">
              {userGrowthSeries.length === 0 ? (
                <EmptyState
                  icon="bi-graph-up"
                  title="No user growth data yet"
                  message="Connect the analytics API to display user registration trends."
                />
              ) : (
                <UserGrowthChart data={userGrowthSeries} />
              )}
            </div>
          </section>
        </Col>

        <Col xs={12} lg={6}>
          <section className="adm-panel h-100">
            <div className="adm-panel-header">
              <div>
                <h2 className="adm-panel-title">Business Registration Trend</h2>
                <p className="adm-panel-subtitle">New registrations compared with verified approvals</p>
              </div>
            </div>
            <div className="adm-panel-body">
              {businessGrowthSeries.length === 0 ? (
                <EmptyState
                  icon="bi-bar-chart"
                  title="No registration trend data yet"
                  message="Connect the analytics API to compare registrations and approvals."
                />
              ) : (
                <BusinessRegistrationChart data={businessGrowthSeries} />
              )}
            </div>
          </section>
        </Col>
      </Row>

      {/* Category Distribution + Recent Registrations */}
      <Row className="g-3 mb-4">
        <Col xs={12} xl={4}>
          <section className="adm-panel h-100">
            <div className="adm-panel-header">
              <div>
                <h2 className="adm-panel-title">Business Category Distribution</h2>
                <p className="adm-panel-subtitle">Current share across active rural sectors</p>
              </div>
              <Link to="/categories" className="small fw-medium text-decoration-none">
                Manage
              </Link>
            </div>
            <div className="adm-panel-body">
              {categoryDistribution.length === 0 ? (
                <EmptyState
                  icon="bi-pie-chart"
                  title="No category distribution yet"
                  message="Add business categories and listings to view sector share."
                />
              ) : (
                <CategoryDistributionChart data={categoryDistribution} />
              )}
            </div>
          </section>
        </Col>

        <Col xs={12} xl={8}>
          <section className="adm-panel h-100">
            <div className="adm-panel-header">
              <div>
                <h2 className="adm-panel-title">Recent Business Registrations</h2>
                <p className="adm-panel-subtitle">Latest enterprises submitted to Vyapaar Mitra</p>
              </div>
              <Link to="/businesses" className="small fw-medium text-decoration-none">
                View all businesses
              </Link>
            </div>
            {recentBusinesses.length === 0 ? (
              <EmptyState
                icon="bi-shop"
                title="No business registrations yet"
                message="Submitted business applications will appear here."
              />
            ) : (
              <div className="table-responsive">
                <Table className="adm-table" hover>
                  <thead>
                    <tr>
                      <th>Business</th>
                      <th>Category</th>
                      <th>Location</th>
                      <th>Submitted</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentBusinesses.map((biz) => (
                      <tr key={biz.id}>
                        <td>
                          <div className="fw-semibold text-dark">{biz.name}</div>
                          <div className="small text-muted">{biz.ownerName}</div>
                        </td>
                        <td>{biz.category}</td>
                        <td>
                          <div>{biz.village}</div>
                          <div className="small text-muted">{biz.district}</div>
                        </td>
                        <td className="text-nowrap">{biz.registeredDate}</td>
                        <td>
                          <StatusBadge status={biz.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            )}
          </section>
        </Col>
      </Row>

      {/* Recent Admin Activities */}
      <Row className="g-3">
        <Col xs={12}>
          <section className="adm-panel">
            <div className="adm-panel-header">
              <div>
                <h2 className="adm-panel-title">Recent Admin Activities</h2>
                <p className="adm-panel-subtitle">Audit log of actions taken across the console</p>
              </div>
              <span className="small text-muted">{activities.length} recent events</span>
            </div>
            <div className="adm-panel-body">
              {activities.length === 0 ? (
                <EmptyState
                  icon="bi-clock-history"
                  title="No recent activity"
                  message="Admin actions performed in this console will be logged here."
                />
              ) : (
                <ul className="adm-activity-list">
                  {activities.slice(0, 6).map((act) => (
                    <li key={act.id} className="adm-activity-item">
                      <span className={`adm-activity-icon adm-activity-icon--${act.tone}`} aria-hidden="true">
                        <i className={`bi ${act.icon}`} />
                      </span>
                      <div className="flex-grow-1 min-w-0">
                        <p className="adm-activity-title">{act.title}</p>
                        <p className="adm-activity-detail">{act.detail}</p>
                      </div>
                      <span className="adm-activity-time">{act.time}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </Col>
      </Row>
    </div>
  );
}

export default DashboardOverview;
