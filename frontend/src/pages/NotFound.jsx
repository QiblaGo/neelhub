import { Link } from 'react-router-dom';
import { usePageTitle } from '../lib/usePageTitle.js';

export default function NotFound() {
  usePageTitle('Page not found');
  return (
    <section className="section">
      <div className="container empty empty--page">
        <h1 className="section__title">This page does not exist.</h1>
        <p>The link may be old or mistyped. Go to the catalog, or send us your list directly.</p>
        <div className="hero__actions">
          <Link to="/products" className="btn btn--dark">
            Open the catalog
          </Link>
          <Link to="/contact" className="btn btn--outline">
            Request a quote
          </Link>
        </div>
      </div>
    </section>
  );
}
