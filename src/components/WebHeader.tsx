import { Bell, Search } from 'lucide-react';
import { router, Route } from '../lib/router';
import { NeonModeToggle } from './ui/NeonModeToggle';

interface WebHeaderProps {
  currentRoute?: Route;
  notificationCount?: number;
}

export function WebHeader({ currentRoute, notificationCount = 3 }: WebHeaderProps) {
  return (
    <div className="sticky top-0 z-20 backdrop-blur-xl bg-black/95 border-b border-gray-800">
      <div className="flex items-center justify-between px-4 h-14">
        {/* Left - Page Title or Logo */}
        <div className="flex items-center gap-3">
          <h1 className="font-bold text-xl">
            {currentRoute === 'home' && 'Home'}
            {currentRoute === 'explore' && 'Explore'}
            {currentRoute === 'messages' && 'Messages'}
            {currentRoute === 'communities' && 'Communities'}
            {currentRoute === 'notifications' && 'Notifications'}
            {currentRoute === 'profile' && 'Profile'}
            {currentRoute === 'settings' && 'Settings'}
            {currentRoute === 'leaderboard' && 'Leaderboard'}
            {currentRoute === 'achievements' && 'Achievements'}
            {currentRoute === 'analytics' && 'Analytics'}
          </h1>
        </div>

        {/* Right - Search, Notifications & Neon Toggle */}
        <div className="flex items-center gap-2">
          {/* Neon Mode Toggle */}
          <NeonModeToggle size="sm" showLabel={false} />
          
          {/* Search Button */}
          <button
            onClick={() => router.navigate('explore')}
            className={`w-10 h-10 flex items-center justify-center rounded-full transition-colors ${
              currentRoute === 'explore' 
                ? 'bg-red-600/20 text-red-500' 
                : 'hover:bg-gray-800/50'
            }`}
            aria-label="Search"
          >
            <Search size={20} />
          </button>

          {/* Notifications Button */}
          <button
            onClick={() => router.navigate('notifications')}
            className={`relative w-10 h-10 flex items-center justify-center rounded-full transition-colors ${
              currentRoute === 'notifications' 
                ? 'bg-red-600/20 text-red-500' 
                : 'hover:bg-gray-800/50'
            }`}
            aria-label="Notifications"
          >
            <Bell size={20} />
            {notificationCount > 0 && (
              <div className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-red-600 flex items-center justify-center">
                <span className="text-xs font-bold">{notificationCount > 9 ? '9+' : notificationCount}</span>
              </div>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
