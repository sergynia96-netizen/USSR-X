import React, { useState, useEffect } from 'react';
import { TrendingUp, Users, FileText, Heart, MessageCircle, Repeat2, Eye, Award, Target, Clock, Hash, BarChart3 } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { analyticsEngine, UserAnalytics } from '../lib/analytics';
import { motion } from 'motion/react';

export function Analytics() {
  const { currentUser, posts, users } = useStore();
  const [period, setPeriod] = useState(30);
  const [analytics, setAnalytics] = useState<UserAnalytics | null>(null);

  useEffect(() => {
    if (currentUser) {
      try {
        // Convert users object to array
        const usersArray = Object.values(users);
        
        const data = analyticsEngine.getUserAnalytics(
          currentUser.id,
          posts,
          usersArray,
          period
        );
        setAnalytics(data);
      } catch (error) {
        console.error('[Analytics] Error calculating analytics:', error);
        // Set empty analytics to avoid crash
        setAnalytics({
          period: `${period} дней`,
          postsCount: 0,
          likesReceived: 0,
          commentsReceived: 0,
          retweetsReceived: 0,
          viewsReceived: 0,
          followersGained: 0,
          engagementRate: 0,
          topPosts: [],
          activityChart: {},
          hashtagUsage: {},
          peakActivity: { hour: 12, count: 0 },
          growthRate: 0
        });
      }
    }
  }, [currentUser, posts, users, period]);

  if (!analytics) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <BarChart3 className="w-16 h-16 mx-auto mb-4 text-red-500 animate-pulse" />
          <p className="text-gray-400">Загрузка аналитики...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-4 pb-20">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl mb-2 flex items-center gap-3">
              <TrendingUp className="text-red-500" size={32} />
              <span>Аналитическая панель</span>
            </h1>
            <p className="text-gray-400">Статистика вашей активности на СССР X</p>
          </div>
          
          {/* Period Selector */}
          <div className="flex gap-2 bg-gray-900 p-1 rounded-lg border border-gray-800">
            {[7, 30, 90].map(days => (
              <button
                key={days}
                onClick={() => setPeriod(days)}
                className={`px-4 py-2 rounded transition-all ${
                  period === days
                    ? 'bg-red-600 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {days} дней
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
        <MetricCard
          icon={<FileText className="text-blue-400" />}
          label="Публикаций"
          value={analytics.postsCount}
          color="blue"
        />
        
        <MetricCard
          icon={<Heart className="text-pink-400" />}
          label="Получено лайков"
          value={analytics.likesReceived.toLocaleString()}
          color="pink"
        />
        
        <MetricCard
          icon={<MessageCircle className="text-green-400" />}
          label="Комментариев"
          value={analytics.commentsReceived.toLocaleString()}
          color="green"
        />
        
        <MetricCard
          icon={<Repeat2 className="text-teal-400" />}
          label="Ретвитов"
          value={analytics.retweetsReceived.toLocaleString()}
          color="teal"
        />
        
        <MetricCard
          icon={<Eye className="text-purple-400" />}
          label="Просмотров"
          value={analytics.viewsReceived.toLocaleString()}
          color="purple"
        />
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-gradient-to-br from-red-950/30 to-gray-900 rounded-xl p-6 border border-red-900/30">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Target className="text-yellow-400" size={20} />
              <span className="text-sm text-gray-400">Вовлечённость</span>
            </div>
            <div className="text-2xl">{analytics.engagementRate}%</div>
          </div>
          <div className="w-full bg-gray-800 rounded-full h-2">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(analytics.engagementRate * 10, 100)}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-yellow-500 to-red-500 rounded-full"
            />
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-950/30 to-gray-900 rounded-xl p-6 border border-green-900/30">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Users className="text-green-400" size={20} />
              <span className="text-sm text-gray-400">Новые подписчики</span>
            </div>
            <div className="text-2xl">+{analytics.followersGained}</div>
          </div>
          <div className="text-xs text-gray-500">
            Рост: +{analytics.growthRate}%
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-950/30 to-gray-900 rounded-xl p-6 border border-purple-900/30">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Clock className="text-purple-400" size={20} />
              <span className="text-sm text-gray-400">Пиковая активность</span>
            </div>
            <div className="text-2xl">{analytics.peakActivity.hour}:00</div>
          </div>
          <div className="text-xs text-gray-500">
            {analytics.peakActivity.count} постов в этот час
          </div>
        </div>
      </div>

      {/* Activity Chart */}
      <div className="bg-black rounded-xl p-6 border border-gray-800 mb-6">
        <h3 className="text-xl mb-4 flex items-center gap-2">
          <TrendingUp size={20} className="text-red-400" />
          График активности
        </h3>
        <ActivityChart data={analytics.activityChart} />
      </div>

      {/* Top Posts & Hashtags */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Top Posts */}
        <div className="bg-black rounded-xl p-6 border border-gray-800">
          <h3 className="text-xl mb-4 flex items-center gap-2">
            <Award size={20} className="text-yellow-400" />
            Лучшие публикации
          </h3>
          <div className="space-y-3">
            {analytics.topPosts.map((post, index) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-gray-900/50 rounded-lg p-4 border border-gray-800 hover:border-red-500/30 transition-all"
              >
                <p className="text-sm text-gray-300 mb-3 line-clamp-2">
                  {post.content}
                </p>
                <div className="flex items-center gap-4 text-xs">
                  <span className="flex items-center gap-1 text-pink-400">
                    <Heart size={14} /> {post.likes}
                  </span>
                  <span className="flex items-center gap-1 text-blue-400">
                    <MessageCircle size={14} /> {post.comments}
                  </span>
                  <span className="flex items-center gap-1 text-green-400">
                    <Repeat2 size={14} /> {post.retweets}
                  </span>
                  <span className="ml-auto text-yellow-400">
                    {post.engagementRate}% вовлечённость
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Hashtag Usage */}
        <div className="bg-black rounded-xl p-6 border border-gray-800">
          <h3 className="text-xl mb-4 flex items-center gap-2">
            <Hash size={20} className="text-teal-400" />
            Популярные хэштеги
          </h3>
          <div className="space-y-2">
            {Object.entries(analytics.hashtagUsage)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 8)
              .map(([tag, count], index) => (
                <motion.div
                  key={tag}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center justify-between p-3 bg-gray-900/50 rounded-lg border border-gray-800"
                >
                  <span className="text-teal-400">{tag}</span>
                  <div className="flex items-center gap-3">
                    <div className="w-32 bg-gray-800 rounded-full h-2">
                      <div
                        className="h-full bg-gradient-to-r from-teal-500 to-blue-500 rounded-full"
                        style={{ width: `${Math.min((count / analytics.postsCount) * 200, 100)}%` }}
                      />
                    </div>
                    <span className="text-gray-400 text-sm w-8 text-right">{count}</span>
                  </div>
                </motion.div>
              ))}
          </div>
        </div>
      </div>

      {/* Insights */}
      <div className="bg-gradient-to-br from-indigo-950/30 to-gray-900 rounded-xl p-6 border border-indigo-900/30">
        <h3 className="text-xl mb-4 flex items-center gap-2">
          <Award size={20} className="text-indigo-400" />
          Инсайты и рекомендации
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InsightCard
            title="Лучшее время для постинга"
            value={`${analytics.peakActivity.hour}:00 - ${analytics.peakActivity.hour + 2}:00`}
            description="В это время ваша аудитория наиболее активна"
          />
          <InsightCard
            title="Средняя вовлечённость"
            value={`${analytics.engagementRate}%`}
            description={analytics.engagementRate > 5 ? 'Отличный показатель!' : 'Можно улучшить'}
          />
          <InsightCard
            title="Рост за период"
            value={`+${analytics.growthRate.toFixed(1)}%`}
            description="Прирост подписчиков"
          />
          <InsightCard
            title="Публикаций в день"
            value={(analytics.postsCount / period).toFixed(1)}
            description="Средняя частота публикаций"
          />
        </div>
      </div>
    </div>
  );
}

// Metric Card Component
function MetricCard({ icon, label, value, color }: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-gradient-to-br from-${color}-950/20 to-gray-900 rounded-xl p-4 border border-${color}-900/30`}
    >
      <div className="flex items-center justify-between mb-2">
        {icon}
        <span className="text-xs text-gray-500">{label}</span>
      </div>
      <div className="text-2xl">{value}</div>
    </motion.div>
  );
}

// Activity Chart Component
function ActivityChart({ data }: { data: Record<string, number> }) {
  const entries = Object.entries(data);
  const maxValue = Math.max(...entries.map(([_, v]) => v), 1);

  return (
    <div className="flex items-end gap-1 h-48">
      {entries.map(([date, count]) => {
        const height = (count / maxValue) * 100;
        const dateObj = new Date(date);
        const dayLabel = dateObj.getDate();

        return (
          <div key={date} className="flex-1 flex flex-col items-center gap-2 group">
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${height}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="w-full bg-gradient-to-t from-red-600 to-red-400 rounded-t relative"
            >
              <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-black px-2 py-1 rounded text-xs whitespace-nowrap">
                {count} постов
              </div>
            </motion.div>
            <span className="text-xs text-gray-500">{dayLabel}</span>
          </div>
        );
      })}
    </div>
  );
}

// Insight Card Component
function InsightCard({ title, value, description }: {
  title: string;
  value: string;
  description: string;
}) {
  return (
    <div className="bg-black/30 rounded-lg p-4 border border-gray-800">
      <div className="text-sm text-gray-400 mb-1">{title}</div>
      <div className="text-2xl mb-1">{value}</div>
      <div className="text-xs text-gray-500">{description}</div>
    </div>
  );
}
