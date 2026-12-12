import { Link } from 'react-router-dom';
import PageBanner from '../components/PageBanner.jsx';
import QuoteCta from '../components/QuoteCta.jsx';
import { LogoMark } from '../components/Logo.jsx';
import { usePageTitle } from '../lib/usePageTitle.js';
import { SITE } from '../lib/site.js';

const PRINCIPLES = [
  { title: 'Genuine only', text: 'Original brands with manufacturer warranty, never substitutes.' },
  { title: 'Transparent pricing', text: 'Itemised quotations with taxes shown clearly. No hidden charges.' },
  { title: 'On-time delivery', text: 'Committed dates, followed up by one person who knows your account.' },
  { title: 'Complete paperwork', text: 'Quotation, delivery challan and invoice with every order.' },
];

export default function About() {
  usePageTitle('About');
  return (
    <>
      <PageBanner crumb="About" title="Built on reliability, one delivery at a time." />

      <section className="section">
        <div className="container story">
          <div className="story__visual" aria-hidden="true">
            <LogoMark tone="dark" size={220} />
            <span className="story__caption">{SITE.legalName}</span>
          </div>
          <div className="story__text">
            <p className="eyebrow">Our story</p>
            <h2 className="section__title section__title--sm">One supplier your procurement team can count on.</h2>
            <p>
              NeelHub is a Karachi-based general order supplier and trader. We started with a simple promise: genuine
              products, fair rates and complete paperwork, delivered on the date we commit to.
            </p>
            <p>
              We supply offices, schools, hospitals, factories and government departments with everything from A4 paper
              and LED lights to furniture and fresh food, and we export fresh produce, rice, pulses and spices to the
              UAE, Saudi Arabia and Oman.
            </p>
            <Link to="/contact" className="link-underline">
              Request a company profile
            </Link>
          </div>
        </div>
      </section>

      <section className="section section--sand">
        <div className="container">
          <p className="eyebrow">What we stand for</p>
          <h2 className="section__title">Our principles</h2>
          <div className="principles">
            {PRINCIPLES.map((p) => (
              <div key={p.title} className="principle">
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container creds">
          <div>
            <p className="eyebrow">Credentials</p>
            <h2 className="section__title section__title--sm">Registered, compliant, tender-ready.</h2>
          </div>
          <dl className="creds__list">
            <div>
              <dt>Registered name</dt>
              <dd>{SITE.legalName}</dd>
            </div>
            <div>
              <dt>Company type</dt>
              <dd>Single member private limited company (SECP)</dd>
            </div>
            <div>
              <dt>Tax registration</dt>
              <dd>FBR registered, CTO-I Karachi</dd>
            </div>
            <div>
              <dt>Documents for tenders</dt>
              <dd>Registration certificates shared on request</dd>
            </div>
          </dl>
        </div>
      </section>

      <QuoteCta />
    </>
  );
}
