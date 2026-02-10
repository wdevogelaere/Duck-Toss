#!/bin/bash
# Start development server

if [ -f "package.json" ]; then
  npm run dev
else
  echo "No package.json found. Initialize your project first."
fi
