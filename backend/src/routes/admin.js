import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { config, categorySlugs } from '../config.js';
import { db } from '../lib/store.js';
import { checkPassword, signToken, requireAdmin } from '../lib/auth.js';
import { productImageUpload, safeUnlink, resolveInside } from '../lib/uploads.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Try again in 15 minutes.' },
});

router.post('/login', loginLimiter, (req, res) => {
  const password = String(req.body?.password || '');
  if (!checkPassword(password)) return res.status(401).json({ error: 'Wrong password' });
  return res.json({ token: signToken() });
});

router.use(requireAdmin);

/* ───────── Quotations ───────── */

const STATUSES = ['new', 'in-progress', 'quoted', 'won', 'lost'];

router.get('/stats', (_req, res) => {
  const quotes = db.quotes.all();
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  quotes.forEach((q) => (byStatus[q.status] = (byStatus[q.status] || 0) + 1));
  res.json({
    totalQuotes: quotes.length,
    byStatus,
    products: db.products.all().length,
    activeProducts: db.products.all().filter((p) => p.active).length,
  });
});

router.get('/quotes', (req, res) => {
  const status = String(req.query.status || '');
  const q = String(req.query.q || '').toLowerCase().slice(0, 80);
  let list = [...db.quotes.all()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (status && status !== 'all') list = list.filter((x) => x.status === status);
  if (q) {
    list = list.filter((x) =>
      [x.ref, x.name, x.organisation, x.phone, x.email, x.items].some((v) => String(v || '').toLowerCase().includes(q))
    );
  }
  res.json(list);
});

router.get('/quotes/:id', (req, res) => {
  const quote = db.quotes.get(req.params.id);
  if (!quote) return res.status(404).json({ error: 'Not found' });
  return res.json(quote);
});

router.patch('/quotes/:id', async (req, res) => {
  const patch = {};
  if (req.body.status !== undefined) {
    if (!STATUSES.includes(req.body.status)) return res.status(400).json({ error: 'Invalid status' });
    patch.status = req.body.status;
  }
  if (req.body.notes !== undefined) patch.notes = String(req.body.notes).slice(0, 5000);
  const quote = await db.quotes.update(req.params.id, patch);
  if (!quote) return res.status(404).json({ error: 'Not found' });
  return res.json(quote);
});

router.delete('/quotes/:id', async (req, res) => {
  const quote = await db.quotes.remove(req.params.id);
  if (!quote) return res.status(404).json({ error: 'Not found' });
  (quote.attachments || []).forEach((a) => {
    const p = resolveInside(config.paths.quoteFiles, a.file);
    if (p) safeUnlink(p);
  });
  return res.json({ ok: true });
});

router.get('/quotes/:id/files/:file', (req, res) => {
  const quote = db.quotes.get(req.params.id);
  const att = quote?.attachments?.find((a) => a.file === req.params.file);
  if (!att) return res.status(404).json({ error: 'Not found' });
  const p = resolveInside(config.paths.quoteFiles, att.file);
  return res.download(p, att.name);
});

/* ───────── Products ───────── */

router.get('/products', (_req, res) => {
  res.json([...db.products.all()].sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0)));
});

function readProduct(body, existing = {}) {
  const s = (v, max) => String(v ?? '').trim().slice(0, max);
  const product = {
    code: s(body.code ?? existing.code, 20).toUpperCase(),
    name: s(body.name ?? existing.name, 120),
    category: s(body.category ?? existing.category, 30),
    description: s(body.description ?? existing.description, 400),
    unit: s(body.unit ?? existing.unit, 80),
    active: body.active === undefined ? existing.active ?? true : String(body.active) === 'true',
    featured: body.featured === undefined ? existing.featured ?? false : String(body.featured) === 'true',
    sort: body.sort === undefined ? existing.sort ?? 0 : Number(body.sort) || 0,
  };
  const errors = {};
  if (!product.code) errors.code = 'Code required';
  if (!product.name) errors.name = 'Name required';
  if (!categorySlugs.has(product.category)) errors.category = 'Choose a category';
  return { product, errors };
}

function withImage(handler) {
  return (req, res, next) =>
    productImageUpload.single('image')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ error: err.code === 'LIMIT_FILE_SIZE' ? 'Image must be under 5 MB.' : err.message });
      }
      return Promise.resolve(handler(req, res)).catch(next);
    });
}

router.post(
  '/products',
  withImage(async (req, res) => {
    const { product, errors } = readProduct(req.body);
    if (db.products.find((p) => p.code === product.code)) errors.code = 'This code already exists';
    if (Object.keys(errors).length) {
      if (req.file) safeUnlink(req.file.path);
      return res.status(400).json({ error: 'Please check the form.', fields: errors });
    }
    product.image = req.file ? `/uploads/products/${req.file.filename}` : '';
    product.createdAt = new Date().toISOString();
    const saved = await db.products.insert(product);
    return res.status(201).json(saved);
  })
);

router.put(
  '/products/:id',
  withImage(async (req, res) => {
    const existing = db.products.get(req.params.id);
    if (!existing) {
      if (req.file) safeUnlink(req.file.path);
      return res.status(404).json({ error: 'Not found' });
    }
    const { product, errors } = readProduct(req.body, existing);
    if (db.products.find((p) => p.code === product.code && p.id !== existing.id)) errors.code = 'This code already exists';
    if (Object.keys(errors).length) {
      if (req.file) safeUnlink(req.file.path);
      return res.status(400).json({ error: 'Please check the form.', fields: errors });
    }
    if (req.file) product.image = `/uploads/products/${req.file.filename}`;
    if (String(req.body.removeImage) === 'true' && !req.file) product.image = '';
    const saved = await db.products.update(existing.id, product);
    return res.json(saved);
  })
);

router.delete('/products/:id', async (req, res) => {
  const removed = await db.products.remove(req.params.id);
  if (!removed) return res.status(404).json({ error: 'Not found' });
  return res.json({ ok: true });
});

export default router;
