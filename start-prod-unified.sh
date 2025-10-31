#!/bin/bash
# USSR X - Production Deployment Script

set -e

echo "🚀 USSR X - Production Deployment"
echo "=================================="
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Build frontend
echo -e "${YELLOW}Building frontend...${NC}"
npm install
npm run build
echo -e "${GREEN}✅ Frontend built${NC}"
echo ""

# Build backend Docker image
echo -e "${YELLOW}Building backend Docker image...${NC}"
docker build -t ussrx-backend:latest ./backend
echo -e "${GREEN}✅ Backend image built${NC}"
echo ""

# Start with docker-compose
echo -e "${YELLOW}Starting production services...${NC}"
NODE_ENV=production docker-compose up -d
echo -e "${GREEN}✅ Services started${NC}"
echo ""

# Wait for services to be healthy
echo -e "${YELLOW}Waiting for health checks...${NC}"
sleep 20
echo ""

# Check health
echo -e "${YELLOW}Checking service health...${NC}"
HEALTH_STATUS=$(curl -s http://localhost:3000/health || echo "failed")

if [[ $HEALTH_STATUS == *"ok"* ]]; then
  echo -e "${GREEN}✅ Backend is healthy${NC}"
else
  echo -e "${RED}❌ Backend health check failed${NC}"
  docker-compose logs backend
  exit 1
fi

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}✅ USSR X is running in production!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "📍 ${GREEN}API:${NC}        http://localhost:3000"
echo -e "📍 ${GREEN}Health:${NC}     http://localhost:3000/health"
echo -e "📍 ${GREEN}WebSocket:${NC}  ws://localhost:3000"
echo ""
echo -e "${YELLOW}View logs: docker-compose logs -f${NC}"
echo -e "${YELLOW}Stop: docker-compose down${NC}"
echo ""

