import { User, Post } from '../types';

export interface LeaderboardEntry {
  user: User;
  score: number;
  rank: number;
  change?: number; // Position change from previous period
}

export type LeaderboardType = 
  | 'activity' 
  | 'followers' 
  | 'engagement' 
  | 'content' 
  | 'revenue';

export type LeaderboardPeriod = 'daily' | 'weekly' | 'monthly' | 'alltime';

export interface LeaderboardConfig {
  type: LeaderboardType;
  period: LeaderboardPeriod;
  limit: number;
}

export function calculateActivityScore(user: User, posts: Post[]): number {
  const userPosts = posts.filter(p => p.userId === user.id);
  const postsScore = userPosts.length * 10;
  const likesScore = userPosts.reduce((sum, p) => sum + p.likesCount, 0) * 2;
  const commentsScore = userPosts.reduce((sum, p) => sum + p.commentsCount, 0) * 5;
  const retweetsScore = userPosts.reduce((sum, p) => sum + p.retweetsCount, 0) * 3;
  
  return postsScore + likesScore + commentsScore + retweetsScore;
}

export function calculateEngagementScore(user: User, posts: Post[]): number {
  const userPosts = posts.filter(p => p.userId === user.id);
  if (userPosts.length === 0) return 0;

  const totalLikes = userPosts.reduce((sum, p) => sum + p.likesCount, 0);
  const totalComments = userPosts.reduce((sum, p) => sum + p.commentsCount, 0);
  const totalRetweets = userPosts.reduce((sum, p) => sum + p.retweetsCount, 0);
  const totalViews = userPosts.reduce((sum, p) => sum + (p.viewsCount || 0), 0);

  // Engagement rate considering views
  const engagementRate = totalViews > 0 
    ? ((totalLikes + totalComments + totalRetweets) / totalViews) * 100
    : 0;

  return Math.round(engagementRate * 1000 + totalLikes + totalComments * 2 + totalRetweets * 3);
}

export function getLeaderboard(
  users: User[],
  posts: Post[],
  config: LeaderboardConfig
): LeaderboardEntry[] {
  const usersArray = Array.isArray(users) ? users : Object.values(users);
  
  let leaderboardData: LeaderboardEntry[] = usersArray.map(user => {
    let score = 0;

    switch (config.type) {
      case 'activity':
        score = calculateActivityScore(user, posts);
        break;
      case 'followers':
        score = user.followersCount;
        break;
      case 'engagement':
        score = calculateEngagementScore(user, posts);
        break;
      case 'content':
        score = user.postsCount;
        break;
      case 'revenue':
        score = (user.points || 0) * 10; // Simulated revenue
        break;
      default:
        score = calculateActivityScore(user, posts);
    }

    return {
      user,
      score,
      rank: 0, // Will be assigned after sorting
      change: Math.floor(Math.random() * 10) - 5 // Mock change
    };
  });

  // Sort by score descending
  leaderboardData.sort((a, b) => b.score - a.score);

  // Assign ranks
  leaderboardData = leaderboardData.map((entry, index) => ({
    ...entry,
    rank: index + 1
  }));

  // Apply limit
  return leaderboardData.slice(0, config.limit);
}

export function getLeaderboardTitle(type: LeaderboardType, period: LeaderboardPeriod): string {
  const typeNames = {
    activity: 'Activity',
    followers: 'Followers',
    engagement: 'Engagement',
    content: 'Content Creators',
    revenue: 'Top Earners'
  };

  const periodNames = {
    daily: 'Daily',
    weekly: 'Weekly',
    monthly: 'Monthly',
    alltime: 'All-Time'
  };

  return `${periodNames[period]} ${typeNames[type]} Leaders`;
}

export function getLeaderboardTitleRu(type: LeaderboardType, period: LeaderboardPeriod): string {
  const typeNames = {
    activity: 'Активности',
    followers: 'Подписчиков',
    engagement: 'Вовлеченности',
    content: 'Создателей контента',
    revenue: 'Заработка'
  };

  const periodNames = {
    daily: 'Дневной',
    weekly: 'Недельный',
    monthly: 'Месячный',
    alltime: 'Всех времён'
  };

  return `${periodNames[period]} топ ${typeNames[type]}`;
}

export function formatScore(score: number, type: LeaderboardType): string {
  if (type === 'revenue') {
    return `₽${score.toLocaleString()}`;
  }
  
  if (score >= 1000000) {
    return `${(score / 1000000).toFixed(1)}M`;
  }
  
  if (score >= 1000) {
    return `${(score / 1000).toFixed(1)}K`;
  }
  
  return score.toString();
}

export function getMedalEmoji(rank: number): string {
  switch (rank) {
    case 1:
      return '🥇';
    case 2:
      return '🥈';
    case 3:
      return '🥉';
    default:
      return '';
  }
}

export function getRankColor(rank: number): string {
  if (rank === 1) return 'text-yellow-500';
  if (rank === 2) return 'text-gray-400';
  if (rank === 3) return 'text-amber-700';
  return 'text-gray-500';
}
