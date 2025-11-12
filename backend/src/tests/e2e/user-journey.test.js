// USSR X - E2E Tests для пользовательских сценариев
// Полный flow: Регистрация → Пост → Лайк → Комментарий → Чат

import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import request from 'supertest';
import { app } from '../../src/index.js';
import { pgPool } from '../../src/config/database.js';
import { redis } from '../../src/services/redis.js';

describe('Полный пользовательский сценарий E2E', () => {
  let user1Token;
  let user2Token;
  let user1Id;
  let user2Id;
  let postId;
  let commentId;

  // Очистка БД перед тестами
  beforeAll(async () => {
    // Очищаем тестовые данные
    await pgPool.query('DELETE FROM likes WHERE user_id LIKE $1', ['test-%']);
    await pgPool.query('DELETE FROM comments WHERE user_id LIKE $1', ['test-%']);
    await pgPool.query('DELETE FROM posts WHERE user_id LIKE $1', ['test-%']);
    await pgPool.query('DELETE FROM subscriptions WHERE follower_id LIKE $1 OR following_id LIKE $1', ['test-%']);
    await pgPool.query('DELETE FROM notifications WHERE user_id LIKE $1', ['test-%']);
    await pgPool.query('DELETE FROM users WHERE id LIKE $1', ['test-%']);
    
    // Очищаем Redis кэш
    if (redis.isReady) {
      await redis.flushdb();
    }
  });

  afterAll(async () => {
    // Финальная очистка
    await pgPool.query('DELETE FROM likes WHERE user_id LIKE $1', ['test-%']);
    await pgPool.query('DELETE FROM comments WHERE user_id LIKE $1', ['test-%']);
    await pgPool.query('DELETE FROM posts WHERE user_id LIKE $1', ['test-%']);
    await pgPool.query('DELETE FROM subscriptions WHERE follower_id LIKE $1 OR following_id LIKE $1', ['test-%']);
    await pgPool.query('DELETE FROM notifications WHERE user_id LIKE $1', ['test-%']);
    await pgPool.query('DELETE FROM users WHERE id LIKE $1', ['test-%']);
    
    await pgPool.end();
    if (redis.isReady) {
      await redis.quit();
    }
  });

  // 1. РЕГИСТРАЦИЯ ДВУХ ПОЛЬЗОВАТЕЛЕЙ
  describe('Шаг 1: Регистрация пользователей', () => {
    it('Регистрация User 1', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'test_user1',
          email: 'test1@ussrx.com',
          password: 'password123',
          displayName: 'Тестовый Пользователь 1'
        })
        .expect(201);

      expect(response.body).toHaveProperty('user');
      expect(response.body.user).toHaveProperty('id');
      expect(response.body.user.username).toBe('test_user1');
      
      user1Id = response.body.user.id;
      
      // Проверяем, что токены установлены в cookies
      expect(response.headers['set-cookie']).toBeDefined();
      const cookies = response.headers['set-cookie'];
      const accessTokenCookie = cookies.find(c => c.startsWith('accessToken='));
      expect(accessTokenCookie).toBeDefined();
      
      // Сохраняем токен для последующих запросов
      user1Token = accessTokenCookie.split(';')[0].split('=')[1];
    });

    it('Регистрация User 2', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          username: 'test_user2',
          email: 'test2@ussrx.com',
          password: 'password123',
          displayName: 'Тестовый Пользователь 2'
        })
        .expect(201);

      expect(response.body).toHaveProperty('user');
      user2Id = response.body.user.id;
      
      const cookies = response.headers['set-cookie'];
      const accessTokenCookie = cookies.find(c => c.startsWith('accessToken='));
      user2Token = accessTokenCookie.split(';')[0].split('=')[1];
    });

    it('Проверка уникальности username', async () => {
      await request(app)
        .post('/api/auth/register')
        .send({
          username: 'test_user1', // Дубликат
          email: 'test3@ussrx.com',
          password: 'password123',
          displayName: 'Дубликат'
        })
        .expect(400);
    });
  });

  // 2. СОЗДАНИЕ ПОСТА
  describe('Шаг 2: Создание поста', () => {
    it('User 1 создает пост', async () => {
      const response = await request(app)
        .post('/api/posts')
        .set('Cookie', `accessToken=${user1Token}`)
        .send({
          userId: user1Id,
          content: 'Мой первый пост в USSR X! 🚀',
          hashtags: ['test', 'ussrx']
        })
        .expect(201);

      expect(response.body).toHaveProperty('post');
      expect(response.body.post).toHaveProperty('id');
      expect(response.body.post.content).toBe('Мой первый пост в USSR X! 🚀');
      expect(response.body.post.user_id).toBe(user1Id);
      
      postId = response.body.post.id;
    });

    it('Получение поста по ID', async () => {
      const response = await request(app)
        .get(`/api/posts/${postId}`)
        .expect(200);

      expect(response.body).toHaveProperty('id', postId);
      expect(response.body.content).toBe('Мой первый пост в USSR X! 🚀');
    });
  });

  // 3. ВЗАИМОДЕЙСТВИЕ С ДРУГИМ ПОЛЬЗОВАТЕЛЕМ
  describe('Шаг 3: Взаимодействие между пользователями', () => {
    it('User 2 подписывается на User 1', async () => {
      const response = await request(app)
        .post(`/api/users/${user1Id}/follow`)
        .set('Cookie', `accessToken=${user2Token}`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
    });

    it('User 2 лайкает пост User 1', async () => {
      const response = await request(app)
        .post(`/api/posts/${postId}/like`)
        .set('Cookie', `accessToken=${user2Token}`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('likesCount');
      expect(response.body.likesCount).toBeGreaterThan(0);
    });

    it('Проверка счетчика лайков', async () => {
      const response = await request(app)
        .get(`/api/posts/${postId}`)
        .expect(200);

      expect(response.body.likes_count).toBeGreaterThan(0);
    });

    it('User 2 комментирует пост User 1', async () => {
      const response = await request(app)
        .post(`/api/posts/${postId}/comments`)
        .set('Cookie', `accessToken=${user2Token}`)
        .send({
          userId: user2Id,
          content: 'Отличный пост! 👍'
        })
        .expect(201);

      expect(response.body).toHaveProperty('comment');
      expect(response.body.comment).toHaveProperty('id');
      expect(response.body.comment.content).toBe('Отличный пост! 👍');
      
      commentId = response.body.comment.id;
    });

    it('User 1 отвечает на комментарий User 2', async () => {
      const response = await request(app)
        .post(`/api/posts/${postId}/comments`)
        .set('Cookie', `accessToken=${user1Token}`)
        .send({
          userId: user1Id,
          content: 'Спасибо! 🎉',
          parentCommentId: commentId
        })
        .expect(201);

      expect(response.body.comment.parent_comment_id).toBe(commentId);
    });
  });

  // 4. ПРОВЕРКА REAL-TIME УВЕДОМЛЕНИЙ
  describe('Шаг 4: Real-time уведомления', () => {
    it('User 1 получает уведомления', async () => {
      // Ждем немного для обработки уведомлений
      await new Promise(resolve => setTimeout(resolve, 500));

      const response = await request(app)
        .get('/api/notifications')
        .set('Cookie', `accessToken=${user1Token}`)
        .query({ userId: user1Id })
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      
      // Должны быть уведомления о лайке и комментарии
      const likeNotification = response.body.find(n => n.type === 'like');
      const commentNotification = response.body.find(n => n.type === 'comment');
      
      expect(likeNotification).toBeDefined();
      expect(commentNotification).toBeDefined();
    });

    it('Подсчет непрочитанных уведомлений', async () => {
      const response = await request(app)
        .get('/api/notifications')
        .set('Cookie', `accessToken=${user1Token}`)
        .query({ userId: user1Id, unreadOnly: true })
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });
  });

  // 5. ЛЕНТА НОВОСТЕЙ
  describe('Шаг 5: Лента новостей', () => {
    it('User 2 видит пост User 1 в ленте "Подписки"', async () => {
      const response = await request(app)
        .get('/api/posts')
        .set('Cookie', `accessToken=${user2Token}`)
        .query({ filter: 'following', userId: user2Id })
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      const user1Post = response.body.find(p => p.user_id === user1Id);
      expect(user1Post).toBeDefined();
    });

    it('Лента "Для вас" содержит посты', async () => {
      const response = await request(app)
        .get('/api/posts')
        .set('Cookie', `accessToken=${user2Token}`)
        .query({ filter: 'for_you', userId: user2Id })
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  // 6. ПОИСК
  describe('Шаг 6: Поиск', () => {
    it('Поиск пользователей', async () => {
      const response = await request(app)
        .get('/api/search/users')
        .query({ q: 'test_user' })
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });

    it('Поиск постов', async () => {
      const response = await request(app)
        .get('/api/search/posts')
        .query({ q: 'USSR' })
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  // 7. ПРОФИЛЬ ПОЛЬЗОВАТЕЛЯ
  describe('Шаг 7: Профиль пользователя', () => {
    it('Получение профиля User 1', async () => {
      const response = await request(app)
        .get(`/api/users/${user1Id}`)
        .expect(200);

      expect(response.body).toHaveProperty('id', user1Id);
      expect(response.body).toHaveProperty('username', 'test_user1');
    });

    it('Статистика подписок User 1', async () => {
      const response = await request(app)
        .get(`/api/users/${user1Id}/stats`)
        .expect(200);

      expect(response.body).toHaveProperty('followersCount');
      expect(response.body).toHaveProperty('followingCount');
      expect(response.body.followersCount).toBeGreaterThan(0);
    });
  });

  // 8. ОТПИСКА И УДАЛЕНИЕ
  describe('Шаг 8: Отписка и удаление', () => {
    it('User 2 отписывается от User 1', async () => {
      const response = await request(app)
        .delete(`/api/users/${user1Id}/follow`)
        .set('Cookie', `accessToken=${user2Token}`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
    });

    it('User 2 удаляет лайк', async () => {
      const response = await request(app)
        .delete(`/api/posts/${postId}/like`)
        .set('Cookie', `accessToken=${user2Token}`)
        .expect(200);

      expect(response.body).toHaveProperty('success', true);
    });
  });
});

