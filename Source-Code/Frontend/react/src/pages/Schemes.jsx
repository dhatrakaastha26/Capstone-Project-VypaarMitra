import { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Col,
  Container,
  Form,
  InputGroup,
  Nav,
  Row,
  Spinner,
} from 'react-bootstrap';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import SchemeCard from '../components/SchemeCard';
import SchemeModal from '../components/SchemeModal';
import {
  BUSINESS_STAGE_KEYS,
  CATEGORY_LABELS,
  SCHEME_CATEGORY_KEYS,
  STAGE_LABELS,
  getLocalizedSchemes,
} from '../data/schemesData';
import { useLanguage } from '../hooks/usePortalContext';
import './Schemes.css';

/**
 * Schemes Explorer Page — fully localized search, category pills, business stage filter,
 * loading/empty states, and eligibility modal.
 */
function Schemes() {
  const { language, t } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategoryKey = searchParams.get('category');

  const [selectedCategoryKey, setSelectedCategoryKey] = useState(
    SCHEME_CATEGORY_KEYS.includes(initialCategoryKey) ? initialCategoryKey : 'all'
  );
  const [selectedStageKey, setSelectedStageKey] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSchemeId, setSelectedSchemeId] = useState(null);

  const catLabels = CATEGORY_LABELS[language] || CATEGORY_LABELS.en;
  const stageLabels = STAGE_LABELS[language] || STAGE_LABELS.en;
  const localizedSchemes = useMemo(() => getLocalizedSchemes(language), [language]);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 260);
    return () => clearTimeout(timer);
  }, []);

  const handleCategoryChange = (categoryKey) => {
    setSelectedCategoryKey(categoryKey);
    if (categoryKey === 'all') {
      searchParams.delete('category');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ category: categoryKey }, { replace: true });
    }
  };

  const resetFilters = () => {
    setSelectedCategoryKey('all');
    setSelectedStageKey('all');
    setSearchQuery('');
    setSortBy('featured');
    setSearchParams({}, { replace: true });
  };

  const filteredSchemes = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = localizedSchemes.filter((scheme) => {
      const matchesCategory =
        selectedCategoryKey === 'all' || scheme.categoryKey === selectedCategoryKey;
      const matchesStage =
        selectedStageKey === 'all' || scheme.stageKey === selectedStageKey;
      const matchesQuery =
        !query ||
        scheme.title.toLowerCase().includes(query) ||
        scheme.summary.toLowerCase().includes(query) ||
        scheme.ministry.toLowerCase().includes(query);

      return matchesCategory && matchesStage && matchesQuery;
    });

    if (sortBy === 'alphabetical') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }

    if (sortBy === 'turnaround') {
      return [...list].sort(
        (a, b) => a.turnaroundDaysNumeric - b.turnaroundDaysNumeric
      );
    }

    return [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [localizedSchemes, selectedCategoryKey, selectedStageKey, searchQuery, sortBy]);

  const activeModalScheme = useMemo(
    () => localizedSchemes.find((s) => s.id === selectedSchemeId) || null,
    [localizedSchemes, selectedSchemeId]
  );

  return (
    <div className="vm-schemes">
      <PageHeader
        eyebrow={t.schemes.eyebrow}
        title={t.schemes.title}
        subtitle={t.schemes.subtitle}
      />

      {/* ================= FILTER & SEARCH TOOLBAR ================= */}
      <section className="vm-section-sm vm-section-light">
        <Container>
          <div className="vm-schemes__toolbar p-3 p-md-4">
            <Row className="g-3 align-items-center">
              <Col lg={5}>
                <InputGroup className="vm-schemes__search-group">
                  <InputGroup.Text className="vm-schemes__search-icon">
                    <i className="bi bi-search"></i>
                  </InputGroup.Text>
                  <Form.Control
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.schemes.searchPlaceholder}
                    aria-label={t.schemes.searchAria}
                  />
                </InputGroup>
              </Col>

              <Col sm={6} lg={4}>
                <Form.Select
                  value={selectedStageKey}
                  onChange={(e) => setSelectedStageKey(e.target.value)}
                  aria-label={t.schemes.stageAria}
                >
                  {BUSINESS_STAGE_KEYS.map((key) => (
                    <option key={key} value={key}>
                      {t.schemes.stagePrefix} {stageLabels[key]}
                    </option>
                  ))}
                </Form.Select>
              </Col>

              <Col sm={6} lg={3}>
                <Form.Select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label={t.schemes.sortAria}
                >
                  <option value="featured">{t.schemes.sortFeatured}</option>
                  <option value="alphabetical">{t.schemes.sortAlphabetical}</option>
                  <option value="turnaround">{t.schemes.sortTurnaround}</option>
                </Form.Select>
              </Col>
            </Row>

            {/* Category Filter Pills */}
            <Nav
              variant="pills"
              className="vm-schemes__category-nav flex-wrap gap-2 mt-3 pt-3"
            >
              {SCHEME_CATEGORY_KEYS.map((catKey) => (
                <Nav.Item key={catKey}>
                  <Nav.Link
                    active={selectedCategoryKey === catKey}
                    onClick={() => handleCategoryChange(catKey)}
                    className="vm-schemes__category-pill"
                  >
                    {catLabels[catKey]}
                  </Nav.Link>
                </Nav.Item>
              ))}
            </Nav>
          </div>

          {/* ================= RESULTS STATUS BAR ================= */}
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-4 mb-3">
            <p className="vm-schemes__count mb-0">
              {t.schemes.showingPrefix} <strong>{filteredSchemes.length}</strong>{' '}
              {t.schemes.showingOf} <strong>{localizedSchemes.length}</strong>{' '}
              {t.schemes.showingSuffix}
            </p>
            {(selectedCategoryKey !== 'all' ||
              selectedStageKey !== 'all' ||
              searchQuery.trim() !== '') && (
              <Button
                type="button"
                variant="link"
                onClick={resetFilters}
                className="vm-schemes__reset-link p-0"
              >
                <i className="bi bi-arrow-counterclockwise me-1"></i>
                {t.schemes.resetFilters}
              </Button>
            )}
          </div>

          {/* ================= LOADING / EMPTY / RESULTS GRID ================= */}
          {isLoading ? (
            <div className="vm-schemes__state-box text-center py-5">
              <Spinner animation="border" role="status" className="vm-schemes__spinner" />
              <p className="mt-3 mb-0 fw-semibold">{t.schemes.loadingText}</p>
            </div>
          ) : filteredSchemes.length === 0 ? (
            <div className="vm-schemes__state-box text-center py-5 px-3">
              <div className="vm-schemes__empty-icon mb-3">
                <i className="bi bi-folder-x"></i>
              </div>
              <h3 className="h5 mb-2">{t.schemes.emptyTitle}</h3>
              <p className="text-muted mb-4">{t.schemes.emptyDesc}</p>
              <Button
                type="button"
                onClick={resetFilters}
                className="btn-vm-primary"
              >
                {t.schemes.emptyBtn}
              </Button>
            </div>
          ) : (
            <Row className="g-4">
              {filteredSchemes.map((scheme) => (
                <Col key={scheme.id} lg={4} md={6}>
                  <SchemeCard
                    scheme={scheme}
                    onSelect={(item) => setSelectedSchemeId(item.id)}
                  />
                </Col>
              ))}
            </Row>
          )}
        </Container>
      </section>

      <SchemeModal
        scheme={activeModalScheme}
        show={Boolean(activeModalScheme)}
        onHide={() => setSelectedSchemeId(null)}
      />
    </div>
  );
}

export default Schemes;
