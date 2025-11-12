// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              HTTP SIGNATURE для ActivityPub                                ║
// ║              Реализация RFC 9421 для подписания HTTP запросов              ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import crypto from 'crypto';

/**
 * Подписание HTTP запроса для ActivityPub
 * 
 * Реализация: https://datatracker.ietf.org/doc/html/rfc9421
 * 
 * @param {string} url - URL запроса
 * @param {string} method - HTTP метод (GET, POST, etc.)
 * @param {Object} body - Тело запроса (будет сериализовано в JSON)
 * @param {string} privateKeyPem - Приватный ключ в PEM формате
 * @param {string} keyId - Key ID для подписи (обычно actorUrl#main-key)
 * @returns {Object} Объект с заголовками для HTTP запроса
 */
export function signRequest(url, method, body, privateKeyPem, keyId) {
  const urlObj = new URL(url);
  const date = new Date().toUTCString();
  
  const digest = body
    ? `SHA-256=${crypto.createHash('sha256').update(JSON.stringify(body)).digest('base64')}`
    : undefined;

  // Строка для подписи
  const signatureString = [
    `(request-target): ${method.toLowerCase()} ${urlObj.pathname}`,
    `host: ${urlObj.host}`,
    `date: ${date}`,
    digest ? `digest: ${digest}` : null
  ].filter(Boolean).join('\n');

  // Создаем подпись
  const signer = crypto.createSign('sha256');
  signer.update(signatureString);
  signer.end();

  const signature = signer.sign(privateKeyPem, 'base64');

  // Формируем заголовок Signature
  const signatureHeader = [
    `keyId="${keyId}"`,
    'algorithm="rsa-sha256"',
    `headers="(request-target) host date${digest ? ' digest' : ''}"`,
    `signature="${signature}"`
  ].join(',');

  return {
    'Date': date,
    'Signature': signatureHeader,
    ...(digest && { 'Digest': digest })
  };
}

/**
 * Проверка подписи входящего запроса
 * 
 * @param {Object} req - Express request объект
 * @param {string} publicKeyPem - Публичный ключ в PEM формате
 * @returns {Promise<boolean>} true если подпись валидна
 */
export async function verifySignature(req, publicKeyPem) {
  const signatureHeader = req.headers['signature'];
  if (!signatureHeader) return false;

  // Парсим заголовок Signature
  const params = {};
  signatureHeader.split(',').forEach(param => {
    const [key, value] = param.split('=');
    params[key.trim()] = value.replace(/"/g, '');
  });

  const headers = params.headers.split(' ');

  // Восстанавливаем строку подписи
  const signatureString = headers.map(header => {
    if (header === '(request-target)') {
      return `(request-target): ${req.method.toLowerCase()} ${req.path}`;
    }
    return `${header}: ${req.headers[header.toLowerCase()]}`;
  }).join('\n');

  // Проверяем подпись
  const verifier = crypto.createVerify('sha256');
  verifier.update(signatureString);
  verifier.end();

  return verifier.verify(publicKeyPem, params.signature, 'base64');
}

/**
 * Извлечение Key ID из заголовка Signature
 * 
 * @param {string} signatureHeader - Значение заголовка Signature
 * @returns {string|null} Key ID или null
 */
export function extractKeyId(signatureHeader) {
  if (!signatureHeader) return null;
  
  const match = signatureHeader.match(/keyId="([^"]+)"/);
  return match ? match[1] : null;
}

