#!/bin/bash
# Project setup script

echo "Setting up project..."

# Install dependencies
if [ -f "package.json" ]; then
  npm install
fi

# Copy env file if it doesn't exist
if [ ! -f ".env" ] && [ -f ".env.example" ]; then
  cp .env.example .env
  echo "Created .env from .env.example - fill in your values"
fi

# Setup Ethereum MCP (optional)
if [ ! -d "$HOME/.ethereum-mcp" ]; then
  echo "Ethereum MCP not found. Install from: https://github.com/yourrepo/ethereum-mcp"
fi

echo "Setup complete!"
