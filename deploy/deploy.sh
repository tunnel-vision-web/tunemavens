#!/usr/bin/env bash
# ==========================================================================
# TuneMavens — deploy script  (runs on VPS via GitHub Actions SSH step)
# ==========================================================================
# Required env vars (set by the workflow):
#   APP_DOMAIN, MONGO_URL, DB_NAME, JWT_SECRET, EMERGENT_LLM_KEY, GIT_SHA
# ==========================================================================
set -euo pipefail

APP_DIR="/opt/tunemavens"
APP_USER="tunemavens"
HBUILDS_DIR="$APP_DIR/domains/tunemavens.com/hbuilds/last-source"
if [ -d "$HBUILDS_DIR/.git" ]; then
  REPO_DIR="$HBUILDS_DIR"
else
  REPO_DIR="$APP_DIR/repo"
fi
SHARED_DIR="$APP_DIR/shared"

run_as_app() {
  if id "$APP_USER" >/dev/null 2>&1; then
    sudo -u "$APP_USER" "$@"
  else
    "$@"
  fi
}

echo "==> Deploying commit ${GIT_SHA:-unknown} (repo=$REPO_DIR)"

# --------------------------------------------------------------------------
# 1. Pull latest code (and keep /opt/tunemavens/repo in sync for systemd)
# --------------------------------------------------------------------------
if [ ! -d "$REPO_DIR/.git" ]; then
  echo "==> Cloning repo for the first time"
  run_as_app git clone https://github.com/tunnel-vision-web/tunemavens.git "$REPO_DIR"
else
  echo "==> Pulling latest from main in $REPO_DIR"
  run_as_app git -C "$REPO_DIR" fetch --prune origin
  run_as_app git -C "$REPO_DIR" reset --hard origin/main
fi

if [ "$REPO_DIR" != "$APP_DIR/repo" ]; then
  if [ ! -d "$APP_DIR/repo/.git" ]; then
    echo "==> Cloning $APP_DIR/repo for systemd backend"
    run_as_app git clone https://github.com/tunnel-vision-web/tunemavens.git "$APP_DIR/repo"
  else
    echo "==> Syncing $APP_DIR/repo to origin/main for systemd backend"
    run_as_app git -C "$APP_DIR/repo" fetch --prune origin
    run_as_app git -C "$APP_DIR/repo" reset --hard origin/main
  fi
fi

# --------------------------------------------------------------------------
# 2. Build the Vite frontend workspaces
# --------------------------------------------------------------------------
echo "==> Installing frontend workspace dependencies"
run_as_app bash -c "cd '$REPO_DIR' && npm install --silent"

echo "==> Building frontend workspace bundles (VITE_API_BASE_URL=https://api.tunemavens.com)"
run_as_app bash -c "cd '$REPO_DIR' && VITE_API_BASE_URL='https://api.tunemavens.com' npm run build:portal && VITE_API_BASE_URL='https://api.tunemavens.com' npm run build:tunestream && VITE_API_BASE_URL='https://api.tunemavens.com' npm run build:syncmavens"

echo "==> Deploying frontend static sites atomically"

sync_dir_atomically() {
  local src_dist=$1
  local target_dir=$2
  if [ "$src_dist" = "$target_dir" ]; then
    return 0
  fi
  local new_dir="${target_dir}_new"
  local old_dir="${target_dir}_old"

  run_as_app mkdir -p "$(dirname "$target_dir")"
  run_as_app rm -rf "$new_dir"
  run_as_app mkdir -p "$new_dir"
  run_as_app cp -r "$src_dist/"* "$new_dir/"

  if [ -d "$target_dir" ]; then
    run_as_app mv "$target_dir" "$old_dir"
  fi
  run_as_app mv "$new_dir" "$target_dir"
  run_as_app rm -rf "$old_dir"
}

deploy_app_atomically() {
  local app_name=$1
  local src_dist=$2

  echo "==> Atomic deploy for $app_name"
  # 1. Standard /opt/tunemavens/dist/<app> path
  sync_dir_atomically "$src_dist" "$APP_DIR/dist/$app_name"
  # 2. Live Nginx hbuilds path served by /etc/nginx/conf.d/tunemavens.conf
  sync_dir_atomically "$src_dist" "$HBUILDS_DIR/apps/$app_name/dist"
}

deploy_app_atomically "portal" "$REPO_DIR/apps/portal/dist"
deploy_app_atomically "tunestream" "$REPO_DIR/apps/tunestream/dist"
deploy_app_atomically "syncmavens" "$REPO_DIR/apps/syncmavens/dist"

# --------------------------------------------------------------------------
# 3. Backend Python venv + dependencies
# --------------------------------------------------------------------------
sync_backend_venv() {
  local bdir="$1/backend"
  if [ ! -d "$bdir" ]; then
    return 0
  fi
  if [ ! -d "$bdir/.venv" ]; then
    echo "==> Creating Python venv in $bdir/.venv"
    local PYTHON_BIN
    PYTHON_BIN="$(command -v python3.11 || command -v python3.12 || command -v python3)"
    run_as_app "$PYTHON_BIN" -m venv "$bdir/.venv"
  fi
  echo "==> Installing backend dependencies in $bdir/.venv"
  run_as_app "$bdir/.venv/bin/pip" install -q -r "$bdir/requirements.txt"
}

sync_backend_venv "$REPO_DIR"
if [ "$REPO_DIR" != "$APP_DIR/repo" ]; then
  sync_backend_venv "$APP_DIR/repo"
fi

# --------------------------------------------------------------------------
# 4. Write backend env file (idempotent)
# --------------------------------------------------------------------------
echo "==> Writing backend environment file"
mkdir -p "$SHARED_DIR"
# Preserve existing RESEND_API_KEY / RESEND_FROM on VPS if not passed by CI
if [ -z "${RESEND_API_KEY:-}" ] && [ -f "$SHARED_DIR/backend.env" ]; then
  RESEND_API_KEY=$(grep -E '^RESEND_API_KEY=' "$SHARED_DIR/backend.env" | head -n1 | cut -d= -f2- || true)
fi
if [ -z "${RESEND_FROM:-}" ] && [ -f "$SHARED_DIR/backend.env" ]; then
  RESEND_FROM=$(grep -E '^RESEND_FROM=' "$SHARED_DIR/backend.env" | head -n1 | cut -d= -f2- || true)
fi
for _k in PUBLIC_API_URL FRONTEND_URL META_GRAPH_VERSION META_APP_ID META_APP_SECRET THREADS_APP_ID THREADS_APP_SECRET OAUTH_TOKEN_ENCRYPTION_KEY; do
  if [ -z "${!_k:-}" ] && [ -f "$SHARED_DIR/backend.env" ]; then
    _val=$(grep -E "^${_k}=" "$SHARED_DIR/backend.env" | head -n1 | cut -d= -f2- || true)
    printf -v "$_k" '%s' "$_val"
  fi
done
cat > "$SHARED_DIR/backend.env" <<ENV
MONGO_URL=${MONGO_URL:-}
MONGO_USER=${MONGO_USER:-}
MONGO_PASSWORD=${MONGO_PASSWORD:-}
MONGO_HOST=${MONGO_HOST:-}
MONGO_SCHEME=${MONGO_SCHEME:-mongodb+srv}
MONGO_OPTIONS=${MONGO_OPTIONS:-retryWrites=true&w=majority}
DB_NAME=${DB_NAME:-intermaven}
JWT_SECRET=${JWT_SECRET}
EMERGENT_LLM_KEY=${EMERGENT_LLM_KEY:-}
RESEND_API_KEY=${RESEND_API_KEY:-}
RESEND_FROM=${RESEND_FROM:-TuneMavens <hello@tunemavens.com>}
APP_DOMAIN=${APP_DOMAIN}
CORS_ORIGINS=https://${APP_DOMAIN},https://www.${APP_DOMAIN},https://tunestream.co,https://www.tunestream.co,https://syncmavens.com,https://www.syncmavens.com,https://intermaven.io,https://www.intermaven.io
COOKIE_DOMAIN=.${APP_DOMAIN}
COOKIE_SECURE=true
COOKIE_SAMESITE=lax
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=10080
PUBLIC_API_URL=${PUBLIC_API_URL:-https://api.${APP_DOMAIN}}
FRONTEND_URL=${FRONTEND_URL:-https://${APP_DOMAIN}}
META_GRAPH_VERSION=${META_GRAPH_VERSION:-v21.0}
META_APP_ID=${META_APP_ID:-}
META_APP_SECRET=${META_APP_SECRET:-}
THREADS_APP_ID=${THREADS_APP_ID:-}
THREADS_APP_SECRET=${THREADS_APP_SECRET:-}
OAUTH_TOKEN_ENCRYPTION_KEY=${OAUTH_TOKEN_ENCRYPTION_KEY:-}
ENV
if id "$APP_USER" >/dev/null 2>&1; then
  chown "$APP_USER:$APP_USER" "$SHARED_DIR/backend.env"
fi
chmod 600 "$SHARED_DIR/backend.env"

# --------------------------------------------------------------------------
# 5. Ensure Nginx allows large audio mix uploads (up to 250MB) without touching certbot SSL config
# --------------------------------------------------------------------------
echo "==> Ensuring Nginx large upload limits"
cat > /etc/nginx/conf.d/00-tunemavens-uploads.conf <<'NGX_UPLOADS'
client_max_body_size 250M;
client_body_timeout 300s;
proxy_read_timeout 300s;
proxy_send_timeout 300s;
NGX_UPLOADS
if ! nginx -t >/dev/null 2>&1; then
  rm -f /etc/nginx/conf.d/00-tunemavens-uploads.conf
fi

# --------------------------------------------------------------------------
# 6. Restart backend + reload nginx
# --------------------------------------------------------------------------
echo "==> Ensuring tunemavens-backend.service points to $APP_DIR/repo/backend"
cat >/etc/systemd/system/tunemavens-backend.service <<UNIT
[Unit]
Description=TuneMavens FastAPI backend
After=network.target mongod.service

[Service]
Type=simple
User=$APP_USER
Group=$APP_USER
WorkingDirectory=$APP_DIR/repo/backend
EnvironmentFile=$APP_DIR/shared/backend.env
ExecStart=$APP_DIR/repo/backend/.venv/bin/uvicorn server:app --host 127.0.0.1 --port 8001 --workers 2
Restart=on-failure
RestartSec=5
KillSignal=SIGTERM
TimeoutStopSec=30

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable tunemavens-backend || true

# If an older intermaven.service or stray uvicorn is holding port 8001, stop it first
if systemctl is-active --quiet intermaven 2>/dev/null; then
  echo "==> Stopping legacy intermaven.service so tunemavens-backend can bind :8001"
  systemctl stop intermaven || true
fi
fuser -k 8001/tcp >/dev/null 2>&1 || true

echo "==> Restarting tunemavens-backend"
systemctl restart tunemavens-backend

echo "==> Reloading nginx"
systemctl reload nginx || systemctl restart nginx

echo "==> Deploy complete — serving commit ${GIT_SHA:-unknown}"