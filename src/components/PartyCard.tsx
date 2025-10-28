import { User } from '../types';
import { badges } from '../lib/badges';
import { getRankFromLevel, calculateLevel } from '../lib/badges';
import { Star, Award, TrendingUp, FileText, Sparkles } from 'lucide-react';

interface PartyCardProps {
  user: User;
}

export function PartyCard({ user }: PartyCardProps) {
  const level = user.level || calculateLevel(user.points || 0);
  const rank = user.partyRank || getRankFromLevel(level);
  const points = user.points || 0;
  const partyNumber = user.partyNumber || `USSR-${user.id.padStart(8, '0')}`;
  const userBadges = (user.badges || [])
    .map(badgeId => badges.find(b => b.id === badgeId))
    .filter(Boolean);

  return (
    <div className="relative bg-gradient-to-br from-red-950/40 via-gray-900/50 to-gray-900/30 rounded-3xl border border-red-900/50 overflow-hidden backdrop-blur-sm shadow-2xl">
      {/* Animated background glow */}
      <div className="absolute inset-0 bg-gradient-to-r from-red-600/10 via-yellow-600/10 to-red-600/10 animate-pulse"></div>
      
      {/* Header with Soviet Star - Apple style */}
      <div className="relative bg-gradient-to-r from-red-900/60 via-red-800/40 to-red-900/60 p-6 border-b border-red-800/50 backdrop-blur-md">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDEwIEwgNDAgMTAgTSAxMCAwIEwgMTAgNDAgTSAwIDIwIEwgNDAgMjAgTSAyMCAwIEwgMjAgNDAgTSAwIDMwIEwgNDAgMzAgTSAzMCAwIEwgMzAgNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-20"></div>
        <div className="relative flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Star className="w-6 h-6 text-red-500 star-rotate fill-red-500 neon-icon-active" />
              <h2 className="font-bold text-xl text-red-100">Партийный билет</h2>
            </div>
            <p className="text-red-300/80 text-sm font-mono tracking-wider">№ {partyNumber}</p>
          </div>
          <Sparkles className="w-8 h-8 text-yellow-500 neon-icon-gold animate-pulse" />
        </div>
      </div>

      {/* Main Content */}
      <div className="relative p-6 space-y-4 z-10">
        {/* User Info - Apple Style */}
        <div className="flex items-center gap-4 pb-4 border-b border-gray-800/50">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-red-600 via-yellow-600 to-red-600 rounded-full opacity-75 blur group-hover:opacity-100 transition-opacity neon-pulse"></div>
            <img
              src={user.avatar}
              alt={user.displayName}
              className="relative w-16 h-16 rounded-full border-2 border-black ring-2 ring-red-500/50"
            />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-lg text-white">{user.displayName}</h3>
            <p className="text-gray-400 text-sm font-mono">{user.username}</p>
          </div>
        </div>

        {/* Stats Grid - Futuristic Apple Style */}
        <div className="grid grid-cols-2 gap-3">
          <div className="relative bg-gradient-to-br from-red-900/20 to-black/40 rounded-2xl p-4 border border-red-800/30 backdrop-blur-sm overflow-hidden group hover:border-red-600/50 transition-all">
            <div className="absolute inset-0 bg-gradient-to-br from-red-600/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative flex items-center justify-between">
              <div>
                <div className="text-xs text-gray-400 mb-1 flex items-center gap-1">
                  <Award className="w-3 h-3" />
                  <span>Ранг</span>
                </div>
                <div className="font-bold text-red-400">{rank}</div>
              </div>
              <Award className="w-6 h-6 text-red-500/30" />
            </div>
          </div>
          
          <div className="relative bg-gradient-to-br from-teal-900/20 to-black/40 rounded-2xl p-4 border border-teal-800/30 backdrop-blur-sm overflow-hidden group hover:border-teal-600/50 transition-all">
            <div className="absolute inset-0 bg-gradient-to-br from-teal-600/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative flex items-center justify-between">
              <div>
                <div className="text-xs text-gray-400 mb-1 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  <span>Уровень</span>
                </div>
                <div className="font-bold text-teal-400">{level}</div>
              </div>
              <TrendingUp className="w-6 h-6 text-teal-500/30" />
            </div>
          </div>
          
          <div className="relative bg-gradient-to-br from-yellow-900/20 to-black/40 rounded-2xl p-4 border border-yellow-800/30 backdrop-blur-sm overflow-hidden group hover:border-yellow-600/50 transition-all">
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-600/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative flex items-center justify-between">
              <div>
                <div className="text-xs text-gray-400 mb-1 flex items-center gap-1">
                  <Star className="w-3 h-3" />
                  <span>Баллы</span>
                </div>
                <div className="font-bold text-yellow-400">{points.toLocaleString()}</div>
              </div>
              <Star className="w-6 h-6 text-yellow-500/30 fill-yellow-500/30" />
            </div>
          </div>
          
          <div className="relative bg-gradient-to-br from-blue-900/20 to-black/40 rounded-2xl p-4 border border-blue-800/30 backdrop-blur-sm overflow-hidden group hover:border-blue-600/50 transition-all">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative flex items-center justify-between">
              <div>
                <div className="text-xs text-gray-400 mb-1 flex items-center gap-1">
                  <FileText className="w-3 h-3" />
                  <span>Посты</span>
                </div>
                <div className="font-bold text-blue-400">{user.postsCount}</div>
              </div>
              <FileText className="w-6 h-6 text-blue-500/30" />
            </div>
          </div>
        </div>

        {/* Motto */}
        {user.motto && (
          <div className="bg-black/30 rounded-xl p-4 border border-gray-800 italic">
            <div className="text-xs text-gray-500 mb-2">Девиз товарища</div>
            <p className="text-gray-300 text-sm">"{user.motto}"</p>
          </div>
        )}

        {/* Badges */}
        {userBadges.length > 0 && (
          <div>
            <h4 className="font-bold mb-3 text-sm text-gray-400">
              Награды товарища ({userBadges.length})
            </h4>
            <div className="grid grid-cols-4 gap-2">
              {userBadges.map((badge) => (
                <div
                  key={badge!.id}
                  className={`
                    relative aspect-square rounded-xl border-2 flex items-center justify-center
                    text-3xl transition-all hover:scale-110 cursor-pointer group
                    ${badge!.rarity === 'legendary' ? 'border-yellow-500 bg-yellow-500/10' : ''}
                    ${badge!.rarity === 'epic' ? 'border-purple-500 bg-purple-500/10' : ''}
                    ${badge!.rarity === 'rare' ? 'border-blue-500 bg-blue-500/10' : ''}
                    ${badge!.rarity === 'common' ? 'border-gray-600 bg-gray-600/10' : ''}
                  `}
                  title={`${badge!.name} - ${badge!.description}`}
                >
                  {badge!.icon}
                  
                  {/* Tooltip */}
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-black border border-gray-700 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                    <div className="font-bold text-xs mb-1">{badge!.name}</div>
                    <div className="text-xs text-gray-400">{badge!.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Registration Date */}
        {user.registrationDate && (
          <div className="text-xs text-gray-500 pt-4 border-t border-gray-800">
            Дата вступления в партию: {new Date(user.registrationDate).toLocaleDateString('ru-RU')}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="bg-gradient-to-r from-red-900/30 to-red-800/20 px-6 py-3 text-center border-t border-red-800/50">
        <p className="text-xs text-red-300 soviet-flicker">
          СССР X • Социальная сеть будущего
        </p>
      </div>
    </div>
  );
}
