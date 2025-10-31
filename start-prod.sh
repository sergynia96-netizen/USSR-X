#!/bin/bash

set -e

echo "🚀 USSR X - Production Deployment"
echo "=================================="

# Build frontend
echo "Building frontend..."
npm ci
npm run build

# Build backend Docker image
echo "Building backend Docker image..."
docker build -t ussrx-backend:latest ./backend

# Start with docker-compose
echo "Starting production services..."
docker-compose -f docker-compose.yml up -d

# Start with PM2 (optional, for bare metal)
if command -v pm2 &> /dev/null; then
  echo "Starting with PM2..."
  pm2 start ecosystem.config.js
  pm2 save
fi

echo ""
echo "✅ USSR X is running in production!"
echo "📍 API: $(curl -s http://localhost:3000/health | jq .)"
