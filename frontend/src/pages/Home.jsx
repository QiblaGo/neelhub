import { Link } from 'react-router-dom';
import { usePageTitle } from '../lib/usePageTitle.js';
import { useCategories } from '../lib/useCatalog.js';
import QuoteCta from '../components/QuoteCta.jsx';

const HERO_TILES = [
  { img: '/uploads/products/NH-1001.jpg', label: 'Stationery', to: '/products?category=stationery' },
  { img: '/uploads/products/NH-1006.jpg', label: 'Electrical', to: '/products?category=electrical' },
  { img: '/uploads/products/NH-1008.jpg', label: 'IT & Computers', to: '/products?category=it' },
  { img: '/uploads/products/NH-V03.jpg', label: 'Foods & Vegetables', to: '/products?category=foods' },
];

const STEPS = [
  { title: 'Share your requirement', text: 'A demand list, PO or tender BOQ, or simply a photo of your list on WhatsApp.' },
  { title: 'Receive a formal quotation', text: 'Itemised rates, brands and delivery terms on our letterhead.' },
  { title: 'Confirm your order', text: 'Approve the quotation or issue a PO. For export, a contract or LC.' },
  { title: 'Delivered, documented', text: 'To your door or port on the agreed date, with challan and invoice.' },
];

const SECTORS = [
  'Government departments',
  'Schools & universities',
  'Hospitals',
  'Banks & corporate offices',
  'Factories',
  'Hotels & restaurants',
  'Caterers',
  'Importers & distributors',
];

export default function Home() {
  usePageTitle('');
  const categories = useCategories();

  return (
    <>
      <section className="hero grid-bg">
        <div className="container hero__inner">
          <div className="hero__copy">
            <p className="hero__kicker">Karachi, Pakistan</p>
            <h1 className="hero__title">Everything your office runs on. Supplied with care.</h1>
            <p className="hero__lead">
              One registered supplier for stationery, electrical, IT, cleaning, furniture, safety items and food supplies, for
              corporate offices, institutions and government departments. Export to the UAE, Saudi Arabia and Oman.
            </p>
            <div className="hero__actions">
              <Link to="/contact" className="btn btn--gold">
                Request a quote
              </Link>
              <Link to="/products" className="btn btn--ghost">
                Explore catalog
              </Link>
            </div>
          </div>
          <div className="hero__tiles">
            {HERO_TILES.map((t, i) => (
              <Link key={t.label} to={t.to} className={`tile ${i % 2 ? 'tile--low' : ''}`}>
                <img src={t.img} alt="" width="800" height="493" />
                <span className="tile__label">{t.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="facts">
        <div className="container facts__grid">
          <div className="fact">
            <strong>{categories.length} categories</strong>
            <span>Office, institutional and food supply</span>
          </div>
          <div className="fact">
            <strong>1 working day</strong>
            <span>To reply with your quotation</span>
          </div>
          <div className="fact">
            <strong>FBR &amp; SECP</strong>
            <span>Registered private limited company</span>
          </div>
          <div className="fact">
            <strong>UAE · KSA · Oman</strong>
            <span>Export markets</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section__head">
            <div>
              <p className="eyebrow">Our range</p>
              <h2 className="section__title">
                {categories.length} categories.
                <br />
                One dependable partner.
              </h2>
            </div>
            <Link to="/products" className="link-underline">
              View full catalog
            </Link>
          </div>
          <div className="range">
            {categories.map((c) => (
              <Link key={c.slug} to={`/products?category=${c.slug}`} className="range__item">
                <h3>{c.name}</h3>
                <p>{c.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--sand">
        <div className="container split">
          <div className="supply">
            <p className="eyebrow">Corporate &amp; institutional</p>
            <h2 className="section__title section__title--sm">Scheduled supply for offices and kitchens.</h2>
            <ul className="ticks">
              <li>Daily, weekly or monthly scheduled delivery</li>
              <li>Fixed-rate contracts and bulk pricing</li>
              <li>Monthly invoicing with tax paperwork</li>
              <li>Same grade and size, every delivery</li>
              <li>Tender and vendor-list ready</li>
            </ul>
          </div>
          <div className="supply supply--dark grid-bg">
            <p className="eyebrow eyebrow--gold">Export supply</p>
            <h2 className="section__title section__title--sm">Fresh produce, rice, pulses and spices for the Middle East.</h2>
            <ul className="ticks ticks--light">
              <li>Export-grade sorting, grading and packing</li>
              <li>FOB, CFR and CIF quotations</li>
              <li>Phytosanitary and origin documents arranged</li>
              <li>Private label and buyer&apos;s packing</li>
            </ul>
            <Link to="/export" className="btn btn--outline-gold">
              Export details
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container process">
          <div className="process__intro">
            <p className="eyebrow">How ordering works</p>
            <h2 className="section__title">Ordering, made effortless.</h2>
            <p className="muted">
              From a WhatsApp photo of your list to a delivered order with complete paperwork, handled by one person who knows
              your account.
            </p>
          </div>
          <ol className="steps">
            {STEPS.map((s, i) => (
              <li key={s.title} className="step">
                <span className="step__num">{['I', 'II', 'III', 'IV'][i]}.</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section--tight section--line">
        <div className="container sectors">
          <h2 className="sectors__title">Who we supply</h2>
          <ul className="sectors__list">
            {SECTORS.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      </section>

      <QuoteCta />
    </>
  );
}
