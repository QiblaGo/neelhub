import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(ROOT, '.env') });

const env = process.env;

export const config = {
  env: env.NODE_ENV || 'development',
  isProd: (env.NODE_ENV || 'development') === 'production',
  port: Number(env.PORT) || 5000,
  siteUrl: (env.SITE_URL || 'http://localhost:5173').replace(/\/$/, ''),
  adminPassword: env.ADMIN_PASSWORD || '',
  jwtSecret: env.JWT_SECRET || '',
  notifyEmail: env.NOTIFY_EMAIL || 'info@neelhub.com',
  smtp: {
    host: env.SMTP_HOST || '',
    port: Number(env.SMTP_PORT) || 465,
    secure: String(env.SMTP_SECURE ?? 'true') !== 'false',
    user: env.SMTP_USER || '',
    pass: env.SMTP_PASS || '',
    from: env.MAIL_FROM || env.SMTP_USER || '',
  },
  sendCustomerConfirmation: String(env.SEND_CUSTOMER_CONFIRMATION ?? 'true') !== 'false',
  paths: {
    data: path.join(ROOT, 'data'),
    uploads: path.join(ROOT, 'uploads'),
    quoteFiles: path.join(ROOT, 'uploads', 'quotes'),
    productImages: path.join(ROOT, 'uploads', 'products'),
    frontendDist: path.resolve(ROOT, '..', 'frontend', 'dist'),
  },
};

/**
 * Company details shown on the website.
 * Sab maloomat FBR certificate aur letterhead/panaflex ke mutabiq hai.
 * Registration numbers abhi website par nahi dikhaye ja rahe (letterhead ki tarah).
 * Dikhane hon to showRegistrationNumbers: true kar dein.
 */
export const company = {
  brand: 'NeelHub',
  legalName: 'NEELHUB (SMC-PRIVATE) LIMITED',
  tagline: 'General Order Suppliers & Traders',
  services: ['Corporate Supply', 'Institutional Supply', 'Export Supply'],
  phone: '0311-4666682',
  phoneIntl: '+923114666682',
  whatsapp: '923114666682',
  email: 'info@neelhub.com',
  website: 'www.neelhub.com',
  address: 'Shop No. 1, Near Surmawala Mega Outlet, Kala Board, Malir, Karachi',
  city: 'Karachi, Pakistan',
  hours: 'Mon–Sat · 9am–7pm',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=Surmawala+Mega+Outlet+Kala+Board+Malir+Karachi',
  exportMarkets: ['UAE', 'Saudi Arabia', 'Oman'],
  registration: {
    showRegistrationNumbers: false,
    fbrRegistrationNo: 'K764495',
    incorporationNo: '0370673',
    incorporated: '08-Dec-2026',
    taxOffice: 'CTO-I Karachi',
  },
};

export const categories = [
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

export const categorySlugs = new Set(categories.map((c) => c.slug));
