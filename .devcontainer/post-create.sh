#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# LexiLab — Container post-create setup
# Runs ONCE when the container is first created.
# ─────────────────────────────────────────────────────────────────────────────
set -euo pipefail

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

step()  { echo -e "\n${BLUE}▶ $1${NC}"; }
ok()    { echo -e "${GREEN}✓ $1${NC}"; }
line()  { echo -e "${BLUE}────────────────────────────────────────${NC}"; }

line
echo -e "${BLUE}  LexiLab — Dev Container Setup${NC}"
line

step "Installing Node modules"
npm install
ok "Project dependencies installed."

step "Installing Global CLI Tools (Vercel, Supabase, Claude Code)"
npm install -g vercel@latest supabase @anthropic-ai/claude-code --silent
ok "Vercel, Supabase, and Claude Code installed globally."

step "Setting up Claude Code MCP Servers"
mkdir -p ~/.claude
cat << 'EOF' > ~/.claude/claude.json
{
  "mcpServers": {
    "supabase": {
      "command": "npx",
      "args": ["-y", "@supabase/mcp"]
    },
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"]
    }
  }
}
EOF
ok "Supabase and GitHub MCP servers configured for Claude Code."

step "Adding useful aliases and environment variables"
ALIASES="
# LexiLab Custom Aliases
alias dev=\"npm run dev\"                            # Start Next.js local server
alias sb=\"supabase\"                                  # Supabase CLI shorthand
alias sbs=\"supabase start\"                           # Start local Supabase stack
alias sbstop=\"supabase stop\"                         # Stop local Supabase stack
alias sbstatus=\"supabase status\"                     # Show local URLs + ports
alias vc=\"vercel\"                                    # Vercel CLI shorthand

# Auto-map existing GitHub tokens for the MCP Server
if [ -n \"\${GITHUB_TOKEN:-}\" ]; then
  export GITHUB_PERSONAL_ACCESS_TOKEN=\"\$GITHUB_TOKEN\"
elif [ -n \"\${GH_TOKEN:-}\" ]; then
  export GITHUB_PERSONAL_ACCESS_TOKEN=\"\$GH_TOKEN\"
fi
"

if ! grep -q "# LexiLab Custom Aliases" ~/.bashrc; then
  echo "$ALIASES" >> ~/.bashrc
fi

if [ -f ~/.zshrc ] && ! grep -q "# LexiLab Custom Aliases" ~/.zshrc; then
  echo "$ALIASES" >> ~/.zshrc
fi
ok "Aliases and token mappings added."

line
echo ""
echo -e "${GREEN}  Container ready.${NC}"
echo ""
echo "  Useful commands to get started:"
echo "  dev              → start local Next.js dev server on :3000"
echo "  sbs              → start local Supabase stack (DB + Studio)"
echo "  claude           → launch Claude Code"
echo ""
echo -e "${YELLOW}  First-time steps:${NC}"
echo "  claude login     → authenticate Claude Code"
echo "  vc login         → authenticate Vercel CLI"
line
