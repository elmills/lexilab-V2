#!/usr/bin/env bash
# Regenerates local secret files from Codespaces secrets (which are injected as
# environment variables into every Codespace). Safe to run on every rebuild.
# The files it writes (.mcp.json, .env.local) are gitignored and never committed.
set -euo pipefail
cd "$(dirname "$0")/.."

# envsubst ships in gettext-base; install if the image doesn't have it.
if ! command -v envsubst >/dev/null 2>&1; then
  sudo apt-get update -qq && sudo apt-get install -y -qq gettext-base
fi

# --- .mcp.json (GitHub MCP token comes from the Codespaces secret) ---
if [ -n "${GHUB_PERSONAL_ACCESS_TOKEN:-}" ]; then
  envsubst '${GHUB_PERSONAL_ACCESS_TOKEN}' < .mcp.json.template > .mcp.json
  echo "setup-secrets: wrote .mcp.json"
else
  echo "setup-secrets: WARNING GHUB_PERSONAL_ACCESS_TOKEN not set - skipping .mcp.json"
fi

# --- .env.local (Supabase values come from Codespaces secrets) ---
cat > .env.local <<EOF
NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL:-}
NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY:-}
SUPABASE_SERVICE_ROLE_KEY=${SUPABASE_SERVICE_ROLE_KEY:-}
EOF
echo "setup-secrets: wrote .env.local"
