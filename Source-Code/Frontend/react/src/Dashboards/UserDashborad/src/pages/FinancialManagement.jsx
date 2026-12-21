import { useMemo, useState } from 'react';
import { Button, Col, Form, Modal, Row, Table } from 'react-bootstrap';
import IncomeExpenseChart from '../components/charts/IncomeExpenseChart';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import { useCustomerData } from '../context/CustomerDataContext';
import './FinancialManagement.css';

const TXN_CATEGORIES = {
  Income: ['Product Sales', 'Retail Counter', 'Wholesale Order', 'Service Income', 'Other Income'],
  Expense: ['Inventory Purchase', 'Transport & Logistics', 'Utilities & Rent', 'Staff Wages', 'Equipment & Repairs'],
};

/**
 * Financial Management page: Income (Green), Expenses (Red), Profit (Green),
 * trend chart, Add Transaction modal, and searchable transaction history.
 */
function FinancialManagement() {
  const { transactions, monthlyPerformance, summary, addTransaction, deleteTransaction } = useCustomerData();

  const [typeFilter, setTypeFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const [formState, setFormState] = useState(() => ({
    type: 'Income',
    title: '',
    category: TXN_CATEGORIES.Income[0],
    amount: '',
    mode: 'UPI',
    date: new Date().toISOString().slice(0, 10),
    note: '',
  }));

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((t) => {
      const matchesType = typeFilter === 'All' || t.type === typeFilter;
      const matchesQuery =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.mode.toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [transactions, typeFilter, searchQuery]);

  const handleTypeSwitch = (nextType) => {
    setFormState((prev) => ({
      ...prev,
      type: nextType,
      category: TXN_CATEGORIES[nextType][0],
    }));
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!formState.title.trim() || Number(formState.amount) <= 0) return;
    addTransaction(formState);
    setShowAddModal(false);
    setFormState({
      type: 'Income',
      title: '',
      category: TXN_CATEGORIES.Income[0],
      amount: '',
      mode: 'UPI',
      date: new Date().toISOString().slice(0, 10),
      note: '',
    });
  };

  return (
    <div className="usr-finance-page">
      <PageHeader
        title="Financial Management"
        subtitle="Track daily business income, expenses, estimated profit, and cash/UPI entries."
        icon="bi-wallet2"
        actions={
          <Button className="usr-btn-primary" onClick={() => setShowAddModal(true)}>
            <i className="bi bi-plus-lg" aria-hidden="true" />
            <span>Add Entry</span>
          </Button>
        }
      />

      {/* Summary KPI Cards */}
      <Row className="g-3 mb-4">
        <Col xs={12} md={4}>
          <StatCard
            label="Total Income"
            value={`₹${summary.totalIncome.toLocaleString('en-IN')}`}
            icon="bi-cash-stack"
            tone="income"
            helper={`${transactions.filter((t) => t.type === 'Income').length} income entries`}
          />
        </Col>
        <Col xs={12} md={4}>
          <StatCard
            label="Total Expenses"
            value={`₹${summary.totalExpenses.toLocaleString('en-IN')}`}
            icon="bi-receipt-cutoff"
            tone="expense"
            helper={`${transactions.filter((t) => t.type === 'Expense').length} expense entries`}
          />
        </Col>
        <Col xs={12} md={4}>
          <StatCard
            label="Estimated Profit"
            value={`₹${summary.estimatedProfit.toLocaleString('en-IN')}`}
            icon="bi-graph-up-arrow"
            tone={summary.estimatedProfit >= 0 ? 'profit' : 'danger'}
            helper={`Net Profit Margin: ${summary.profitMargin}%`}
          />
        </Col>
      </Row>

      {/* Monthly Chart */}
      <section className="usr-panel mb-4">
        <div className="usr-panel-header">
          <div className="usr-panel-heading-wrap">
            <span className="usr-panel-icon" aria-hidden="true">
              <i className="bi bi-bar-chart-line-fill" />
            </span>
            <div>
              <h2 className="usr-panel-title">Monthly Income vs Expenses</h2>
              <p className="usr-panel-subtitle">Cashflow overview in INR (₹)</p>
            </div>
          </div>
        </div>
        <div className="usr-panel-body">
          {monthlyPerformance.length === 0 ? (
            <EmptyState
              icon="bi-bar-chart-line"
              title="No monthly chart data yet"
              message="Add your first income or expense entry to visualize your business cashflow."
            />
          ) : (
            <IncomeExpenseChart data={monthlyPerformance} height={265} />
          )}
        </div>
      </section>

      {/* Transaction History Table */}
      <section className="usr-panel">
        <div className="usr-panel-header">
          <div className="usr-panel-heading-wrap">
            <span className="usr-panel-icon" aria-hidden="true">
              <i className="bi bi-receipt" />
            </span>
            <div>
              <h2 className="usr-panel-title">Transaction History</h2>
              <p className="usr-panel-subtitle">Recorded cash, UPI, and bank entries</p>
            </div>
          </div>

          <div className="usr-finance-filters">
            <div className="usr-search-input-wrap">
              <i className="bi bi-search" aria-hidden="true" />
              <Form.Control
                type="search"
                placeholder="Search transactions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search transactions"
              />
            </div>

            <Form.Select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="usr-finance-type-select"
              aria-label="Filter by transaction type"
            >
              <option value="All">All Types</option>
              <option value="Income">Income Only</option>
              <option value="Expense">Expenses Only</option>
            </Form.Select>
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <EmptyState
            icon="bi-wallet2"
            title="No transactions recorded yet"
            message="Click 'Add Entry' to record your business income or expenses."
            action={
              <Button className="usr-btn-primary btn-sm" onClick={() => setShowAddModal(true)}>
                <i className="bi bi-plus-lg" aria-hidden="true" />
                <span>Add Entry</span>
              </Button>
            }
          />
        ) : (
          <div className="table-responsive">
            <Table className="usr-table" hover>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Mode</th>
                  <th>Type</th>
                  <th className="text-end">Amount</th>
                  <th className="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((txn) => (
                  <tr key={txn.id}>
                    <td className="text-nowrap">{txn.date}</td>
                    <td>
                      <div className="fw-semibold text-dark">{txn.title}</div>
                      {txn.note && <div className="small text-muted">{txn.note}</div>}
                    </td>
                    <td>{txn.category}</td>
                    <td>
                      <span className="usr-mode-pill">{txn.mode}</span>
                    </td>
                    <td>
                      <StatusBadge status={txn.type} />
                    </td>
                    <td
                      className={`text-end fw-bold text-nowrap ${
                        txn.type === 'Income' ? 'usr-amt-income' : 'usr-amt-expense'
                      }`}
                    >
                      {txn.type === 'Income' ? '+' : '-'}₹{Number(txn.amount).toLocaleString('en-IN')}
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="usr-txn-del-btn"
                        title="Remove entry"
                        aria-label={`Remove ${txn.title}`}
                        onClick={() => deleteTransaction(txn.id)}
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}
      </section>

      {/* Add Transaction Modal */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="fs-6 fw-bold">Record Income or Expense</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleAddSubmit}>
          <Modal.Body>
            <div className="usr-type-toggle mb-3">
              <button
                type="button"
                className={`usr-type-toggle__btn ${
                  formState.type === 'Income' ? 'usr-type-toggle__btn--income' : ''
                }`}
                onClick={() => handleTypeSwitch('Income')}
              >
                <i className="bi bi-arrow-down-left-circle-fill me-1" />
                Income
              </button>
              <button
                type="button"
                className={`usr-type-toggle__btn ${
                  formState.type === 'Expense' ? 'usr-type-toggle__btn--expense' : ''
                }`}
                onClick={() => handleTypeSwitch('Expense')}
              >
                <i className="bi bi-arrow-up-right-circle-fill me-1" />
                Expense
              </button>
            </div>

            <Form.Group className="mb-3" controlId="txn-title">
              <Form.Label className="small fw-semibold">Description</Form.Label>
              <Form.Control
                type="text"
                required
                placeholder="Enter transaction description"
                value={formState.title}
                onChange={(e) => setFormState((p) => ({ ...p, title: e.target.value }))}
              />
            </Form.Group>

            <Row className="g-3 mb-3">
              <Col xs={12} sm={6}>
                <Form.Group controlId="txn-amount">
                  <Form.Label className="small fw-semibold">Amount (₹)</Form.Label>
                  <Form.Control
                    type="number"
                    min="1"
                    required
                    placeholder="Enter amount"
                    value={formState.amount}
                    onChange={(e) => setFormState((p) => ({ ...p, amount: e.target.value }))}
                  />
                </Form.Group>
              </Col>
              <Col xs={12} sm={6}>
                <Form.Group controlId="txn-date">
                  <Form.Label className="small fw-semibold">Date</Form.Label>
                  <Form.Control
                    type="date"
                    required
                    value={formState.date}
                    onChange={(e) => setFormState((p) => ({ ...p, date: e.target.value }))}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row className="g-3 mb-3">
              <Col xs={12} sm={6}>
                <Form.Group controlId="txn-category">
                  <Form.Label className="small fw-semibold">Category</Form.Label>
                  <Form.Select
                    value={formState.category}
                    onChange={(e) => setFormState((p) => ({ ...p, category: e.target.value }))}
                  >
                    {TXN_CATEGORIES[formState.type].map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col xs={12} sm={6}>
                <Form.Group controlId="txn-mode">
                  <Form.Label className="small fw-semibold">Payment Mode</Form.Label>
                  <Form.Select
                    value={formState.mode}
                    onChange={(e) => setFormState((p) => ({ ...p, mode: e.target.value }))}
                  >
                    <option value="UPI">UPI</option>
                    <option value="Cash">Cash</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Form.Group controlId="txn-note">
              <Form.Label className="small fw-semibold">Note (Optional)</Form.Label>
              <Form.Control
                type="text"
                placeholder="Supplier or customer reference"
                value={formState.note}
                onChange={(e) => setFormState((p) => ({ ...p, note: e.target.value }))}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="light" className="border" onClick={() => setShowAddModal(false)}>
              Cancel
            </Button>
            <Button type="submit" className="usr-btn-primary">
              Save Transaction
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}

export default FinancialManagement;
