# Slop Starter Kit

A dev template for building apps with AI assistance (Claude Code, Cursor, etc).

## Quick Start

### Option 1: Cursor
1. Clone this repo into your project folder
2. Cursor automatically reads `.cursorrules` for AI context
3. Fill in `CLAUDE.md` with your project details
4. Start building

### Option 2: Claude Code
1. Clone this repo into your project folder
2. Claude Code reads `CLAUDE.md` for project context
3. Fill in project-specific details in `CLAUDE.md`
4. Run `./scripts/setup.sh` to initialize

### Option 3: Copy into existing project
```bash
# Copy just the AI context files
cp CLAUDE.md .cursorrules .gitignore your-project/
```

## What's Included

| File | Purpose |
|------|---------|
| `CLAUDE.md` | AI assistant context - fill in your project details |
| `.cursorrules` | Cursor IDE rules (auto-loaded) |
| `.env.example` | Environment variables template |
| `.gitignore` | Standard ignores for Node/Next.js |
| `scripts/setup.sh` | One-command project init |
| `scripts/dev.sh` | Start dev server |
| `reference/prd-rules.md` | PRD formatting guidelines |
| `skills/ethereum/` | Ethereum MCP setup docs |

## Ethereum MCP (Optional)

For on-chain data access:

1. Clone the MCP: `git clone https://github.com/patmilkgallon/ethereum-mcp ~/.ethereum-mcp`
2. Install: `cd ~/.ethereum-mcp && npm install && npm run build`
3. Copy `config/mcporter.json.example` to your config and add your Etherscan API key
4. See `skills/ethereum/README.md` for usage

## Customizing

1. Update `CLAUDE.md` with your:
   - Project name and description
   - Tech stack
   - File structure
   - Key files to reference

2. Update `.cursorrules` if you have different conventions

3. Add project-specific scripts to `scripts/`

## Tips

- Keep `CLAUDE.md` updated as your project evolves
- Add important architectural decisions to help the AI understand context
- List key files the AI should reference for complex features
