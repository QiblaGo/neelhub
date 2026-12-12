import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.js';
import { LogoMark } from '../components/Logo.jsx';
import Quotes from './Quotes.jsx';
import ProductsAdmin from './ProductsAdmin.jsx';

const TOKEN_KEY = 'neelhub.admin.token';

function readToken() {
  try {
    return window.sessionStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export default function Admin() {
  const [token, setToken] = useState(readToken);
  const [tab, setTab] = useState('quotes');

  useEffect(() => {
    document.title = 'Admin | NeelHub';
  }, []);

  const saveToken = (t) => {
    setToken(t);
    try {
      if (t) window.sessionStorage.setItem(TOKEN_KEY, t);
      else window.sessionStorage.removeItem(TOKEN_KEY);
    } catch {
      /* ignore */
    }
  };

  // Token expire ho jaye to wapas login par.
  const onAuthError = useCallback((err) => {
    if (err?.status === 401) saveToken('');
  }, []);

  if (!token) return <Login onLogin={saveToken} />;

  return (
    <div className="admin">
      <header className="admin__bar">
        <Link to="/" className="admin__brand">
          <LogoMark tone="dark" size={30} />
          <span>NeelHub admin</span>
        </Link>
        <nav className="admin__tabs">
          <button type="button" className={tab === 'quotes' ? 'is-active' : ''} onClick={() => setTab('quotes')}>
            Quotations
          </button>
          <button type="button" className={tab === 'products' ? 'is-active' : ''} onClick={() => setTab('products')}>
            Products
          </button>
        </nav>
        <button type="button" className="admin__logout" onClick={() => saveToken('')}>
          Log out
        </button>
      </header>
      <main className="admin__main">
        {tab === 'quotes' ? <Quotes token={token} onAuthError={onAuthError} /> : <ProductsAdmin token={token} onAuthError={onAuthError} />}
      </main>
    </div>
  );
}

function Login({ onLogin }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { token } = await api.admin.login(password);
      onLogin(token);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="admin-login grid-bg">
      <form className="admin-login__card" onSubmit={submit}>
        <LogoMark tone="light" size={56} />
        <h1>NeelHub admin</h1>
        <p className="muted">Quotations aur products dekhne ke liye password daalein.</p>
        <label className="field">
          <span className="field__label">Password</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" autoFocus />
        </label>
        {error && <p className="notice notice--error">{error}</p>}
        <button type="submit" className="btn btn--dark btn--block" disabled={busy || !password}>
          {busy ? 'Logging in…' : 'Log in'}
        </button>
      </form>
    </div>
  );
}
