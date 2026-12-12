#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────
# NeelHub deploy script
#
#   Pehli dafa:            sudo bash deploy.sh
#   SSL (DNS lagne ke baad): sudo bash deploy.sh --ssl
#   Update (git pull ke baad): sudo bash deploy.sh
#
# Yeh script SIRF NeelHub ki cheezein banati/badalti hai:
#   - /var/www/neelhub (yeh folder)
#   - pm2 process "neelhub"
#   - /etc/nginx/sites-available/neelhub
# Doosri sites, unki nginx files aur pm2 processes ko haath nahi lagati.
# ─────────────────────────────────────────────────────────────
set -euo pipefail

APP_NAME="neelhub"
DOMAINS=("neelhub.com" "www.neelhub.com")
SITE_URL="https://www.neelhub.com"
APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ENV_FILE="$APP_DIR/backend/.env"
NGINX_AVAIL="/etc/nginx/sites-available/$APP_NAME"
NGINX_ENABLED="/etc/nginx/sites-enabled/$APP_NAME"
WANT_SSL=false
[[ "${1:-}" == "--ssl" ]] && WANT_SSL=true

green() { printf '\033[32m%s\033[0m\n' "$*"; }
yellow() { printf '\033[33m%s\033[0m\n' "$*"; }
red() { printf '\033[31m%s\033[0m\n' "$*"; }
step() { printf '\n\033[1;36m▶ %s\033[0m\n' "$*"; }
die() { red "✖ $*"; exit 1; }

[[ $EUID -eq 0 ]] || die "Root se chalayein: sudo bash deploy.sh"
cd "$APP_DIR"
[[ -f backend/src/server.js && -f frontend/package.json ]] || die "Yeh script NeelHub ke folder (backend/ aur frontend/ wala) mein honi chahiye."

# ── 1. Zaroori cheezein ───────────────────────────────────────
step "1/6  Node, npm, pm2, nginx check"
command -v node >/dev/null || die "Node.js install nahi hai."
NODE_MAJOR=$(node -p 'process.versions.node.split(".")[0]')
(( NODE_MAJOR >= 18 )) || die "Node 18+ chahiye, abhi $(node -v) hai."
command -v npm >/dev/null || die "npm nahi mila."
command -v pm2 >/dev/null || die "pm2 nahi mila (npm i -g pm2)."
command -v nginx >/dev/null || die "nginx nahi mila."
green "✔ Node $(node -v), pm2 aur nginx mojood hain"

# ── 2. Port chunna ────────────────────────────────────────────
step "2/6  Port"
port_in_use() { ss -ltnH "( sport = :$1 )" 2>/dev/null | grep -q .; }
pm2_running() { pm2 describe "$APP_NAME" >/dev/null 2>&1; }

PORT=""
if [[ -f "$ENV_FILE" ]]; then
  PORT=$(grep -E '^PORT=' "$ENV_FILE" | tail -1 | cut -d= -f2 | tr -d '[:space:]' || true)
fi
if [[ -n "$PORT" ]] && port_in_use "$PORT" && ! pm2_running; then
  yellow "Port $PORT kisi aur ke paas hai, naya port dhoondh rahe hain."
  PORT=""
fi
if [[ -z "$PORT" ]]; then
  for p in $(seq 5050 5099); do
    if ! port_in_use "$p"; then PORT=$p; break; fi
  done
fi
[[ -n "$PORT" ]] || die "5050–5099 mein koi port khali nahi."
green "✔ NeelHub port $PORT par chalega"

# ── 3. .env ───────────────────────────────────────────────────
step "3/6  Settings (.env)"
NEW_PASSWORD=""
set_env() { # key value — sirf apni line badalta hai, baqi .env waisi hi rehti hai
  if grep -qE "^$1=" "$ENV_FILE"; then
    sed -i "s|^$1=.*|$1=$2|" "$ENV_FILE"
  else
    echo "$1=$2" >> "$ENV_FILE"
  fi
}
if [[ ! -f "$ENV_FILE" ]]; then
  cp backend/.env.example "$ENV_FILE"
  NEW_PASSWORD=$(node -e 'console.log(require("crypto").randomBytes(12).toString("base64url"))')
  set_env ADMIN_PASSWORD "$NEW_PASSWORD"
  set_env JWT_SECRET "$(node -e 'console.log(require("crypto").randomBytes(48).toString("base64url"))')"
  green "✔ Nayi .env bani (naya admin password neeche dikhega)"
else
  green "✔ Purani .env rakhi gayi (password aur email settings wahi hain)"
fi
set_env NODE_ENV production
set_env PORT "$PORT"
set_env SITE_URL "$SITE_URL"
chmod 600 "$ENV_FILE"

# ── 4. Install aur build ─────────────────────────────────────
step "4/6  Install aur build (2–4 minute lag sakte hain)"
npm install --prefix backend --omit=dev --no-audit --no-fund
npm install --prefix frontend --no-audit --no-fund
npm run build --prefix frontend
mkdir -p backend/data backend/uploads/quotes backend/uploads/products
green "✔ Build tayyar"

# ── 5. pm2 ────────────────────────────────────────────────────
step "5/6  pm2 process \"$APP_NAME\""
if pm2_running; then
  pm2 restart "$APP_NAME" --update-env
else
  pm2 start "$APP_DIR/backend/src/server.js" --name "$APP_NAME" --cwd "$APP_DIR/backend"
fi
pm2 save >/dev/null

ok=false
for _ in $(seq 1 15); do
  if curl -fs "http://127.0.0.1:$PORT/api/health" | grep -q '"ok":true'; then ok=true; break; fi
  sleep 1
done
$ok || { pm2 logs "$APP_NAME" --lines 30 --nostream; die "Server start nahi hua. Upar ke logs mujhe bhejein."; }
green "✔ NeelHub chal raha hai: http://127.0.0.1:$PORT"

# ── 6. nginx (sirf neelhub ki file) ─────────────────────────
step "6/6  nginx"
BACKUP=""
if [[ -f "$NGINX_AVAIL" ]]; then
  BACKUP="$NGINX_AVAIL.bak.$(date +%s)"
  cp "$NGINX_AVAIL" "$BACKUP"
fi

if [[ -f "$NGINX_AVAIL" ]] && grep -q 'managed by Certbot' "$NGINX_AVAIL"; then
  # SSL lag chuka hai: sirf port update karo, certbot ki lines na chheden.
  sed -i "s|proxy_pass http://127.0.0.1:[0-9]*;|proxy_pass http://127.0.0.1:$PORT;|" "$NGINX_AVAIL"
else
  cat > "$NGINX_AVAIL" <<EOF
server {
    listen 80;
    listen [::]:80;
    server_name ${DOMAINS[*]};
    client_max_body_size 60m;

    location / {
        proxy_pass http://127.0.0.1:$PORT;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_read_timeout 120s;
    }
}
EOF
fi
[[ -L "$NGINX_ENABLED" ]] || ln -s "$NGINX_AVAIL" "$NGINX_ENABLED"

if nginx -t 2>/tmp/neelhub-nginx-test.log; then
  systemctl reload nginx
  green "✔ nginx reload ho gaya (baqi sites waisi hi chal rahi hain)"
else
  red "nginx test fail hua. NeelHub ki tabdeeli wapas le rahe hain:"
  cat /tmp/neelhub-nginx-test.log
  if [[ -n "$BACKUP" ]]; then mv "$BACKUP" "$NGINX_AVAIL"; else rm -f "$NGINX_ENABLED" "$NGINX_AVAIL"; fi
  die "nginx pehle jaisa hai, koi site affect nahi hui. Upar ka error mujhe bhejein."
fi
[[ -n "$BACKUP" ]] && rm -f "$BACKUP"

# ── SSL (sirf --ssl par) ─────────────────────────────────────
if $WANT_SSL; then
  step "SSL certificate (Let's Encrypt)"
  if ! command -v certbot >/dev/null; then
    apt-get update -qq && apt-get install -y -qq certbot python3-certbot-nginx
  fi
  CERT_ARGS=()
  for d in "${DOMAINS[@]}"; do CERT_ARGS+=(-d "$d"); done
  certbot --nginx "${CERT_ARGS[@]}" --redirect --non-interactive --agree-tos \
    --register-unsafely-without-email --keep-until-expiring \
    || die "SSL nahi laga. Check karein: Cloudflare mein dono A records 'DNS only' (grey) hon aur IP sahi ho."
  green "✔ SSL lag gaya"
fi

# ── Khulasa ──────────────────────────────────────────────────
IP=$(curl -4 -fs --max-time 5 ifconfig.me || hostname -I | awk '{print $1}')
echo
green "══════════════════════════════════════════════"
green " NeelHub deploy mukammal"
green "══════════════════════════════════════════════"
echo " Server IP : $IP"
echo " Port      : $PORT  (pm2 naam: $APP_NAME)"
if [[ -n "$NEW_PASSWORD" ]]; then
  yellow " Admin password: $NEW_PASSWORD"
  yellow " (Isay abhi mehfooz jagah likh lein. Badalna ho to: nano backend/.env)"
fi
echo
if ! $WANT_SSL; then
  echo " Agla qadam:"
  echo "  1. Cloudflare → neelhub.com → DNS: 'A' record '@' aur 'www' → $IP  (DNS only, grey badal)"
  echo "     Zoho ke MX/TXT records ko na chheden."
  echo "  2. 5 minute baad:  sudo bash deploy.sh --ssl"
  echo "  3. Phir Cloudflare mein badal narangi (Proxied) aur SSL/TLS → Full (strict)."
else
  echo " Website: $SITE_URL"
  echo " Admin  : $SITE_URL/admin"
  echo " Ab Cloudflare mein dono records Proxied (narangi) aur SSL/TLS → Full (strict) kar dein."
fi
echo
