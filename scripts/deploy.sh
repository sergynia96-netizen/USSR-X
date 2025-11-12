#!/bin/bash

# USSR X Production Deployment Script
set -e

echo "🚩 Deploying USSR X to Production..."

# 1. Pull latest code
echo "📥 Pulling latest changes..."
git pull origin main

# 2. Build frontend
echo "🏗️ Building frontend..."
npm run build

# 3. Build Docker images
echo "🐳 Building Docker images..."
docker-compose -f docker-compose.prod.yml build

# 4. Database migrations
echo "📊 Running migrations..."
docker-compose -f docker-compose.prod.yml run --rm backend npm run migrate

# 5. Stop old containers
echo "🛑 Stopping old containers..."
docker-compose -f docker-compose.prod.yml down

# 6. Start new containers
echo "🚀 Starting new containers..."
docker-compose -f docker-compose.prod.yml up -d

# 7. Health check
echo "🏥 Health check..."
sleep 10

for i in {1..30}; do
  if curl -f http://localhost/api/health > /dev/null 2>&1; then
    echo "✅ Deployment successful!"
    exit 0
  fi
  echo "⏳ Waiting for services... ($i/30)"
  sleep 2
done

echo "❌ Deployment failed - services not responding"
exit 1

