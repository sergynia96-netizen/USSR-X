# ╔════════════════════════════════════════════════════════════════════════════╗
# ║              USSR X - Compatibility Check Script (PowerShell)               ║
# ║              Скрипт проверки совместимости системы для Windows              ║
# ╚════════════════════════════════════════════════════════════════════════════╝

$errors = 0
$warnings = 0

function Write-ColorOutput($ForegroundColor) {
    $fc = $host.UI.RawUI.ForegroundColor
    $host.UI.RawUI.ForegroundColor = $ForegroundColor
    if ($args) {
        Write-Output $args
    }
    $host.UI.RawUI.ForegroundColor = $fc
}

function Test-Command($command) {
    try {
        $null = Get-Command $command -ErrorAction Stop
        return $true
    } catch {
        return $false
    }
}

function Get-Version($command, $versionFlag = "--version") {
    try {
        $output = & $command $versionFlag 2>&1 | Select-Object -First 1
        return $output.ToString().Trim()
    } catch {
        return $null
    }
}

function Test-Port($port) {
    try {
        $connection = Test-NetConnection -ComputerName localhost -Port $port -WarningAction SilentlyContinue -InformationLevel Quiet
        return $connection
    } catch {
        return $false
    }
}

Write-ColorOutput Cyan "╔════════════════════════════════════════════════════════════════╗"
Write-ColorOutput Cyan "║   USSR X - Compatibility Check                                ║"
Write-ColorOutput Cyan "╚════════════════════════════════════════════════════════════════╝"
Write-Output ""

# 1. Проверка Node.js
Write-ColorOutput Blue "📦 Node.js"
if (Test-Command "node") {
    $nodeVersion = Get-Version "node"
    if ($nodeVersion -match "v(\d+)\.(\d+)\.(\d+)") {
        $major = [int]$matches[1]
        if ($major -ge 20) {
            Write-ColorOutput Green "✓ Node.js $nodeVersion (требуется >= 20.0.0)"
        } else {
            Write-ColorOutput Red "✗ Node.js $nodeVersion (требуется >= 20.0.0)"
            $errors++
        }
    } else {
        Write-ColorOutput Green "✓ Node.js $nodeVersion"
    }
} else {
    Write-ColorOutput Red "✗ Node.js не установлен"
    $errors++
}

# 2. Проверка npm
Write-Output ""
Write-ColorOutput Blue "📦 npm"
if (Test-Command "npm") {
    $npmVersion = Get-Version "npm"
    Write-ColorOutput Green "✓ npm $npmVersion"
} else {
    Write-ColorOutput Red "✗ npm не установлен"
    $errors++
}

# 3. Проверка Docker
Write-Output ""
Write-ColorOutput Blue "🐳 Docker"
if (Test-Command "docker") {
    $dockerVersion = Get-Version "docker"
    Write-ColorOutput Green "✓ Docker $dockerVersion"
} else {
    Write-ColorOutput Yellow "⚠ Docker не установлен (требуется для запуска БД)"
    $warnings++
}

# 4. Проверка Docker Compose
Write-Output ""
Write-ColorOutput Blue "🐳 Docker Compose"
if (Test-Command "docker-compose") {
    Write-ColorOutput Green "✓ Docker Compose доступен"
} elseif (Test-Command "docker") {
    try {
        $null = docker compose version 2>&1
        Write-ColorOutput Green "✓ Docker Compose доступен"
    } catch {
        Write-ColorOutput Yellow "⚠ Docker Compose не найден"
        $warnings++
    }
} else {
    Write-ColorOutput Yellow "⚠ Docker Compose не найден"
    $warnings++
}

# 5. Проверка портов
Write-Output ""
Write-ColorOutput Blue "🔌 Порты"
$requiredPorts = @(
    @{Port = 3000; Name = "Backend API"},
    @{Port = 5173; Name = "Frontend Dev Server"},
    @{Port = 5432; Name = "PostgreSQL"},
    @{Port = 6379; Name = "Redis"},
    @{Port = 27017; Name = "MongoDB"},
    @{Port = 9200; Name = "Elasticsearch"},
    @{Port = 9000; Name = "MinIO"}
)

foreach ($portInfo in $requiredPorts) {
    $isInUse = Test-Port $portInfo.Port
    if ($isInUse) {
        Write-ColorOutput Yellow "⚠ Порт $($portInfo.Port) ($($portInfo.Name)) занят"
        $warnings++
    } else {
        Write-ColorOutput Green "✓ Порт $($portInfo.Port) ($($portInfo.Name)) свободен"
    }
}

# 6. Проверка файлов конфигурации
Write-Output ""
Write-ColorOutput Blue "📁 Конфигурация"
$configFiles = @(
    @{Path = "package.json"; Name = "Frontend package.json"},
    @{Path = "backend\package.json"; Name = "Backend package.json"},
    @{Path = "docker-compose.yml"; Name = "Docker Compose"},
    @{Path = "backend\.env.example"; Name = "Backend .env.example"}
)

foreach ($file in $configFiles) {
    if (Test-Path $file.Path) {
        Write-ColorOutput Green "✓ $($file.Name) найден"
    } else {
        Write-ColorOutput Yellow "⚠ $($file.Name) не найден"
        $warnings++
    }
}

# 7. Проверка переменных окружения
Write-Output ""
Write-ColorOutput Blue "🔐 Переменные окружения"
if (Test-Path "backend\.env") {
    Write-ColorOutput Green "✓ backend\.env найден"
    $envContent = Get-Content "backend\.env" -Raw
    $requiredVars = @("JWT_SECRET", "POSTGRES_PASSWORD", "REDIS_PASSWORD")
    $missingVars = $requiredVars | Where-Object { $envContent -notmatch $_ }
    if ($missingVars.Count -eq 0) {
        Write-ColorOutput Green "✓ Все обязательные переменные окружения присутствуют"
    } else {
        Write-ColorOutput Yellow "⚠ Отсутствуют переменные: $($missingVars -join ', ')"
        $warnings++
    }
} else {
    Write-ColorOutput Yellow "⚠ backend\.env не найден (создайте из .env.example)"
    $warnings++
}

# 8. Проверка зависимостей
Write-Output ""
Write-ColorOutput Blue "📦 Зависимости"
if (Test-Path "node_modules") {
    Write-ColorOutput Green "✓ Frontend зависимости установлены"
} else {
    Write-ColorOutput Yellow "⚠ Frontend зависимости не установлены (запустите: npm install)"
    $warnings++
}

if (Test-Path "backend\node_modules") {
    Write-ColorOutput Green "✓ Backend зависимости установлены"
} else {
    Write-ColorOutput Yellow "⚠ Backend зависимости не установлены (запустите: cd backend && npm install)"
    $warnings++
}

# Итоги
Write-Output ""
Write-ColorOutput Cyan "╔════════════════════════════════════════════════════════════════╗"
Write-ColorOutput Cyan "║   Результаты проверки                                         ║"
Write-ColorOutput Cyan "╚════════════════════════════════════════════════════════════════╝"
Write-Output ""

if ($errors -eq 0 -and $warnings -eq 0) {
    Write-ColorOutput Green "✅ Все проверки пройдены! Система готова к запуску."
    Write-Output ""
    exit 0
} else {
    if ($errors -gt 0) {
        Write-ColorOutput Red "❌ Найдено критических ошибок: $errors"
        Write-ColorOutput Yellow "⚠️  Найдено предупреждений: $warnings"
        Write-Output ""
        Write-ColorOutput Yellow "💡 Рекомендации:"
        Write-Output "   - Установите недостающие компоненты"
        Write-Output "   - Проверьте занятые порты"
        Write-Output "   - Создайте файл backend\.env из .env.example"
        Write-Output ""
        exit 1
    } else {
        Write-ColorOutput Yellow "⚠️  Найдено предупреждений: $warnings"
        Write-ColorOutput Green "✅ Критических ошибок не найдено. Можно продолжать."
        Write-Output ""
        exit 0
    }
}

