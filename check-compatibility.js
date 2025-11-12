#!/usr/bin/env node
// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - Compatibility Check Script                           ║
// ║              Скрипт проверки совместимости системы                         ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { execSync } from 'child_process';
import { existsSync } from 'fs';
import { readFileSync } from 'fs';

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

const checkmarks = {
  pass: `${colors.green}✓${colors.reset}`,
  fail: `${colors.red}✗${colors.reset}`,
  warn: `${colors.yellow}⚠${colors.reset}`,
};

let errors = 0;
let warnings = 0;

function log(message, type = 'info') {
  const prefix = type === 'error' ? checkmarks.fail : type === 'warn' ? checkmarks.warn : checkmarks.pass;
  console.log(`${prefix} ${message}`);
}

function checkCommand(command, versionFlag = '--version') {
  try {
    const output = execSync(`${command} ${versionFlag}`, { encoding: 'utf-8', stdio: 'pipe' });
    return { success: true, version: output.trim().split('\n')[0] };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

function checkPort(port) {
  try {
    // Windows
    if (process.platform === 'win32') {
      try {
        execSync(`netstat -an | findstr ":${port} "`, { stdio: 'pipe' });
        return false; // Порт занят
      } catch {
        return true; // Порт свободен
      }
    } else {
      // Linux/macOS
      try {
        execSync(`lsof -i :${port}`, { stdio: 'pipe' });
        return false; // Порт занят
      } catch {
        return true; // Порт свободен
      }
    }
  } catch {
    return true; // По умолчанию считаем свободным
  }
}

function checkVersion(version, minVersion) {
  const v1 = version.split('.').map(Number);
  const v2 = minVersion.split('.').map(Number);
  
  for (let i = 0; i < Math.max(v1.length, v2.length); i++) {
    const n1 = v1[i] || 0;
    const n2 = v2[i] || 0;
    if (n1 > n2) return true;
    if (n1 < n2) return false;
  }
  return true;
}

console.log(`${colors.cyan}╔════════════════════════════════════════════════════════════════╗${colors.reset}`);
console.log(`${colors.cyan}║   USSR X - Compatibility Check                                ║${colors.reset}`);
console.log(`${colors.cyan}╚════════════════════════════════════════════════════════════════╝${colors.reset}\n`);

// 1. Проверка Node.js
console.log(`${colors.blue}📦 Node.js${colors.reset}`);
const nodeCheck = checkCommand('node');
if (nodeCheck.success) {
  const nodeVersion = nodeCheck.version.match(/v?(\d+\.\d+\.\d+)/)?.[1] || 'unknown';
  if (checkVersion(nodeVersion, '20.0.0')) {
    log(`Node.js ${nodeVersion} (требуется >= 20.0.0)`, 'info');
  } else {
    log(`Node.js ${nodeVersion} (требуется >= 20.0.0)`, 'error');
    errors++;
  }
} else {
  log('Node.js не установлен', 'error');
  errors++;
}

// 2. Проверка npm
console.log(`\n${colors.blue}📦 npm${colors.reset}`);
const npmCheck = checkCommand('npm');
if (npmCheck.success) {
  const npmVersion = npmCheck.version.match(/(\d+\.\d+\.\d+)/)?.[1] || 'unknown';
  log(`npm ${npmVersion}`, 'info');
} else {
  log('npm не установлен', 'error');
  errors++;
}

// 3. Проверка Docker
console.log(`\n${colors.blue}🐳 Docker${colors.reset}`);
const dockerCheck = checkCommand('docker');
if (dockerCheck.success) {
  const dockerVersion = dockerCheck.version.match(/(\d+\.\d+\.\d+)/)?.[1] || 'unknown';
  log(`Docker ${dockerVersion}`, 'info');
} else {
  log('Docker не установлен (требуется для запуска БД)', 'warn');
  warnings++;
}

// 4. Проверка Docker Compose
console.log(`\n${colors.blue}🐳 Docker Compose${colors.reset}`);
const composeCheck = checkCommand('docker-compose', 'version') || checkCommand('docker', 'compose version');
if (composeCheck?.success || (dockerCheck.success && checkCommand('docker', 'compose version').success)) {
  log('Docker Compose доступен', 'info');
} else {
  log('Docker Compose не найден (требуется для запуска сервисов)', 'warn');
  warnings++;
}

// 5. Проверка портов
console.log(`\n${colors.blue}🔌 Порты${colors.reset}`);
const requiredPorts = [
  { port: 3000, name: 'Backend API' },
  { port: 5173, name: 'Frontend Dev Server' },
  { port: 5432, name: 'PostgreSQL' },
  { port: 6379, name: 'Redis' },
  { port: 27017, name: 'MongoDB' },
  { port: 9200, name: 'Elasticsearch' },
  { port: 9000, name: 'MinIO' },
];

for (const { port, name } of requiredPorts) {
  const isFree = checkPort(port);
  if (isFree) {
    log(`Порт ${port} (${name}) свободен`, 'info');
  } else {
    log(`Порт ${port} (${name}) занят - убедитесь, что сервис не запущен`, 'warn');
    warnings++;
  }
}

// 6. Проверка файлов конфигурации
console.log(`\n${colors.blue}📁 Конфигурация${colors.reset}`);

const configFiles = [
  { path: 'package.json', name: 'Frontend package.json' },
  { path: 'backend/package.json', name: 'Backend package.json' },
  { path: 'docker-compose.yml', name: 'Docker Compose' },
  { path: 'backend/.env.example', name: 'Backend .env.example' },
];

for (const { path, name } of configFiles) {
  if (existsSync(path)) {
    log(`${name} найден`, 'info');
  } else {
    log(`${name} не найден`, 'warn');
    warnings++;
  }
}

// 7. Проверка переменных окружения
console.log(`\n${colors.blue}🔐 Переменные окружения${colors.reset}`);
if (existsSync('backend/.env')) {
  log('backend/.env найден', 'info');
  try {
    const envContent = readFileSync('backend/.env', 'utf-8');
    const requiredVars = ['JWT_SECRET', 'POSTGRES_PASSWORD', 'REDIS_PASSWORD'];
    const missingVars = requiredVars.filter(varName => !envContent.includes(varName));
    if (missingVars.length === 0) {
      log('Все обязательные переменные окружения присутствуют', 'info');
    } else {
      log(`Отсутствуют переменные: ${missingVars.join(', ')}`, 'warn');
      warnings++;
    }
  } catch (error) {
    log('Не удалось прочитать .env файл', 'warn');
    warnings++;
  }
} else {
  log('backend/.env не найден (создайте из .env.example)', 'warn');
  warnings++;
}

// 8. Проверка зависимостей
console.log(`\n${colors.blue}📦 Зависимости${colors.reset}`);
if (existsSync('node_modules')) {
  log('Frontend зависимости установлены', 'info');
} else {
  log('Frontend зависимости не установлены (запустите: npm install)', 'warn');
  warnings++;
}

if (existsSync('backend/node_modules')) {
  log('Backend зависимости установлены', 'info');
} else {
  log('Backend зависимости не установлены (запустите: cd backend && npm install)', 'warn');
  warnings++;
}

// Итоги
console.log(`\n${colors.cyan}╔════════════════════════════════════════════════════════════════╗${colors.reset}`);
console.log(`${colors.cyan}║   Результаты проверки                                         ║${colors.reset}`);
console.log(`${colors.cyan}╚════════════════════════════════════════════════════════════════╝${colors.reset}\n`);

if (errors === 0 && warnings === 0) {
  console.log(`${colors.green}✅ Все проверки пройдены! Система готова к запуску.${colors.reset}\n`);
  process.exit(0);
} else {
  if (errors > 0) {
    console.log(`${colors.red}❌ Найдено критических ошибок: ${errors}${colors.reset}`);
    console.log(`${colors.yellow}⚠️  Найдено предупреждений: ${warnings}${colors.reset}\n`);
    console.log(`${colors.yellow}💡 Рекомендации:${colors.reset}`);
    console.log(`   - Установите недостающие компоненты`);
    console.log(`   - Проверьте занятые порты`);
    console.log(`   - Создайте файл backend/.env из .env.example\n`);
    process.exit(1);
  } else {
    console.log(`${colors.yellow}⚠️  Найдено предупреждений: ${warnings}${colors.reset}`);
    console.log(`${colors.green}✅ Критических ошибок не найдено. Можно продолжать.${colors.reset}\n`);
    process.exit(0);
  }
}

