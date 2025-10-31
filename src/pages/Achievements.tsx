import { useState, useEffect } from 'react';
import { Award, Lock, Star, TrendingUp } from 'lucide-react';
import { User, Post } from '../types';
import { 
  ACHIEVEMENTS, 
  checkAchievements, 
  calculateLevel, 
  getXpForNextLevel,
  getRarityColor,
  getRarityBorderColor,
  Achievement 
} from '../lib/achievements';

interface AchievementsProps {
  currentUser: User;
  posts: Post[];
}

export function Achievements({ currentUser, posts }: AchievementsProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [unlockedAchievements, setUnlockedAchievements] = useState<string[]>([]);
  
  const userXp = currentUser.points || 0;
  const userLevel = calculateLevel(userXp);
  const xpForNextLevel = getXpForNextLevel(userLevel);
  const xpProgress = ((userXp % (userLevel * userLevel * 100)) / (userLevel * userLevel * 100)) * 100;

  useEffect(() => {
    // Русский: Проверяем разблокированные достижения при инициализации
    const unlocked = checkAchievements(currentUser, posts, []);
    setUnlockedAchievements(unlocked.map(a => a.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const categories = [
    { id: 'all', label: 'Все', icon: Star },
    { id: 'social', label: 'Социальные', icon: Award },
    { id: 'content', label: 'Контент', icon: TrendingUp },
    { id: 'engagement', label: 'Вовлеченность', icon: Award },
    { id: 'premium', label: 'Премиум', icon: Star },
    { id: 'special', label: 'Специальные', icon: Award }
  ];

  const filteredAchievements = selectedCategory === 'all'
    ? ACHIEVEMENTS
    : ACHIEVEMENTS.filter(a => a.category === selectedCategory);

  const unlockedCount = ACHIEVEMENTS.filter(a => 
    unlockedAchievements.includes(a.id)
  ).length;

  const totalXp = ACHIEVEMENTS.filter(a => 
    unlockedAchievements.includes(a.id)
  ).reduce((sum, a) => sum + a.reward.xp, 0);

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <div className="sticky top-0 z-10 backdrop-blur-xl bg-black/80 border-b border-gray-800">
        <div className="px-4 py-3 flex items-center gap-3">
          <Award className="text-yellow-500" size={24} />
          <h1 className="font-bold text-xl">Достижения</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 space-y-4">
        {/* User Progress Card */}
        <div className="bg-gradient-to-br from-red-950/30 to-gray-900/50 rounded-2xl p-6 border border-red-900/50 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-red-600/10 rounded-full blur-3xl"></div>
          
          <div className="relative z-10 space-y-4">
            {/* Level Display */}
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-400 mb-1">Уровень</div>
                <div className="flex items-center gap-3">
                  <div className="text-5xl font-bold neon-text-red">{userLevel}</div>
                  <div>
                    <div className="font-bold">{currentUser.displayName}</div>
                    <div className="text-sm text-gray-400">{currentUser.partyRank || 'Товарищ'}</div>
                  </div>
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-sm text-gray-400 mb-1">Опыт</div>
                <div className="font-bold text-2xl neon-text-red">{userXp.toLocaleString()}</div>
                <div className="text-xs text-gray-500">До уровня {userLevel + 1}: {xpForNextLevel - userXp} XP</div>
              </div>
            </div>

            {/* XP Progress Bar */}
            <div>
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>Прогресс уровня</span>
                <span>{Math.round(xpProgress)}%</span>
              </div>
              <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-red-600 to-red-400 rounded-full transition-all duration-500"
                  style={{ width: `${xpProgress}%` }}
                ></div>
              </div>
            </div>

            {/* Achievements Stats */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-800">
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-500">{unlockedCount}</div>
                <div className="text-xs text-gray-400">Разблокировано</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-500">{ACHIEVEMENTS.length}</div>
                <div className="text-xs text-gray-400">Всего</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-teal-500">{Math.round((unlockedCount / ACHIEVEMENTS.length) * 100)}%</div>
                <div className="text-xs text-gray-400">Прогресс</div>
              </div>
            </div>
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex gap-2 overflow-x-auto custom-scrollbar pb-2">
          {categories.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setSelectedCategory(id)}
              className={`px-4 py-2 rounded-full flex items-center gap-2 whitespace-nowrap transition-all ${
                selectedCategory === id
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-900 text-gray-400 hover:bg-gray-800'
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>

        {/* Achievements Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredAchievements.map(achievement => {
            const isUnlocked = unlockedAchievements.includes(achievement.id);
            
            return (
              <AchievementCard
                key={achievement.id}
                achievement={achievement}
                isUnlocked={isUnlocked}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

function AchievementCard({ 
  achievement, 
  isUnlocked 
}: { 
  achievement: Achievement; 
  isUnlocked: boolean;
}) {
  const rarityColor = getRarityColor(achievement.rarity);
  const borderColor = getRarityBorderColor(achievement.rarity);

  return (
    <div className={`rounded-xl p-4 border-2 transition-all ${
      isUnlocked
        ? `${borderColor} bg-gradient-to-br from-gray-900 to-gray-800 hover:scale-105`
        : 'border-gray-800 bg-gray-900/50 opacity-60 grayscale'
    }`}>
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className={`text-4xl ${isUnlocked ? '' : 'opacity-30'}`}>
          {isUnlocked ? achievement.icon : <Lock size={40} className="text-gray-600" />}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between mb-2">
            <div className="flex-1">
              <div className="font-bold text-sm mb-1">{achievement.nameRu}</div>
              <div className="text-xs text-gray-400">{achievement.descriptionRu}</div>
            </div>
          </div>

          {/* Rarity & Reward */}
          <div className="flex items-center justify-between mt-3">
            <div className={`text-xs font-bold ${rarityColor} uppercase`}>
              {achievement.rarity}
            </div>
            <div className="flex items-center gap-2">
              <Star size={14} className="text-yellow-500" />
              <span className="text-xs font-bold text-yellow-500">+{achievement.reward.xp} XP</span>
            </div>
          </div>

          {/* Reward Extras */}
          {isUnlocked && (achievement.reward.badge || achievement.reward.title) && (
            <div className="mt-2 pt-2 border-t border-gray-700">
              {achievement.reward.title && (
                <div className="text-xs text-teal-500 flex items-center gap-1">
                  <Award size={12} />
                  <span>Титул: {achievement.reward.title}</span>
                </div>
              )}
              {achievement.reward.badge && (
                <div className="text-xs text-purple-500 flex items-center gap-1">
                  <Star size={12} />
                  <span>Значок: {achievement.reward.badge}</span>
                </div>
              )}
            </div>
          )}

          {/* Locked State */}
          {!isUnlocked && (
            <div className="mt-2 text-xs text-gray-600 flex items-center gap-1">
              <Lock size={12} />
              <span>Требование не выполнено</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
