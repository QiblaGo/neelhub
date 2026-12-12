import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';
import { useCategories } from '../lib/useCatalog.js';

const BLANK = { code: '', name: '', category: 'stationery', description: '', unit: '', active: true, featured: false, sort: 0 };

export default function ProductsAdmin({ token, onAuthError }) {
  const categories = useCategories();
  const [products, setProducts] = useState([]);
  const [filter, setFilter] = useState('all');
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setProducts(await api.admin.products(token));
      setError('');
    } catch (err) {
      setError(err.message);
      onAuthError(err);
    }
  }, [token, onAuthError]);

  useEffect(() => {
    load();
  }, [load]);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return products.filter(
      (p) => (filter === 'all' || p.category === filter) && (!s || `${p.code} ${p.name}`.toLowerCase().includes(s))
    );
  }, [products, filter, q]);

  const nameOf = (slug) => categories.find((c) => c.slug === slug)?.short || slug;

  return (
    <div>
      <div className="atoolbar">
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All categories ({products.length})</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <input type="search" placeholder="Search code or name" value={q} onChange={(e) => setQ(e.target.value)} />
        <button type="button" className="btn btn--gold btn--sm" onClick={() => setEditing({ ...BLANK, sort: products.length + 1 })}>
          Add product
        </button>
      </div>

      {error && <p className="notice notice--error">{error}</p>}

      <div className="atable-wrap">
        <table className="atable">
          <thead>
            <tr>
              <th style={{ width: 72 }}>Image</th>
              <th>Code</th>
              <th>Product</th>
              <th>Category</th>
              <th>On website</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((p) => (
              <tr key={p.id} onClick={() => setEditing(p)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && setEditing(p)}>
                <td>{p.image ? <img className="athumb" src={p.image} alt="" /> : <span className="athumb athumb--blank" />}</td>
                <td className="atable__ref">{p.code}</td>
                <td>
                  <strong>{p.name}</strong>
                  <span className="muted">{p.unit}</span>
                </td>
                <td>{nameOf(p.category)}</td>
                <td>
                  <span className={`badge ${p.active ? 'badge--won' : 'badge--lost'}`}>{p.active ? 'Shown' : 'Hidden'}</span>
                  {p.featured && <span className="badge badge--quoted">Home</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <ProductForm
          product={editing}
          categories={categories}
          token={token}
          onAuthError={onAuthError}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </div>
  );
}

function ProductForm({ product, categories, token, onClose, onSaved, onAuthError }) {
  const [form, setForm] = useState(product);
  const [image, setImage] = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const preview = useMemo(() => (image ? URL.createObjectURL(image) : removeImage ? '' : product.image), [image, removeImage, product.image]);

  useEffect(() => () => image && URL.revokeObjectURL(preview), [image, preview]);
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setMsg('');
    const data = new FormData();
    ['code', 'name', 'category', 'description', 'unit', 'active', 'featured', 'sort'].forEach((k) => data.append(k, String(form[k] ?? '')));
    if (image) data.append('image', image);
    if (removeImage) data.append('removeImage', 'true');
    try {
      await api.admin.saveProduct(token, product.id, data);
      onSaved();
    } catch (err) {
      setErrors(err.fields || {});
      setMsg(err.message);
      onAuthError(err);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm(`Delete ${product.code} ${product.name}? This cannot be undone. To hide it instead, untick "Show on website".`)) return;
    try {
      await api.admin.deleteProduct(token, product.id);
      onSaved();
    } catch (err) {
      setMsg(err.message);
      onAuthError(err);
    }
  }

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={product.id ? 'Edit product' : 'Add product'} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal__card" onSubmit={save}>
        <div className="modal__head">
          <h2>{product.id ? `Edit ${product.code}` : 'Add product'}</h2>
          <button type="button" className="adetail__close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>

        <div className="form__grid">
          <label className={`field ${errors.code ? 'has-error' : ''}`}>
            <span className="field__label">Code</span>
            <input value={form.code} onChange={set('code')} placeholder="NH-1013" required />
            {errors.code && <span className="field__error">{errors.code}</span>}
          </label>
          <label className={`field ${errors.category ? 'has-error' : ''}`}>
            <span className="field__label">Category</span>
            <select value={form.category} onChange={set('category')}>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className={`field ${errors.name ? 'has-error' : ''}`}>
          <span className="field__label">Product name</span>
          <input value={form.name} onChange={set('name')} required />
          {errors.name && <span className="field__error">{errors.name}</span>}
        </label>
        <label className="field">
          <span className="field__label">Short description</span>
          <input value={form.description} onChange={set('description')} />
        </label>
        <div className="form__grid">
          <label className="field">
            <span className="field__label">Unit / packing</span>
            <input value={form.unit} onChange={set('unit')} placeholder="Piece, Box of 5, 10 / 25 kg bags" />
          </label>
          <label className="field">
            <span className="field__label">Order on website (small first)</span>
            <input type="number" value={form.sort} onChange={set('sort')} />
          </label>
        </div>

        <div className="aimage">
          {preview ? <img src={preview} alt="" /> : <span className="athumb athumb--blank aimage__blank">No image</span>}
          <div>
            <label className="btn btn--outline btn--sm">
              {preview ? 'Change image' : 'Upload image'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={(e) => {
                  setImage(e.target.files?.[0] || null);
                  setRemoveImage(false);
                }}
              />
            </label>
            {preview && (
              <button
                type="button"
                className="link-underline aimage__remove"
                onClick={() => {
                  setImage(null);
                  setRemoveImage(true);
                }}
              >
                Remove image
              </button>
            )}
            <p className="muted">JPG, PNG or WebP, under 5 MB. Landscape photo on a plain dark or white background looks best.</p>
          </div>
        </div>

        <div className="checks">
          <label>
            <input type="checkbox" checked={form.active} onChange={set('active')} /> Show on website
          </label>
          <label>
            <input type="checkbox" checked={form.featured} onChange={set('featured')} /> Featured
          </label>
        </div>

        {msg && <p className="notice notice--error">{msg}</p>}

        <div className="modal__foot">
          {product.id && (
            <button type="button" className="adetail__delete" onClick={remove}>
              Delete product
            </button>
          )}
          <button type="button" className="btn btn--outline" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn--dark" disabled={busy}>
            {busy ? 'Saving…' : 'Save product'}
          </button>
        </div>
      </form>
    </div>
  );
}
