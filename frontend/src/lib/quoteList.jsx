import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const KEY = 'neelhub.quoteList.v1';
const QuoteListContext = createContext(null);

function load() {
  try {
    const raw = window.localStorage.getItem(KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function QuoteListProvider({ children }) {
  const [items, setItems] = useState(load);

  useEffect(() => {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* storage band ho to list sirf is tab mein rehti hai */
    }
  }, [items]);

  const add = useCallback((product) => {
    setItems((list) =>
      list.some((i) => i.code === product.code)
        ? list
        : [...list, { code: product.code, name: product.name, unit: product.unit, qty: '' }]
    );
  }, []);
  const remove = useCallback((code) => setItems((list) => list.filter((i) => i.code !== code)), []);
  const setQty = useCallback(
    (code, qty) => setItems((list) => list.map((i) => (i.code === code ? { ...i, qty } : i))),
    []
  );
  const clear = useCallback(() => setItems([]), []);
  const has = useCallback((code) => items.some((i) => i.code === code), [items]);

  const value = useMemo(() => ({ items, add, remove, setQty, clear, has }), [items, add, remove, setQty, clear, has]);
  return <QuoteListContext.Provider value={value}>{children}</QuoteListContext.Provider>;
}

export function useQuoteList() {
  const ctx = useContext(QuoteListContext);
  if (!ctx) throw new Error('useQuoteList must be inside QuoteListProvider');
  return ctx;
}
