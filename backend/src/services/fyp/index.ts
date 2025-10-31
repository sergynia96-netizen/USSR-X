// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              FYP ALGORITHM - MAIN SERVICE                                  ║
// ║              Главный сервис для персональной ленты                        ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { CandidateGenerator } from './candidates.js';
import { createFYPRanker, type RankedPost } from './ranking.js';
import { extractUserFeatures, extractPostFeatures, type InteractionFeatures } from './features.js';
import type { PostFeatures } from './features.js';
import { createABTestManager, type ABTestManager } from './experiments.js';
import type { MongoClient } from 'mongodb';

/**
 * FYP Service - Main entry point
 * Target: <150ms p99 (100ms generation + 50ms ranking)
 */
export class FYPService {
  private candidateGenerator: CandidateGenerator;
  private ranker: ReturnType<typeof createFYPRanker>;
  private abTestManager: ABTestManager;
  private db: any;
  private redis: any;

  constructor(db: any, redis: any, mongo: MongoClient) {
    this.db = db;
    this.redis = redis;
    this.candidateGenerator = new CandidateGenerator(db, redis);
    this.ranker = createFYPRanker();
    this.abTestManager = createABTestManager(mongo);
  }

  /**
   * Get personalized feed for user
   * Main FYP endpoint
   */
  async getFeed(
    userId: string,
    limit: number = 20,
    experimentName?: string
  ): Promise<{
    posts: RankedPost[];
    experiment?: {
      variant: 'control' | 'treatment';
      name: string;
    };
  }> {
    const startTime = Date.now();

    try {
      // Get user features
      const userFeatures = await extractUserFeatures(userId, this.db, this.redis);

      // Get user interaction history
      const userHistory = await this.getUserHistory(userId);

      // Generate candidates (100 candidates in <100ms)
      const candidates = await this.candidateGenerator.generateCandidates(userId, 100);

      // Rank posts (100 → 20 in <50ms)
      const rankedPosts = await this.ranker.rankPosts(
        userFeatures,
        candidates,
        userHistory
      );

      // Get top N posts
      const topPosts = rankedPosts.slice(0, limit);

      // Determine experiment variant if applicable
      let experiment;
      if (experimentName) {
        const variant = await this.abTestManager.assignVariant(userId, experimentName);
        experiment = { variant, name: experimentName };
      }

      // Log performance
      const duration = Date.now() - startTime;
      if (duration > 150) {
        console.warn(`[FYP] Slow feed generation: ${duration}ms for user ${userId}`);
      }

      return {
        posts: topPosts,
        experiment,
      };
    } catch (error) {
      console.error('[FYP] Error generating feed:', error);
      throw error;
    }
  }

  /**
   * Record user interaction for ML training
   */
  async recordInteraction(
    userId: string,
    postId: string,
    interaction: {
      didLike?: boolean;
      didComment?: boolean;
      didShare?: boolean;
      dwellTime?: number;
      wasReported?: boolean;
    }
  ): Promise<void> {
    try {
      // Get post features
      const postFeatures = await extractPostFeatures(postId, this.db, this.redis);

      // Create interaction feature
      const interactionFeature: InteractionFeatures = {
        postId,
        authorId: postFeatures.authorId,
        categories: postFeatures.categories,

        didLike: interaction.didLike || false,
        didComment: interaction.didComment || false,
        didShare: interaction.didShare || false,
        dwellTime: interaction.dwellTime || 0,
        wasReported: interaction.wasReported || false,

        // Computed later if needed
        authorSimilarity: 0,
        categoryAffinity: 0,
        temporalScore: 0,
        diversityScore: 0,
        qualityScore: 0,
      };

      // Store in Redis (for fast access)
      await this.redis.lpush(
        `user:${userId}:interactions`,
        JSON.stringify({
          ...interactionFeature,
          timestamp: new Date().toISOString(),
        })
      );

      // Keep only last 1000 interactions
      await this.redis.ltrim(`user:${userId}:interactions`, 0, 999);

      // Update user interests (categories)
      postFeatures.categories.forEach((category) => {
        this.redis.hincrby(`user:${userId}:interests`, category, 1);
        this.redis.hincrby(`user:${userId}:categories`, category, 1);
      });

      // Update last active time
      await this.redis.set(`user:${userId}:last_active`, Math.floor(Date.now() / 1000));
    } catch (error) {
      console.error('[FYP] Error recording interaction:', error);
      // Don't throw - interactions shouldn't break the flow
    }
  }

  /**
   * Record metric for A/B testing
   */
  async recordMetric(
    userId: string,
    experimentName: string,
    metricName: string,
    value: number
  ): Promise<void> {
    await this.abTestManager.recordMetric(userId, experimentName, metricName, value);
  }

  /**
   * Get user interaction history
   */
  private async getUserHistory(userId: string): Promise<InteractionFeatures[]> {
    try {
      const interactionsJson = await this.redis.lrange(
        `user:${userId}:interactions`,
        0,
        99
      ); // Last 100 interactions

      return interactionsJson
        .map((json: string) => {
          try {
            return JSON.parse(json) as InteractionFeatures;
          } catch {
            return null;
          }
        })
        .filter((i): i is InteractionFeatures => i !== null);
    } catch (error) {
      console.error('[FYP] Error getting user history:', error);
      return [];
    }
  }
}

/**
 * Factory function to create FYP service
 */
export function createFYPService(db: any, redis: any, mongo: MongoClient): FYPService {
  return new FYPService(db, redis, mongo);
}

