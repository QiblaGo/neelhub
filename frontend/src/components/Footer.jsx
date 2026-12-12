import { Link } from 'react-router-dom';
import { Logo } from './Logo.jsx';
import { SITE, whatsappLink } from '../lib/site.js';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__grid">
        <div className="site-footer__brand">
          <Logo tone="dark" sub={false} />
          <p className="site-footer__legal">{SITE.legalName}</p>
          <p>{SITE.tagline}. Corporate, institutional and export supply from Karachi.</p>
        </div>
        <div>
          <h3 className="site-footer__title">Visit</h3>
          <p>
            Shop No. 1, Near Surmawala Mega Outlet
            <br />
            Kala Board, Malir, Karachi
          </p>
          <p>{SITE.hours}</p>
        </div>
        <div>
          <h3 className="site-footer__title">Contact</h3>
          <p>
            <a href={SITE.phoneHref}>{SITE.phone}</a>
            <br />
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            <br />
            <a href={whatsappLink()} target="_blank" rel="noreferrer">
              WhatsApp
            </a>
          </p>
        </div>
        <div>
          <h3 className="site-footer__title">Pages</h3>
          <p className="site-footer__links">
            <Link to="/products">Products</Link>
            <Link to="/export">Export</Link>
            <Link to="/about">About</Link>
            <Link to="/contact">Request a quote</Link>
          </p>
        </div>
      </div>
      <div className="container site-footer__bottom">
        <span>© {new Date().getFullYear()} {SITE.legalName}. All rights reserved.</span>
        <span>Karachi, Pakistan</span>
      </div>
    </footer>
  );
}
