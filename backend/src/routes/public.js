import { Router } from 'express';
import { company, categories } from '../config.js';
import { db } from '../lib/store.js';

const router = Router();

export function publicProduct(p) {
  const { id, code, name, category, description, unit, image, featured } = p;
  return { id, code, name, category, description, unit, image, featured: Boolean(featured) };
}

router.get('/health', (_req, res) => res.json({ ok: true }));

router.get('/site', (_req, res) => {
  const { registration, ...rest } = company;
  res.json({
    ...rest,
    registration: registration.showRegistrationNumbers
      ? registration
      : { showRegistrationNumbers: false, taxOffice: registration.taxOffice },
  });
});

router.get('/categories', (_req, res) => {
  const counts = {};
  for (const p of db.products.all()) if (p.active) counts[p.category] = (counts[p.category] || 0) + 1;
  res.json(categories.map((c) => ({ ...c, count: counts[c.slug] || 0 })));
});

router.get('/products', (req, res) => {
  const category = String(req.query.category || '').trim();
  const q = String(req.query.q || '').trim().toLowerCase().slice(0, 80);
  const featured = req.query.featured === '1';

  let list = db.products.all().filter((p) => p.active);
  if (category && category !== 'all') list = list.filter((p) => p.category === category);
  if (featured) list = list.filter((p) => p.featured);
  if (q) {
    list = list.filter((p) =>
      [p.code, p.name, p.description, p.unit].some((v) => String(v || '').toLowerCase().includes(q))
    );
  }
  list = [...list].sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
  res.json(list.map(publicProduct));
});

export default router;
