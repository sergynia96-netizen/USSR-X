import { useState } from 'react';
import { Trophy, TrendingUp, Users, Heart, DollarSign, FileText, ChevronUp, ChevronDown, Crown, Medal, Award } from 'lucide-react';
import { User, Post } from '../types';
import { 
  getLeaderboard, 
  getLeaderboardTitleRu, 
  formatScore, 
  getMedalEmoji,
  getRankColor,
  LeaderboardType,
  LeaderboardPeriod 
} from '../lib/leaderboard';

interface LeaderboardProps {
  users: User[];
  posts: Post[];
  currentUserId: string;
}

export function Leaderboard({ users, posts, currentUserId }: LeaderboardProps) {
  const [selectedType, setSelectedType] = useState<LeaderboardType>('activity');
  const [selectedPeriod, setSelectedPeriod] = useState<LeaderboardPeriod>('weekly');

  const leaderboardData = getLeaderboard(users, posts, {
    type: selectedType,
    period: selectedPeriod,
    limit: 100
  });

  const currentUserEntry = leaderboardData.find(entry => entry.user.id === currentUserId);

  const leaderboardTypes: { type: LeaderboardType; icon: any; label: string }[] = [
    { type: 'activity', icon: TrendingUp, label: 'Активность' },
    { type: 'followers', icon: Users, label: 'Подписчики' },
    { type: 'engagement', icon: Heart, label: 'Вовлеченность' },
    { type: 'content', icon: FileText, label: 'Контент' },
    { type: 'revenue', icon: DollarSign, label: 'Доход' }
  ];

  const periods: { period: LeaderboardPeriod; label: string }[] = [
    { period: 'daily', label: 'День' },
    { period: 'weekly', label: 'Неделя' },
    { period: 'monthly', label: 'Месяц' },
    { period: 'alltime', label: 'Всё время' }
  ];

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <div className="sticky top-0 z-10 backdrop-blur-xl bg-black/80 border-b border-gray-800">
        <div className="px-4 py-3 flex items-center gap-3">
          <Trophy className="text-yellow-500" size={24} />
          <h1 className="font-bold text-xl">Таблица лидеров</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 space-y-4">
        {/* Current User Position Card */}
        {currentUserEntry && (
          <div className="bg-gradient-to-br from-red-950/30 to-gray-900/50 rounded-2xl p-6 border border-red-900/50 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/10 rounded-full blur-3xl"></div>
            <div className="relative z-10">
              <div className="text-sm text-gray-400 mb-2">Ваша позиция</div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="text-4xl font-bold neon-text-red">
                    #{currentUserEntry.rank}
                  </div>
                  <div>
                    <div className="font-bold">{currentUserEntry.user.displayName}</div>
                    <div className="text-sm text-gray-400">
                      {formatScore(currentUserEntry.score, selectedType)} очков
                    </div>
                  </div>
                </div>
                {currentUserEntry.change !== undefined && currentUserEntry.change !== 0 && (
                  <div className={`flex items-center gap-1 ${
                    currentUserEntry.change > 0 ? 'text-green-500' : 'text-red-500'
                  }`}>
                    {currentUserEntry.change > 0 ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    <span className="font-bold">{Math.abs(currentUserEntry.change)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Period Selector */}
        <div className="flex gap-2 overflow-x-auto custom-scrollbar">
          {periods.map(({ period, label }) => (
            <button
              key={period}
              onClick={() => setSelectedPeriod(period)}
              className={`px-4 py-2 rounded-full whitespace-nowrap transition-all ${
                selectedPeriod === period
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-900 text-gray-400 hover:bg-gray-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Type Selector */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {leaderboardTypes.map(({ type, icon: Icon, label }) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`p-3 rounded-xl flex flex-col items-center gap-2 transition-all ${
                selectedType === type
                  ? 'bg-red-600/20 border-2 border-red-600 text-white'
                  : 'bg-gray-900 border border-gray-800 text-gray-400 hover:bg-gray-800'
              }`}
            >
              <Icon size={24} />
              <span className="text-xs">{label}</span>
            </button>
          ))}
        </div>

        {/* Leaderboard Title */}
        <div className="text-center py-4">
          <h2 className="text-2xl font-bold neon-text-red">
            {getLeaderboardTitleRu(selectedType, selectedPeriod)}
          </h2>
        </div>

        {/* Top 3 Podium */}
        {leaderboardData.length >= 3 && (
          <div className="grid grid-cols-3 gap-2 mb-6">
            {/* 2nd Place */}
            <div className="flex flex-col items-center pt-12">
              <LeaderCard entry={leaderboardData[1]} type={selectedType} />
            </div>
            
            {/* 1st Place */}
            <div className="flex flex-col items-center">
              <Crown className="w-12 h-12 mb-2 text-yellow-500 animate-pulse neon-icon-gold" />
              <LeaderCard entry={leaderboardData[0]} type={selectedType} highlight />
            </div>
            
            {/* 3rd Place */}
            <div className="flex flex-col items-center pt-16">
              <LeaderCard entry={leaderboardData[2]} type={selectedType} />
            </div>
          </div>
        )}

        {/* Rest of Leaderboard */}
        <div className="space-y-2">
          {leaderboardData.slice(3).map((entry) => (
            <div
              key={entry.user.id}
              className={`bg-gray-900 rounded-xl p-4 flex items-center gap-4 transition-all hover:bg-gray-800 ${
                entry.user.id === currentUserId ? 'border-2 border-red-600' : 'border border-gray-800'
              }`}
            >
              {/* Rank */}
              <div className={`text-xl font-bold w-12 text-center ${getRankColor(entry.rank)}`}>
                #{entry.rank}
              </div>

              {/* Avatar */}
              <div className="relative">
                <img
                  src={entry.user.avatar}
                  alt={entry.user.displayName}
                  className="w-12 h-12 rounded-full object-cover"
                />
                {entry.user.isOnline && (
                  <div className="online-badge absolute bottom-0 right-0"></div>
                )}
              </div>

              {/* User Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <div className="font-bold truncate">{entry.user.displayName}</div>
                  {entry.user.verified && (
                    <svg viewBox="0 0 22 22" width="16" height="16" className="text-red-500">
                      <path fill="currentColor" d="M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816zM9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z"></path>
                    </svg>
                  )}
                </div>
                <div className="text-sm text-gray-500">{entry.user.username}</div>
              </div>

              {/* Score */}
              <div className="text-right">
                <div className="font-bold text-lg neon-text-red">
                  {formatScore(entry.score, selectedType)}
                </div>
                {entry.change !== undefined && entry.change !== 0 && (
                  <div className={`flex items-center gap-1 justify-end text-sm ${
                    entry.change > 0 ? 'text-green-500' : 'text-red-500'
                  }`}>
                    {entry.change > 0 ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    <span>{Math.abs(entry.change)}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function LeaderCard({ 
  entry, 
  type, 
  highlight = false 
}: { 
  entry: any; 
  type: LeaderboardType; 
  highlight?: boolean;
}) {
  const getMedalIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-8 h-8 text-yellow-500 neon-icon-gold" />;
    if (rank === 2) return <Medal className="w-8 h-8 text-gray-400 neon-icon" />;
    if (rank === 3) return <Award className="w-8 h-8 text-amber-600 neon-icon" />;
    return <Trophy className="w-8 h-8 text-gray-600" />;
  };

  return (
    <div className={`w-full rounded-xl p-3 text-center transition-all ${
      highlight
        ? 'bg-gradient-to-br from-yellow-900/30 to-red-900/30 border-2 border-yellow-600 scale-110'
        : 'bg-gray-900 border border-gray-800'
    }`}>
      <div className="flex justify-center mb-2">{getMedalIcon(entry.rank)}</div>
      <img
        src={entry.user.avatar}
        alt={entry.user.displayName}
        className={`w-16 h-16 rounded-full mx-auto mb-2 object-cover ${
          highlight ? 'ring-4 ring-yellow-500' : ''
        }`}
      />
      <div className="font-bold text-sm truncate">{entry.user.displayName}</div>
      <div className="text-xs text-gray-500 mb-1">{entry.user.username}</div>
      <div className={`font-bold ${highlight ? 'text-yellow-500 text-lg' : 'text-red-500'}`}>
        {formatScore(entry.score, type)}
      </div>
    </div>
  );
}
