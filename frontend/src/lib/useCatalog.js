import { useEffect, useState } from 'react';
import { api } from './api.js';

// Categories bohat kam badalti hain, is liye aik dafa la kar yaad rakhte hain.
let categoriesCache = null;

export const FALLBACK_CATEGORIES = [
  { slug: 'stationery', name: 'Stationery & Office', short: 'Stationery', description: 'Paper, registers, files, toner and printing' },
  { slug: 'cleaning', name: 'Cleaning & Janitorial', short: 'Cleaning', description: 'Detergents, tissue, sanitizers, mops and bins' },
  { slug: 'electrical', name: 'Electrical', short: 'Electrical', description: 'LED lighting, cables, switches, fans and UPS' },
  { slug: 'it', name: 'IT & Computers', short: 'IT', description: 'Laptops, printers, accessories and networking' },
  { slug: 'hardware', name: 'Hardware & Tools', short: 'Hardware', description: 'Hand tools, paint, plumbing and fittings' },
  { slug: 'furniture', name: 'Office Furniture', short: 'Furniture', description: 'Chairs, workstations, racks and cabinets' },
  { slug: 'safety', name: 'Safety & PPE', short: 'Safety', description: 'Gloves, helmets, vests and fire extinguishers' },
  { slug: 'pantry', name: 'Pantry & Crockery', short: 'Pantry', description: 'Tea, sugar, cups and water dispensers' },
  { slug: 'foods', name: 'Foods & Vegetables', short: 'Foods', description: 'Fresh vegetables, fruits, rice, pulses and spices' },
];

export function useCategories() {
  const [categories, setCategories] = useState(categoriesCache || FALLBACK_CATEGORIES);
  useEffect(() => {
    if (categoriesCache) return;
    api
      .categories()
      .then((list) => {
        categoriesCache = list;
        setCategories(list);
      })
      .catch(() => {});
  }, []);
  return categories;
}

export function useProducts(params) {
  const key = JSON.stringify(params);
  const [state, setState] = useState({ loading: true, error: '', products: [] });
  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: '' }));
    const t = setTimeout(() => {
      api
        .products(params)
        .then((products) => alive && setState({ loading: false, error: '', products }))
        .catch((e) => alive && setState({ loading: false, error: e.message, products: [] }));
    }, params?.q ? 250 : 0);
    return () => {
      alive = false;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return state;
}
