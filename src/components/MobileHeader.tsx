import { Menu, Bell } from 'lucide-react';
import { router, Route } from '../lib/router';

interface MobileHeaderProps {
  onMenuClick: () => void;
  currentRoute?: Route;
  notificationCount?: number;
}

export function MobileHeader({ onMenuClick, currentRoute, notificationCount = 3 }: MobileHeaderProps) {
  return (
    <div className="fixed top-0 left-0 right-0 z-30 sm:hidden bg-black/95 backdrop-blur-xl border-b border-gray-800">
      <div className="flex items-center justify-between px-4 h-14">
        {/* Left - Menu Button */}
        <button
          onClick={onMenuClick}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-800/50 transition-colors"
        >
          <Menu size={24} />
        </button>

        {/* Center - Logo */}
        <div 
          onClick={() => router.navigate('home')}
          className="flex items-center gap-2 cursor-pointer"
        >
          <div className="w-8 h-8 rounded-full flex items-center justify-center bg-gradient-to-br from-red-600/20 to-red-800/20">
            <span className="text-xl neon-text-red">☭</span>
          </div>
          <span className="font-bold text-lg neon-text-red">USSR X</span>
        </div>

        {/* Right - Notifications */}
        <button
          onClick={() => router.navigate('notifications')}
          className={`relative w-10 h-10 flex items-center justify-center rounded-full transition-colors ${
            currentRoute === 'notifications' 
              ? 'bg-red-600/20 text-red-500' 
              : 'hover:bg-gray-800/50'
          }`}
        >
          <Bell size={24} />
          {notificationCount > 0 && (
            <div className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-red-600 flex items-center justify-center">
              <span className="text-xs font-bold">{notificationCount > 9 ? '9+' : notificationCount}</span>
            </div>
          )}
        </button>
      </div>
    </div>
  );
}
