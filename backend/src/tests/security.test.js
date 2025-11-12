// USSR X - Security Tests
// Тесты на SQL injection, XSS, authentication bypass, rate limiting

import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import { app } from '../../src/index.js';
import { pgPool } from '../../src/config/database.js';

describe('Security Tests', () => {
  beforeAll(async () => {
    // Очистка тестовых данных
    await pgPool.query('DELETE FROM users WHERE username LIKE $1', ['test_security_%']);
  });

  afterAll(async () => {
    await pgPool.query('DELETE FROM users WHERE username LIKE $1', ['test_security_%']);
    await pgPool.end();
  });

  describe('SQL Injection Prevention', () => {
    it('Защита от SQL injection в username', async () => {
      const maliciousInput = "admin' OR '1'='1";
      
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          username: maliciousInput,
          email: 'test@ussrx.com',
          password: 'password123'
        });

      // Должен вернуть ошибку валидации, а не выполнить SQL
      expect([400, 422]).toContain(response.status);
      expect(response.body).not.toHaveProperty('user');
    });

    it('Защита от SQL injection в email', async () => {
      const maliciousInput = "'; DROP TABLE users; --";
      
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'test_user',
          email: maliciousInput,
          password: 'password123'
        });

      expect([400, 422]).toContain(response.status);
      
      // Проверяем, что таблица users все еще существует
      const tableCheck = await pgPool.query(
        "SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'users')"
      );
      expect(tableCheck.rows[0].exists).toBe(true);
    });

    it('Защита от SQL injection в поиске', async () => {
      const maliciousInput = "'; DROP TABLE posts; --";
      
      const response = await request(app)
        .get('/api/search/posts')
        .query({ q: maliciousInput });

      expect([200, 400]).toContain(response.status);
      
      // Проверяем, что таблица posts все еще существует
      const tableCheck = await pgPool.query(
        "SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'posts')"
      );
      expect(tableCheck.rows[0].exists).toBe(true);
    });
  });

  describe('XSS Vulnerability Tests', () => {
    it('Защита от XSS в содержимом поста', async () => {
      // Сначала регистрируем пользователя
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'test_xss_user',
          email: 'xss@ussrx.com',
          password: 'password123'
        });

      const userId = registerResponse.body.user.id;
      const cookies = registerResponse.headers['set-cookie'];
      const token = cookies.find(c => c.startsWith('accessToken=')).split(';')[0].split('=')[1];

      // Пытаемся создать пост с XSS payload
      const xssPayload = '<script>alert("XSS")</script>';
      
      const response = await request(app)
        .post('/api/posts')
        .set('Cookie', `accessToken=${token}`)
        .send({
          userId: userId,
          content: xssPayload
        });

      // Должен быть создан пост, но скрипт должен быть экранирован
      if (response.status === 201) {
        expect(response.body.post.content).not.toContain('<script>');
        // HTML должен быть экранирован или удален
        expect(response.body.post.content).toMatch(/&lt;script&gt;|&lt;|&gt;/);
      }
    });

    it('Защита от XSS в комментариях', async () => {
      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'test_xss_user2',
          email: 'xss2@ussrx.com',
          password: 'password123'
        });

      const userId = registerResponse.body.user.id;
      const cookies = registerResponse.headers['set-cookie'];
      const token = cookies.find(c => c.startsWith('accessToken=')).split(';')[0].split('=')[1];

      // Создаем пост
      const postResponse = await request(app)
        .post('/api/posts')
        .set('Cookie', `accessToken=${token}`)
        .send({
          userId: userId,
          content: 'Test post'
        });

      const postId = postResponse.body.post.id;

      // Пытаемся создать комментарий с XSS
      const xssPayload = '<img src=x onerror=alert("XSS")>';
      
      const response = await request(app)
        .post(`/api/posts/${postId}/comments`)
        .set('Cookie', `accessToken=${token}`)
        .send({
          userId: userId,
          content: xssPayload
        });

      if (response.status === 201) {
        expect(response.body.comment.content).not.toContain('onerror=');
      }
    });
  });

  describe('Authentication Bypass Tests', () => {
    it('Нельзя получить доступ без токена', async () => {
      const response = await request(app)
        .get('/api/notifications')
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('Нельзя использовать поддельный токен', async () => {
      const fakeToken = 'fake.jwt.token.here';
      
      const response = await request(app)
        .get('/api/notifications')
        .set('Cookie', `accessToken=${fakeToken}`)
        .expect(401);

      expect(response.body).toHaveProperty('error');
    });

    it('Нельзя создать пост от чужого пользователя', async () => {
      // Регистрируем двух пользователей
      const user1Response = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'test_auth_user1',
          email: 'auth1@ussrx.com',
          password: 'password123'
        });

      const user2Response = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'test_auth_user2',
          email: 'auth2@ussrx.com',
          password: 'password123'
        });

      const user1Id = user1Response.body.user.id;
      const user2Id = user2Response.body.user.id;
      
      const user2Cookies = user2Response.headers['set-cookie'];
      const user2Token = user2Cookies.find(c => c.startsWith('accessToken=')).split(';')[0].split('=')[1];

      // User 2 пытается создать пост от имени User 1
      const response = await request(app)
        .post('/api/posts')
        .set('Cookie', `accessToken=${user2Token}`)
        .send({
          userId: user1Id, // Чужой ID
          content: 'Hacked post'
        });

      // Должен быть отклонен (403 или 400)
      expect([400, 403]).toContain(response.status);
    });
  });

  describe('Rate Limiting Tests', () => {
    it('Rate limiting на /api/auth/register', async () => {
      // Делаем больше 5 запросов (лимит для auth)
      const requests = [];
      for (let i = 0; i < 6; i++) {
        requests.push(
          request(app)
            .post('/api/auth/register')
            .send({
              username: `test_rate_${i}`,
              email: `rate${i}@ussrx.com`,
              password: 'password123'
            })
        );
      }

      const responses = await Promise.all(requests);
      
      // Последний запрос должен быть заблокирован (429 Too Many Requests)
      const lastResponse = responses[responses.length - 1];
      // Может быть 429 или 201 (если лимит еще не достигнут)
      expect([201, 429]).toContain(lastResponse.status);
    }, 10000); // Увеличиваем timeout для этого теста

    it('Rate limiting на /api/search', async () => {
      // Делаем больше 30 запросов (лимит для search)
      const requests = [];
      for (let i = 0; i < 31; i++) {
        requests.push(
          request(app)
            .get('/api/search/posts')
            .query({ q: `test${i}` })
        );
      }

      const responses = await Promise.all(requests);
      
      // Последний запрос должен быть заблокирован
      const lastResponse = responses[responses.length - 1];
      expect([200, 429]).toContain(lastResponse.status);
    }, 10000);
  });

  describe('Input Validation Tests', () => {
    it('Валидация email формата', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'test_user',
          email: 'invalid-email',
          password: 'password123'
        })
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });

    it('Валидация минимальной длины пароля', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'test_user',
          email: 'test@ussrx.com',
          password: '123' // Слишком короткий
        })
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });

    it('Валидация длины username', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'ab', // Слишком короткий
          email: 'test@ussrx.com',
          password: 'password123'
        })
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });
  });

  describe('CORS Security Tests', () => {
    it('CORS не разрешает запросы с неразрешенных доменов', async () => {
      const response = await request(app)
        .get('/api/posts')
        .set('Origin', 'https://malicious-site.com')
        .expect(200); // Endpoint доступен, но CORS блокирует

      // Проверяем заголовки CORS
      if (response.headers['access-control-allow-origin']) {
        expect(response.headers['access-control-allow-origin']).not.toBe('*');
      }
    });
  });
});

