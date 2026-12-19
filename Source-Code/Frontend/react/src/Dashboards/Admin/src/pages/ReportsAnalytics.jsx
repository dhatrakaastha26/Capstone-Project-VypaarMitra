import { useMemo, useState } from 'react';
import { Button, Col, Form, Row, Table } from 'react-bootstrap';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import BusinessRegistrationChart from '../components/charts/BusinessRegistrationChart';
import UserGrowthChart from '../components/charts/UserGrowthChart';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import { useAdminData } from '../context/AdminDataContext';
import './ReportsAnalytics.css';

/**
 * Helper to slice time-series datasets based on selected reporting timeframe.
 */
function sliceByRange(series, range) {
  if (range === '3m') return series.slice(-3);
  if (range === '1m') return series.slice(-2);
  return series;
}

/**
 * Reports & Analytics page with date range filters, multi-metric charts,
 * district breakdown table, CSV download export, and print report support.
 */
function ReportsAnalytics() {
  const {
    summary,
    userGrowthSeries,
    businessGrowthSeries,
    aiUsageTrendSeries,
    districtSummary,
    showToast,
  } = useAdminData();

  const [dateRange, setDateRange] = useState('6m');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const userData = useMemo(
    () => sliceByRange(userGrowthSeries, dateRange),
    [userGrowthSeries, dateRange]
  );
  const bizData = useMemo(
    () => sliceByRange(businessGrowthSeries, dateRange),
    [businessGrowthSeries, dateRange]
  );
  const aiData = useMemo(
    () => sliceByRange(aiUsageTrendSeries, dateRange),
    [aiUsageTrendSeries, dateRange]
  );

  const topDistrict = useMemo(() => {
    if (districtSummary.length === 0) return null;
    return [...districtSummary].sort((a, b) => b.businesses - a.businesses)[0];
  }, [districtSummary]);

  const approvalRate =
    summary.totalBusinesses > 0
      ? `${Math.round((summary.approvedBusinesses / summary.totalBusinesses) * 100)}%`
      : '0%';

  const handleExportCsv = () => {
    if (districtSummary.length === 0) {
      showToast('No report data available to export.', 'warning');
      return;
    }
    const header = ['District', 'State', 'Registered Users', 'Businesses', 'Approved', 'AI Queries'];
    const rows = districtSummary.map((row) => [
      row.district,
      row.state,
      row.users,
      row.businesses,
      row.approved,
      row.aiQueries,
    ]);
    const csvContent = [header, ...rows].map((line) => line.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `vyapaar-mitra-report-${dateRange}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Analytics report exported as CSV.');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div>
      <PageHeader
        title="Reports & Analytics"
        subtitle="Analyze user growth, business onboarding performance, and AI advisory adoption across districts."
        actions={
          <>
            <Button className="adm-btn-outline" onClick={handlePrint}>
              <i className="bi bi-printer" />
              <span>Print / PDF</span>
            </Button>
            <Button className="adm-btn-primary" onClick={handleExportCsv}>
              <i className="bi bi-download" />
              <span>Export CSV</span>
            </Button>
          </>
        }
      />

      {/* Date Filter Bar */}
      <section className="adm-panel mb-4 adm-no-print">
        <div className="adm-panel-body py-3">
          <div className="adm-report-toolbar">
            <Form.Select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              style={{ maxWidth: 190 }}
              aria-label="Select date range"
            >
              <option value="6m">Last 6 Months</option>
              <option value="3m">Last 3 Months</option>
              <option value="1m">Last 30 Days</option>
              <option value="custom">Custom Date Range</option>
            </Form.Select>

            {dateRange === 'custom' && (
              <>
                <Form.Control
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  style={{ maxWidth: 165 }}
                  aria-label="Start date"
                />
                <span className="small text-muted">to</span>
                <Form.Control
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  style={{ maxWidth: 165 }}
                  aria-label="End date"
                />
              </>
            )}

            <span className="small text-muted ms-auto">
              Active period:{' '}
              {dateRange === 'custom'
                ? startDate && endDate
                  ? `${startDate} to ${endDate}`
                  : 'Select dates'
                : dateRange.toUpperCase()}
            </span>
          </div>
        </div>
      </section>

      {/* Summary Snapshot */}
      <Row className="g-3 mb-4">
        <Col xs={12} sm={6} xl={3}>
          <StatCard
            label="Active Users"
            value={`${summary.activeUsers} / ${summary.totalUsers}`}
            icon="bi-person-check-fill"
            tone="navy"
          />
        </Col>
        <Col xs={12} sm={6} xl={3}>
          <StatCard
            label="Approval Conversion"
            value={approvalRate}
            icon="bi-patch-check-fill"
            tone="success"
          />
        </Col>
        <Col xs={12} sm={6} xl={3}>
          <StatCard
            label="Total AI Queries"
            value={summary.totalAiRequests.toLocaleString('en-IN')}
            materialIcon="smart_toy"
            tone="info"
          />
        </Col>
        <Col xs={12} sm={6} xl={3}>
          <StatCard
            label="Top Performing District"
            value={topDistrict ? topDistrict.district : '—'}
            icon="bi-geo-alt-fill"
            tone="gold"
            helper={
              topDistrict
                ? `${topDistrict.users} users · ${topDistrict.businesses} businesses`
                : 'No district data yet'
            }
          />
        </Col>
      </Row>

      {/* Charts */}
      <Row className="g-3 mb-4">
        <Col xs={12} lg={6}>
          <section className="adm-panel h-100">
            <div className="adm-panel-header">
              <div>
                <h2 className="adm-panel-title">User Growth Analytics</h2>
                <p className="adm-panel-subtitle">Registered entrepreneurs over the selected timeframe</p>
              </div>
            </div>
            <div className="adm-panel-body">
              {userData.length === 0 ? (
                <EmptyState
                  icon="bi-graph-up"
                  title="No user analytics data"
                  message="Connect the backend API to plot user growth."
                />
              ) : (
                <UserGrowthChart data={userData} />
              )}
            </div>
          </section>
        </Col>

        <Col xs={12} lg={6}>
          <section className="adm-panel h-100">
            <div className="adm-panel-header">
              <div>
                <h2 className="adm-panel-title">Business Registrations & Decisions</h2>
                <p className="adm-panel-subtitle">Registered, approved, and rejected totals</p>
              </div>
            </div>
            <div className="adm-panel-body">
              {bizData.length === 0 ? (
                <EmptyState
                  icon="bi-bar-chart"
                  title="No business analytics data"
                  message="Connect the backend API to plot registrations and verification decisions."
                />
              ) : (
                <BusinessRegistrationChart data={bizData} showRejected />
              )}
            </div>
          </section>
        </Col>
      </Row>

      <Row className="g-3 mb-4">
        <Col xs={12}>
          <section className="adm-panel">
            <div className="adm-panel-header">
              <div>
                <h2 className="adm-panel-title">AI Advisory Usage Trend</h2>
                <p className="adm-panel-subtitle">Monthly chatbot query volume versus failed requests</p>
              </div>
            </div>
            <div className="adm-panel-body">
              {aiData.length === 0 ? (
                <EmptyState
                  icon="bi-activity"
                  title="No AI usage data"
                  message="Connect the AI monitoring API to display query trends."
                />
              ) : (
                <div className="adm-usage-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={aiData} margin={{ top: 10, right: 18, left: -8, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#ffffff',
                          borderColor: '#cbd5e1',
                          borderRadius: '8px',
                          fontSize: '0.82rem',
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '0.8rem', paddingTop: '6px' }} />
                      <Line
                        type="monotone"
                        dataKey="requests"
                        name="Total AI Requests"
                        stroke="#0f1e3f"
                        strokeWidth={2.4}
                        dot={{ r: 4 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="failed"
                        name="Failed Requests"
                        stroke="#dc2626"
                        strokeWidth={2}
                        dot={{ r: 3 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </section>
        </Col>
      </Row>

      {/* District Summary Table */}
      <section className="adm-panel">
        <div className="adm-panel-header">
          <div>
            <h2 className="adm-panel-title">District-wise Performance Summary</h2>
            <p className="adm-panel-subtitle">Exportable dataset for regional review meetings</p>
          </div>
        </div>
        {districtSummary.length === 0 ? (
          <EmptyState
            icon="bi-geo-alt"
            title="No district summary records"
            message="District performance metrics will appear here once synced with the backend."
          />
        ) : (
          <div className="table-responsive">
            <Table className="adm-table" hover>
              <thead>
                <tr>
                  <th>District</th>
                  <th>State</th>
                  <th className="text-end">Registered Users</th>
                  <th className="text-end">Businesses</th>
                  <th className="text-end">Approved</th>
                  <th className="text-end">AI Queries</th>
                </tr>
              </thead>
              <tbody>
                {districtSummary.map((row) => (
                  <tr key={row.district}>
                    <td className="fw-semibold">{row.district}</td>
                    <td>{row.state}</td>
                    <td className="text-end">{row.users}</td>
                    <td className="text-end">{row.businesses}</td>
                    <td className="text-end">{row.approved}</td>
                    <td className="text-end">{row.aiQueries.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </section>
    </div>
  );
}

export default ReportsAnalytics;
