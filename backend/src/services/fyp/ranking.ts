// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              FYP ALGORITHM - RANKING SYSTEM                                ║
// ║              Ранжирование кандидатов (LambdaMART-inspired)                 ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import type { UserFeatures, PostFeatures, InteractionFeatures } from './features.ts';

/**
 * Ranked post result
 */
export interface RankedPost {
  postId: string;
  score: number;
  breakdown: {
    engagement: number;
    affinity: number;
    temporal: number;
    diversity: number;
  };
}

/**
 * Русский: Ранжировщик постов для FYP
 * Target: Rank 100 candidates → Top 20 in <50ms
 */
export class FYPRanker {
  /**
   * Main ranking function
   */
  async rankPosts(
    userFeatures: UserFeatures,
    postCandidates: PostFeatures[],
    userHistory: InteractionFeatures[]
  ): Promise<RankedPost[]> {
    const rankedPosts = postCandidates.map((post) => {
      // Compute engagement score
      const engagementScore = this.computeEngagementScore(post);

      // Compute user-post affinity
      const affinityScore = this.computeAffinity(userFeatures, post);

      // Compute temporal score
      const temporalScore = this.computeTemporalScore(post, userFeatures);

      // Compute diversity score (avoid filter bubbles)
      const diversityScore = this.computeDiversity(post, userHistory);

      // Combine scores with weights
      const finalScore =
        0.35 * engagementScore +
        0.35 * affinityScore +
        0.20 * temporalScore +
        0.10 * diversityScore;

      return {
        postId: post.id,
        score: finalScore,
        breakdown: {
          engagement: engagementScore,
          affinity: affinityScore,
          temporal: temporalScore,
          diversity: diversityScore,
        },
      };
    });

    // Sort by score (descending)
    return rankedPosts.sort((a, b) => b.score - a.score).slice(0, 20); // Return top 20
  }

  /**
   * Engagement score: How well post performs
   * Normalized to 0-1
   */
  private computeEngagementScore(post: PostFeatures): number {
    const engagementRate =
      (post.likes + post.comments + post.shares) / Math.max(post.views, 1);

    // Normalize to 0-1 (50% ER = 1.0)
    const normalizedRate = Math.min(engagementRate / 0.5, 1);

    // Apply logarithmic scaling (avoid outliers)
    return Math.log1p(normalizedRate) / Math.log1p(1);
  }

  /**
   * Affinity score: How well post matches user interests
   * Normalized to 0-1
   */
  private computeAffinity(user: UserFeatures, post: PostFeatures): number {
    // Category match
    const categoryMatch =
      post.categories.filter((cat) => user.preferredCategories.includes(cat)).length /
      Math.max(post.categories.length, 1);

    // Creator match
    const creatorMatch = user.preferredCreators.includes(post.authorId) ? 1 : 0;

    // Content length preference (simple heuristic)
    const contentLengthScore = Math.min(post.contentLength / 1000, 1);

    return 0.5 * categoryMatch + 0.3 * creatorMatch + 0.2 * contentLengthScore;
  }

  /**
   * Temporal score: Freshness + user activity patterns
   * Normalized to 0-1
   */
  private computeTemporalScore(post: PostFeatures, user: UserFeatures): number {
    // Freshness: Prefer recent posts (decay by 24h)
    const freshnessScore = 1 / (1 + post.ageHours / 24);

    // Activity time match
    const currentHour = new Date().getHours();
    const isActiveTime = user.activeHours.includes(currentHour);
    const activityScore = isActiveTime ? 1 : 0.5;

    return 0.7 * freshnessScore + 0.3 * activityScore;
  }

  /**
   * Diversity score: Avoid filter bubbles
   * Normalized to 0-1
   */
  private computeDiversity(
    post: PostFeatures,
    userHistory: InteractionFeatures[]
  ): number {
    if (userHistory.length === 0) {
      return 1; // No history = maximum diversity
    }

    // Calculate category diversity
    const recentCategories = userHistory
      .slice(-50) // Last 50 interactions
      .flatMap((h) => h.categories || []);

    const postCategoryRarity =
      post.categories.filter((cat) => !recentCategories.includes(cat)).length /
      Math.max(post.categories.length, 1);

    // Prefer creators not recently seen
    const recentCreators = new Set(userHistory.slice(-50).map((h) => h.authorId));
    const creatorNovelty = !recentCreators.has(post.authorId) ? 1 : 0.2;

    return 0.6 * postCategoryRarity + 0.4 * creatorNovelty;
  }
}

/**
 * Factory function to create ranker instance
 */
export function createFYPRanker(): FYPRanker {
  return new FYPRanker();
}

