/**
 * AI-Powered Recommendation Engine для СССР X
 * Интеллектуальные рекомендации постов, пользователей и сообществ
 */

import { Post, User, Community } from '../types';

interface UserInteraction {
  postId: string;
  type: 'like' | 'comment' | 'retweet' | 'view';
  timestamp: Date;
}

interface RecommendationScore {
  id: string;
  score: number;
  reasons: string[];
}

export class RecommendationEngine {
  private userInteractions: Map<string, UserInteraction[]> = new Map();
  
  /**
   * Рекомендовать посты пользователю на основе:
   * 1. Истории лайков и взаимодействий
   * 2. Подписок
   * 3. Популярных трендов
   * 4. Похожих пользователей
   */
  recommendPosts(
    userId: string,
    allPosts: Post[],
    currentUser: User,
    users: User[],
    limit: number = 10
  ): Post[] {
    // Safety checks
    if (!userId || !allPosts || allPosts.length === 0 || !currentUser) {
      return [];
    }
    
    const scores: RecommendationScore[] = [];
    
    // Получить историю взаимодействий пользователя
    const interactions = this.userInteractions.get(userId) || [];
    const likedPostIds = interactions
      .filter(i => i.type === 'like')
      .map(i => i.postId);
    
    // Получить лайкнутые посты
    const likedPosts = allPosts.filter(p => likedPostIds.includes(p.id));
    
    // Извлечь хэштеги из лайкнутых постов
    const userHashtags = this.extractHashtags(likedPosts);
    
    // Оценить каждый пост
    for (const post of allPosts) {
      // Пропустить собственные посты
      if (post.userId === userId) continue;
      
      // Пропустить уже просмотренные
      if (likedPostIds.includes(post.id)) continue;
      
      let score = 0;
      const reasons: string[] = [];
      
      // 1. Популярность поста (viral potential)
      const popularityScore = (post.likesCount * 1 + post.commentsCount * 2 + post.retweetsCount * 3) / 100;
      score += Math.min(popularityScore, 5);
      if (popularityScore > 1) reasons.push('Популярный контент');
      
      // 2. Совпадение хэштегов
      const postHashtags = this.extractHashtags([post]);
      const hashtagOverlap = this.calculateOverlap(userHashtags, postHashtags);
      score += hashtagOverlap * 10;
      if (hashtagOverlap > 0.3) reasons.push('Похожие интересы');
      
      // 3. Автор из подписок (высокий приоритет)
      // В реальной системе проверяем followingIds
      const isFollowing = false; // Заглушка
      if (isFollowing) {
        score += 15;
        reasons.push('От подписки');
      }
      
      // 4. Свежесть поста
      const postAge = Date.now() - new Date(post.createdAt).getTime();
      const hoursAgo = postAge / (1000 * 60 * 60);
      const freshnessScore = Math.max(0, 5 - hoursAgo / 24);
      score += freshnessScore;
      if (freshnessScore > 3) reasons.push('Свежий контент');
      
      // 5. Активность автора
      const author = users.find(u => u.id === post.userId);
      if (author?.verified) {
        score += 3;
        reasons.push('Верифицированный автор');
      }
      
      // 6. Engagement rate поста
      const totalEngagement = post.likesCount + post.commentsCount + post.retweetsCount;
      const views = post.viewsCount || 1;
      const engagementRate = totalEngagement / views;
      score += engagementRate * 20;
      if (engagementRate > 0.1) reasons.push('Высокая вовлечённость');
      
      scores.push({ id: post.id, score, reasons });
    }
    
    // Сортировать по score
    scores.sort((a, b) => b.score - a.score);
    
    // Вернуть топ посты
    const recommendedIds = scores.slice(0, limit).map(s => s.id);
    return allPosts.filter(p => recommendedIds.includes(p.id));
  }
  
  /**
   * Рекомендовать пользователей для подписки
   */
  recommendUsers(
    currentUser: User,
    allUsers: User[],
    posts: Post[],
    limit: number = 5
  ): User[] {
    // Safety checks
    if (!currentUser || !allUsers || allUsers.length === 0) {
      return [];
    }
    
    const scores: RecommendationScore[] = [];
    
    // Получить хэштеги из постов текущего пользователя
    const userPosts = posts.filter(p => p.userId === currentUser.id);
    const userHashtags = this.extractHashtags(userPosts);
    
    for (const user of allUsers) {
      // Пропустить себя
      if (user.id === currentUser.id) continue;
      
      let score = 0;
      const reasons: string[] = [];
      
      // 1. Похожие интересы (хэштеги)
      const userPostsCandidate = posts.filter(p => p.userId === user.id);
      const candidateHashtags = this.extractHashtags(userPostsCandidate);
      const overlap = this.calculateOverlap(userHashtags, candidateHashtags);
      score += overlap * 15;
      if (overlap > 0.2) reasons.push('Похожие интересы');
      
      // 2. Популярность
      const popularityScore = Math.log10(user.followersCount + 1);
      score += popularityScore;
      if (user.followersCount > 1000) reasons.push('Популярный автор');
      
      // 3. Активность
      const activityScore = Math.min(user.postsCount / 100, 5);
      score += activityScore;
      if (user.postsCount > 50) reasons.push('Активный пользователь');
      
      // 4. Партийный ранг
      if (user.partyRank) {
        const rankScores: Record<string, number> = {
          'Рядовой': 1,
          'Активист': 2,
          'Ударник': 3,
          'Комиссар': 4,
          'Секретарь': 5,
          'Генсек': 6
        };
        score += rankScores[user.partyRank] || 0;
        reasons.push(`Ранг: ${user.partyRank}`);
      }
      
      // 5. Verified пользователи
      if (user.verified) {
        score += 3;
        reasons.push('Верифицирован');
      }
      
      scores.push({ id: user.id, score, reasons });
    }
    
    scores.sort((a, b) => b.score - a.score);
    const recommendedIds = scores.slice(0, limit).map(s => s.id);
    return allUsers.filter(u => recommendedIds.includes(u.id));
  }
  
  /**
   * Рекомендовать сообщества
   */
  recommendCommunities(
    currentUser: User,
    communities: Community[],
    posts: Post[],
    limit: number = 5
  ): Community[] {
    // Safety checks
    if (!currentUser || !communities || communities.length === 0) {
      return [];
    }
    
    const scores: RecommendationScore[] = [];
    
    // Получить интересы пользователя
    const userPosts = posts.filter(p => p.userId === currentUser.id);
    const userHashtags = this.extractHashtags(userPosts);
    
    for (const community of communities) {
      // Пропустить уже вступившие
      if (community.isJoined) continue;
      
      let score = 0;
      const reasons: string[] = [];
      
      // 1. Совпадение категории с интересами
      // В реальности можно mapping хэштегов -> категорий
      score += 5;
      
      // 2. Размер сообщества (популярность)
      const sizeScore = Math.log10(community.membersCount + 1);
      score += sizeScore;
      if (community.membersCount > 100) reasons.push('Популярное сообщество');
      
      // 3. Активность (количество постов)
      const activityScore = Math.min(community.postsCount / 50, 5);
      score += activityScore;
      if (community.postsCount > 20) reasons.push('Активное соо��щество');
      
      // 4. Тип сообщества (public предпочтительнее)
      if (community.type === 'public') {
        score += 2;
      }
      
      scores.push({ id: community.id, score, reasons });
    }
    
    scores.sort((a, b) => b.score - a.score);
    const recommendedIds = scores.slice(0, limit).map(s => s.id);
    return communities.filter(c => recommendedIds.includes(c.id));
  }
  
  /**
   * Трекинг взаимодействий пользователя
   */
  trackInteraction(userId: string, interaction: UserInteraction): void {
    const interactions = this.userInteractions.get(userId) || [];
    interactions.push(interaction);
    
    // Хранить только последние 1000 взаимодействий
    if (interactions.length > 1000) {
      interactions.shift();
    }
    
    this.userInteractions.set(userId, interactions);
  }
  
  /**
   * Извлечь хэштеги из постов
   */
  private extractHashtags(posts: Post[]): Set<string> {
    const hashtags = new Set<string>();
    
    for (const post of posts) {
      if (post.hashtags) {
        post.hashtags.forEach(tag => hashtags.add(tag.toLowerCase()));
      }
    }
    
    return hashtags;
  }
  
  /**
   * Вычислить пересечение множеств (Jaccard similarity)
   */
  private calculateOverlap(set1: Set<string>, set2: Set<string>): number {
    if (set1.size === 0 || set2.size === 0) return 0;
    
    const intersection = new Set([...set1].filter(x => set2.has(x)));
    const union = new Set([...set1, ...set2]);
    
    return intersection.size / union.size;
  }
}

// Singleton instance
export const recommendationEngine = new RecommendationEngine();
