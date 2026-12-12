# NeelHub Website (React + Node.js)

NEELHUB (SMC-PRIVATE) LIMITED ki website: **www.neelhub.com**

```
website/
├── frontend/   React (Vite) — website ke pages aur admin panel
│   ├── src/pages/     Home, Products, Export, About, Contact
│   ├── src/admin/     Admin panel (quotations aur products)
│   ├── src/components Header, Footer, Logo, WhatsApp button, waghera
│   └── src/styles.css Rang, fonts aur poora design
└── backend/    Node.js (Express) — API, quotation form, email, admin login
    ├── src/server.js        Server yahan se chalta hai
    ├── src/config.js        Company ki maloomat aur categories
    ├── src/routes/          API: products, quotes, admin
    ├── data/seed/           Pehli dafa ke 42 products
    ├── data/*.json          Asal data (quotations, products) — yeh backup karna hai
    └── uploads/             Product tasveerein aur customers ki bheji files
```

## Website mein kya hai

**Visitors ke liye**
- 5 pages: Home, Products, Export, About, Contact (Request a quotation)
- Products page: 9 categories, search, aur "Add to quote list"
- Quotation form: naam, mobile, items ki list, aur 5 files tak (PDF, Excel, Word, photo)
- Har request ka reference number (jaise `NH-Q-2612-0001`) aur "WhatsApp par bhi bhejein" ka button
- Har page par WhatsApp button, mobile par poori tarah theek

**Aap ke liye (www.neelhub.com/admin)**
- Password se login
- Saari quotations: dekhna, search, status (New, In progress, Quoted, Won, Lost), apne notes
- Customer ki files download, aur aik click mein WhatsApp, call ya email
- Products: naya product, tasveer upload, edit, chhupana ya delete karna

**Email**
- Har nayi quotation info@neelhub.com par aati hai (files ke saath)
- Customer ko "request mil gayi" ki email (agar us ne email di ho)

**Hifazat**
- Spam se bachao (rate limit aur honeypot), file type aur size ki jaanch
- Customer ki files public nahi; sirf admin login kar ke download kar sakta hai
- Admin password aur secret `.env` file mein, code mein nahi

---

## 1. Apne computer par chalana (Windows)

**Aik dafa:** [nodejs.org](https://nodejs.org) se Node.js **LTS** install karein (22 ya us se naya).

Phir `website` folder mein Command Prompt ya PowerShell kholein (folder mein address bar par `cmd` likh kar Enter):

```bash
npm run setup
copy backend\.env.example backend\.env
```

`backend\.env` ko Notepad mein kholein aur kam az kam `ADMIN_PASSWORD` badal dein.

**Development (code badalte waqt)**: do alag windows mein:

```bash
npm run dev:api     # backend: http://localhost:5000
npm run dev:web     # website: http://localhost:5173
```

Browser mein **http://localhost:5173** kholein. Admin: **http://localhost:5173/admin**

**Production jaisa chalana** (aik hi server):

```bash
npm run build
npm start           # http://localhost:5000
```

---

## 2. Email chalu karna

`backend/.env` mein SMTP ki settings bharein. Do aasaan raaste:

**A. Gmail (sab se aasaan, muft)**
1. neelhub0@gmail.com mein login karein → Google Account → Security → **2-Step Verification** on karein.
2. Phir **App passwords** mein jaa kar naya password banayein (16 harf).
3. `.env` mein:
   ```
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=465
   SMTP_SECURE=true
   SMTP_USER=neelhub0@gmail.com
   SMTP_PASS=yahan-16-harf-ka-app-password
   MAIL_FROM="NeelHub Website <neelhub0@gmail.com>"
   ```
   Quotation ki email info@neelhub.com (Zoho) par aayegi.

**B. Resend (info@neelhub.com se customer ko email jaye)**
resend.com par muft account (3,000 email/mahina), domain neelhub.com add karein, jo DNS records woh de unhein Cloudflare mein lagayein. Zoho ke MX records ko **na chheden**.

> Zoho ka free plan SMTP nahi deta, is liye woh yahan kaam nahi karega.

Email set na ho to bhi quotations save hoti hain aur admin panel mein nazar aati hain.

---

## 3. neelhub.com par live karna

Is website mein Node.js backend hai, is liye ise aisi jagah chahiye jahan Node chal sake aur data (quotations, files) mehfooz rahe. Do raaste:

### Aasaan tareeqa: deploy.sh (Ubuntu server, nginx + pm2 pehle se ho)

```bash
cd /var/www/neelhub
sudo bash deploy.sh          # pehli dafa, aur har update (git pull) ke baad
sudo bash deploy.sh --ssl    # Cloudflare DNS lagne ke baad, aik dafa
```
Script sirf NeelHub ki cheezein banati hai (pm2 "neelhub", nginx file "neelhub"); doosri sites ko nahi chheedti.

### Raasta A — VPS (mashwara: sasta aur poora control)
Koi bhi Ubuntu VPS (Hostinger, DigitalOcean, Contabo; taqreeban $4–6 mahana).

```bash
# Server par (aik dafa)
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs nginx
sudo npm i -g pm2

# Code upload karein (GitHub ya FileZilla se) phir:
cd ~/neelhub/website
npm run setup
cp backend/.env.example backend/.env   # aur bharein: NODE_ENV=production, SITE_URL=https://www.neelhub.com
npm run build
pm2 start backend/src/server.js --name neelhub
pm2 save && pm2 startup
```

Nginx (`/etc/nginx/sites-available/neelhub`):
```nginx
server {
  listen 80;
  server_name neelhub.com www.neelhub.com;
  client_max_body_size 60m;
  location / {
    proxy_pass http://127.0.0.1:5000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }
}
```

**Cloudflare mein:** DNS → `A` record `neelhub.com` aur `www` → VPS ka IP, proxy (narangi badal) ON. SSL/TLS → **Full**. Zoho ke MX, SPF, DKIM records ko na chheden.

### Raasta B — Render.com (server ka jhanjhat nahi)
Web Service banayein: Build `npm run setup && npm run build`, Start `npm start`. Environment variables `.env` wale daalein. **Persistent Disk** zaroor lagayein (`backend/data` aur `backend/uploads` ke liye), warna har deploy par quotations mit jayengi. Free plan mein disk nahi milti aur site so jaati hai, is liye paid ($7) lein.

---

## 4. Live karne se pehle checklist

- [ ] `.env`: mazboot `ADMIN_PASSWORD`, aur `JWT_SECRET` (`npm run hash-password --prefix backend` se dono ban jate hain)
- [ ] `NODE_ENV=production` aur `SITE_URL=https://www.neelhub.com`
- [ ] Email test: website se aik quotation bhej kar dekhein info@neelhub.com par aayi
- [ ] Admin panel mein jo products nahi bechte unhein chhupa dein, asal products add karein
- [ ] Asal product photos lagayein (abhi office items ki illustrations hain, foods ki tasveerein nahi)
- [ ] Google Search Console mein `https://www.neelhub.com/sitemap.xml` submit karein

## Backup

Sirf yeh do folders zaroori hain: `backend/data` aur `backend/uploads`. Hafte mein aik dafa copy kar lein.

## Badalna ho to

| Kya badalna hai | Kahan |
|---|---|
| Phone, email, pata, ghante | `backend/src/config.js` aur `frontend/src/lib/site.js` |
| Categories | `backend/src/config.js` aur `frontend/src/lib/useCatalog.js` |
| Rang aur fonts | `frontend/src/styles.css` (upar `:root` mein) |
| Home page ka text | `frontend/src/pages/Home.jsx` |
| Products | Admin panel → Products (code badalne ki zaroorat nahi) |
| NTN/registration number website par dikhana | `backend/src/config.js` → `showRegistrationNumbers: true` |
