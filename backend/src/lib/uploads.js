import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { config } from '../config.js';

fs.mkdirSync(config.paths.quoteFiles, { recursive: true });
fs.mkdirSync(config.paths.productImages, { recursive: true });

const QUOTE_TYPES = new Map([
  ['application/pdf', '.pdf'],
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/heic', '.heic'],
  ['text/csv', '.csv'],
  ['application/vnd.ms-excel', '.xls'],
  ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', '.xlsx'],
  ['application/msword', '.doc'],
  ['application/vnd.openxmlformats-officedocument.wordprocessingml.document', '.docx'],
]);

const IMAGE_TYPES = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
]);

function makeUploader({ dir, types, maxSize, maxFiles }) {
  const storage = multer.diskStorage({
    destination: dir,
    // Asal naam disk par kabhi istemal nahi hota; random naam + sahi extension.
    filename: (_req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${types.get(file.mimetype)}`),
  });
  return multer({
    storage,
    limits: { fileSize: maxSize, files: maxFiles, fields: 30, fieldSize: 20_000 },
    fileFilter: (_req, file, cb) => {
      if (types.has(file.mimetype)) return cb(null, true);
      const err = new Error(`File type not allowed: ${file.originalname}`);
      err.status = 400;
      return cb(err);
    },
  });
}

export const quoteUpload = makeUploader({
  dir: config.paths.quoteFiles,
  types: QUOTE_TYPES,
  maxSize: 10 * 1024 * 1024,
  maxFiles: 5,
});

export const productImageUpload = makeUploader({
  dir: config.paths.productImages,
  types: IMAGE_TYPES,
  maxSize: 5 * 1024 * 1024,
  maxFiles: 1,
});

export function safeUnlink(filePath) {
  fs.promises.unlink(filePath).catch(() => {});
}

/** Sirf hamare upload folder ke andar ki file ka path deta hai (path traversal se bachao). */
export function resolveInside(dir, name) {
  const base = path.basename(String(name));
  const full = path.join(dir, base);
  return full.startsWith(dir) ? full : null;
}
