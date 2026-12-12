import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageBanner from '../components/PageBanner.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { useCategories, useProducts } from '../lib/useCatalog.js';
import { usePageTitle } from '../lib/usePageTitle.js';
import { useQuoteList } from '../lib/quoteList.jsx';

export default function Products() {
  usePageTitle('Products');
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || 'all';
  const [q, setQ] = useState('');
  const categories = useCategories();
  const { loading, error, products } = useProducts({ category: category === 'all' ? '' : category, q: q.trim() });
  const { items } = useQuoteList();
  const chipsRef = useRef(null);

  // Mobile par chuni hui category ka button nazar mein rahe.
  useEffect(() => {
    const row = chipsRef.current;
    const active = row?.querySelector('.is-active');
    if (row && active) row.scrollLeft = active.offsetLeft - row.offsetLeft - 16;
  }, [category]);

  const nameOf = (slug) => categories.find((c) => c.slug === slug)?.name || slug;
  const selectCategory = (slug) => {
    const next = new URLSearchParams(params);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setParams(next, { replace: true });
  };

  return (
    <>
      <PageBanner crumb="Catalog" title="The catalog">
        Add items to your quote list. Rates are shared within one working day, based on brand and quantity.
      </PageBanner>

      <section className="section section--catalog">
        <div className="container">
          <div className="filters">
            <div className="chips" ref={chipsRef} role="tablist" aria-label="Categories">
              {[{ slug: 'all', short: 'All' }, ...categories].map((c) => (
                <button
                  key={c.slug}
                  type="button"
                  role="tab"
                  aria-selected={category === c.slug}
                  className={`chip ${category === c.slug ? 'is-active' : ''}`}
                  onClick={() => selectCategory(c.slug)}
                >
                  {c.short || c.name}
                </button>
              ))}
            </div>
            <label className="search">
              <span className="sr-only">Search products</span>
              <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
                <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
                <path d="m13 13 4.5 4.5" stroke="currentColor" strokeWidth="1.6" />
              </svg>
              <input type="search" placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
          </div>

          {items.length > 0 && (
            <div className="listbar">
              <span>
                {items.length} item{items.length > 1 ? 's' : ''} in your quote list
              </span>
              <Link to="/contact" className="btn btn--gold btn--sm">
                Send for quotation
              </Link>
            </div>
          )}

          {error && <p className="notice notice--error">{error}</p>}
          {loading && !products.length ? (
            <div className="pgrid" aria-busy="true">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="pcard pcard--skeleton" />
              ))}
            </div>
          ) : products.length ? (
            <div className="pgrid">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} categoryName={nameOf(p.category)} />
              ))}
            </div>
          ) : (
            !error && (
              <div className="empty">
                <h3>No product matches “{q || nameOf(category)}”.</h3>
                <p>We supply far more than what is listed here. Send us the item name and we will quote it.</p>
                <Link to="/contact" className="btn btn--outline">
                  Ask for this item
                </Link>
              </div>
            )
          )}

          <div className="bulk">
            <div>
              <h2>Bulk or tender requirement?</h2>
              <p>Upload your complete demand list or BOQ. We quote every line, including items not shown here.</p>
            </div>
            <Link to="/contact#list" className="btn btn--gold">
              Upload your list
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
