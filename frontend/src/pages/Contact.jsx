import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import PageBanner from '../components/PageBanner.jsx';
import { api } from '../lib/api.js';
import { useCategories } from '../lib/useCatalog.js';
import { usePageTitle } from '../lib/usePageTitle.js';
import { useQuoteList } from '../lib/quoteList.jsx';
import { SITE, whatsappLink } from '../lib/site.js';

const ORDER_TYPES = ['One-time purchase', 'Monthly / recurring supply', 'Tender / BOQ', 'Export order'];
const MAX_FILES = 5;
const MAX_SIZE = 10 * 1024 * 1024;
const ACCEPT = '.pdf,.jpg,.jpeg,.png,.webp,.heic,.csv,.xls,.xlsx,.doc,.docx';

const EMPTY = { name: '', organisation: '', phone: '', email: '', category: 'mixed', orderType: ORDER_TYPES[0], items: '', website: '' };

function fmtSize(bytes) {
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default function Contact() {
  usePageTitle('Request a quotation');
  const categories = useCategories();
  const list = useQuoteList();
  const location = useLocation();
  const [form, setForm] = useState(EMPTY);
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: 'idle', message: '' });
  const [done, setDone] = useState(null);
  const fileInput = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (location.hash === '#list') listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [location.hash]);

  const set = (key) => (e) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const addFiles = (incoming) => {
    const next = [...files];
    const problems = [];
    for (const f of incoming) {
      if (next.length >= MAX_FILES) {
        problems.push(`Only ${MAX_FILES} files can be attached.`);
        break;
      }
      if (f.size > MAX_SIZE) {
        problems.push(`${f.name} is larger than 10 MB.`);
        continue;
      }
      if (!next.some((x) => x.name === f.name && x.size === f.size)) next.push(f);
    }
    setFiles(next);
    setErrors((er) => ({ ...er, files: problems[0], items: undefined }));
  };

  async function onSubmit(e) {
    e.preventDefault();
    const local = {};
    if (form.name.trim().length < 2) local.name = 'Please enter your name.';
    const digits = form.phone.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) local.phone = 'Please enter a valid mobile number, e.g. 0300-1234567.';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email)) local.email = 'Please enter a valid email.';
    if (!form.items.trim() && !list.items.length && !files.length) local.items = 'List the items you need, or attach your list.';
    if (Object.keys(local).length) {
      setErrors(local);
      setStatus({ state: 'error', message: 'Please fix the highlighted fields.' });
      return;
    }

    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => data.append(k, v));
    data.append('cartItems', JSON.stringify(list.items.map(({ code, name, qty }) => ({ code, name, qty }))));
    files.forEach((f) => data.append('files', f));

    setStatus({ state: 'sending', message: '' });
    try {
      const res = await api.submitQuote(data);
      setDone(res);
      list.clear();
      setForm(EMPTY);
      setFiles([]);
      setStatus({ state: 'idle', message: '' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrors(err.fields || {});
      setStatus({ state: 'error', message: err.message });
    }
  }

  return (
    <>
      <PageBanner crumb="Contact" title="Request a quotation">
        Share your requirement and our team will respond within one working day.
      </PageBanner>

      <section className="section">
        <div className="container contact">
          <div className="contact__main">
            {done ? (
              <div className="success" role="status">
                <p className="eyebrow">Request received</p>
                <h2 className="section__title section__title--sm">Thank you. Your reference is {done.ref}.</h2>
                <p>
                  We will send your quotation within one working day. Keep this reference number; mention it when you
                  call or message us.
                </p>
                <div className="success__actions">
                  {done.whatsappUrl && (
                    <a className="btn btn--gold" href={done.whatsappUrl} target="_blank" rel="noreferrer">
                      Also send on WhatsApp
                    </a>
                  )}
                  <button type="button" className="btn btn--outline" onClick={() => setDone(null)}>
                    Send another request
                  </button>
                </div>
              </div>
            ) : (
              <form className="form" onSubmit={onSubmit} noValidate>
                <div className="form__grid">
                  <Field label="Full name" error={errors.name} required>
                    <input value={form.name} onChange={set('name')} placeholder="e.g. Ahmed Khan" autoComplete="name" required />
                  </Field>
                  <Field label="Organisation" error={errors.organisation}>
                    <input value={form.organisation} onChange={set('organisation')} placeholder="Company, school or department" autoComplete="organization" />
                  </Field>
                  <Field label="Mobile / WhatsApp" error={errors.phone} required>
                    <input value={form.phone} onChange={set('phone')} placeholder="03XX-XXXXXXX" inputMode="tel" autoComplete="tel" required />
                  </Field>
                  <Field label="Email" error={errors.email}>
                    <input type="email" value={form.email} onChange={set('email')} placeholder="you@company.pk" autoComplete="email" />
                  </Field>
                  <Field label="Category">
                    <select value={form.category} onChange={set('category')}>
                      <option value="mixed">Mixed / multiple</option>
                      {categories.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Order type">
                    <select value={form.orderType} onChange={set('orderType')}>
                      {ORDER_TYPES.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </Field>
                </div>

                {list.items.length > 0 && (
                  <div className="qlist">
                    <div className="qlist__head">
                      <h3>Your quote list</h3>
                      <Link to="/products" className="link-underline">
                        Add more
                      </Link>
                    </div>
                    <ul>
                      {list.items.map((i) => (
                        <li key={i.code}>
                          <span className="qlist__code">{i.code}</span>
                          <span className="qlist__name">{i.name}</span>
                          <label className="qlist__qty">
                            <span className="sr-only">Quantity for {i.name}</span>
                            <input value={i.qty} onChange={(e) => list.setQty(i.code, e.target.value)} placeholder="Qty" maxLength={40} />
                          </label>
                          <button type="button" className="qlist__remove" onClick={() => list.remove(i.code)} aria-label={`Remove ${i.name}`}>
                            ×
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <Field label="Items required: name, quantity, brand" error={errors.items}>
                  <textarea
                    rows={6}
                    value={form.items}
                    onChange={set('items')}
                    placeholder={'A4 paper, 20 boxes\nLED panel 18W, 40 pcs\nFloor cleaner 5L, 10 cans'}
                  />
                </Field>

                <div
                  ref={listRef}
                  id="list"
                  className={`drop ${errors.files ? 'has-error' : ''}`}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    addFiles([...e.dataTransfer.files]);
                  }}
                >
                  <p>Or attach a demand list, PO or BOQ: PDF, Excel, Word or a photo. Up to 5 files, 10 MB each.</p>
                  <button type="button" className="btn btn--outline btn--sm" onClick={() => fileInput.current?.click()}>
                    Choose files
                  </button>
                  <input
                    ref={fileInput}
                    type="file"
                    multiple
                    accept={ACCEPT}
                    hidden
                    onChange={(e) => {
                      addFiles([...e.target.files]);
                      e.target.value = '';
                    }}
                  />
                  {files.length > 0 && (
                    <ul className="drop__files">
                      {files.map((f) => (
                        <li key={f.name + f.size}>
                          <span>{f.name}</span>
                          <span className="muted">{fmtSize(f.size)}</span>
                          <button type="button" onClick={() => setFiles(files.filter((x) => x !== f))} aria-label={`Remove ${f.name}`}>
                            ×
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {errors.files && <p className="field__error">{errors.files}</p>}
                </div>

                {/* Bots ke liye jaal: insaan ko nazar nahi aata */}
                <div className="hp" aria-hidden="true">
                  <label>
                    Website
                    <input tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
                  </label>
                </div>

                {status.state === 'error' && (
                  <p className="notice notice--error" role="alert">
                    {status.message}
                  </p>
                )}

                <button type="submit" className="btn btn--dark btn--lg" disabled={status.state === 'sending'}>
                  {status.state === 'sending' ? 'Sending request…' : 'Send request'}
                </button>
              </form>
            )}
          </div>

          <aside className="contact__side">
            <div className="card-dark grid-bg">
              <h2>Speak with us</h2>
              <dl>
                <div>
                  <dt>Phone</dt>
                  <dd>
                    <a href={SITE.phoneHref}>{SITE.phone}</a>
                  </dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>
                    <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
                  </dd>
                </div>
                <div>
                  <dt>Office</dt>
                  <dd>{SITE.address}</dd>
                </div>
                <div>
                  <dt>Hours</dt>
                  <dd>{SITE.hours}</dd>
                </div>
              </dl>
              <a className="btn btn--gold btn--block" href={whatsappLink('Assalam o Alaikum NeelHub, I would like a quotation.')} target="_blank" rel="noreferrer">
                Chat on WhatsApp
              </a>
            </div>
            <a className="map" href={SITE.mapUrl} target="_blank" rel="noreferrer">
              <span className="map__pin" aria-hidden="true" />
              <span>Kala Board, Malir, Karachi</span>
              <span className="link-underline">Open in Google Maps</span>
            </a>
          </aside>
        </div>
      </section>
    </>
  );
}

function Field({ label, error, required, children }) {
  return (
    <label className={`field ${error ? 'has-error' : ''}`}>
      <span className="field__label">
        {label}
        {required && <span className="field__req" aria-hidden="true"> *</span>}
      </span>
      {children}
      {error && <span className="field__error">{error}</span>}
    </label>
  );
}
