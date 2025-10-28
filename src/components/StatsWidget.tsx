import { TrendingUp, Users, Activity, Zap, Star } from 'lucide-react';

interface StatsWidgetProps {
  stats: {
    totalPosts: number;
    totalUsers: number;
    activeNow: number;
  };
}

export function StatsWidget({ stats }: StatsWidgetProps) {
  return (
    <div className="bg-gradient-to-br from-red-950/30 to-gray-900 rounded-2xl p-6 border border-red-900/50 overflow-hidden relative">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-teal-600/20 rounded-full blur-3xl"></div>
      
      {/* Content */}
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-4">
          <Star className="w-6 h-6 text-red-500 star-rotate fill-red-500 neon-icon-active" />
          <h3 className="font-bold text-lg">USSR X Network</h3>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <StatItem
            icon={<Activity size={18} />}
            label="Постов"
            value={formatNumber(stats.totalPosts)}
            color="text-blue-400"
          />
          <StatItem
            icon={<Users size={18} />}
            label="Товарищей"
            value={formatNumber(stats.totalUsers)}
            color="text-purple-400"
          />
        </div>

        <div className="bg-black/30 rounded-xl p-3 border border-red-900/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="online-badge neon-pulse"></div>
              <span className="text-sm text-gray-400">Online сейчас</span>
            </div>
            <span className="font-bold text-teal-400">{stats.activeNow}</span>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-800">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-500">Сеть активна</span>
            <div className="flex items-center gap-1 text-teal-500">
              <Zap size={12} />
              <span className="font-semibold">99.9%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatItem({ icon, label, value, color }: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="bg-black/30 rounded-xl p-3 border border-gray-800">
      <div className={`flex items-center gap-1.5 mb-1 ${color} neon-icon`}>
        {icon}
        <span className="text-xs">{label}</span>
      </div>
      <div className="font-bold text-lg">{value}</div>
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
