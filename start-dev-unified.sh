#!/bin/bash
# USSR X - Unified Development Startup Script

set -e

echo "🚀 USSR X - Complete Development Startup"
echo "========================================"
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Check prerequisites
check_command() {
  if ! command -v $1 &> /dev/null; then
    echo -e "${RED}❌ $1 not found!${NC}"
    exit 1
  fi
}

echo -e "${YELLOW}Checking prerequisites...${NC}"
check_command node
check_command docker
check_command docker-compose
echo -e "${GREEN}✅ All prerequisites OK${NC}"
echo ""

# Start Docker services
echo -e "${YELLOW}Starting Docker services...${NC}"
docker-compose up -d
echo -e "${GREEN}✅ Docker services started${NC}"
echo ""

# Wait for databases
echo -e "${YELLOW}Waiting for databases to be ready...${NC}"
sleep 15
echo -e "${GREEN}✅ Databases ready${NC}"
echo ""

# Install dependencies (if needed)
if [ ! -d "node_modules" ]; then
  echo -e "${YELLOW}Installing frontend dependencies...${NC}"
  npm install
  echo -e "${GREEN}✅ Frontend dependencies installed${NC}"
fi

if [ ! -d "backend/node_modules" ]; then
  echo -e "${YELLOW}Installing backend dependencies...${NC}"
  cd backend && npm install && cd ..
  echo -e "${GREEN}✅ Backend dependencies installed${NC}"
fi

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}🎉 USSR X Development Environment Ready!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "${YELLOW}Starting services...${NC}"
echo ""

# Start backend and frontend concurrently
(
  cd backend && npm run dev
) &
BACKEND_PID=$!

npm run dev &
FRONTEND_PID=$!

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}✅ USSR X is running!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "📍 ${GREEN}Frontend:${NC}   http://localhost:5173"
echo -e "📍 ${GREEN}Backend API:${NC}  http://localhost:3000"
echo -e "📍 ${GREEN}WebSocket:${NC}   ws://localhost:3000"
echo -e "📍 ${GREEN}Health:${NC}      http://localhost:3000/health"
echo -e "📍 ${GREEN}PostgreSQL:${NC}  localhost:5432"
echo -e "📍 ${GREEN}Redis:${NC}       localhost:6379"
echo -e "📍 ${GREEN}MongoDB:${NC}     localhost:27017"
echo -e "📍 ${GREEN}MinIO:${NC}       http://localhost:9000"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop all services${NC}"
echo ""

# Trap to cleanup
cleanup() {
  echo ""
  echo -e "${YELLOW}Shutting down...${NC}"
  kill $BACKEND_PID 2>/dev/null || true
  kill $FRONTEND_PID 2>/dev/null || true
  docker-compose down
  echo -e "${GREEN}✅ All services stopped${NC}"
  exit 0
}

trap cleanup SIGINT SIGTERM

wait

