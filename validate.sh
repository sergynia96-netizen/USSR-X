#!/bin/bash

echo "🔍 USSR X Complete Validation"
echo "============================="
echo ""

CHECKS_PASSED=0
CHECKS_TOTAL=0

check() {
  ((CHECKS_TOTAL++))
  if eval "$2"; then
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
check "Git installed" "command -v git"

# Project structure
echo ""
echo "📁 Project Structure:"
check "package.json exists" "[ -f package.json ]"
check "backend/package.json exists" "[ -f backend/package.json ]"
check "src/ directory exists" "[ -d src ]"
check "backend/src/ directory exists" "[ -d backend/src ]"
check "docker-compose.yml exists" "[ -f docker-compose.yml ]"

# Configuration
echo ""
echo "⚙️ Configuration:"
check ".env file exists" "[ -f .env ]"
check "vite.config.ts exists" "[ -f vite.config.ts ]"
check "tsconfig.json exists" "[ -f tsconfig.json ]"
check ".cursorrules exists" "[ -f .cursorrules ]"

# Database
echo ""
echo "🗄️ Database:"
check "PostgreSQL schema exists" "[ -f database/init/01-schema.sql ]"

# Dependencies
echo ""
echo "📦 Dependencies:"
check "Frontend dependencies" "[ -d node_modules ]"
check "Backend dependencies" "[ -d backend/node_modules ]"

# Services (if running)
if curl -s http://localhost:3000/health > /dev/null; then
  echo ""
  echo "🚀 Running Services:"
  check "Backend API responds" "curl -sf http://localhost:3000/health"
  check "PostgreSQL port open" "nc -z localhost 5432"
  check "Redis port open" "nc -z localhost 6379"
  check "MongoDB port open" "nc -z localhost 27017"
fi

echo ""
echo "==========================="
echo "📊 Results: $CHECKS_PASSED/$CHECKS_TOTAL checks passed"
echo "==========================="

if [ $CHECKS_PASSED -eq $CHECKS_TOTAL ]; then
  echo "🎉 All checks passed! Ready to launch!"
  exit 0
else
  echo "⚠️ Some checks failed. Review above."
  exit 1
fi
