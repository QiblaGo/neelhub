import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api.js';

export const STATUS = {
  new: 'New',
  'in-progress': 'In progress',
  quoted: 'Quoted',
  won: 'Won',
  lost: 'Lost',
};

function when(iso) {
  return new Date(iso).toLocaleString('en-PK', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function waNumber(phone) {
  const d = String(phone).replace(/\D/g, '');
  return d.startsWith('92') ? d : d.startsWith('0') ? `92${d.slice(1)}` : d;
}

export default function Quotes({ token, onAuthError }) {
  const [status, setStatus] = useState('all');
  const [q, setQ] = useState('');
  const [quotes, setQuotes] = useState([]);
  const [stats, setStats] = useState(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [list, s] = await Promise.all([api.admin.quotes(token, { status, q }), api.admin.stats(token)]);
      setQuotes(list);
      setStats(s);
      setError('');
    } catch (err) {
      setError(err.message);
      onAuthError(err);
    } finally {
      setLoading(false);
    }
  }, [token, status, q, onAuthError]);

  useEffect(() => {
    const t = setTimeout(load, q ? 250 : 0);
    return () => clearTimeout(t);
  }, [load, q]);

  const replace = (updated) => {
    setQuotes((list) => list.map((x) => (x.id === updated.id ? updated : x)));
    setSelected(updated);
  };

  return (
    <div className="aq">
      {stats && (
        <div className="astats">
          <button type="button" className={status === 'all' ? 'is-active' : ''} onClick={() => setStatus('all')}>
            <strong>{stats.totalQuotes}</strong>
            <span>All</span>
          </button>
          {Object.entries(STATUS).map(([k, label]) => (
            <button key={k} type="button" className={status === k ? 'is-active' : ''} onClick={() => setStatus(k)}>
              <strong>{stats.byStatus[k] || 0}</strong>
              <span>{label}</span>
            </button>
          ))}
        </div>
      )}

      <div className="atoolbar">
        <input type="search" placeholder="Search by ref, name, phone, organisation…" value={q} onChange={(e) => setQ(e.target.value)} />
        <button type="button" className="btn btn--outline btn--sm" onClick={load}>
          Refresh
        </button>
      </div>

      {error && <p className="notice notice--error">{error}</p>}

      <div className="aq__layout">
        <div className="atable-wrap">
          <table className="atable">
            <thead>
              <tr>
                <th>Ref</th>
                <th>Customer</th>
                <th>Received</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {quotes.map((x) => (
                <tr key={x.id} className={selected?.id === x.id ? 'is-selected' : ''} onClick={() => setSelected(x)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && setSelected(x)}>
                  <td className="atable__ref">{x.ref}</td>
                  <td>
                    <strong>{x.organisation || x.name}</strong>
                    <span className="muted">{x.organisation ? x.name : x.phone}</span>
                  </td>
                  <td className="muted">{when(x.createdAt)}</td>
                  <td>
                    <span className={`badge badge--${x.status}`}>{STATUS[x.status]}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && !quotes.length && (
            <p className="empty-small">{q || status !== 'all' ? 'Is filter mein koi quotation nahi.' : 'Abhi tak koi quotation nahi aayi. Website ke form se pehli request yahan nazar aayegi.'}</p>
          )}
        </div>

        {selected && (
          <QuoteDetail
            key={selected.id}
            quote={selected}
            token={token}
            onChange={replace}
            onClose={() => setSelected(null)}
            onDeleted={() => {
              setSelected(null);
              load();
            }}
            onAuthError={onAuthError}
          />
        )}
      </div>
    </div>
  );
}

function QuoteDetail({ quote, token, onChange, onClose, onDeleted, onAuthError }) {
  const [notes, setNotes] = useState(quote.notes || '');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const patch = async (body) => {
    setSaving(true);
    setMsg('');
    try {
      const updated = await api.admin.updateQuote(token, quote.id, body);
      onChange(updated);
      setMsg('Saved');
    } catch (err) {
      setMsg(err.message);
      onAuthError(err);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete ${quote.ref}? Its attached files will also be deleted. This cannot be undone.`)) return;
    try {
      await api.admin.deleteQuote(token, quote.id);
      onDeleted();
    } catch (err) {
      setMsg(err.message);
      onAuthError(err);
    }
  };

  const waText = `Assalam o Alaikum ${quote.name}, this is NeelHub regarding your quotation request ${quote.ref}.`;

  return (
    <aside className="adetail">
      <div className="adetail__head">
        <div>
          <p className="adetail__ref">{quote.ref}</p>
          <h2>{quote.organisation || quote.name}</h2>
          <p className="muted">{when(quote.createdAt)}</p>
        </div>
        <button type="button" className="adetail__close" onClick={onClose} aria-label="Close">
          ×
        </button>
      </div>

      <div className="adetail__actions">
        <a className="btn btn--gold btn--sm" href={`https://wa.me/${waNumber(quote.phone)}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noreferrer">
          WhatsApp
        </a>
        <a className="btn btn--outline btn--sm" href={`tel:${quote.phone}`}>
          Call
        </a>
        {quote.email && (
          <a className="btn btn--outline btn--sm" href={`mailto:${quote.email}?subject=${encodeURIComponent(`Quotation ${quote.ref} — NeelHub`)}`}>
            Email
          </a>
        )}
      </div>

      <dl className="adetail__info">
        <div><dt>Name</dt><dd>{quote.name}</dd></div>
        {quote.organisation && <div><dt>Organisation</dt><dd>{quote.organisation}</dd></div>}
        <div><dt>Mobile</dt><dd>{quote.phone}</dd></div>
        {quote.email && <div><dt>Email</dt><dd>{quote.email}</dd></div>}
        <div><dt>Category</dt><dd>{quote.categoryName}</dd></div>
        <div><dt>Order type</dt><dd>{quote.orderType}</dd></div>
      </dl>

      {quote.cartItems?.length > 0 && (
        <>
          <h3 className="adetail__sub">Quote list</h3>
          <table className="atable atable--mini">
            <tbody>
              {quote.cartItems.map((i) => (
                <tr key={i.code + i.name}>
                  <td className="atable__ref">{i.code}</td>
                  <td>{i.name}</td>
                  <td className="t-right">{i.qty || <span className="muted">qty not given</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {quote.items && (
        <>
          <h3 className="adetail__sub">Items written by customer</h3>
          <pre className="adetail__items">{quote.items}</pre>
        </>
      )}

      {quote.attachments?.length > 0 && (
        <>
          <h3 className="adetail__sub">Attachments</h3>
          <ul className="adetail__files">
            {quote.attachments.map((a) => (
              <li key={a.file}>
                <button type="button" className="link-underline" onClick={() => api.admin.downloadFile(token, quote.id, a).catch((e) => setMsg(e.message))}>
                  {a.name}
                </button>
                <span className="muted">{Math.max(1, Math.round(a.size / 1024))} KB</span>
              </li>
            ))}
          </ul>
        </>
      )}

      <h3 className="adetail__sub">Status</h3>
      <div className="seg">
        {Object.entries(STATUS).map(([k, label]) => (
          <button key={k} type="button" className={quote.status === k ? 'is-active' : ''} disabled={saving} onClick={() => patch({ status: k })}>
            {label}
          </button>
        ))}
      </div>

      <h3 className="adetail__sub">Internal notes</h3>
      <textarea className="adetail__notes" rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Rates bheje, follow-up ki date, waghera" />
      <div className="adetail__foot">
        <button type="button" className="btn btn--dark btn--sm" disabled={saving || notes === (quote.notes || '')} onClick={() => patch({ notes })}>
          Save notes
        </button>
        {msg && <span className="muted">{msg}</span>}
        <button type="button" className="adetail__delete" onClick={remove}>
          Delete
        </button>
      </div>
    </aside>
  );
}
