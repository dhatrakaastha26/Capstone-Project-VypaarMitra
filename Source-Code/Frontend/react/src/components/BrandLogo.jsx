import { Link } from 'react-router-dom';
import logoMark from '../assets/images/vyapaarmitra-logo-v2.jpg';
import './BrandLogo.css';

/**
 * Single-source BrandLogo component used consistently across Navbar, Footer, and Auth pages.
 * Swap `src/assets/images/vyapaarmitra-logo-v2.jpg` (or pass `customSrc`) to replace the logo globally.
 */
function BrandLogo({ variant = 'light', size = 'md', customSrc = null, to = '/' }) {
  const src = customSrc || logoMark;

  return (
    <Link
      to={to}
      className={`vm-brand-logo vm-brand-logo--${variant} vm-brand-logo--${size}`}
      aria-label="VyapaarMitra Home"
    >
      <span className="vm-brand-logo__mark-wrap">
        <img
          src={src}
          alt="VyapaarMitra Logo"
          className="vm-brand-logo__img"
        />
      </span>
      <span className="vm-brand-logo__text">
        Vyapaar<span className="vm-brand-logo__accent">Mitra</span>
      </span>
    </Link>
  );
}

export default BrandLogo;
