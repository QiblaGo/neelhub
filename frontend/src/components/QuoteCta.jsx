import { Link } from 'react-router-dom';
import { whatsappLink } from '../lib/site.js';

export default function QuoteCta() {
  return (
    <section className="cta grid-bg">
      <div className="container cta__inner">
        <h2 className="cta__title">Have a demand list? Get your quotation within one working day.</h2>
        <div className="cta__actions">
          <Link to="/contact" className="btn btn--gold">
            Request a quote
          </Link>
          <a className="btn btn--ghost" href={whatsappLink('Assalam o Alaikum NeelHub, here is my list:')} target="_blank" rel="noreferrer">
            Send list on WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
