import { Badge } from '../types';

// USSR X Badge System
export const badges: Badge[] = [
  // Posts Badges
  {
    id: 'first_post',
    name: 'Первое слово',
    description: 'Опубликовал первый пост',
    icon: '✍️',
    rarity: 'common',
    pointsRequired: 0,
    category: 'posts',
  },
  {
    id: 'activist',
    name: 'Активист',
    description: 'Опубликовал 100 постов',
    icon: '📢',
    rarity: 'rare',
    pointsRequired: 1000,
    category: 'posts',
  },
  {
    id: 'propagandist',
    name: 'Агитатор',
    description: 'Опубликовал 1000 постов',
    icon: '📣',
    rarity: 'epic',
    pointsRequired: 10000,
    category: 'posts',
  },
  
  // Engagement Badges
  {
    id: 'popular',
    name: 'Любимец народа',
    description: 'Пост набрал 1000 лайков',
    icon: '❤️',
    rarity: 'rare',
    pointsRequired: 500,
    category: 'engagement',
  },
  {
    id: 'viral',
    name: 'Народный герой',
    description: 'Пост набрал 10000 лайков',
    icon: '🔥',
    rarity: 'epic',
    pointsRequired: 5000,
    category: 'engagement',
  },
  {
    id: 'influencer',
    name: 'Вождь масс',
    description: '10000 подписчиков',
    icon: '⭐',
    rarity: 'legendary',
    pointsRequired: 50000,
    category: 'engagement',
  },
  
  // Community Badges
  {
    id: 'community_founder',
    name: 'Основатель ячейки',
    description: 'Создал сообщество',
    icon: '🏗️',
    rarity: 'rare',
    pointsRequired: 200,
    category: 'community',
  },
  {
    id: 'community_leader',
    name: 'Руководитель',
    description: 'Сообщество набрало 1000 участников',
    icon: '👥',
    rarity: 'epic',
    pointsRequired: 2000,
    category: 'community',
  },
  
  // Special Badges
  {
    id: 'verified',
    name: 'Товарищ проверен',
    description: 'Верифицированный аккаунт',
    icon: '✓',
    rarity: 'epic',
    pointsRequired: 1000,
    category: 'special',
  },
  {
    id: 'early_adopter',
    name: 'Пионер',
    description: 'Ранний участник СССР X',
    icon: '🚩',
    rarity: 'legendary',
    pointsRequired: 0,
    category: 'veteran',
  },
  {
    id: 'space_explorer',
    name: 'Космонавт',
    description: 'Участник сообщества "Космос"',
    icon: '🚀',
    rarity: 'rare',
    pointsRequired: 300,
    category: 'special',
  },
  {
    id: 'builder',
    name: 'Строитель коммунизма',
    description: 'Активный участник 365 дней подряд',
    icon: '🏭',
    rarity: 'legendary',
    pointsRequired: 10000,
    category: 'veteran',
  },
];

// Calculate user level from points
export function calculateLevel(points: number): number {
  // Level formula: sqrt(points / 100)
  return Math.floor(Math.sqrt(points / 100)) + 1;
}

// Calculate points needed for next level
export function pointsForNextLevel(currentLevel: number): number {
  return (currentLevel * currentLevel) * 100;
}

// Get rank based on level
export function getRankFromLevel(level: number): string {
  if (level >= 50) return 'Генсек';
  if (level >= 30) return 'Секретарь';
  if (level >= 20) return 'Комиссар';
  if (level >= 10) return 'Ударник';
  if (level >= 5) return 'Активист';
  return 'Рядовой';
}

// Award points for actions
export const POINT_VALUES = {
  POST_CREATED: 10,
  POST_LIKED: 1,
  POST_RETWEETED: 5,
  COMMENT_ADDED: 3,
  COMMUNITY_JOINED: 5,
  COMMUNITY_CREATED: 50,
  DAILY_LOGIN: 5,
  PROFILE_COMPLETED: 20,
};

// Check if user earned a new badge
export function checkBadgeEarned(
  badgeId: string, 
  userStats: {
    postsCount: number;
    points: number;
    followersCount: number;
    communitiesCreated?: number;
  }
): boolean {
  const badge = badges.find(b => b.id === badgeId);
  if (!badge) return false;

  switch (badgeId) {
    case 'first_post':
      return userStats.postsCount >= 1;
    case 'activist':
      return userStats.postsCount >= 100;
    case 'propagandist':
      return userStats.postsCount >= 1000;
    case 'influencer':
      return userStats.followersCount >= 10000;
    case 'community_founder':
      return (userStats.communitiesCreated || 0) >= 1;
    default:
      return userStats.points >= badge.pointsRequired;
  }
}
