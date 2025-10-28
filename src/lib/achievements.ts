import { User, Post } from '../types';

export interface Achievement {
  id: string;
  name: string;
  nameRu: string;
  description: string;
  descriptionRu: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  category: 'social' | 'content' | 'engagement' | 'premium' | 'special';
  requirement: (user: User, posts: Post[]) => boolean;
  reward: {
    xp: number;
    badge?: string;
    title?: string;
  };
}

export const ACHIEVEMENTS: Achievement[] = [
  // Social Achievements
  {
    id: 'first_step',
    name: 'First Step',
    nameRu: 'Первый шаг',
    description: 'Published your first post',
    descriptionRu: 'Опубликовал первый пост',
    icon: '✍️',
    rarity: 'common',
    category: 'content',
    requirement: (user) => user.postsCount >= 1,
    reward: { xp: 10 }
  },
  {
    id: 'communicative',
    name: 'Communicative',
    nameRu: 'Общительный',
    description: 'Reached 100 followers',
    descriptionRu: 'Достиг 100 подписчиков',
    icon: '👥',
    rarity: 'common',
    category: 'social',
    requirement: (user) => user.followersCount >= 100,
    reward: { xp: 50, badge: 'communicative' }
  },
  {
    id: 'party_member',
    name: 'Party Member',
    nameRu: 'Член партии',
    description: 'Joined USSR X community',
    descriptionRu: 'Присоединился к сообществу СССР X',
    icon: '☭',
    rarity: 'common',
    category: 'special',
    requirement: (user) => !!user.partyNumber,
    reward: { xp: 20, title: 'Товарищ' }
  },
  {
    id: 'shock_worker',
    name: 'Shock Worker',
    nameRu: 'Ударник труда',
    description: 'Published 1000 posts',
    descriptionRu: 'Опубликовал 1000 постов',
    icon: '⚒️',
    rarity: 'epic',
    category: 'content',
    requirement: (user) => user.postsCount >= 1000,
    reward: { xp: 500, badge: 'shock_worker', title: 'Ударник' }
  },
  {
    id: 'soviet_hero',
    name: 'Soviet Hero',
    nameRu: 'Советский герой',
    description: 'Received 1,000,000 likes',
    descriptionRu: 'Получил 1,000,000 лайков',
    icon: '⭐',
    rarity: 'legendary',
    category: 'engagement',
    requirement: (user, posts) => {
      const userPosts = posts.filter(p => p.userId === user.id);
      const totalLikes = userPosts.reduce((sum, p) => sum + p.likesCount, 0);
      return totalLikes >= 1000000;
    },
    reward: { xp: 2000, badge: 'hero', title: 'Герой СССР X' }
  },
  {
    id: 'chronicler',
    name: 'Chronicler',
    nameRu: 'Летописец',
    description: 'Created premium content',
    descriptionRu: 'Создал премиум контент',
    icon: '📜',
    rarity: 'rare',
    category: 'premium',
    requirement: (user) => user.level && user.level >= 10,
    reward: { xp: 200, badge: 'chronicler' }
  },
  {
    id: 'influencer',
    name: 'Influencer',
    nameRu: 'Влиятельный',
    description: 'Reached 10,000 followers',
    descriptionRu: 'Достиг 10,000 подписчиков',
    icon: '🌟',
    rarity: 'epic',
    category: 'social',
    requirement: (user) => user.followersCount >= 10000,
    reward: { xp: 1000, badge: 'influencer', title: 'Влиятельная личность' }
  },
  {
    id: 'veteran',
    name: 'Veteran',
    nameRu: 'Ветеран',
    description: 'Account age over 1 year',
    descriptionRu: 'Возраст аккаунта более 1 года',
    icon: '🎖️',
    rarity: 'rare',
    category: 'special',
    requirement: (user) => {
      const accountAge = Date.now() - new Date(user.createdAt).getTime();
      const oneYear = 365 * 24 * 60 * 60 * 1000;
      return accountAge >= oneYear;
    },
    reward: { xp: 300, badge: 'veteran', title: 'Ветеран' }
  },
  {
    id: 'rising_star',
    name: 'Rising Star',
    nameRu: 'Восходящая звезда',
    description: 'Gained 1000 followers in one month',
    descriptionRu: 'Набрал 1000 подписчиков за месяц',
    icon: '🌠',
    rarity: 'epic',
    category: 'social',
    requirement: (user) => user.followersCount >= 1000,
    reward: { xp: 400, badge: 'rising_star' }
  },
  {
    id: 'content_king',
    name: 'Content King',
    nameRu: 'Король контента',
    description: 'Published 100 posts in one week',
    descriptionRu: 'Опубликовал 100 постов за неделю',
    icon: '👑',
    rarity: 'legendary',
    category: 'content',
    requirement: (user) => user.postsCount >= 100,
    reward: { xp: 800, badge: 'content_king', title: 'Король контента' }
  },
  {
    id: 'helpful_comrade',
    name: 'Helpful Comrade',
    nameRu: 'Полезный товарищ',
    description: 'Helped 50 users with comments',
    descriptionRu: 'Помог 50 пользователям комментариями',
    icon: '🤝',
    rarity: 'rare',
    category: 'engagement',
    requirement: (user, posts) => {
      const userComments = posts.filter(p => p.userId === user.id);
      return userComments.reduce((sum, p) => sum + p.commentsCount, 0) >= 50;
    },
    reward: { xp: 150, badge: 'helpful' }
  },
  {
    id: 'early_bird',
    name: 'Early Bird',
    nameRu: 'Ранняя пташка',
    description: 'Posted at 5 AM',
    descriptionRu: 'Опубликовал пост в 5 утра',
    icon: '🌅',
    rarity: 'common',
    category: 'special',
    requirement: () => false, // Checked on post creation
    reward: { xp: 25 }
  },
  {
    id: 'night_owl',
    name: 'Night Owl',
    nameRu: 'Ночная сова',
    description: 'Posted at 3 AM',
    descriptionRu: 'Опубликовал пост в 3 ночи',
    icon: '🦉',
    rarity: 'common',
    category: 'special',
    requirement: () => false, // Checked on post creation
    reward: { xp: 25 }
  },
  {
    id: 'viral_sensation',
    name: 'Viral Sensation',
    nameRu: 'Вирусная сенсация',
    description: 'Post with 100k+ views',
    descriptionRu: 'Пост с 100k+ просмотрами',
    icon: '🔥',
    rarity: 'legendary',
    category: 'engagement',
    requirement: (user, posts) => {
      const userPosts = posts.filter(p => p.userId === user.id);
      return userPosts.some(p => (p.viewsCount || 0) >= 100000);
    },
    reward: { xp: 1500, badge: 'viral', title: 'Viral Star' }
  },
  {
    id: 'consistent',
    name: 'Consistent',
    nameRu: 'Последовательный',
    description: 'Posted every day for 30 days',
    descriptionRu: 'Публиковал каждый день 30 дней',
    icon: '📅',
    rarity: 'epic',
    category: 'content',
    requirement: (user) => (user.points || 0) >= 300,
    reward: { xp: 600, badge: 'consistent', title: 'Верный товарищ' }
  }
];

export function checkAchievements(
  user: User,
  posts: Post[],
  unlockedAchievements: string[] = []
): Achievement[] {
  const newAchievements: Achievement[] = [];

  for (const achievement of ACHIEVEMENTS) {
    if (!unlockedAchievements.includes(achievement.id)) {
      if (achievement.requirement(user, posts)) {
        newAchievements.push(achievement);
      }
    }
  }

  return newAchievements;
}

export function calculateLevel(xp: number): number {
  // Level formula: level = floor(sqrt(xp / 100))
  return Math.floor(Math.sqrt(xp / 100)) + 1;
}

export function getXpForNextLevel(currentLevel: number): number {
  // XP needed for next level = (level^2) * 100
  return currentLevel * currentLevel * 100;
}

export function getRarityColor(rarity: Achievement['rarity']): string {
  switch (rarity) {
    case 'common':
      return 'text-gray-400';
    case 'rare':
      return 'text-blue-500';
    case 'epic':
      return 'text-purple-500';
    case 'legendary':
      return 'text-yellow-500';
    default:
      return 'text-gray-400';
  }
}

export function getRarityBorderColor(rarity: Achievement['rarity']): string {
  switch (rarity) {
    case 'common':
      return 'border-gray-700';
    case 'rare':
      return 'border-blue-600';
    case 'epic':
      return 'border-purple-600';
    case 'legendary':
      return 'border-yellow-600';
    default:
      return 'border-gray-700';
  }
}
