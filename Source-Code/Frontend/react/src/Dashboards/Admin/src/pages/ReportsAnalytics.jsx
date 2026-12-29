import { Alert, Table } from 'react-bootstrap';
import PageHeader from '../components/common/PageHeader';
import { useAdminData } from '../context/AdminDataContext';
import './ReportsAnalytics.css';

function ReportsAnalytics() {
  const { summary } = useAdminData();

  const rows = [
    ['Total Users', summary.totalUsers],
    ['Total Customers', summary.totalCustomers],
    ['Active Customers', summary.activeUsers],
    ['Inactive Customers', summary.inactiveUsers],
    ['Aspiring Entrepreneurs (no active business)', summary.aspiringEntrepreneurs],
    ['Total Registered Businesses', summary.totalBusinesses],
    ['Active Businesses', summary.activeBusinesses],
    ['Pending Business Verifications', summary.pendingBusinesses],
    ['Inactive Businesses', summary.inactiveBusinesses],
    ['Saved Business Ideas (separate from businesses)', summary.savedIdeas],
    ['Archived Business Ideas', summary.archivedIdeas],
    ['Total Idea Evaluations', summary.totalEvaluations],
    ['Total Market Analyses', summary.totalMarketAnalyses],
    ['Active Government Schemes', summary.totalSchemes],
    ['Total AI Conversations', summary.totalConversations],
    ['Unread Notifications', summary.unreadNotifications],
  ];

  return (
    <div>
      <PageHeader
        title="Reports & Analytics"
        subtitle="Real database-wide summary metrics directly from Neon PostgreSQL."
      />

      <section className="adm-panel mb-3">
        <div className="adm-panel-body">
          <Table hover className="mb-0">
            <thead>
              <tr>
                <th>Metric</th>
                <th className="text-end">Database Count</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, val]) => (
                <tr key={label}>
                  <td>{label}</td>
                  <td className="text-end fw-semibold">{val}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </section>

      <Alert variant="secondary" className="small mb-0">
        Time-series growth charts are intentionally hidden until a dedicated historical analytics endpoint is added — no mock trend data is shown.
      </Alert>
    </div>
  );
}

export default ReportsAnalytics;
