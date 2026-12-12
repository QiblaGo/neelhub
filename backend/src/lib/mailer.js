import nodemailer from 'nodemailer';
import { config, company } from '../config.js';

let transporter = null;

export function mailEnabled() {
  return Boolean(config.smtp.host && config.smtp.user && config.smtp.pass);
}

function getTransport() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.secure,
      auth: { user: config.smtp.user, pass: config.smtp.pass },
    });
  }
  return transporter;
}

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const nl2br = (s) => esc(s).replace(/\n/g, '<br>');

function row(label, value) {
  if (!value) return '';
  return `<tr><td style="padding:8px 12px;color:#6B665C;font-size:12px;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap;vertical-align:top">${esc(label)}</td><td style="padding:8px 12px;color:#14161B;font-size:14px">${value}</td></tr>`;
}

function shell(title, inner) {
  return `<!doctype html><html><body style="margin:0;background:#F7F4EE;font-family:Inter,Arial,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F7F4EE;padding:24px 0"><tr><td align="center">
  <table width="620" cellpadding="0" cellspacing="0" style="max-width:620px;background:#ffffff;border:1px solid #E2DCCF">
    <tr><td style="background:#14161B;padding:20px 28px;border-bottom:3px solid #C8A46A">
      <span style="font-family:Montserrat,Arial,sans-serif;font-weight:700;font-size:20px;color:#F7F4EE">Neel</span><span style="font-family:Montserrat,Arial,sans-serif;font-weight:700;font-size:20px;color:#C8A46A">Hub</span>
      <div style="color:#9A958A;font-size:11px;letter-spacing:.14em;text-transform:uppercase;margin-top:4px">${esc(company.tagline)}</div>
    </td></tr>
    <tr><td style="padding:28px">
      <h1 style="font-family:Montserrat,Arial,sans-serif;font-size:20px;color:#14161B;margin:0 0 16px">${esc(title)}</h1>
      ${inner}
    </td></tr>
    <tr><td style="padding:16px 28px;background:#0E0F13;color:#9A958A;font-size:12px">
      ${esc(company.legalName)} · ${esc(company.address)}<br>${esc(company.phone)} · ${esc(company.email)} · ${esc(company.website)}
    </td></tr>
  </table></td></tr></table></body></html>`;
}

function itemsTable(quote) {
  if (!quote.cartItems?.length) return '';
  const rows = quote.cartItems
    .map(
      (i) =>
        `<tr><td style="padding:6px 10px;border-bottom:1px solid #EFEAE0;color:#8A6A3B;font-size:12px">${esc(i.code)}</td><td style="padding:6px 10px;border-bottom:1px solid #EFEAE0;font-size:14px">${esc(i.name)}</td><td style="padding:6px 10px;border-bottom:1px solid #EFEAE0;font-size:14px;text-align:right">${esc(i.qty)}</td></tr>`
    )
    .join('');
  return `<h2 style="font-family:Montserrat,Arial,sans-serif;font-size:14px;margin:20px 0 8px">Quote list</h2>
  <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E2DCCF">${rows}</table>`;
}

/** Nayi quotation ki email NeelHub ko (info@neelhub.com). */
export async function sendQuoteNotification(quote, files) {
  if (!mailEnabled()) {
    console.log(`[mail] SMTP set nahi hai, email skip. Quote ${quote.ref} admin panel mein hai.`);
    return { skipped: true };
  }
  const wa = quote.phone ? `https://wa.me/${toWhatsApp(quote.phone)}` : '';
  const inner = `
    <p style="color:#4A463F;font-size:14px;margin:0 0 16px">Website se nayi quotation request aayi hai.</p>
    <table cellpadding="0" cellspacing="0" style="width:100%;border:1px solid #E2DCCF">
      ${row('Reference', `<strong>${esc(quote.ref)}</strong>`)}
      ${row('Name', esc(quote.name))}
      ${row('Organisation', esc(quote.organisation))}
      ${row('Mobile', esc(quote.phone) + (wa ? ` · <a href="${wa}" style="color:#8A6A3B">WhatsApp</a>` : ''))}
      ${row('Email', quote.email ? `<a href="mailto:${esc(quote.email)}" style="color:#8A6A3B">${esc(quote.email)}</a>` : '')}
      ${row('Category', esc(quote.categoryName || quote.category))}
      ${row('Order type', esc(quote.orderType))}
      ${row('Items', nl2br(quote.items))}
      ${row('Attachments', files.length ? esc(files.map((f) => f.originalname).join(', ')) : '')}
    </table>
    ${itemsTable(quote)}
    <p style="margin:24px 0 0"><a href="${config.siteUrl}/admin" style="display:inline-block;background:#C8A46A;color:#14161B;text-decoration:none;padding:12px 20px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;font-weight:600">Open admin panel</a></p>`;

  return getTransport().sendMail({
    from: config.smtp.from,
    to: config.notifyEmail,
    replyTo: quote.email || undefined,
    subject: `New quotation request ${quote.ref} — ${quote.organisation || quote.name}`,
    html: shell(`Quotation request ${quote.ref}`, inner),
    attachments: files.map((f) => ({ filename: f.originalname, path: f.path })),
  });
}

/** Customer ko tasalli ki email: request mil gayi. */
export async function sendCustomerConfirmation(quote) {
  if (!mailEnabled() || !config.sendCustomerConfirmation || !quote.email) return { skipped: true };
  const inner = `
    <p style="color:#4A463F;font-size:14px;line-height:1.6;margin:0 0 12px">Dear ${esc(quote.name)},</p>
    <p style="color:#4A463F;font-size:14px;line-height:1.6;margin:0 0 12px">Thank you for your quotation request. We have received it and our team will reply within one working day.</p>
    <p style="color:#4A463F;font-size:14px;line-height:1.6;margin:0 0 12px">Your reference number is <strong style="color:#14161B">${esc(quote.ref)}</strong>. Please mention it when you contact us.</p>
    <p style="color:#4A463F;font-size:14px;line-height:1.6;margin:0">For anything urgent, call or WhatsApp us on <strong>${esc(company.phone)}</strong>.</p>`;
  return getTransport().sendMail({
    from: config.smtp.from,
    to: quote.email,
    replyTo: config.notifyEmail,
    subject: `We received your request — ${quote.ref}`,
    html: shell('Request received', inner),
  });
}

/** 0311-4666682 → 923114666682 */
export function toWhatsApp(phone) {
  const digits = String(phone).replace(/\D/g, '');
  if (digits.startsWith('92')) return digits;
  if (digits.startsWith('0')) return `92${digits.slice(1)}`;
  return digits;
}
