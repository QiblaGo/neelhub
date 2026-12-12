import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Logo } from './Logo.jsx';
import { useQuoteList } from '../lib/quoteList.jsx';

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/products', label: 'Products' },
  { to: '/export', label: 'Export' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Header() {
  const { items } = useQuoteList();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link to="/" className="site-header__brand" aria-label="NeelHub home">
          <Logo tone="dark" />
        </Link>

        <nav className={`site-nav ${open ? 'is-open' : ''}`} aria-label="Main">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className="site-nav__link">
              {n.label}
            </NavLink>
          ))}
          <Link to="/contact" className="btn btn--gold site-nav__mobile-cta">
            Request a quote
          </Link>
        </nav>

        <div className="site-header__actions">
          <Link to="/contact" className="btn btn--outline-gold btn--sm site-header__cta">
            {items.length ? `Quote list · ${items.length}` : 'Request a quote'}
          </Link>
          <button
            type="button"
            className={`burger ${open ? 'is-open' : ''}`}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}
