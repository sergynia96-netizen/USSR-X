# USSR X - Security Implementation Guide (OWASP Top 10)

## Обзор

Этот документ описывает комплексную реализацию защиты от OWASP Top 10 угроз для приложения USSR X.

## A01: Broken Access Control - Нарушение контроля доступа

### Реализация

**Файлы:**
- `backend/src/middleware/security-auth.js`

**Компоненты:**
1. **JWT Authentication с blacklist**
   - Проверка токенов в Redis blacklist при logout
   - Валидация подписи и срока действия
   - Проверка существования и активности пользователя

2. **Role-Based Access Control (RBAC)**
   ```javascript
   requireRole('admin', 'moderator')
   ```

3. **Resource Ownership Checks**
   ```javascript
   requireOwnership(async (req) => {
     const resource = await getResource(req.params.id);
     return resource.user_id;
   })
   ```

**Использование:**
```javascript
import { authenticateJWT, requireRole, requireOwnership } from './middleware/security-auth.js';

// JWT auth с blacklist
app.use('/api/protected', authenticateJWT);

// RBAC
app.use('/api/admin', authenticateJWT, requireRole('admin'));

// Ownership check
app.delete('/api/posts/:id', 
  authenticateJWT, 
  requireOwnership(getPostOwnerId),
  deletePost
);
```

## A02: Cryptographic Failures - Криптографические ошибки

### Реализация

**Файлы:**
- `backend/src/utils/encryption.js`

**Компоненты:**
1. **Bcrypt для паролей** (12 rounds)
   ```javascript
   const hash = await encryption.hashPassword(password);
   const isValid = await encryption.verifyPassword(password, hash);
   ```

2. **AES-256-GCM для sensitive data**
   ```javascript
   const encrypted = encryption.encrypt(sensitiveData);
   const decrypted = encryption.decrypt(encrypted);
   ```

3. **HMAC для подписей**
   ```javascript
   const signature = encryption.sign(data, secret);
   const isValid = encryption.verifySignature(data, signature, secret);
   ```

**Критично:** 
- Никогда не храните пароли в plaintext
- Используйте `ENCRYPTION_KEY` из environment variables (64 hex chars)
- Bcrypt rounds: минимум 12

## A03: Injection - SQL Injection, NoSQL Injection, Command Injection

### Реализация

**Файлы:**
- `backend/src/middleware/validation-security.js`

**Компоненты:**
1. **Parameterized Queries**
   ```javascript
   // ✅ GOOD
   await pool.query('SELECT * FROM users WHERE id = $1', [userId]);
   
   // ❌ BAD
   await pool.query(`SELECT * FROM users WHERE id = '${userId}'`);
   ```

2. **Input Validation с express-validator**
   ```javascript
   import { validators } from './middleware/validation-security.js';
   
   app.post('/api/posts',
     validators.postContent(),
     validators.stringArray('tags'),
     createPost
   );
   ```

3. **XSS Protection**
   ```javascript
   import { sanitizeHTML } from './middleware/validation-security.js';
   const safe = sanitizeHTML(userInput);
   ```

4. **Command Injection Protection**
   ```javascript
   import { sanitizeFilename } from './middleware/validation-security.js';
   const safe = sanitizeFilename(filename);
   ```

## A04: Insecure Design - Rate Limiting и Брутфорс защита

### Реализация

**Файлы:**
- `backend/src/middleware/rate-limit-security.js`

**Компоненты:**
1. **Token Bucket Rate Limiting**
   ```javascript
   import { rateLimit } from './middleware/rate-limit-security.js';
   
   app.use('/api/auth/login', rateLimit({
     capacity: 10,
     refillRate: 1,
     keyGenerator: (req) => req.ip
   }));
   ```

2. **Brute Force Protection**
   ```javascript
   import { bruteForceProtection } from './middleware/rate-limit-security.js';
   
   const lockStatus = await bruteForceProtection.isLocked(username);
   if (lockStatus.locked) {
     return { error: 'Account locked', remainingTime: lockStatus.remainingTime };
   }
   
   // После неудачной попытки
   await bruteForceProtection.recordFailedAttempt(username);
   
   // После успешного входа
   await bruteForceProtection.resetAttempts(username);
   ```

3. **Distributed Rate Limiting**
   ```javascript
   import { DistributedRateLimiter } from './middleware/rate-limit-security.js';
   
   const limiter = new DistributedRateLimiter();
   const result = await limiter.checkLimit(key, 100, 60); // 100 req/min
   ```

**Настройки:**
- Максимум попыток: 5
- Время блокировки: 15 минут
- Хранение в Redis

## A05: Security Misconfiguration - Helmet.js и Security Headers

### Реализация

**Файлы:**
- `backend/src/middleware/security-headers.js`

**Компоненты:**
1. **Security Headers**
   ```javascript
   import { securityHeaders, corsConfig, hppProtection } from './middleware/security-headers.js';
   
   app.use(securityHeaders());
   app.use(corsConfig());
   app.use(hppProtection());
   ```

2. **Content Security Policy (CSP)**
   - Настроен для блокировки XSS
   - Разрешены только trusted sources

3. **HSTS (HTTP Strict Transport Security)**
   - 1 год max-age
   - includeSubDomains
   - preload enabled

4. **CORS Whitelist**
   - Только разрешенные origins
   - Credentials support

**Использование:**
```javascript
import { 
  securityHeaders, 
  corsConfig, 
  hppProtection,
  requestId,
  securityAuditLog 
} from './middleware/security-headers.js';

app.use(requestId);
app.use(securityHeaders());
app.use(corsConfig());
app.use(hppProtection());
app.use(securityAuditLog);
```

## A06: Vulnerable and Outdated Components

### Реализация

**Файлы:**
- `backend/package.json`
- `.github/workflows/security-scan.yml`

**Компоненты:**
1. **npm audit scripts**
   ```bash
   npm run audit              # Проверка уязвимостей
   npm run audit:fix          # Автоматическое исправление
   npm run audit:production   # Только production dependencies
   npm run check:updates      # Проверка обновлений
   ```

2. **CI/CD Security Scanning**
   - Еженедельный автоматический audit
   - Snyk integration (опционально)
   - OWASP Dependency Check

**Использование:**
```bash
# Локальная проверка
cd backend
npm run audit

# Проверка обновлений
npm run check:updates

# Обновление minor версий
npm run update:minor
```

## A07: Identification and Authentication Failures

### Реализация

**Файлы:**
- `backend/src/services/auth-security-service.js`

**Компоненты:**
1. **Secure Login с Brute Force Protection**
   ```javascript
   import authSecurityService from './services/auth-security-service.js';
   
   const result = await authSecurityService.login(username, password, ip, userAgent);
   ```

2. **Two-Factor Authentication (TOTP)**
   ```javascript
   // Setup 2FA
   const { secret, qrCode } = await authSecurityService.setupTwoFactor(userId);
   
   // Enable 2FA
   const { success, backupCodes } = await authSecurityService.enableTwoFactor(userId, totpCode);
   
   // Verify 2FA
   const result = await authSecurityService.verifyTwoFactor(tempToken, totpCode);
   ```

3. **Login Activity Tracking**
   - Запись всех попыток входа
   - Уведомления о новых устройствах
   - Security logging

**Настройки:**
- 2FA: TOTP (Time-based One-Time Password)
- Backup codes: 10 одноразовых кодов
- QR code generation для настройки

## A08: Software and Data Integrity Failures

### Реализация

**Файлы:**
- `backend/src/middleware/integrity.js`

**Компоненты:**
1. **Webhook Signature Verification**
   ```javascript
   import { verifyWebhookSignature } from './middleware/integrity.js';
   
   app.post('/webhooks/stripe',
     express.json(),
     verifyWebhookSignature(process.env.STRIPE_WEBHOOK_SECRET),
     handleStripeWebhook
   );
   ```

2. **Subresource Integrity (SRI)**
   ```javascript
   import { generateSRI } from './middleware/integrity.js';
   
   const sri = generateSRI(content);
   // Использовать в HTML: <script integrity="${sri}">
   ```

**Использование:**
- Stripe webhooks
- GitHub webhooks
- Любые внешние webhooks

## A09: Security Logging and Monitoring Failures

### Реализация

**Файлы:**
- `backend/src/services/security-logger.js`

**Компоненты:**
1. **Security Event Logging**
   ```javascript
   import securityLogger from './services/security-logger.js';
   
   securityLogger.logAuthAttempt(username, success, ip, reason);
   securityLogger.logAuthzFailure(userId, resource, action, reason);
   securityLogger.logRateLimitExceeded(key, limit);
   securityLogger.logSuspiciousActivity(type, details);
   ```

2. **Winston + Elasticsearch**
   - Console logging (development)
   - File logging (production)
   - Elasticsearch integration (опционально)

**События:**
- AUTH_ATTEMPT
- AUTHZ_FAILURE
- RATE_LIMIT_EXCEEDED
- SUSPICIOUS_ACTIVITY

## A10: Server-Side Request Forgery (SSRF)

### Реализация

**Файлы:**
- `backend/src/middleware/ssrf-protection.js`

**Компоненты:**
1. **SSRF Protection**
   ```javascript
   import ssrfProtection from './middleware/ssrf-protection.js';
   
   // Validate URL перед запросом
   await ssrfProtection.validateURL(urlString);
   
   // Safe HTTP client
   const response = await ssrfProtection.fetch(urlString, options);
   ```

2. **Blocked Networks**
   - Private IPv4 ranges (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16)
   - Loopback (127.0.0.0/8, ::1)
   - Link-local (169.254.0.0/16)
   - Cloud metadata endpoints

**Использование:**
```javascript
// При обработке URL от пользователя
try {
  await ssrfProtection.validateURL(userProvidedUrl);
  const response = await ssrfProtection.fetch(userProvidedUrl);
} catch (error) {
  return { error: 'Invalid URL' };
}
```

## Production Security Checklist

### Authentication & Authorization
- [x] JWT tokens с коротким TTL (15 минут)
- [x] Refresh tokens в httpOnly cookies
- [x] Brute force protection (5 попыток, 15 минут блокировка)
- [x] 2FA (TOTP) для критичных операций
- [x] RBAC для разделения доступа
- [x] Password policy (min 8 chars, uppercase, lowercase, number)
- [x] Account lockout после неудачных попыток

### Data Protection
- [x] HTTPS everywhere (TLS 1.3)
- [x] Bcrypt для паролей (12+ rounds)
- [x] AES-256-GCM для sensitive data
- [ ] Database encryption at rest
- [ ] Encrypted backups

### Input Validation
- [x] express-validator для всех inputs
- [x] SQL injection protection (parameterized queries)
- [x] XSS protection (HTML escaping)
- [ ] CSRF tokens
- [x] File upload validation (type, size, content)

### Rate Limiting
- [x] Global rate limit (100 req/15min)
- [x] Auth endpoints (10 req/15min)
- [x] API tier-based limits
- [ ] DDoS protection (Cloudflare)

### Security Headers
- [x] helmet.js configured
- [x] CSP headers
- [x] HSTS enabled
- [x] X-Frame-Options: DENY
- [x] X-Content-Type-Options: nosniff

### Logging & Monitoring
- [x] Security event logging (Elasticsearch)
- [x] Failed login attempts tracking
- [x] Suspicious activity alerts
- [x] Rate limit exceeded logging
- [ ] Log rotation и retention policy

### Dependencies
- [x] npm audit (weekly)
- [ ] Snyk monitoring
- [x] Automated dependency updates
- [x] OWASP Dependency Check

### Infrastructure
- [ ] Firewall configured (только нужные порты)
- [ ] VPN для admin access
- [x] Separate production/staging environments
- [ ] Database backups (daily)
- [ ] Incident response plan

### Code Security
- [x] No secrets in code (use env variables)
- [ ] Code review process
- [ ] Static code analysis (SonarQube)
- [ ] Penetration testing (quarterly)

## Environment Variables

```bash
# JWT
JWT_SECRET=your-secret-key-here
JWT_ACCESS_EXPIRY=900
JWT_REFRESH_EXPIRY=604800

# Encryption
ENCRYPTION_KEY=64-hex-characters-encryption-key-here
BCRYPT_ROUNDS=12

# Security
CORS_ORIGINS=https://ussrx.com,https://www.ussrx.com
CORS_CREDENTIALS=true

# Webhooks
STRIPE_WEBHOOK_SECRET=whsec_...
GITHUB_WEBHOOK_SECRET=...

# Elasticsearch (для security logging)
ELASTICSEARCH_URL=http://localhost:9200
ELASTICSEARCH_USERNAME=...
ELASTICSEARCH_PASSWORD=...
```

## Тестирование

```bash
# Security tests
npm run test:security

# Load testing
npm run test:load

# Audit
npm run audit
```

## Дополнительные ресурсы

- [OWASP Top 10 2021](https://owasp.org/Top10/)
- [OWASP Cheat Sheets](https://cheatsheetseries.owasp.org/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)

