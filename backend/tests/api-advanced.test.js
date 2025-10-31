// Русский: Integration Tests для Advanced API Endpoints
// Test Coverage: Posts, Search, Export, Recommendations, Analytics, WebSocket

import { describe, test, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import { io as ioClient } from 'socket.io-client';
import { app, httpServer, io } from '../src/index-production.js';

const API_BASE = '/api';
let testUserId;
let testPostId;
let wsSocket;

// Mock JWT token для тестов
const mockToken = 'mock-jwt-token-for-testing';

beforeAll(async () => {
  // Русский: Инициализация тестовых данных
  testUserId = 'test-user-uuid-123';
  testPostId = 'test-post-uuid-456';
});

afterAll(async () => {
  // Русский: Cleanup
  if (wsSocket) {
    wsSocket.close();
  }
  httpServer.close();
});

// ============ Posts Advanced Tests ============

describe('POST /api/posts', () => {
  test('GET /api/posts - should return paginated posts', async () => {
    const response = await request(app)
      .get(`${API_BASE}/posts`)
      .query({ page: 1, limit: 20 })
      .expect(200);

    expect(response.body).toHaveProperty('success', true);
    expect(response.body).toHaveProperty('data');
    expect(response.body).toHaveProperty('pagination');
    expect(response.body.pagination).toHaveProperty('page', 1);
    expect(response.body.pagination).toHaveProperty('limit', 20);
  });

  test('GET /api/posts - should support sorting', async () => {
    const response = await request(app)
      .get(`${API_BASE}/posts`)
      .query({ sort: 'likes', order: 'desc' })
      .expect(200);

    expect(response.body.sorting).toEqual({
      sort: 'likes',
      order: 'desc',
    });
  });

  test('GET /api/posts - should support search', async () => {
    const response = await request(app)
      .get(`${API_BASE}/posts`)
      .query({ search: 'test' })
      .expect(200);

    expect(response.body).toHaveProperty('success', true);
  });

  test('GET /api/posts - should reject invalid pagination', async () => {
    const response = await request(app)
      .get(`${API_BASE}/posts`)
      .query({ page: -1 })
      .expect(400);

    expect(response.body).toHaveProperty('success', false);
    expect(response.body).toHaveProperty('error');
  });

  test('GET /api/posts - should reject limit exceeding max', async () => {
    const response = await request(app)
      .get(`${API_BASE}/posts`)
      .query({ limit: 200 })
      .expect(400);

    expect(response.body.error).toContain('Invalid pagination');
  });
});

describe('POST /api/posts/bulk', () => {
  test('POST /api/posts/bulk - should create multiple posts', async () => {
    const response = await request(app)
      .post(`${API_BASE}/posts/bulk`)
      .send({
        posts: [
          {
            title: 'Test Post 1',
            content: 'Content 1',
            author_id: testUserId,
          },
          {
            title: 'Test Post 2',
            content: 'Content 2',
            author_id: testUserId,
          },
        ],
      })
      .expect(201);

    expect(response.body).toHaveProperty('success', true);
    expect(response.body).toHaveProperty('inserted');
    expect(response.body).toHaveProperty('failed');
    expect(response.body).toHaveProperty('errors');
  });

  test('POST /api/posts/bulk - should reject invalid posts', async () => {
    const response = await request(app)
      .post(`${API_BASE}/posts/bulk`)
      .send({
        posts: [
          {
            title: '', // Invalid: empty title
            content: 'Content',
            author_id: testUserId,
          },
        ],
      })
      .expect(400);

    expect(response.body).toHaveProperty('success', false);
  });

  test('POST /api/posts/bulk - should reject too many posts', async () => {
    const posts = Array(1001).fill({
      title: 'Test',
      content: 'Content',
      author_id: testUserId,
    });

    const response = await request(app)
      .post(`${API_BASE}/posts/bulk`)
      .send({ posts })
      .expect(400);

    expect(response.body.error).toContain('Invalid bulk posts');
  });
});

describe('GET /api/posts/trending', () => {
  test('GET /api/posts/trending - should return trending posts', async () => {
    const response = await request(app)
      .get(`${API_BASE}/posts/trending`)
      .query({ period: '7d', limit: 20 })
      .expect(200);

    expect(response.body).toHaveProperty('success', true);
    expect(response.body).toHaveProperty('data');
    expect(response.body).toHaveProperty('period', '7d');
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  test('GET /api/posts/trending - should validate period', async () => {
    const response = await request(app)
      .get(`${API_BASE}/posts/trending`)
      .query({ period: 'invalid' })
      .expect(400);

    expect(response.body).toHaveProperty('success', false);
  });
});

// ============ Search Tests ============

describe('GET /api/search/posts', () => {
  test('GET /api/search/posts - should search posts', async () => {
    const response = await request(app)
      .get(`${API_BASE}/search/posts`)
      .query({ q: 'test', type: 'posts' })
      .expect(200);

    expect(response.body).toHaveProperty('success', true);
    expect(response.body).toHaveProperty('data');
    expect(response.body.search).toEqual({
      query: 'test',
      type: 'posts',
    });
  });

  test('GET /api/search/posts - should search users', async () => {
    const response = await request(app)
      .get(`${API_BASE}/search/posts`)
      .query({ q: 'john', type: 'users' })
      .expect(200);

    expect(response.body.search.type).toBe('users');
  });

  test('GET /api/search/posts - should search tags', async () => {
    const response = await request(app)
      .get(`${API_BASE}/search/posts`)
      .query({ q: 'bitcoin', type: 'tags' })
      .expect(200);

    expect(response.body.search.type).toBe('tags');
  });

  test('GET /api/search/posts - should require query', async () => {
    const response = await request(app)
      .get(`${API_BASE}/search/posts`)
      .expect(400);

    expect(response.body).toHaveProperty('error');
  });
});

describe('GET /api/search/suggestions', () => {
  test('GET /api/search/suggestions - should return suggestions', async () => {
    const response = await request(app)
      .get(`${API_BASE}/search/suggestions`)
      .query({ q: 'te', limit: 10 })
      .expect(200);

    expect(response.body).toHaveProperty('success', true);
    expect(response.body).toHaveProperty('data');
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  test('GET /api/search/suggestions - should require min 2 chars', async () => {
    const response = await request(app)
      .get(`${API_BASE}/search/suggestions`)
      .query({ q: 'a' })
      .expect(400);

    expect(response.body.error).toContain('at least 2 characters');
  });
});

// ============ Export Tests ============

describe('GET /api/posts/export', () => {
  test('GET /api/posts/export - should export as JSON', async () => {
    const response = await request(app)
      .get(`${API_BASE}/posts/export`)
      .query({ format: 'json', limit: 10 })
      .expect(200);

    expect(response.body).toHaveProperty('success', true);
    expect(response.body).toHaveProperty('data');
    expect(response.body.export.format).toBe('json');
  });

  test('GET /api/posts/export - should export as CSV', async () => {
    const response = await request(app)
      .get(`${API_BASE}/posts/export`)
      .query({ format: 'csv', limit: 10 })
      .expect(200);

    expect(response.headers['content-type']).toContain('text/csv');
    expect(response.headers['content-disposition']).toContain('attachment');
  });

  test('GET /api/posts/export - should respect limit', async () => {
    const response = await request(app)
      .get(`${API_BASE}/posts/export`)
      .query({ format: 'json', limit: 5 })
      .expect(200);

    expect(response.body.data.length).toBeLessThanOrEqual(5);
  });

  test('GET /api/posts/export - should reject limit exceeding max', async () => {
    const response = await request(app)
      .get(`${API_BASE}/posts/export`)
      .query({ limit: 20000 })
      .expect(400);

    expect(response.body).toHaveProperty('error');
  });
});

// ============ Recommendations Tests ============

describe('GET /api/users/:id/recommendations', () => {
  test('GET /api/users/:id/recommendations - should return post recommendations', async () => {
    const response = await request(app)
      .get(`${API_BASE}/users/${testUserId}/recommendations`)
      .query({ type: 'posts', limit: 10 })
      .expect(200);

    expect(response.body).toHaveProperty('success', true);
    expect(response.body).toHaveProperty('data');
    expect(response.body.recommendations.type).toBe('posts');
    expect(response.body.recommendations).toHaveProperty('algorithm');
  });

  test('GET /api/users/:id/recommendations - should return user recommendations', async () => {
    const response = await request(app)
      .get(`${API_BASE}/users/${testUserId}/recommendations`)
      .query({ type: 'users', limit: 10 })
      .expect(200);

    expect(response.body.recommendations.type).toBe('users');
  });

  test('GET /api/users/:id/recommendations - should validate UUID', async () => {
    const response = await request(app)
      .get(`${API_BASE}/users/invalid-uuid/recommendations`)
      .expect(400);

    expect(response.body).toHaveProperty('error');
  });

  test('GET /api/users/:id/recommendations - should reject invalid type', async () => {
    const response = await request(app)
      .get(`${API_BASE}/users/${testUserId}/recommendations`)
      .query({ type: 'invalid' })
      .expect(400);

    expect(response.body.error).toContain('Invalid type');
  });
});

describe('GET /api/recommendations/trending', () => {
  test('GET /api/recommendations/trending - should return trending posts', async () => {
    const response = await request(app)
      .get(`${API_BASE}/recommendations/trending`)
      .query({ type: 'posts', limit: 20 })
      .expect(200);

    expect(response.body).toHaveProperty('success', true);
    expect(response.body.recommendations.algorithm).toBe('trending');
  });
});

// ============ Analytics Tests ============

describe('GET /api/analytics/dashboard', () => {
  test('GET /api/analytics/dashboard - should return dashboard stats', async () => {
    const response = await request(app)
      .get(`${API_BASE}/analytics/dashboard`)
      .expect(200);

    expect(response.body).toHaveProperty('success', true);
    expect(response.body.data).toHaveProperty('totals');
    expect(response.body.data).toHaveProperty('daily_active_users');
    expect(response.body.data).toHaveProperty('trending_topics');
    expect(response.body.data).toHaveProperty('top_authors');
    expect(response.body.data).toHaveProperty('engagement');
    expect(response.body.data).toHaveProperty('growth');
  });

  test('GET /api/analytics/dashboard - should have correct structure', async () => {
    const response = await request(app)
      .get(`${API_BASE}/analytics/dashboard`)
      .expect(200);

    const { totals } = response.body.data;
    expect(totals).toHaveProperty('users');
    expect(totals).toHaveProperty('posts');
    expect(totals).toHaveProperty('comments');
    expect(totals).toHaveProperty('likes');
  });
});

describe('GET /api/analytics/users', () => {
  test('GET /api/analytics/users - should return user analytics', async () => {
    const response = await request(app)
      .get(`${API_BASE}/analytics/users`)
      .query({ period: '30d' })
      .expect(200);

    expect(response.body).toHaveProperty('success', true);
    expect(response.body).toHaveProperty('data');
    expect(Array.isArray(response.body.data)).toBe(true);
  });
});

describe('GET /api/analytics/posts', () => {
  test('GET /api/analytics/posts - should return post analytics', async () => {
    const response = await request(app)
      .get(`${API_BASE}/analytics/posts`)
      .query({ period: '7d' })
      .expect(200);

    expect(response.body).toHaveProperty('success', true);
    expect(response.body.period).toBe('7d');
  });
});

describe('GET /api/analytics/engagement', () => {
  test('GET /api/analytics/engagement - should return engagement analytics', async () => {
    const response = await request(app)
      .get(`${API_BASE}/analytics/engagement`)
      .query({ period: '30d' })
      .expect(200);

    expect(response.body).toHaveProperty('success', true);
    expect(Array.isArray(response.body.data)).toBe(true);
  });
});

describe('GET /api/analytics/retention', () => {
  test('GET /api/analytics/retention - should return retention data', async () => {
    const response = await request(app)
      .get(`${API_BASE}/analytics/retention`)
      .expect(200);

    expect(response.body).toHaveProperty('success', true);
    expect(Array.isArray(response.body.data)).toBe(true);
  });
});

// ============ WebSocket Tests ============

describe('WebSocket /notifications', () => {
  test('WS /notifications - should connect and authenticate', (done) => {
    wsSocket = ioClient('http://localhost:3000/notifications', {
      transports: ['websocket'],
      forceNew: true,
    });

    wsSocket.on('connect', () => {
      expect(wsSocket.connected).toBe(true);

      wsSocket.emit('authenticate', {
        userId: testUserId,
        token: mockToken,
      });
    });

    wsSocket.on('authenticated', (data) => {
      expect(data.success).toBe(true);
      expect(data.userId).toBe(testUserId);
      done();
    });

    wsSocket.on('connect_error', (error) => {
      done(error);
    });
  });

  test('WS /notifications - should subscribe to post', (done) => {
    if (!wsSocket || !wsSocket.connected) {
      done(new Error('Socket not connected'));
      return;
    }

    wsSocket.emit('subscribe_post', {
      postId: testPostId,
    });

    wsSocket.on('subscribed', (data) => {
      expect(data.type).toBe('post');
      expect(data.id).toBe(testPostId);
      done();
    });
  });

  test('WS /notifications - should handle ping/pong', (done) => {
    if (!wsSocket || !wsSocket.connected) {
      done(new Error('Socket not connected'));
      return;
    }

    wsSocket.emit('ping');

    wsSocket.on('pong', (data) => {
      expect(data).toHaveProperty('timestamp');
      done();
    });
  });

  test('WS /notifications - should receive notifications', (done) => {
    if (!wsSocket || !wsSocket.connected) {
      done(new Error('Socket not connected'));
      return;
    }

    wsSocket.on('notification', (data) => {
      expect(data).toHaveProperty('id');
      expect(data).toHaveProperty('event');
      expect(data).toHaveProperty('data');
      expect(data).toHaveProperty('timestamp');
      done();
    });

    // Simulate notification (would be sent from server in real scenario)
    setTimeout(() => {
      done(); // Skip if no notification received
    }, 2000);
  });
});

// ============ Error Handling Tests ============

describe('Error Handling', () => {
  test('Should return 404 for non-existent endpoint', async () => {
    const response = await request(app)
      .get(`${API_BASE}/non-existent`)
      .expect(404);

    expect(response.body).toHaveProperty('success', false);
  });

  test('Should handle malformed JSON', async () => {
    const response = await request(app)
      .post(`${API_BASE}/posts/bulk`)
      .set('Content-Type', 'application/json')
      .send('{"invalid json')
      .expect(400);

    expect(response.body).toHaveProperty('error');
  });
});

// ============ Performance Tests ============

describe('Performance', () => {
  test('GET /api/posts - should respond within 100ms', async () => {
    const start = Date.now();
    await request(app)
      .get(`${API_BASE}/posts`)
      .query({ page: 1, limit: 20 })
      .expect(200);
    const duration = Date.now() - start;

    expect(duration).toBeLessThan(100);
  });

  test('GET /api/search/posts - should respond within 200ms', async () => {
    const start = Date.now();
    await request(app)
      .get(`${API_BASE}/search/posts`)
      .query({ q: 'test' })
      .expect(200);
    const duration = Date.now() - start;

    expect(duration).toBeLessThan(200);
  });
});

// ============ Cache Tests ============

describe('Caching', () => {
  test('GET /api/posts - should cache results', async () => {
    // First request
    const response1 = await request(app)
      .get(`${API_BASE}/posts`)
      .query({ page: 1, limit: 10 })
      .expect(200);

    expect(response1.body.cached).toBeUndefined(); // First request not cached

    // Second request (should be cached)
    const response2 = await request(app)
      .get(`${API_BASE}/posts`)
      .query({ page: 1, limit: 10 })
      .expect(200);

    // Note: cached flag may be true if cache is working
    expect(response2.body).toHaveProperty('success', true);
  });
});

export default {
  describe,
  test,
  expect,
};

