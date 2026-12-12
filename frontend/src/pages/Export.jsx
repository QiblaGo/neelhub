import { Link } from 'react-router-dom';
import PageBanner from '../components/PageBanner.jsx';
import QuoteCta from '../components/QuoteCta.jsx';
import { usePageTitle } from '../lib/usePageTitle.js';
import { SITE, whatsappLink } from '../lib/site.js';

const RANGE = [
  { title: 'Fresh vegetables', text: 'Onion, potato, garlic, ginger, green chilli, carrot and seasonal vegetables, graded and export-packed.' },
  { title: 'Seasonal fruits', text: 'Sindhri and Chaunsa mango in summer, kinnow in winter, dates, guava and more.' },
  { title: 'Rice', text: 'Super Kernel Basmati, 1121 Basmati (sella and steam), IRRI-6 and broken rice.' },
  { title: 'Pulses & spices', text: 'Chana, masoor and moong dal, chickpeas, red chilli, turmeric, coriander, cumin and pink Himalayan salt.' },
];

export default function Export() {
  usePageTitle('Export supply');
  return (
    <>
      <PageBanner crumb="Export" title="Export supply from Karachi to the Middle East.">
        Fresh produce, rice, pulses and spices for importers, wholesalers and distributors in the {SITE.exportMarkets.join(', ').replace(/, ([^,]*)$/, ' and $1')}.
      </PageBanner>

      <section className="section">
        <div className="container split split--top">
          <div>
            <p className="eyebrow">What we export</p>
            <h2 className="section__title section__title--sm">Graded, packed and documented for your market.</h2>
            <div className="export-range">
              {RANGE.map((r) => (
                <div key={r.title} className="export-range__item">
                  <h3>{r.title}</h3>
                  <p>{r.text}</p>
                </div>
              ))}
            </div>
            <Link to="/products?category=foods" className="link-underline">
              See the foods catalog
            </Link>
          </div>
          <aside className="supply supply--dark grid-bg">
            <p className="eyebrow eyebrow--gold">Terms we work on</p>
            <ul className="ticks ticks--light">
              <li>FOB, CFR and CIF quotations</li>
              <li>Export-grade sorting, grading and packing</li>
              <li>Reefer containers for fresh items</li>
              <li>Phytosanitary and certificate of origin arranged</li>
              <li>Private label and buyer&apos;s packing</li>
              <li>Payment by LC or as agreed in contract</li>
            </ul>
            <p className="markets">
              {SITE.exportMarkets.map((m) => (
                <span key={m}>{m}</span>
              ))}
            </p>
            <a className="btn btn--gold" href={whatsappLink('Assalam o Alaikum NeelHub, I am an importer and would like an export quotation.')} target="_blank" rel="noreferrer">
              Talk to us on WhatsApp
            </a>
          </aside>
        </div>
      </section>

      <QuoteCta />
    </>
  );
}
