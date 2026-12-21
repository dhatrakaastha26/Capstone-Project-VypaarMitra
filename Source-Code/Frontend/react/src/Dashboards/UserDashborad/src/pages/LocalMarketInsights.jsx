import { Col, Row, Table } from 'react-bootstrap';
import LocalDemandChart from '../components/charts/LocalDemandChart';
import EmptyState from '../components/common/EmptyState';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import { useCustomerData } from '../context/CustomerDataContext';
import {
  LOCAL_MARKET_TRENDS,
  LOCAL_OPPORTUNITIES,
  SEASONAL_CALENDAR,
} from '../data/customerMockData';
import './LocalMarketInsights.css';

/**
 * Local Market Insights page: hyperlocal product demand trends, nearby
 * business opportunities, and seasonal demand calendar.
 */
function LocalMarketInsights() {
  const { business } = useCustomerData();
  const locationLabel = [business.village, business.taluka, business.district]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="usr-market-page">
      <PageHeader
        title="Local Market Insights"
        subtitle={
          locationLabel
            ? `Hyperlocal demand intelligence around ${locationLabel}.`
            : 'Discover local product demand, seasonal opportunities, and nearby market trends.'
        }
        icon="bi-geo-alt-fill"
        actions={
          <span className="usr-location-chip">
            <i className="bi bi-geo-alt-fill text-danger me-1" aria-hidden="true" />
            {business.district ? `${business.district} Market` : 'Set Location in My Business'}
          </span>
        }
      />

      {/* Local Demand Chart + Top Rising Products */}
      <Row className="g-3 mb-4">
        <Col xs={12} lg={7}>
          <section className="usr-panel h-100">
            <div className="usr-panel-header">
              <div className="usr-panel-heading-wrap">
                <span className="usr-panel-icon" aria-hidden="true">
                  <i className="bi bi-bar-chart-fill" />
                </span>
                <div>
                  <h2 className="usr-panel-title">Top Demanded Categories Nearby</h2>
                  <p className="usr-panel-subtitle">Local buyer demand index</p>
                </div>
              </div>
            </div>
            <div className="usr-panel-body">
              {LOCAL_MARKET_TRENDS.length === 0 ? (
                <EmptyState
                  icon="bi-bar-chart"
                  title="No local demand data yet"
                  message="Connect the hyperlocal market feed to view category demand scores."
                />
              ) : (
                <LocalDemandChart data={LOCAL_MARKET_TRENDS} height={265} />
              )}
            </div>
          </section>
        </Col>

        <Col xs={12} lg={5}>
          <section className="usr-panel h-100">
            <div className="usr-panel-header">
              <div className="usr-panel-heading-wrap">
                <span className="usr-panel-icon" aria-hidden="true">
                  <i className="bi bi-graph-up-arrow" />
                </span>
                <div>
                  <h2 className="usr-panel-title">Demand Growth Snapshot</h2>
                  <p className="usr-panel-subtitle">Month-on-month search & enquiry rise</p>
                </div>
              </div>
            </div>
            <div className="usr-panel-body d-flex flex-column gap-3">
              {LOCAL_MARKET_TRENDS.length === 0 ? (
                <EmptyState
                  icon="bi-geo-alt"
                  title="No trend snapshot yet"
                  message="Regional product growth indicators will appear here."
                />
              ) : (
                LOCAL_MARKET_TRENDS.map((item) => (
                  <div key={item.product} className="usr-trend-row">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span className="small fw-semibold text-dark">{item.product}</span>
                      <span className="usr-trend-growth">{item.growthPct}</span>
                    </div>
                    <div className="usr-trend-bar">
                      <div className="usr-trend-bar__fill" style={{ width: `${item.demandScore}%` }} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </Col>
      </Row>

      {/* Nearby Opportunities */}
      <section className="mb-4">
        <div className="usr-panel-heading-wrap mb-3">
          <span className="usr-panel-icon" aria-hidden="true">
            <i className="bi bi-geo-alt-fill" />
          </span>
          <h2 className="usr-panel-title">Hyperlocal Business Opportunities</h2>
        </div>

        {LOCAL_OPPORTUNITIES.length === 0 ? (
          <section className="usr-panel">
            <EmptyState
              icon="bi-pin-map"
              title="No local opportunities listed yet"
              message="Set your village and district under My Business and connect the market API to see local gaps."
            />
          </section>
        ) : (
          <Row className="g-3">
            {LOCAL_OPPORTUNITIES.map((opp) => (
              <Col key={opp.id} xs={12} md={4}>
                <article className="usr-opp-card">
                  <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                    <span className="small fw-semibold text-muted">
                      <i className="bi bi-geo-alt-fill me-1 text-danger" aria-hidden="true" />
                      {opp.area}
                    </span>
                    <StatusBadge status={opp.demandTag} tone="gold" />
                  </div>
                  <h3 className="usr-opp-card__title">{opp.title}</h3>
                  <p className="usr-opp-card__insight">{opp.insight}</p>
                  <div className="usr-opp-card__hint">
                    <i className="bi bi-lightbulb-fill me-1" aria-hidden="true" />
                    {opp.actionHint}
                  </div>
                </article>
              </Col>
            ))}
          </Row>
        )}
      </section>

      {/* Seasonal Demand Calendar */}
      <section className="usr-panel">
        <div className="usr-panel-header">
          <div className="usr-panel-heading-wrap">
            <span className="usr-panel-icon" aria-hidden="true">
              <i className="bi bi-calendar-event-fill" />
            </span>
            <div>
              <h2 className="usr-panel-title">Seasonal Rural Demand Calendar</h2>
              <p className="usr-panel-subtitle">Plan inventory purchases ahead of local harvest & festive peaks</p>
            </div>
          </div>
        </div>
        {SEASONAL_CALENDAR.length === 0 ? (
          <EmptyState
            icon="bi-calendar3"
            title="No seasonal calendar loaded yet"
            message="Seasonal demand schedules for your region will appear here."
          />
        ) : (
          <div className="table-responsive">
            <Table className="usr-table" hover>
              <thead>
                <tr>
                  <th>Season Window</th>
                  <th>High-Demand Products</th>
                  <th>Expected Margin</th>
                </tr>
              </thead>
              <tbody>
                {SEASONAL_CALENDAR.map((row) => (
                  <tr key={row.season}>
                    <td className="fw-semibold text-nowrap">{row.season}</td>
                    <td>{row.focus}</td>
                    <td>
                      <StatusBadge status={row.margin} tone="success" />
                    </td>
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

export default LocalMarketInsights;
