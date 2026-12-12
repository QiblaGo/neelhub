import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { config } from '../config.js';

/**
 * Chhota sa JSON-file database.
 * Har collection aik file hai: data/<name>.json
 * Likhte waqt pehle .tmp file banti hai phir rename hoti hai, taake file kabhi aadhi na likhi jaye.
 * Saari writes aik queue mein chalti hain, is liye do requests aik saath data kharab nahi kar saktin.
 */
class Collection {
  constructor(name, seedFile) {
    this.name = name;
    this.file = path.join(config.paths.data, `${name}.json`);
    this.seedFile = seedFile;
    this.items = [];
    this.queue = Promise.resolve();
  }

  load() {
    fs.mkdirSync(config.paths.data, { recursive: true });
    if (fs.existsSync(this.file)) {
      this.items = JSON.parse(fs.readFileSync(this.file, 'utf8'));
    } else if (this.seedFile && fs.existsSync(this.seedFile)) {
      this.items = JSON.parse(fs.readFileSync(this.seedFile, 'utf8'));
      fs.writeFileSync(this.file, JSON.stringify(this.items, null, 2));
    } else {
      this.items = [];
      fs.writeFileSync(this.file, '[]');
    }
    return this;
  }

  persist() {
    const data = JSON.stringify(this.items, null, 2);
    this.queue = this.queue.then(async () => {
      const tmp = `${this.file}.${process.pid}.tmp`;
      await fsp.writeFile(tmp, data);
      await fsp.rename(tmp, this.file);
    });
    return this.queue;
  }

  all() {
    return this.items;
  }

  find(predicate) {
    return this.items.find(predicate);
  }

  get(id) {
    return this.items.find((i) => i.id === id);
  }

  async insert(doc) {
    const item = { id: crypto.randomUUID(), ...doc };
    this.items.push(item);
    await this.persist();
    return item;
  }

  async update(id, patch) {
    const item = this.get(id);
    if (!item) return null;
    Object.assign(item, patch, { updatedAt: new Date().toISOString() });
    await this.persist();
    return item;
  }

  async remove(id) {
    const index = this.items.findIndex((i) => i.id === id);
    if (index === -1) return null;
    const [removed] = this.items.splice(index, 1);
    await this.persist();
    return removed;
  }
}

export const db = {
  products: new Collection('products', path.join(config.paths.data, 'seed', 'products.json')).load(),
  quotes: new Collection('quotes').load(),
  counters: new Collection('counters').load(),
};

/**
 * Seed mein nayi tasveer aaye aur product ki tasveer khali ho, to wohi laga do.
 * (Admin ki lagayi hui tasveer kabhi nahi badalti.)
 */
(function fillMissingImagesFromSeed() {
  const seedFile = path.join(config.paths.data, 'seed', 'products.json');
  if (!fs.existsSync(seedFile)) return;
  const seed = new Map(JSON.parse(fs.readFileSync(seedFile, 'utf8')).map((p) => [p.code, p.image]));
  let changed = false;
  for (const p of db.products.all()) {
    if (!p.image && seed.get(p.code)) {
      p.image = seed.get(p.code);
      changed = true;
    }
  }
  if (changed) db.products.persist();
})();

/** Quotation reference number, jaise NH-Q-2612-0007 (saal-maheena-ginti). */
export async function nextQuoteRef() {
  const now = new Date();
  const period = `${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, '0')}`;
  let counter = db.counters.find((c) => c.key === 'quote');
  if (!counter) counter = await db.counters.insert({ key: 'quote', value: 0 });
  counter.value += 1;
  await db.counters.persist();
  return `NH-Q-${period}-${String(counter.value).padStart(4, '0')}`;
}
