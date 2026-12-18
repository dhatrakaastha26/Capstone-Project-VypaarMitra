import { Container } from 'react-bootstrap';
import './PageHeader.css';

/**
 * Shared sub-page hero header maintaining uniform Deep Navy & Champagne Gold branding.
 */
function PageHeader({ eyebrow, title, subtitle, children }) {
  return (
    <section className="vm-page-header">
      <Container>
        <div className="vm-page-header__inner">
          {eyebrow && (
            <span className="vm-eyebrow vm-eyebrow-dark">{eyebrow}</span>
          )}
          <h1 className="vm-page-header__title">{title}</h1>
          {subtitle && (
            <p className="vm-page-header__subtitle">{subtitle}</p>
          )}
          {children && <div className="mt-4">{children}</div>}
        </div>
      </Container>
    </section>
  );
}

export default PageHeader;
