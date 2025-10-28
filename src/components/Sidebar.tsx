import { TrendingUp, Users, Activity } from 'lucide-react';
import { Trend, User } from '../types';
import { StatsWidget } from './StatsWidget';

interface SidebarProps {
  trends: Trend[];
  onlineUsers: User[];
  stats: {
    totalPosts: number;
    totalUsers: number;
    activeNow: number;
  };
}

export function Sidebar({ trends, onlineUsers, stats }: SidebarProps) {
  return (
    <aside className="space-y-4">
      {/* Stats Widget */}
      <StatsWidget stats={stats} />

      {/* Trending Topics */}
      <div className="bg-gray-900 rounded-2xl overflow-hidden">
        <div className="px-4 py-3">
          <h2 className="font-bold text-xl">Trends for you</h2>
        </div>
        <div>
          {trends.map((trend, index) => (
            <TrendItem key={trend.id} trend={trend} rank={index + 1} />
          ))}
        </div>
        <button className="w-full text-red-500 hover:bg-white/5 px-4 py-3 text-left text-sm transition-colors">
          Show more
        </button>
      </div>

      {/* Online Users - USSR X Style */}
      <div className="bg-gray-900 rounded-2xl overflow-hidden border border-red-900/30">
        <div className="px-4 py-3 border-b border-red-900/20">
          <div className="flex items-center gap-2">
            <h2 className="font-bold text-xl neon-text-red">Online Now</h2>
            <span className="online-badge"></span>
          </div>
        </div>
        <div>
          {onlineUsers.slice(0, 5).map((user) => (
            <OnlineUserItem key={user.id} user={user} />
          ))}
        </div>
      </div>

      {/* USSR X Promo */}
      <div className="bg-gradient-to-br from-red-950/50 to-gray-900 rounded-2xl p-4 border border-red-900/50 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/20 rounded-full blur-3xl"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">☭</span>
            <h3 className="font-bold">Join USSR X</h3>
          </div>
          <p className="text-sm text-gray-400 mb-3">
            Experience the revolution with neon aesthetics & real-time features.
          </p>
          <button className="btn-primary w-full text-sm">
            Subscribe to Premium
          </button>
        </div>
      </div>
      
      {/* Footer Links */}
      <div className="px-4 text-xs text-gray-600 flex flex-wrap gap-3">
        <a href="#" className="hover:underline">Terms of Service</a>
        <a href="#" className="hover:underline">Privacy Policy</a>
        <a href="#" className="hover:underline">Cookie Policy</a>
        <a href="#" className="hover:underline">About</a>
        <div className="w-full text-gray-700">© 2025 USSR X Corp.</div>
      </div>
    </aside>
  );
}

function StatItem({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="text-center">
      <div
        className={`text-2xl font-bold mb-1 ${
          highlight ? 'text-red-500' : 'text-white'
        }`}
      >
        {value}
      </div>
      <div className="text-xs text-gray-500">{label}</div>
    </div>
  );
}

function TrendItem({ trend, rank }: { trend: Trend; rank: number }) {
  const isHot = trend.growth && trend.growth > 100;
  
  return (
    <div className="trend-item group">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="text-xs text-gray-500 mb-0.5 flex items-center gap-2">
            <span>{rank} · {trend.category}</span>
            {isHot && (
              <span className="flex items-center gap-1 text-red-500">
                <TrendingUp size={12} />
                <span className="text-xs font-bold">HOT</span>
              </span>
            )}
          </div>
          <div className="font-bold text-sm mb-0.5 group-hover:text-red-500 transition-colors">
            {trend.tag}
          </div>
          <div className="text-xs text-gray-500 flex items-center gap-2">
            <span>{formatNumber(trend.postsCount)} posts</span>
            {trend.growth && (
              <span className="text-teal-500">
                +{trend.growth}%
              </span>
            )}
          </div>
        </div>
        <button className="p-2 -mr-2 rounded-full hover:bg-red-600/10 text-gray-500 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <path d="M3 12c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2zm9 2c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm7 0c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2z"></path>
          </svg>
        </button>
      </div>
    </div>
  );
}

function OnlineUserItem({ user }: { user: User }) {
  return (
    <div className="flex items-center gap-3 cursor-pointer hover:bg-white/5 px-4 py-3 transition-colors">
      <div className="relative">
        <img
          src={user.avatar}
          alt={user.displayName}
          className="w-10 h-10 rounded-full object-cover"
        />
        <div className="online-badge absolute bottom-0 right-0"></div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1">
          <p className="font-bold text-sm truncate">{user.displayName}</p>
          {user.verified && (
            <svg viewBox="0 0 22 22" width="16" height="16" className="text-red-500">
              <path fill="currentColor" d="M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816zM9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z"></path>
            </svg>
          )}
        </div>
        <p className="text-xs text-gray-500 truncate">{user.username}</p>
      </div>
      <button className="btn-primary text-xs px-4 py-1.5 min-h-0">
        Follow
      </button>
    </div>
  );
}

function formatNumber(num: number): string {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toString();
}
