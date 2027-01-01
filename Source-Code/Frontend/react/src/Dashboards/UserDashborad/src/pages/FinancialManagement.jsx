import { useCallback, useEffect, useState } from 'react';
import { Alert, Badge, Button, Col, Form, Modal, Row, Spinner, Table } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import IncomeExpenseChart from '../components/charts/IncomeExpenseChart';
import SalesPredictionChart from '../components/charts/SalesPredictionChart';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import StatCard from '../components/common/StatCard';
import { useCustomerData } from '../context/CustomerDataContext';
import './FinancialManagement.css';

const PAYMENT_METHODS = ['Cash', 'UPI', 'Bank Transfer', 'Other'];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const RELIABILITY_META = {
  good: { label: 'Good Reliability', bg: 'success' },
  moderate: { label: 'Moderate Reliability', bg: 'primary' },
  low: { label: 'Low Reliability (Limited Data)', bg: 'warning' },
  insufficient: { label: 'Insufficient Data', bg: 'secondary' },
  unavailable: { label: 'No Sales Data', bg: 'secondary' },
};

function FinancialManagement() {
  const {
    activeBusinesses,
    selectedBusinessId,
    setSelectedBusinessId,
    fetchBusinesses,
    fetchDashboard,
    financeApi,
    getApiErrorMessage,
    showToast,
    t,
  } = useCustomerData();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [records, setRecords] = useState([]);
  const [finSummary, setFinSummary] = useState(null);
  const [monthlyData, setMonthlyData] = useState([]);
  const [forecast, setForecast] = useState(null);
  const [forecastMonths, setForecastMonths] = useState(3);
  const [salesPrediction, setSalesPrediction] = useState(null);
  const [salesPredictionLoading, setSalesPredictionLoading] = useState(false);
  const [salesPredictionError, setSalesPredictionError] = useState('');
  const [retrainingModel, setRetrainingModel] = useState(false);
  const [year, setYear] = useState(new Date().getFullYear());

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    transactionType: 'Income',
    category: 'Sales',
    amount: '',
    paymentMethod: 'Cash',
    transactionDate: new Date().toISOString().slice(0, 10),
    description: '',
  });

  const currentBusinessId = selectedBusinessId || activeBusinesses[0]?.id || '';

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const bizList = activeBusinesses.length > 0 ? activeBusinesses : await fetchBusinesses();
      const targetId = selectedBusinessId || bizList[0]?.id || '';

      const recRes = await financeApi.listRecords({ page: 1, limit: 100 });
      setRecords(recRes?.records || []);

      if (targetId) {
        const [sumRes, monRes, fcRes] = await Promise.all([
          financeApi.getSummary(targetId),
          financeApi.getMonthlyReport(targetId, year),
          financeApi.getForecast(targetId, forecastMonths),
        ]);
        setFinSummary(sumRes?.summary || null);
        setMonthlyData(
          (monRes?.monthlyData || []).map((m) => ({
            month: MONTH_NAMES[(m.month || 1) - 1] || `M${m.month}`,
            income: m.totalIncome,
            expenses: m.totalExpenses,
          }))
        );
        setForecast(fcRes || null);

        setSalesPredictionLoading(true);
        setSalesPredictionError('');
        try {
          const spRes = await financeApi.getSalesPrediction(targetId, { days: 7 });
          setSalesPrediction(spRes || null);
        } catch (spErr) {
          setSalesPrediction(null);
          setSalesPredictionError(getApiErrorMessage(spErr, 'Unable to load ML sales prediction.'));
        } finally {
          setSalesPredictionLoading(false);
        }
      } else {
        setFinSummary(null);
        setMonthlyData([]);
        setForecast(null);
        setSalesPrediction(null);
        setSalesPredictionError('');
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load financial data.'));
    } finally {
      setLoading(false);
    }
  }, [activeBusinesses, selectedBusinessId, fetchBusinesses, financeApi, year, forecastMonths, getApiErrorMessage]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openAdd = () => {
    setEditingRecord(null);
    setForm({
      transactionType: 'Income',
      category: 'Sales',
      amount: '',
      paymentMethod: 'Cash',
      transactionDate: new Date().toISOString().slice(0, 10),
      description: '',
    });
    setFormError('');
    setShowAddModal(true);
  };

  const openEdit = (rec) => {
    setEditingRecord(rec);
    setForm({
      transactionType: rec.transactionType,
      category: rec.category,
      amount: String(rec.amount),
      paymentMethod: rec.paymentMethod || 'Cash',
      transactionDate: rec.transactionDate ? rec.transactionDate.slice(0, 10) : new Date().toISOString().slice(0, 10),
      description: rec.description || '',
    });
    setFormError('');
    setShowAddModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const numAmt = Number(form.amount);
    if (!Number.isFinite(numAmt) || numAmt < 0.01) {
      setFormError('Amount must be at least ₹0.01.');
      return;
    }
    if (!form.category.trim()) {
      setFormError('Category is required.');
      return;
    }

    setSaving(true);
    setFormError('');
    try {
      if (editingRecord) {
        await financeApi.update(editingRecord.id, {
          transactionType: form.transactionType,
          category: form.category.trim(),
          amount: numAmt,
          paymentMethod: form.paymentMethod,
          transactionDate: form.transactionDate,
          description: form.description.trim() || undefined,
        });
        showToast('Transaction updated.');
      } else {
        await financeApi.add({
          businessId: currentBusinessId,
          transactionType: form.transactionType,
          category: form.category.trim(),
          amount: numAmt,
          paymentMethod: form.paymentMethod,
          transactionDate: form.transactionDate,
          description: form.description.trim() || undefined,
        });
        showToast('Transaction recorded.');
      }
      setShowAddModal(false);
      await loadData();
      fetchDashboard();
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Unable to save transaction.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await financeApi.remove(id);
      showToast('Transaction deleted.');
      await loadData();
      fetchDashboard();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to delete transaction.'), 'danger');
    }
  };

  const handleRetrainSalesModel = async () => {
    if (!currentBusinessId) return;
    setRetrainingModel(true);
    setSalesPredictionError('');
    try {
      const res = await financeApi.trainSalesPrediction(currentBusinessId, 7);
      setSalesPrediction(res || null);
      showToast(
        res?.canPredict
          ? `Sales prediction model trained (${res.modelUsed}).`
          : 'Checked sales records; more Sales days are needed to train.'
      );
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Unable to retrain sales prediction model.');
      setSalesPredictionError(msg);
      showToast(msg, 'danger');
    } finally {
      setRetrainingModel(false);
    }
  };

  return (
    <div className="usr-finance-page">
      <PageHeader
        title={t.finance.title}
        subtitle="Track actual IST income/expenses and review transparent deterministic forecasts."
        icon="bi-wallet2"
        actions={
          currentBusinessId ? (
            <Button className="usr-btn-primary" onClick={openAdd}>
              <i className="bi bi-plus-lg" />
              <span>{t.finance.addEntry}</span>
            </Button>
          ) : null
        }
      />

      {error && <Alert variant="danger">{error}</Alert>}

      {activeBusinesses.length > 0 && (
        <div className="usr-panel mb-3">
          <div className="usr-panel-body d-flex flex-wrap align-items-center gap-3">
            <div className="d-flex align-items-center gap-2">
              <Form.Label className="small fw-semibold mb-0">Business:</Form.Label>
              <Form.Select
                size="sm"
                style={{ width: 'auto' }}
                value={currentBusinessId}
                onChange={(e) => setSelectedBusinessId(e.target.value)}
              >
                {activeBusinesses.map((b) => (
                  <option key={b.id} value={b.id}>{b.businessName}</option>
                ))}
              </Form.Select>
            </div>
            <div className="d-flex align-items-center gap-2">
              <Form.Label className="small fw-semibold mb-0">Year:</Form.Label>
              <Form.Control
                type="number"
                size="sm"
                style={{ width: 96 }}
                min={2000}
                max={2100}
                value={year}
                onChange={(e) => setYear(Number(e.target.value) || new Date().getFullYear())}
              />
            </div>
            <div className="d-flex align-items-center gap-2">
              <Form.Label className="small fw-semibold mb-0">Forecast Horizon:</Form.Label>
              <Form.Select
                size="sm"
                style={{ width: 'auto' }}
                value={forecastMonths}
                onChange={(e) => setForecastMonths(Number(e.target.value))}
              >
                {[1, 2, 3, 6, 12].map((m) => (
                  <option key={m} value={m}>{m} month{m > 1 ? 's' : ''}</option>
                ))}
              </Form.Select>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
        </div>
      ) : !currentBusinessId ? (
        <section className="usr-panel">
          <EmptyState
            icon="bi-wallet2"
            title="Register a business to track finances"
            message="Financial records and forecasts operate on active registered businesses."
            action={
              <Link to="/dashboard/my-business" className="btn usr-btn-primary">
                Register Business
              </Link>
            }
          />
        </section>
      ) : (
        <>
          <Row className="g-3 mb-4">
            <Col xs={12} md={4}>
              <StatCard
                label={t.home.totalIncome}
                value={`₹${(finSummary?.totalIncome ?? 0).toLocaleString('en-IN')}`}
                icon="bi-cash-stack"
                tone="income"
              />
            </Col>
            <Col xs={12} md={4}>
              <StatCard
                label={t.home.totalExpenses}
                value={`₹${(finSummary?.totalExpenses ?? 0).toLocaleString('en-IN')}`}
                icon="bi-receipt-cutoff"
                tone="expense"
              />
            </Col>
            <Col xs={12} md={4}>
              <StatCard
                label={t.home.estimatedProfit}
                value={`₹${(finSummary?.netProfit ?? 0).toLocaleString('en-IN')}`}
                icon="bi-graph-up-arrow"
                tone={(finSummary?.netProfit ?? 0) >= 0 ? 'profit' : 'danger'}
                helper={finSummary?.status || 'Break-even'}
              />
            </Col>
          </Row>

          {/* Monthly IST Performance Chart */}
          <section className="usr-panel mb-4">
            <div className="usr-panel-header">
              <h2 className="usr-panel-title mb-0">Monthly Report ({year}, IST)</h2>
            </div>
            <div className="usr-panel-body">
              <IncomeExpenseChart data={monthlyData} />
            </div>
          </section>

          {/* Deterministic Forecast */}
          <section className="usr-panel mb-4">
            <div className="usr-panel-header">
              <div>
                <h2 className="usr-panel-title mb-0">Deterministic Financial Forecast (Estimate Only)</h2>
                <p className="usr-panel-subtitle mb-0">
                  Method: {forecast?.method || 'unavailable'} · Recorded months: {forecast?.sampleSize ?? 0}
                </p>
              </div>
              <span className="badge bg-info-subtle text-dark">Zero AI / Math Estimate</span>
            </div>
            <div className="usr-panel-body">
              {forecast?.method === 'insufficient_data' ? (
                <Alert variant="warning" className="mb-0 small">
                  <i className="bi bi-info-circle-fill me-2" />
                  <strong>Insufficient data for forecasting.</strong> At least 2 distinct recorded months are required.
                  Currently recorded: {forecast.sampleSize ?? 0} month(s). Missing months are never treated as zero.
                </Alert>
              ) : forecast?.forecast?.length > 0 ? (
                <>
                  <div className="table-responsive">
                    <Table hover size="sm" className="mb-2">
                      <thead>
                        <tr>
                          <th>Period</th>
                          <th>Est. Income (₹)</th>
                          <th>Est. Expenses (₹)</th>
                          <th>Est. Net Profit (₹)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {forecast.forecast.map((f) => (
                          <tr key={f.period}>
                            <td className="fw-semibold">{f.period}</td>
                            <td className="text-success">₹{Number(f.estimatedIncome).toLocaleString('en-IN')}</td>
                            <td className="text-danger">₹{Number(f.estimatedExpenses).toLocaleString('en-IN')}</td>
                            <td className="fw-semibold">₹{Number(f.estimatedNetProfit).toLocaleString('en-IN')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  </div>
                  <p className="text-muted small mb-1">{forecast.formula}</p>
                  {forecast.disclaimer && <p className="text-muted small fst-italic mb-0">{forecast.disclaimer}</p>}
                </>
              ) : (
                <p className="small text-muted mb-0">Forecast unavailable.</p>
              )}
            </div>
          </section>

          {/* ML Sales Prediction (Next 7 Days) */}
          <section className="usr-panel mb-4" aria-label="ML Sales Prediction">
            <div className="usr-panel-header flex-wrap gap-2">
              <div>
                <h2 className="usr-panel-title mb-0">
                  <i className="bi bi-graph-up-arrow me-2 text-primary" />
                  Sales Prediction (Next 7 Days · ML Model)
                </h2>
                <p className="usr-panel-subtitle mb-0">
                  {salesPrediction?.canPredict
                    ? `Model: ${salesPrediction.modelUsed} · Sales Days: ${salesPrediction.dataQuality?.activeSalesDays ?? 0} · ${salesPrediction.modelLoadedFromCache ? 'Loaded from Joblib cache' : 'Freshly trained & saved'}`
                    : 'Trained on daily aggregated Income transactions categorized as Sales'}
                </p>
              </div>
              <div className="d-flex align-items-center gap-2 flex-wrap">
                {salesPrediction?.reliability && (
                  <Badge
                    bg={RELIABILITY_META[salesPrediction.reliability]?.bg || 'secondary'}
                    text={salesPrediction.reliability === 'low' ? 'dark' : undefined}
                  >
                    {RELIABILITY_META[salesPrediction.reliability]?.label || salesPrediction.reliability}
                  </Badge>
                )}
                <Button
                  size="sm"
                  variant="outline-primary"
                  onClick={handleRetrainSalesModel}
                  disabled={salesPredictionLoading || retrainingModel || !currentBusinessId}
                >
                  {retrainingModel ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-1" />
                      Training…
                    </>
                  ) : (
                    <>
                      <i className="bi bi-arrow-repeat me-1" />
                      Retrain Model
                    </>
                  )}
                </Button>
              </div>
            </div>
            <div className="usr-panel-body">
              {salesPredictionLoading ? (
                <div className="text-center py-4">
                  <Spinner animation="border" size="sm" variant="primary" />
                  <span className="ms-2 small text-muted">Analyzing Sales history &amp; running ML prediction…</span>
                </div>
              ) : salesPredictionError ? (
                <Alert variant="warning" className="mb-0 small d-flex justify-content-between align-items-center flex-wrap gap-2">
                  <span>
                    <i className="bi bi-exclamation-triangle-fill me-2" />
                    {salesPredictionError}
                  </span>
                  <Button size="sm" variant="outline-warning" onClick={handleRetrainSalesModel}>
                    Retry
                  </Button>
                </Alert>
              ) : !salesPrediction ? (
                <p className="small text-muted mb-0">Sales prediction unavailable.</p>
              ) : !salesPrediction.canPredict ? (
                <div>
                  <Alert variant="warning" className="mb-3 small">
                    <i className="bi bi-info-circle-fill me-2" />
                    <strong>Insufficient historical Sales data for reliable ML prediction.</strong>{' '}
                    At least {salesPrediction.minimumDaysRequired ?? 7} distinct days of{' '}
                    <code>Income</code> transactions categorized as <code>Sales</code> are required (
                    {salesPrediction.recommendedDays ?? 14}+ days recommended for model comparison).
                    Currently recorded:{' '}
                    <strong>{salesPrediction.dataQuality?.activeSalesDays ?? 0}</strong> day(s).
                  </Alert>
                  {(salesPrediction.dataQuality?.activeSalesDays ?? 0) > 0 && (
                    <Row className="g-2 mb-2">
                      <Col xs={6} md={4}>
                        <div className="usr-ml-metric-box">
                          <span className="usr-ml-metric-label">Sales Days Recorded</span>
                          <strong className="usr-ml-metric-value">
                            {salesPrediction.dataQuality.activeSalesDays} / {salesPrediction.minimumDaysRequired ?? 7}
                          </strong>
                        </div>
                      </Col>
                      <Col xs={6} md={4}>
                        <div className="usr-ml-metric-box">
                          <span className="usr-ml-metric-label">Recorded Sales Total</span>
                          <strong className="usr-ml-metric-value">
                            ₹{Number(salesPrediction.historicalSummary?.totalSales ?? 0).toLocaleString('en-IN')}
                          </strong>
                        </div>
                      </Col>
                      <Col xs={12} md={4}>
                        <div className="usr-ml-metric-box">
                          <span className="usr-ml-metric-label">Observed Daily Avg</span>
                          <strong className="usr-ml-metric-value">
                            ₹{Number(salesPrediction.historicalSummary?.averageDailySales ?? 0).toLocaleString('en-IN')}
                          </strong>
                        </div>
                      </Col>
                    </Row>
                  )}
                  {salesPrediction.disclaimer && (
                    <p className="text-muted small fst-italic mb-0">{salesPrediction.disclaimer}</p>
                  )}
                </div>
              ) : (
                <>
                  {salesPrediction.reliability === 'low' && (
                    <Alert variant="info" className="small mb-3">
                      <i className="bi bi-exclamation-circle me-2" />
                      <strong>Limited Training Data:</strong> Only{' '}
                      {salesPrediction.dataQuality?.activeSalesDays ?? 0} distinct Sales days are available,
                      so predictions use baseline <code>LinearRegression</code> with low reliability.
                      Record at least {salesPrediction.recommendedDays ?? 14} days of Sales transactions to unlock model comparison.
                    </Alert>
                  )}

                  <Row className="g-3 mb-3">
                    <Col xs={12} md={4}>
                      <div className="usr-ml-metric-box">
                        <span className="usr-ml-metric-label">Predicted 7-Day Sales Total</span>
                        <strong className="usr-ml-metric-value text-primary">
                          ₹{Number(salesPrediction.predictedTotal7Days ?? 0).toLocaleString('en-IN')}
                        </strong>
                      </div>
                    </Col>
                    <Col xs={12} md={4}>
                      <div className="usr-ml-metric-box">
                        <span className="usr-ml-metric-label">Predicted Daily Average</span>
                        <strong className="usr-ml-metric-value text-success">
                          ₹{Number(salesPrediction.predictedAverageDailySales ?? 0).toLocaleString('en-IN')}
                        </strong>
                      </div>
                    </Col>
                    <Col xs={12} md={4}>
                      <div className="usr-ml-metric-box">
                        <span className="usr-ml-metric-label">Validation Metrics (Holdout)</span>
                        <div className="small fw-semibold">
                          MAE: ₹{Number(salesPrediction.metrics?.mae ?? 0).toLocaleString('en-IN')} · RMSE: ₹
                          {Number(salesPrediction.metrics?.rmse ?? 0).toLocaleString('en-IN')} · R²:{' '}
                          {salesPrediction.metrics?.r2 !== null && salesPrediction.metrics?.r2 !== undefined
                            ? salesPrediction.metrics.r2
                            : 'N/A'}
                        </div>
                      </div>
                    </Col>
                  </Row>

                  <div className="mb-3">
                    <SalesPredictionChart
                      historicalDailySales={salesPrediction.historicalDailySales || []}
                      predictions={salesPrediction.predictions || []}
                    />
                  </div>

                  <Row className="g-3">
                    <Col xs={12} lg={salesPrediction.modelComparison?.length > 1 ? 6 : 12}>
                      <h3 className="h6 fw-semibold mb-2">Next 7 Days Daily Sales Forecast</h3>
                      <div className="table-responsive">
                        <Table hover size="sm" className="mb-2">
                          <thead>
                            <tr>
                              <th>Date</th>
                              <th>Day</th>
                              <th className="text-end">Predicted Sales (₹)</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(salesPrediction.predictions || []).map((p) => (
                              <tr key={p.date}>
                                <td className="fw-semibold">{p.date}</td>
                                <td className="small text-muted">{p.dayOfWeek}</td>
                                <td className="text-end fw-semibold text-primary">
                                  ₹{Number(p.predictedSales).toLocaleString('en-IN')}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </Table>
                      </div>
                    </Col>

                    {salesPrediction.modelComparison?.length > 1 && (
                      <Col xs={12} lg={6}>
                        <h3 className="h6 fw-semibold mb-2">Model Comparison (Validation Split)</h3>
                        <div className="table-responsive">
                          <Table hover size="sm" className="mb-2">
                            <thead>
                              <tr>
                                <th>Model</th>
                                <th className="text-end">MAE (₹)</th>
                                <th className="text-end">RMSE (₹)</th>
                                <th className="text-end">R²</th>
                              </tr>
                            </thead>
                            <tbody>
                              {salesPrediction.modelComparison.map((m) => {
                                const isBest = m.modelName === salesPrediction.modelUsed;
                                return (
                                  <tr key={m.modelName} className={isBest ? 'table-primary' : undefined}>
                                    <td className="small fw-semibold">
                                      {m.modelName}{' '}
                                      {isBest && <Badge bg="primary" className="ms-1">Selected</Badge>}
                                    </td>
                                    <td className="text-end small">₹{Number(m.mae).toLocaleString('en-IN')}</td>
                                    <td className="text-end small">₹{Number(m.rmse).toLocaleString('en-IN')}</td>
                                    <td className="text-end small">{m.r2 ?? 'N/A'}</td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </Table>
                        </div>
                      </Col>
                    )}
                  </Row>

                  {Array.isArray(salesPrediction.limitations) && salesPrediction.limitations.length > 0 && (
                    <ul className="text-muted small ps-3 mb-2">
                      {salesPrediction.limitations.map((lim, idx) => (
                        <li key={idx}>{lim}</li>
                      ))}
                    </ul>
                  )}
                  {salesPrediction.disclaimer && (
                    <p className="text-muted small fst-italic mb-0">{salesPrediction.disclaimer}</p>
                  )}
                </>
              )}
            </div>
          </section>

          {/* Transaction History */}
          <section className="usr-panel">
            <div className="usr-panel-header">
              <h2 className="usr-panel-title mb-0">Transaction History ({records.length})</h2>
            </div>
            <div className="usr-panel-body">
              {records.length === 0 ? (
                <EmptyState
                  icon="bi-journal-text"
                  title="No transactions yet"
                  message="Click Add Entry above to record income or expenses."
                />
              ) : (
                <div className="table-responsive">
                  <Table hover className="align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Type</th>
                        <th>Category</th>
                        <th>Business</th>
                        <th>Mode</th>
                        <th className="text-end">Amount</th>
                        <th className="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {records.map((rec) => (
                        <tr key={rec.id}>
                          <td className="small">{rec.transactionDate?.slice(0, 10)}</td>
                          <td>
                            <span className={`badge ${rec.transactionType === 'Income' ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'}`}>
                              {rec.transactionType}
                            </span>
                          </td>
                          <td>{rec.category}</td>
                          <td className="small">
                            {rec.business?.businessName || '—'}{' '}
                            {rec.businessStatus === 'Inactive' && (
                              <span className="badge bg-secondary ms-1">Inactive</span>
                            )}
                          </td>
                          <td className="small">{rec.paymentMethod}</td>
                          <td className="text-end fw-semibold">₹{Number(rec.amount).toLocaleString('en-IN')}</td>
                          <td className="text-end">
                            {rec.entryType === 'Individual' && rec.businessStatus !== 'Inactive' ? (
                              <div className="d-inline-flex gap-1">
                                <Button size="sm" variant="outline-secondary" onClick={() => openEdit(rec)}>
                                  <i className="bi bi-pencil" />
                                </Button>
                                <Button size="sm" variant="outline-danger" onClick={() => handleDelete(rec.id)}>
                                  <i className="bi bi-trash" />
                                </Button>
                              </div>
                            ) : (
                              <span className="text-muted small">Locked</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </div>
          </section>
        </>
      )}

      <Modal show={showAddModal} onHide={() => setShowAddModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="h5">{editingRecord ? 'Edit Transaction' : 'Add Transaction'}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSave}>
          <Modal.Body>
            {formError && <Alert variant="danger" className="small">{formError}</Alert>}
            <Row className="g-3">
              <Col md={6}>
                <Form.Label className="small fw-semibold">Type</Form.Label>
                <Form.Select
                  value={form.transactionType}
                  onChange={(e) => setForm({ ...form, transactionType: e.target.value })}
                >
                  <option value="Income">Income</option>
                  <option value="Expense">Expense</option>
                </Form.Select>
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Amount (₹)</Form.Label>
                <Form.Control
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  required
                />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Category</Form.Label>
                <Form.Control
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  required
                />
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Payment Method</Form.Label>
                <Form.Select
                  value={form.paymentMethod}
                  onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                >
                  {PAYMENT_METHODS.map((pm) => (
                    <option key={pm} value={pm}>{pm}</option>
                  ))}
                </Form.Select>
              </Col>
              <Col md={6}>
                <Form.Label className="small fw-semibold">Date</Form.Label>
                <Form.Control
                  type="date"
                  value={form.transactionDate}
                  onChange={(e) => setForm({ ...form, transactionDate: e.target.value })}
                  required
                />
              </Col>
              <Col xs={12}>
                <Form.Label className="small fw-semibold">Description (optional)</Form.Label>
                <Form.Control
                  maxLength={300}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setShowAddModal(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" className="usr-btn-primary" disabled={saving}>
              {saving ? <Spinner animation="border" size="sm" /> : 'Save'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
}

export default FinancialManagement;
