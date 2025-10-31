// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              FYP ALGORITHM - CANDIDATE GENERATION                         ║
// ║              Генерация кандидатов для ранжирования                       ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import type { PostFeatures } from './features.js';
import { extractPostFeatures } from './features.js';

/**
 * Русский: Генератор кандидатов для FYP
 * Генерирует 100 кандидатов из разных источников за <100ms
 */
export class CandidateGenerator {
  private redis: any;
  private db: any;

  constructor(db: any, redis: any) {
    this.db = db;
    this.redis = redis;
  }

  /**
   * Generate candidate posts for ranking
   * Target: 100 candidates in <100ms
   */
  async generateCandidates(
    userId: string,
    limit: number = 100
  ): Promise<PostFeatures[]> {
    const candidates: PostFeatures[] = [];

    // 1. FOLLOW-BASED (20%)
    const followCandidates = await this.getFollowBasedCandidates(userId, Math.floor(limit * 0.2));
    candidates.push(...followCandidates);

    // 2. INTEREST-BASED (30%)
    const interestCandidates = await this.getInterestBasedCandidates(
      userId,
      Math.floor(limit * 0.3)
    );
    candidates.push(...interestCandidates);

    // 3. TRENDING (20%)
    const trendingCandidates = await this.getTrendingCandidates(Math.floor(limit * 0.2));
    candidates.push(...trendingCandidates);

    // 4. COLD-START RECOMMENDATIONS (20%)
    const coldStartCandidates = await this.getColdStartCandidates(Math.floor(limit * 0.2));
    candidates.push(...coldStartCandidates);

    // 5. DIVERSITY BOOST (10%)
    const diversityCandidates = await this.getDiversityCandidates(userId, Math.floor(limit * 0.1));
    candidates.push(...diversityCandidates);

    // Shuffle & return top N (remove duplicates)
    return this.shuffleAndLimit(candidates, limit);
  }

  /**
   * Get posts from followed creators (recent, high quality)
   * 20% of candidates
   */
  private async getFollowBasedCandidates(
    userId: string,
    limit: number
  ): Promise<PostFeatures[]> {
    try {
      // Получаем список подписок
      const followQuery = `
        SELECT following_id
        FROM follows
        WHERE follower_id = $1
        LIMIT 100
      `;
      const followResult = await this.db.query(followQuery, [userId]);

      if (followResult.rows.length === 0) {
        return [];
      }

      const followingIds = followResult.rows.map((r: any) => r.following_id);

      // Получаем посты от подписок (последние 7 дней, отсортированы по лайкам)
      const postsQuery = `
        SELECT p.id
        FROM posts p
        WHERE p.author_id = ANY($1)
        AND p.created_at > NOW() - INTERVAL '7 days'
        ORDER BY (
          SELECT COUNT(*) FROM post_likes WHERE post_id = p.id
        ) DESC
        LIMIT $2
      `;
      const postsResult = await this.db.query(postsQuery, [followingIds, limit * 2]); // Get more to filter

      const posts = await Promise.all(
        postsResult.rows.slice(0, limit).map((row: any) =>
          extractPostFeatures(row.id, this.db, this.redis).catch(() => null)
        )
      );

      return posts.filter((p): p is PostFeatures => p !== null);
    } catch (error) {
      console.error('[getFollowBasedCandidates] Error:', error);
      return [];
    }
  }

  /**
   * Get posts matching user's interests
   * 30% of candidates
   */
  private async getInterestBasedCandidates(
    userId: string,
    limit: number
  ): Promise<PostFeatures[]> {
    try {
      // Получаем интересы пользователя из Redis
      const userInterests = await this.redis.hgetall(`user:${userId}:interests`);

      if (Object.keys(userInterests).length === 0) {
        return [];
      }

      const categories = Object.keys(userInterests).slice(0, 10);

      // Получаем посты по категориям (последние 30 дней, отсортированы по engagement)
      const postsQuery = `
        SELECT p.id
        FROM posts p
        INNER JOIN post_tags pt ON p.id = pt.post_id
        WHERE pt.tag = ANY($1)
        AND p.created_at > NOW() - INTERVAL '30 days'
        ORDER BY (
          SELECT COUNT(*) FROM post_likes WHERE post_id = p.id
        ) +
        (
          SELECT COUNT(*) FROM post_comments WHERE post_id = p.id
        ) * 2 +
        (
          SELECT COUNT(*) FROM post_shares WHERE post_id = p.id
        ) * 5 DESC
        LIMIT $2
      `;
      const postsResult = await this.db.query(postsQuery, [categories, limit * 2]);

      const posts = await Promise.all(
        postsResult.rows.slice(0, limit).map((row: any) =>
          extractPostFeatures(row.id, this.db, this.redis).catch(() => null)
        )
      );

      return posts.filter((p): p is PostFeatures => p !== null);
    } catch (error) {
      console.error('[getInterestBasedCandidates] Error:', error);
      return [];
    }
  }

  /**
   * Get currently trending posts
   * 20% of candidates
   */
  private async getTrendingCandidates(limit: number): Promise<PostFeatures[]> {
    try {
      // Получаем trending посты из Redis (sorted set)
      const trendingPostIds = await this.redis.zrevrange('trending:posts', 0, limit * 2 - 1);

      if (trendingPostIds.length === 0) {
        // Fallback: получаем из БД
        const fallbackQuery = `
          SELECT p.id
          FROM posts p
          WHERE p.created_at > NOW() - INTERVAL '7 days'
          ORDER BY (
            SELECT COUNT(*) FROM post_likes WHERE post_id = p.id
          ) DESC
          LIMIT $1
        `;
        const fallbackResult = await this.db.query(fallbackQuery, [limit]);
        const ids = fallbackResult.rows.map((r: any) => r.id);

        const posts = await Promise.all(
          ids.slice(0, limit).map((id: string) =>
            extractPostFeatures(id, this.db, this.redis).catch(() => null)
          )
        );

        return posts.filter((p): p is PostFeatures => p !== null);
      }

      const posts = await Promise.all(
        trendingPostIds.slice(0, limit).map((id: string) =>
          extractPostFeatures(id, this.db, this.redis).catch(() => null)
        )
      );

      return posts.filter((p): p is PostFeatures => p !== null);
    } catch (error) {
      console.error('[getTrendingCandidates] Error:', error);
      return [];
    }
  }

  /**
   * Cold start: New users get diverse posts
   * 20% of candidates
   */
  private async getColdStartCandidates(limit: number): Promise<PostFeatures[]> {
    try {
      const postsQuery = `
        SELECT p.id
        FROM posts p
        WHERE p.created_at > NOW() - INTERVAL '7 days'
        AND (
          SELECT COUNT(*) FROM post_likes WHERE post_id = p.id
        ) +
        (
          SELECT COUNT(*) FROM post_comments WHERE post_id = p.id
        ) * 2 +
        (
          SELECT COUNT(*) FROM post_shares WHERE post_id = p.id
        ) * 5 > 10
        ORDER BY RANDOM()
        LIMIT $1
      `;
      const postsResult = await this.db.query(postsQuery, [limit * 2]);

      const posts = await Promise.all(
        postsResult.rows.slice(0, limit).map((row: any) =>
          extractPostFeatures(row.id, this.db, this.redis).catch(() => null)
        )
      );

      return posts.filter((p): p is PostFeatures => p !== null);
    } catch (error) {
      console.error('[getColdStartCandidates] Error:', error);
      return [];
    }
  }

  /**
   * Diversity boost: Ensure diverse content
   * 10% of candidates
   */
  private async getDiversityCandidates(
    userId: string,
    limit: number
  ): Promise<PostFeatures[]> {
    try {
      // Получаем категории, которые пользователь редко видел
      const userCategories = await this.redis.hgetall(`user:${userId}:categories`);

      const leastSeenCategories = Object.entries(userCategories)
        .sort(([, a], [, b]) => parseInt(a as string) - parseInt(b as string))
        .slice(0, 5)
        .map(([cat]) => cat);

      if (leastSeenCategories.length === 0) {
        // Fallback: любые категории
        return this.getColdStartCandidates(limit);
      }

      const postsQuery = `
        SELECT p.id
        FROM posts p
        INNER JOIN post_tags pt ON p.id = pt.post_id
        WHERE pt.tag = ANY($1)
        AND p.created_at > NOW() - INTERVAL '30 days'
        ORDER BY RANDOM()
        LIMIT $2
      `;
      const postsResult = await this.db.query(postsQuery, [leastSeenCategories, limit * 2]);

      const posts = await Promise.all(
        postsResult.rows.slice(0, limit).map((row: any) =>
          extractPostFeatures(row.id, this.db, this.redis).catch(() => null)
        )
      );

      return posts.filter((p): p is PostFeatures => p !== null);
    } catch (error) {
      console.error('[getDiversityCandidates] Error:', error);
      return [];
    }
  }

  /**
   * Shuffle candidates and remove duplicates
   */
  private shuffleAndLimit(candidates: PostFeatures[], limit: number): PostFeatures[] {
    // Remove duplicates by post ID
    const uniqueMap = new Map<string, PostFeatures>();
    candidates.forEach((candidate) => {
      if (!uniqueMap.has(candidate.id)) {
        uniqueMap.set(candidate.id, candidate);
      }
    });

    const unique = Array.from(uniqueMap.values());

    // Shuffle
    const shuffled = unique.sort(() => Math.random() - 0.5);

    return shuffled.slice(0, limit);
  }
}

