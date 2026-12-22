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
  const { transactions, monthlyPerformance, summary, addTransaction, deleteTransaction, t } =
    useCustomerData();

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
    return transactions.filter((tr) => {
      const matchesType = typeFilter === 'All' || tr.type === typeFilter;
      const matchesQuery =
        !q ||
        tr.title.toLowerCase().includes(q) ||
        tr.category.toLowerCase().includes(q) ||
        tr.mode.toLowerCase().includes(q);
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
        title={t.finance.title}
        subtitle={t.finance.subtitle}
        icon="bi-wallet2"
        actions={
          <Button className="usr-btn-primary" onClick={() => setShowAddModal(true)}>
            <i className="bi bi-plus-lg" aria-hidden="true" />
            <span>{t.finance.addEntry}</span>
          </Button>
        }
      />

      {/* Summary KPI Cards */}
      <Row className="g-3 mb-4">
        <Col xs={12} md={4}>
          <StatCard
            label={t.home.totalIncome}
            value={`₹${summary.totalIncome.toLocaleString('en-IN')}`}
            icon="bi-cash-stack"
            tone="income"
            helper={`${transactions.filter((tr) => tr.type === 'Income').length} ${t.finance.incomeEntries}`}
          />
        </Col>
        <Col xs={12} md={4}>
          <StatCard
            label={t.home.totalExpenses}
            value={`₹${summary.totalExpenses.toLocaleString('en-IN')}`}
            icon="bi-receipt-cutoff"
            tone="expense"
            helper={`${transactions.filter((tr) => tr.type === 'Expense').length} ${t.finance.expenseEntries}`}
          />
        </Col>
        <Col xs={12} md={4}>
          <StatCard
            label={t.home.estimatedProfit}
            value={`₹${summary.estimatedProfit.toLocaleString('en-IN')}`}
            icon="bi-graph-up-arrow"
            tone={summary.estimatedProfit >= 0 ? 'profit' : 'danger'}
            helper={`${t.finance.netMargin} ${summary.profitMargin}%`}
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
              <h2 className="usr-panel-title">{t.finance.monthlyChartTitle}</h2>
              <p className="usr-panel-subtitle">{t.finance.monthlyChartSub}</p>
            </div>
          </div>
        </div>
        <div className="usr-panel-body">
          {monthlyPerformance.length === 0 ? (
            <EmptyState
              icon="bi-bar-chart-line"
              title={t.finance.noChartTitle}
              message={t.finance.noChartMsg}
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
              <h2 className="usr-panel-title">{t.finance.historyTitle}</h2>
              <p className="usr-panel-subtitle">{t.finance.historySub}</p>
            </div>
          </div>

          <div className="usr-finance-filters">
            <div className="usr-search-input-wrap">
              <i className="bi bi-search" aria-hidden="true" />
              <Form.Control
                type="search"
                placeholder={t.finance.searchPlaceholder}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label={t.finance.searchPlaceholder}
              />
            </div>

            <Form.Select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="usr-finance-type-select"
              aria-label={t.finance.allTypes}
            >
              <option value="All">{t.finance.allTypes}</option>
              <option value="Income">{t.finance.incomeOnly}</option>
              <option value="Expense">{t.finance.expensesOnly}</option>
            </Form.Select>
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <EmptyState
            icon="bi-wallet2"
            title={t.finance.emptyTitle}
            message={t.finance.emptyMsg}
          />
        ) : (
          <div className="table-responsive">
            <Table className="usr-table" hover>
              <thead>
                <tr>
                  <th>{t.finance.colDate}</th>
                  <th>{t.finance.colDesc}</th>
                  <th>{t.finance.colCategory}</th>
                  <th>{t.finance.colMode}</th>
                  <th>{t.finance.colType}</th>
                  <th className="text-end">{t.finance.colAmount}</th>
                  <th className="text-end">{t.finance.colAction}</th>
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
          <Modal.Title className="fs-6 fw-bold">{t.finance.modalTitle}</Modal.Title>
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
                {t.finance.income}
              </button>
              <button
                type="button"
                className={`usr-type-toggle__btn ${
                  formState.type === 'Expense' ? 'usr-type-toggle__btn--expense' : ''
                }`}
                onClick={() => handleTypeSwitch('Expense')}
              >
                <i className="bi bi-arrow-up-right-circle-fill me-1" />
                {t.finance.expense}
              </button>
            </div>

            <Form.Group className="mb-3" controlId="txn-title">
              <Form.Label className="small fw-semibold">{t.finance.description}</Form.Label>
              <Form.Control
                type="text"
                required
                value={formState.title}
                onChange={(e) => setFormState((p) => ({ ...p, title: e.target.value }))}
              />
            </Form.Group>

            <Row className="g-3 mb-3">
              <Col xs={12} sm={6}>
                <Form.Group controlId="txn-amount">
                  <Form.Label className="small fw-semibold">{t.finance.amount}</Form.Label>
                  <Form.Control
                    type="number"
                    min="1"
                    required
                    value={formState.amount}
                    onChange={(e) => setFormState((p) => ({ ...p, amount: e.target.value }))}
                  />
                </Form.Group>
              </Col>
              <Col xs={12} sm={6}>
                <Form.Group controlId="txn-date">
                  <Form.Label className="small fw-semibold">{t.finance.date}</Form.Label>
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
                  <Form.Label className="small fw-semibold">{t.finance.category}</Form.Label>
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
                  <Form.Label className="small fw-semibold">{t.finance.paymentMode}</Form.Label>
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
              <Form.Label className="small fw-semibold">{t.finance.noteOptional}</Form.Label>
              <Form.Control
                type="text"
                value={formState.note}
                onChange={(e) => setFormState((p) => ({ ...p, note: e.target.value }))}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="light" className="border" onClick={() => setShowAddModal(false)}>
              {t.auth.cancel}
            </Button>
            <Button type="submit" className="usr-btn-primary">
              {t.finance.saveTransaction}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}

export default FinancialManagement;
