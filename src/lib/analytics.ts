/**
 * Advanced Analytics Engine для СССР X
 * Детальная аналитика пользователей, постов и сообществ
 */

import { Post, User, Community } from '../types';

export interface UserAnalytics {
  period: string;
  postsCount: number;
  likesReceived: number;
  commentsReceived: number;
  retweetsReceived: number;
  viewsReceived: number;
  followersGained: number;
  engagementRate: number;
  topPosts: TopPost[];
  activityChart: Record<string, number>;
  hashtagUsage: Record<string, number>;
  peakActivity: { hour: number; count: number };
  growthRate: number;
}

export interface TopPost {
  id: string;
  content: string;
  likes: number;
  comments: number;
  retweets: number;
  views: number;
  engagementRate: number;
  createdAt: string;
}

export interface CommunityAnalytics {
  membersCount: number;
  totalPosts: number;
  totalLikes: number;
  totalComments: number;
  topAuthors: { username: string; posts: number; avatar: string }[];
  growthRate: number;
  activityChart: Record<string, number>;
  membershipTrend: { date: string; members: number }[];
  engagementRate: number;
}

export interface GlobalAnalytics {
  totalUsers: number;
  totalPosts: number;
  totalEngagement: number;
  dailyActiveUsers: number;
  topTrends: { tag: string; count: number }[];
  platformGrowth: number;
}

export class AnalyticsEngine {
  /**
   * Получить аналитику пользователя
   */
  getUserAnalytics(
    userId: string,
    posts: Post[],
    users: User[],
    periodDays: number = 30
  ): UserAnalytics {
    const user = users.find(u => u.id === userId);
    if (!user) {
      throw new Error('User not found');
    }
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - periodDays);
    
    // Посты пользователя за период
    const userPosts = posts.filter(p => {
      return p.userId === userId && new Date(p.createdAt) >= startDate;
    });
    
    // Подсчёт метрик
    const likesReceived = userPosts.reduce((sum, p) => sum + p.likesCount, 0);
    const commentsReceived = userPosts.reduce((sum, p) => sum + p.commentsCount, 0);
    const retweetsReceived = userPosts.reduce((sum, p) => sum + p.retweetsCount, 0);
    const viewsReceived = userPosts.reduce((sum, p) => sum + (p.viewsCount || 0), 0);
    
    // Engagement rate = (likes + comments + retweets) / views
    const totalEngagement = likesReceived + commentsReceived + retweetsReceived;
    const engagementRate = viewsReceived > 0 ? (totalEngagement / viewsReceived) * 100 : 0;
    
    // Топ посты
    const topPosts = this.getTopPosts(userPosts, 5);
    
    // График активности по дням
    const activityChart = this.generateActivityChart(userPosts, periodDays);
    
    // Использование хэштегов
    const hashtagUsage = this.calculateHashtagUsage(userPosts);
    
    // Пиковая активность (час дня)
    const peakActivity = this.calculatePeakActivity(userPosts);
    
    // Рост подписчиков (имитация)
    const followersGained = Math.floor(Math.random() * 100);
    
    // Growth rate
    const growthRate = user.followersCount > 0 
      ? (followersGained / user.followersCount) * 100 
      : 0;
    
    return {
      period: `${periodDays} дней`,
      postsCount: userPosts.length,
      likesReceived,
      commentsReceived,
      retweetsReceived,
      viewsReceived,
      followersGained,
      engagementRate: Number(engagementRate.toFixed(2)),
      topPosts,
      activityChart,
      hashtagUsage,
      peakActivity,
      growthRate: Number(growthRate.toFixed(2))
    };
  }
  
  /**
   * Получить аналитику сообщества
   */
  getCommunityAnalytics(
    communityId: string,
    community: Community,
    posts: Post[],
    users: User[]
  ): CommunityAnalytics {
    // Посты сообщества
    const communityPosts = posts.filter(p => p.communityId === communityId);
    
    // Метрики
    const totalLikes = communityPosts.reduce((sum, p) => sum + p.likesCount, 0);
    const totalComments = communityPosts.reduce((sum, p) => sum + p.commentsCount, 0);
    const totalViews = communityPosts.reduce((sum, p) => sum + (p.viewsCount || 1), 0);
    
    const engagementRate = totalViews > 0 
      ? ((totalLikes + totalComments) / totalViews) * 100 
      : 0;
    
    // Топ авторы
    const authorStats = new Map<string, number>();
    communityPosts.forEach(p => {
      authorStats.set(p.userId, (authorStats.get(p.userId) || 0) + 1);
    });
    
    const topAuthors = Array.from(authorStats.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([userId, count]) => {
        const user = users.find(u => u.id === userId);
        return {
          username: user?.username || 'Unknown',
          posts: count,
          avatar: user?.avatar || ''
        };
      });
    
    // График активности
    const activityChart = this.generateActivityChart(communityPosts, 30);
    
    // Growth rate (имитация)
    const growthRate = 5.5;
    
    // Membership trend (имитация)
    const membershipTrend = this.generateMembershipTrend(community.membersCount, 30);
    
    return {
      membersCount: community.membersCount,
      totalPosts: communityPosts.length,
      totalLikes,
      totalComments,
      topAuthors,
      growthRate,
      activityChart,
      membershipTrend,
      engagementRate: Number(engagementRate.toFixed(2))
    };
  }
  
  /**
   * Глобальная аналитика платформы
   */
  getGlobalAnalytics(posts: Post[], users: User[]): GlobalAnalytics {
    const totalEngagement = posts.reduce(
      (sum, p) => sum + p.likesCount + p.commentsCount + p.retweetsCount,
      0
    );
    
    // Топ тренды
    const hashtagCount = new Map<string, number>();
    posts.forEach(p => {
      if (p.hashtags) {
        p.hashtags.forEach(tag => {
          hashtagCount.set(tag, (hashtagCount.get(tag) || 0) + 1);
        });
      }
    });
    
    const topTrends = Array.from(hashtagCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag, count]) => ({ tag, count }));
    
    // DAU (имитация)
    const dailyActiveUsers = Math.floor(users.length * 0.4);
    
    return {
      totalUsers: users.length,
      totalPosts: posts.length,
      totalEngagement,
      dailyActiveUsers,
      topTrends,
      platformGrowth: 15.3 // Процент роста
    };
  }
  
  /**
   * Получить топ посты
   */
  private getTopPosts(posts: Post[], limit: number): TopPost[] {
    return posts
      .map(p => {
        const totalEngagement = p.likesCount + p.commentsCount + p.retweetsCount;
        const views = p.viewsCount || 1;
        const engagementRate = (totalEngagement / views) * 100;
        
        return {
          id: p.id,
          content: p.content.substring(0, 100),
          likes: p.likesCount,
          comments: p.commentsCount,
          retweets: p.retweetsCount,
          views: p.viewsCount || 0,
          engagementRate: Number(engagementRate.toFixed(2)),
          createdAt: p.createdAt
        };
      })
      .sort((a, b) => b.likes - a.likes)
      .slice(0, limit);
  }
  
  /**
   * Сгенерировать график активности
   */
  private generateActivityChart(posts: Post[], days: number): Record<string, number> {
    const chart: Record<string, number> = {};
    const now = new Date();
    
    for (let i = 0; i < days; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() - (days - i - 1));
      const dateStr = date.toISOString().split('T')[0];
      
      const count = posts.filter(p => {
        const postDate = new Date(p.createdAt).toISOString().split('T')[0];
        return postDate === dateStr;
      }).length;
      
      chart[dateStr] = count;
    }
    
    return chart;
  }
  
  /**
   * Подсчитать использование хэштегов
   */
  private calculateHashtagUsage(posts: Post[]): Record<string, number> {
    const usage: Record<string, number> = {};
    
    posts.forEach(p => {
      if (p.hashtags) {
        p.hashtags.forEach(tag => {
          usage[tag] = (usage[tag] || 0) + 1;
        });
      }
    });
    
    return usage;
  }
  
  /**
   * Вычислить пиковую активность по часам
   */
  private calculatePeakActivity(posts: Post[]): { hour: number; count: number } {
    const hourCounts = new Array(24).fill(0);
    
    posts.forEach(p => {
      const hour = new Date(p.createdAt).getHours();
      hourCounts[hour]++;
    });
    
    const maxCount = Math.max(...hourCounts);
    const peakHour = hourCounts.indexOf(maxCount);
    
    return { hour: peakHour, count: maxCount };
  }
  
  /**
   * Сгенерировать тренд членства
   */
  private generateMembershipTrend(
    currentMembers: number,
    days: number
  ): { date: string; members: number }[] {
    const trend: { date: string; members: number }[] = [];
    const now = new Date();
    
    for (let i = 0; i < days; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() - (days - i - 1));
      const dateStr = date.toISOString().split('T')[0];
      
      // Имитация роста
      const progress = i / days;
      const members = Math.floor(currentMembers * (0.7 + progress * 0.3));
      
      trend.push({ date: dateStr, members });
    }
    
    return trend;
  }
}

// Singleton instance
export const analyticsEngine = new AnalyticsEngine();
