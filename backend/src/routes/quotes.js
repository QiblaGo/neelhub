import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { categories, categorySlugs } from '../config.js';
import { db, nextQuoteRef } from '../lib/store.js';
import { quoteUpload, safeUnlink } from '../lib/uploads.js';
import { sendQuoteNotification, sendCustomerConfirmation, toWhatsApp } from '../lib/mailer.js';

const router = Router();

// Aik IP se 15 minute mein zyada se zyada 8 requests (spam se bachao).
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again later or WhatsApp us.' },
});

const ORDER_TYPES = ['One-time purchase', 'Monthly / recurring supply', 'Tender / BOQ', 'Export order'];

const clean = (v, max) => String(v ?? '').replace(/\u0000/g, '').trim().slice(0, max);

function parseCart(raw) {
  if (!raw) return [];
  try {
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return [];
    return list.slice(0, 100).map((i) => ({
      code: clean(i.code, 20),
      name: clean(i.name, 120),
      qty: clean(i.qty, 40),
    })).filter((i) => i.name);
  } catch {
    return [];
  }
}

router.post('/', limiter, (req, res, next) => {
  quoteUpload.array('files', 5)(req, res, async (uploadErr) => {
    const files = req.files || [];
    const fail = (status, error) => {
      files.forEach((f) => safeUnlink(f.path));
      return res.status(status).json({ error });
    };

    if (uploadErr) {
      if (uploadErr.code === 'LIMIT_FILE_SIZE') return fail(400, 'Each file must be under 10 MB.');
      if (uploadErr.code === 'LIMIT_FILE_COUNT') return fail(400, 'You can attach up to 5 files.');
      return fail(uploadErr.status || 400, uploadErr.message || 'Upload failed.');
    }

    try {
      const body = req.body || {};

      // Honeypot: insaan is field ko nahi dekhta, bots bhar dete hain.
      if (clean(body.website, 200)) {
        files.forEach((f) => safeUnlink(f.path));
        return res.status(201).json({ ok: true, ref: 'NH-Q-RECEIVED' });
      }

      const quote = {
        name: clean(body.name, 100),
        organisation: clean(body.organisation, 150),
        phone: clean(body.phone, 30),
        email: clean(body.email, 150).toLowerCase(),
        category: clean(body.category, 30),
        orderType: clean(body.orderType, 40),
        items: clean(body.items, 5000),
        cartItems: parseCart(body.cartItems),
      };

      const errors = {};
      if (quote.name.length < 2) errors.name = 'Please enter your name.';
      const digits = quote.phone.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 15) errors.phone = 'Please enter a valid mobile number.';
      if (quote.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(quote.email)) errors.email = 'Please enter a valid email.';
      if (!quote.items && !quote.cartItems.length && !files.length) {
        errors.items = 'Please list the items you need, or attach your list.';
      }
      if (quote.category && quote.category !== 'mixed' && !categorySlugs.has(quote.category)) quote.category = 'mixed';
      if (!ORDER_TYPES.includes(quote.orderType)) quote.orderType = ORDER_TYPES[0];

      if (Object.keys(errors).length) {
        files.forEach((f) => safeUnlink(f.path));
        return res.status(400).json({ error: 'Please check the form.', fields: errors });
      }

      const ref = await nextQuoteRef();
      const saved = await db.quotes.insert({
        ref,
        ...quote,
        categoryName: categories.find((c) => c.slug === quote.category)?.name || 'Mixed / multiple',
        attachments: files.map((f) => ({
          file: f.filename,
          name: f.originalname.slice(0, 150),
          size: f.size,
          type: f.mimetype,
        })),
        status: 'new',
        notes: '',
        createdAt: new Date().toISOString(),
        ip: req.ip,
      });

      // Email ka intezar nahi karte: customer ko foran jawab milta hai.
      Promise.allSettled([sendQuoteNotification(saved, files), sendCustomerConfirmation(saved)]).then((results) => {
        results.forEach((r) => r.status === 'rejected' && console.error('[mail] failed:', r.reason?.message));
      });

      const waText = encodeURIComponent(`Assalam o Alaikum NeelHub, I just sent quotation request ${ref} from your website.`);
      return res.status(201).json({
        ok: true,
        ref,
        whatsappUrl: `https://wa.me/${toWhatsApp('0311-4666682')}?text=${waText}`,
      });
    } catch (err) {
      files.forEach((f) => safeUnlink(f.path));
      return next(err);
    }
  });
});

export default router;
