#!/bin/bash
# ╔════════════════════════════════════════════════════════════════════════════╗
# ║              USSR X - Compatibility Check Script (Bash)                    ║
# ║              Скрипт проверки совместимости системы для Linux/macOS         ║
# ╚════════════════════════════════════════════════════════════════════════════╝

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

errors=0
warnings=0

check_command() {
    if command -v "$1" >/dev/null 2>&1; then
        return 0
    else
        return 1
    fi
}

get_version() {
    local cmd=$1
    local flag=${2:-"--version"}
    if check_command "$cmd"; then
        $cmd $flag 2>&1 | head -n 1 | tr -d '\n'
    else
        echo ""
    fi
}

check_port() {
    local port=$1
    if command -v lsof >/dev/null 2>&1; then
        lsof -i :$port >/dev/null 2>&1
        return $?
    elif command -v netstat >/dev/null 2>&1; then
        netstat -an 2>/dev/null | grep -q ":$port " && return 0 || return 1
    else
        return 1
    fi
}

echo -e "${CYAN}╔════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║   USSR X - Compatibility Check                                ║${NC}"
echo -e "${CYAN}╚════════════════════════════════════════════════════════════════╝${NC}"
echo ""

# 1. Проверка Node.js
echo -e "${BLUE}📦 Node.js${NC}"
if check_command node; then
    node_version=$(get_version node)
    if echo "$node_version" | grep -qE "v?([2-9][0-9]|[1-9][0-9][0-9])"; then
        major=$(echo "$node_version" | grep -oE "v?([0-9]+)" | grep -oE "[0-9]+" | head -n 1)
        if [ "$major" -ge 20 ]; then
            echo -e "${GREEN}✓${NC} Node.js $node_version (требуется >= 20.0.0)"
        else
            echo -e "${RED}✗${NC} Node.js $node_version (требуется >= 20.0.0)"
            ((errors++))
        fi
    else
        echo -e "${GREEN}✓${NC} Node.js $node_version"
    fi
else
    echo -e "${RED}✗${NC} Node.js не установлен"
    ((errors++))
fi

# 2. Проверка npm
echo ""
echo -e "${BLUE}📦 npm${NC}"
if check_command npm; then
    npm_version=$(get_version npm)
    echo -e "${GREEN}✓${NC} npm $npm_version"
else
    echo -e "${RED}✗${NC} npm не установлен"
    ((errors++))
fi

# 3. Проверка Docker
echo ""
echo -e "${BLUE}🐳 Docker${NC}"
if check_command docker; then
    docker_version=$(get_version docker)
    echo -e "${GREEN}✓${NC} Docker $docker_version"
else
    echo -e "${YELLOW}⚠${NC} Docker не установлен (требуется для запуска БД)"
    ((warnings++))
fi

# 4. Проверка Docker Compose
echo ""
echo -e "${BLUE}🐳 Docker Compose${NC}"
if check_command docker-compose; then
    echo -e "${GREEN}✓${NC} Docker Compose доступен"
elif check_command docker && docker compose version >/dev/null 2>&1; then
    echo -e "${GREEN}✓${NC} Docker Compose доступен"
else
    echo -e "${YELLOW}⚠${NC} Docker Compose не найден (требуется для запуска сервисов)"
    ((warnings++))
fi

# 5. Проверка портов
echo ""
echo -e "${BLUE}🔌 Порты${NC}"
ports=("3000:Backend API" "5173:Frontend Dev Server" "5432:PostgreSQL" "6379:Redis" "27017:MongoDB" "9200:Elasticsearch" "9000:MinIO")

for port_info in "${ports[@]}"; do
    port=$(echo $port_info | cut -d: -f1)
    name=$(echo $port_info | cut -d: -f2)
    if check_port $port; then
        echo -e "${YELLOW}⚠${NC} Порт $port ($name) занят - убедитесь, что сервис не запущен"
        ((warnings++))
    else
        echo -e "${GREEN}✓${NC} Порт $port ($name) свободен"
    fi
done

# 6. Проверка файлов конфигурации
echo ""
echo -e "${BLUE}📁 Конфигурация${NC}"
files=("package.json:Frontend package.json" "backend/package.json:Backend package.json" "docker-compose.yml:Docker Compose" "backend/.env.example:Backend .env.example")

for file_info in "${files[@]}"; do
    file=$(echo $file_info | cut -d: -f1)
    name=$(echo $file_info | cut -d: -f2)
    if [ -f "$file" ]; then
        echo -e "${GREEN}✓${NC} $name найден"
    else
        echo -e "${YELLOW}⚠${NC} $name не найден"
        ((warnings++))
    fi
done

# 7. Проверка переменных окружения
echo ""
echo -e "${BLUE}🔐 Переменные окружения${NC}"
if [ -f "backend/.env" ]; then
    echo -e "${GREEN}✓${NC} backend/.env найден"
    if grep -q "JWT_SECRET" backend/.env && grep -q "POSTGRES_PASSWORD" backend/.env && grep -q "REDIS_PASSWORD" backend/.env; then
        echo -e "${GREEN}✓${NC} Все обязательные переменные окружения присутствуют"
    else
        echo -e "${YELLOW}⚠${NC} Отсутствуют некоторые переменные окружения"
        ((warnings++))
    fi
else
    echo -e "${YELLOW}⚠${NC} backend/.env не найден (создайте из .env.example)"
    ((warnings++))
fi

# 8. Проверка зависимостей
echo ""
echo -e "${BLUE}📦 Зависимости${NC}"
if [ -d "node_modules" ]; then
    echo -e "${GREEN}✓${NC} Frontend зависимости установлены"
else
    echo -e "${YELLOW}⚠${NC} Frontend зависимости не установлены (запустите: npm install)"
    ((warnings++))
fi

if [ -d "backend/node_modules" ]; then
    echo -e "${GREEN}✓${NC} Backend зависимости установлены"
else
    echo -e "${YELLOW}⚠${NC} Backend зависимости не установлены (запустите: cd backend && npm install)"
    ((warnings++))
fi

# Итоги
echo ""
echo -e "${CYAN}╔════════════════════════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║   Результаты проверки                                         ║${NC}"
echo -e "${CYAN}╚════════════════════════════════════════════════════════════════╝${NC}"
echo ""

if [ $errors -eq 0 ] && [ $warnings -eq 0 ]; then
    echo -e "${GREEN}✅ Все проверки пройдены! Система готова к запуску.${NC}"
    echo ""
    exit 0
else
    if [ $errors -gt 0 ]; then
        echo -e "${RED}❌ Найдено критических ошибок: $errors${NC}"
        echo -e "${YELLOW}⚠️  Найдено предупреждений: $warnings${NC}"
        echo ""
        echo -e "${YELLOW}💡 Рекомендации:${NC}"
        echo "   - Установите недостающие компоненты"
        echo "   - Проверьте занятые порты"
        echo "   - Создайте файл backend/.env из .env.example"
        echo ""
        exit 1
    else
        echo -e "${YELLOW}⚠️  Найдено предупреждений: $warnings${NC}"
        echo -e "${GREEN}✅ Критических ошибок не найдено. Можно продолжать.${NC}"
        echo ""
        exit 0
    fi
fi

