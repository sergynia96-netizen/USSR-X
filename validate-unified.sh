#!/bin/bash
# USSR X - Complete Validation Script

echo "🔍 USSR X Complete Validation"
echo "============================="
echo ""

CHECKS_PASSED=0
CHECKS_TOTAL=0

check() {
  ((CHECKS_TOTAL++))
  if eval "$2" &> /dev/null; then
    echo "✅ $1"
    ((CHECKS_PASSED++))
  else
    echo "❌ $1"
  fi
}

# Environment checks
echo "🔧 Environment:"
check "Node.js installed" "command -v node"
check "Docker installed" "command -v docker"
check "Docker Compose installed" "command -v docker-compose"
check "Git installed" "command -v git"

# Project structure
echo ""
echo "📁 Project Structure:"
check "package.json exists" "[ -f package.json ]"
check "backend/package.json exists" "[ -f backend/package.json ]"
check "src/ directory exists" "[ -d src ]"
check "backend/src/ directory exists" "[ -d backend/src ]"
check "docker-compose.yml exists" "[ -f docker-compose.yml ]"
check "tsconfig.json exists" "[ -f tsconfig.json ]"

# Backend files
echo ""
echo "⚙️ Backend Structure:"
check "backend/src/index.js exists" "[ -f backend/src/index.js ]"
check "backend/src/config/environment.js exists" "[ -f backend/src/config/environment.js ]"
check "backend/src/config/database.js exists" "[ -f backend/src/config/database.js ]"
check "backend/Dockerfile exists" "[ -f backend/Dockerfile ]"

# Frontend files
echo ""
echo "🎨 Frontend Structure:"
check "src/components/ exists" "[ -d src/components ]"
check "src/pages/ exists" "[ -d src/pages ]"
check "vite.config.ts exists" "[ -f vite.config.ts ]"

# Dependencies
echo ""
echo "📦 Dependencies:"
check "Frontend dependencies installed" "[ -d node_modules ]"
check "Backend dependencies installed" "[ -d backend/node_modules ]"

# Services (if running)
echo ""
echo "🚀 Services (if running):"
if curl -sf http://localhost:3000/health > /dev/null 2>&1; then
  check "Backend API responds" "curl -sf http://localhost:3000/health"
  check "PostgreSQL port open" "nc -z localhost 5432"
  check "Redis port open" "nc -z localhost 6379"
  check "MongoDB port open" "nc -z localhost 27017"
  check "MinIO port open" "nc -z localhost 9000"
else
  echo "⏸️  Services not running (start with ./start-dev-unified.sh)"
fi

echo ""
echo "==========================="
echo "📊 Results: $CHECKS_PASSED/$CHECKS_TOTAL checks passed"
echo "==========================="

if [ $CHECKS_PASSED -eq $CHECKS_TOTAL ]; then
  echo "🎉 All checks passed! Ready to launch!"
  exit 0
else
  FAILED=$((CHECKS_TOTAL - CHECKS_PASSED))
  echo "⚠️  $FAILED checks failed. Review above."
  exit 1
fi

