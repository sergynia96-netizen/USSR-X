// USSR X - Integration Tests для сервисов
import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import { pgPool } from '../config/database.js';
import { userService } from '../services/userService.js';
import { postService } from '../services/postService.js';
import { likeService } from '../services/likeService.js';
import { commentService } from '../services/commentService.js';
import { subscriptionService } from '../services/subscriptionService.js';
import { feedService } from '../services/feedService.js';
import { cacheService } from '../services/cacheService.js';

describe('Integration Tests - Services', () => {
  let userId1;
  let userId2;
  let postId;

  beforeAll(async () => {
    // Очистка тестовых данных
    await pgPool.query('DELETE FROM likes WHERE user_id::text LIKE $1', ['test-%']);
    await pgPool.query('DELETE FROM comments WHERE user_id::text LIKE $1', ['test-%']);
    await pgPool.query('DELETE FROM posts WHERE user_id::text LIKE $1', ['test-%']);
    await pgPool.query('DELETE FROM subscriptions WHERE follower_id::text LIKE $1', ['test-%']);
    await pgPool.query('DELETE FROM users WHERE id::text LIKE $1', ['test-%']);
  });

  afterAll(async () => {
    // Финальная очистка
    await pgPool.query('DELETE FROM likes WHERE user_id::text LIKE $1', ['test-%']);
    await pgPool.query('DELETE FROM comments WHERE user_id::text LIKE $1', ['test-%']);
    await pgPool.query('DELETE FROM posts WHERE user_id::text LIKE $1', ['test-%']);
    await pgPool.query('DELETE FROM subscriptions WHERE follower_id::text LIKE $1', ['test-%']);
    await pgPool.query('DELETE FROM users WHERE id::text LIKE $1', ['test-%']);
    await pgPool.end();
  });

  describe('UserService Integration', () => {
    it('Создание пользователя через userService', async () => {
      const userData = {
        username: 'test_integration_user1',
        email: 'integration1@ussrx.com',
        password: 'password123',
        displayName: 'Integration User 1'
      };

      const user = await userService.createUser(userData);
      
      expect(user).toHaveProperty('id');
      expect(user.username).toBe('test_integration_user1');
      expect(user.email).toBe('integration1@ussrx.com');
      
      userId1 = user.id;
    });

    it('Поиск пользователя по email', async () => {
      const user = await userService.findUserByEmail('integration1@ussrx.com');
      
      expect(user).toBeDefined();
      expect(user.id).toBe(userId1);
      expect(user.email).toBe('integration1@ussrx.com');
    });

    it('Обновление онлайн статуса', async () => {
      await userService.updateUserOnlineStatus(userId1, true);
      
      const user = await userService.findUserById(userId1);
      expect(user.isOnline).toBe(true);
    });
  });

  describe('PostService Integration', () => {
    it('Создание поста через postService', async () => {
      const postData = {
        userId: userId1,
        content: 'Integration test post',
        hashtags: ['test', 'integration']
      };

      const post = await postService.createPost(postData);
      
      expect(post).toHaveProperty('id');
      expect(post.content).toBe('Integration test post');
      expect(post.user_id).toBe(userId1);
      
      postId = post.id;
    });

    it('Получение постов с фильтрацией', async () => {
      const posts = await postService.getPosts({
        userId: userId1,
        limit: 10,
        offset: 0
      });

      expect(Array.isArray(posts)).toBe(true);
      expect(posts.length).toBeGreaterThan(0);
      expect(posts[0].user_id).toBe(userId1);
    });
  });

  describe('LikeService Integration', () => {
    beforeAll(async () => {
      // Создаем второго пользователя для лайков
      const userData = {
        username: 'test_integration_user2',
        email: 'integration2@ussrx.com',
        password: 'password123',
        displayName: 'Integration User 2'
      };
      const user = await userService.createUser(userData);
      userId2 = user.id;
    });

    it('Лайк поста через likeService', async () => {
      const result = await likeService.likePost(userId2, postId);
      
      expect(result).toHaveProperty('success', true);
      expect(result).toHaveProperty('likesCount');
      expect(result.likesCount).toBeGreaterThan(0);
    });

    it('Проверка статуса лайка', async () => {
      const isLiked = await likeService.isLiked(userId2, postId);
      expect(isLiked).toBe(true);
    });

    it('Удаление лайка', async () => {
      const result = await likeService.unlikePost(userId2, postId);
      
      expect(result).toHaveProperty('success', true);
      expect(result.likesCount).toBe(0);
    });
  });

  describe('CommentService Integration', () => {
    it('Создание комментария через commentService', async () => {
      const commentData = {
        postId: postId,
        userId: userId2,
        content: 'Integration test comment'
      };

      const comment = await commentService.createComment(commentData);
      
      expect(comment).toHaveProperty('id');
      expect(comment.content).toBe('Integration test comment');
      expect(comment.post_id).toBe(postId);
      expect(comment.user_id).toBe(userId2);
    });

    it('Получение комментариев поста', async () => {
      const comments = await commentService.getPostComments(postId);
      
      expect(Array.isArray(comments)).toBe(true);
      expect(comments.length).toBeGreaterThan(0);
    });
  });

  describe('SubscriptionService Integration', () => {
    it('Подписка через subscriptionService', async () => {
      const result = await subscriptionService.follow(userId2, userId1);
      
      expect(result).toHaveProperty('success', true);
    });

    it('Проверка статуса подписки', async () => {
      const isFollowing = await subscriptionService.isFollowing(userId2, userId1);
      expect(isFollowing).toBe(true);
    });

    it('Получение списка подписок', async () => {
      const following = await subscriptionService.getFollowing(userId2);
      
      expect(Array.isArray(following)).toBe(true);
      expect(following.length).toBeGreaterThan(0);
      expect(following[0].id).toBe(userId1);
    });

    it('Получение статистики подписок', async () => {
      const stats = await subscriptionService.getStats(userId1);
      
      expect(stats).toHaveProperty('followersCount');
      expect(stats).toHaveProperty('followingCount');
      expect(stats.followersCount).toBeGreaterThan(0);
    });

    it('Отписка', async () => {
      const result = await subscriptionService.unfollow(userId2, userId1);
      
      expect(result).toHaveProperty('success', true);
    });
  });

  describe('FeedService Integration', () => {
    it('Получение ленты "Для вас"', async () => {
      const feed = await feedService.getFeedForUser(userId2, 'for_you', 10, 0);
      
      expect(Array.isArray(feed)).toBe(true);
    });

    it('Получение ленты "Подписки"', async () => {
      // Сначала подписываемся
      await subscriptionService.follow(userId2, userId1);
      
      const feed = await feedService.getFeedForUser(userId2, 'following', 10, 0);
      
      expect(Array.isArray(feed)).toBe(true);
    });

    it('Получение трендовых постов', async () => {
      const trending = await feedService.getTrendingPosts(10);
      
      expect(Array.isArray(trending)).toBe(true);
    });
  });

  describe('CacheService Integration', () => {
    it('Кэширование данных', async () => {
      const key = 'test:cache:key';
      const value = { test: 'data' };
      
      await cacheService.set(key, value, 60);
      const cached = await cacheService.get(key);
      
      expect(cached).toEqual(value);
    });

    it('Удаление из кэша', async () => {
      const key = 'test:cache:delete';
      await cacheService.set(key, 'value', 60);
      
      await cacheService.delete(key);
      const cached = await cacheService.get(key);
      
      expect(cached).toBeNull();
    });

    it('Удаление по паттерну', async () => {
      await cacheService.set('test:pattern:1', 'value1', 60);
      await cacheService.set('test:pattern:2', 'value2', 60);
      await cacheService.set('test:other:1', 'value3', 60);
      
      await cacheService.deletePattern('test:pattern:*');
      
      expect(await cacheService.get('test:pattern:1')).toBeNull();
      expect(await cacheService.get('test:pattern:2')).toBeNull();
      expect(await cacheService.get('test:other:1')).not.toBeNull();
    });
  });
});

