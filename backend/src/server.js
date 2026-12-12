import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import cors from 'cors';
import { config } from './config.js';
import { mailEnabled } from './lib/mailer.js';
import publicRoutes from './routes/public.js';
import quoteRoutes from './routes/quotes.js';
import adminRoutes from './routes/admin.js';

if (!config.jwtSecret || config.jwtSecret.length < 32 || config.jwtSecret.startsWith('change-this')) {
  if (config.isProd) {
    console.error('JWT_SECRET .env mein set karein (kam az kam 32 characters). "npm run hash-password" chalayein.');
    process.exit(1);
  }
  config.jwtSecret = 'dev-only-secret-not-for-production-use-0123456789';
  console.warn('[warn] Development JWT secret istemal ho raha hai.');
}
if (config.isProd && (!config.adminPassword || config.adminPassword.length < 10 || config.adminPassword.startsWith('change-this'))) {
  console.error('ADMIN_PASSWORD .env mein set karein (kam az kam 10 characters).');
  process.exit(1);
}

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'blob:'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        scriptSrc: ["'self'"],
        connectSrc: ["'self'"],
        frameSrc: ["'self'", 'https://www.google.com', 'https://maps.google.com'],
      },
    },
    crossOriginResourcePolicy: { policy: 'same-site' },
  })
);
app.use(compression());

// Development mein Vite (localhost:5173) se requests allow.
if (!config.isProd) app.use(cors({ origin: [/^http:\/\/localhost:\d+$/, /^http:\/\/127\.0\.0\.1:\d+$/] }));

app.use(express.json({ limit: '100kb' }));

// Product tasveerein (quotation ki files public NAHI hain, sirf admin download kar sakta hai).
app.use(
  '/uploads/products',
  express.static(config.paths.productImages, { maxAge: '7d', fallthrough: false, index: false })
);

app.use('/api', publicRoutes);
app.use('/api/quotes', quoteRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

// Production: React ki build (frontend/dist) yahin se chalti hai.
const indexHtml = path.join(config.paths.frontendDist, 'index.html');
if (fs.existsSync(indexHtml)) {
  app.use('/assets', express.static(path.join(config.paths.frontendDist, 'assets'), { immutable: true, maxAge: '1y' }));
  app.use(express.static(config.paths.frontendDist, { maxAge: '1h', index: false }));
  app.get('*', (_req, res) => res.sendFile(indexHtml));
} else {
  app.get('/', (_req, res) =>
    res.type('text').send('NeelHub API chal raha hai. Website ke liye frontend folder mein "npm run dev" chalayein.')
  );
}

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.status ? err.message : 'Something went wrong. Please try again.' });
});

app.listen(config.port, () => {
  console.log(`NeelHub server: http://localhost:${config.port}  (${config.env})`);
  console.log(`Email notifications: ${mailEnabled() ? `ON → ${config.notifyEmail}` : 'OFF (SMTP .env mein set nahi)'}`);
});
