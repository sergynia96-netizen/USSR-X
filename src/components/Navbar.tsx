import { Home, Search, Bell, Mail, User, MoreHorizontal, Users, TrendingUp, Music, Video, ShoppingBag, Crown, Menu, Trophy, Award, Settings } from 'lucide-react';
import { router, Route } from '../lib/router';
import { useState } from 'react';
import { Input } from './ui/input';
import { useStore } from '../hooks/useStore';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from './ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

interface NavbarProps {
  currentUser: {
    avatar: string;
    displayName: string;
    username: string;
    isOnline: boolean;
  };
  currentRoute?: Route;
  mobileMenuOpen?: boolean;
  onMobileMenuChange?: (open: boolean) => void;
  onPostClick?: () => void;
}

export function Navbar({ currentUser, currentRoute = 'home', mobileMenuOpen = false, onMobileMenuChange, onPostClick }: NavbarProps) {
  const { runSearch } = useStore();
  const [localQuery, setLocalQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (localQuery.trim()) {
      // 1. 💎 Вызываем Action (Промпт 10.8)
      runSearch(localQuery);
      // 2. 💎 Редирект на SearchPage (Промпт 10.9)
      router.navigate('search');
    }
  };

  return (
    <>
      {/* Mobile Navigation Sheet */}
      <Sheet open={mobileMenuOpen} onOpenChange={onMobileMenuChange}>
        <SheetContent side="left" className="w-[280px] bg-black border-gray-800 p-0">
          <div className="flex flex-col h-full">
            <SheetHeader className="px-4 py-4 border-b border-gray-800">
              <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.displayName}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  {currentUser.isOnline && (
                    <div className="online-badge absolute bottom-0 right-0"></div>
                  )}
                </div>
                <div className="flex flex-col flex-1 min-w-0">
                  <span className="font-bold truncate">{currentUser.displayName}</span>
                  <span className="text-gray-500 text-sm truncate">{currentUser.username}</span>
                </div>
              </div>
            </SheetHeader>
            
            <div className="flex-1 overflow-y-auto py-2">
              {/* Priority 1: Core Social Features */}
              <MobileNavItem
                icon={<Home size={24} />}
                label="Home"
                active={currentRoute === 'home'}
                onClick={() => {
                  router.navigate('home');
                  onMobileMenuChange?.(false);
                }}
              />
              <MobileNavItem
                icon={<Search size={24} />}
                label="Explore"
                active={currentRoute === 'explore'}
                onClick={() => {
                  router.navigate('explore');
                  onMobileMenuChange?.(false);
                }}
              />
              <MobileNavItem
                icon={<Mail size={24} />}
                label="Messages"
                active={currentRoute === 'messages'}
                onClick={() => {
                  router.navigate('messages');
                  onMobileMenuChange?.(false);
                }}
              />
              <MobileNavItem
                icon={<Users size={24} />}
                label="Communities"
                active={currentRoute === 'communities'}
                onClick={() => {
                  router.navigate('communities');
                  onMobileMenuChange?.(false);
                }}
              />
              
              <div className="h-px bg-gray-800 my-2"></div>
              
              {/* Priority 2: Entertainment Services */}
              
              <MobileNavItem
                icon={<Music size={24} />}
                label="Music"
                active={currentRoute === 'music'}
                onClick={() => {
                  router.navigate('music');
                  onMobileMenuChange?.(false);
                }}
              />
              <MobileNavItem
                icon={<Video size={24} />}
                label="Video"
                active={currentRoute === 'video'}
                onClick={() => {
                  router.navigate('video');
                  onMobileMenuChange?.(false);
                }}
              />
              <MobileNavItem
                icon={<ShoppingBag size={24} />}
                label="Marketplace"
                active={currentRoute === 'marketplace'}
                onClick={() => {
                  router.navigate('marketplace');
                  onMobileMenuChange?.(false);
                }}
              />
              <MobileNavItem
                icon={<Crown size={24} />}
                label="Premium"
                active={currentRoute === 'premium'}
                onClick={() => {
                  router.navigate('premium');
                  onMobileMenuChange?.(false);
                }}
              />
              
              <div className="h-px bg-gray-800 my-2"></div>
              
              {/* Priority 3: User Profile & Settings */}
              <MobileNavItem
                icon={<User size={24} />}
                label="Profile"
                active={currentRoute === 'profile'}
                onClick={() => {
                  router.navigate('profile');
                  onMobileMenuChange?.(false);
                }}
              />
              <MobileNavItem
                icon={<MoreHorizontal size={24} />}
                label="Settings"
                onClick={() => {
                  router.navigate('settings');
                  onMobileMenuChange?.(false);
                }}
              />
              
              <div className="h-px bg-gray-800 my-2"></div>
              
              {/* Priority 4: Analytics & Gamification (Lower Priority) */}
              <MobileNavItem
                icon={<Trophy size={24} />}
                label="Leaderboard"
                active={currentRoute === 'leaderboard'}
                onClick={() => {
                  router.navigate('leaderboard');
                  onMobileMenuChange?.(false);
                }}
              />
              <MobileNavItem
                icon={<Award size={24} />}
                label="Achievements"
                active={currentRoute === 'achievements'}
                onClick={() => {
                  router.navigate('achievements');
                  onMobileMenuChange?.(false);
                }}
              />
              <MobileNavItem
                icon={<TrendingUp size={24} />}
                label="Analytics"
                active={currentRoute === 'analytics'}
                onClick={() => {
                  router.navigate('analytics');
                  onMobileMenuChange?.(false);
                }}
              />
            </div>
            
            <div className="p-4 border-t border-gray-800">
              <button 
                className="btn-primary w-full py-3 flex items-center justify-center gap-2"
                onClick={() => {
                  onMobileMenuChange?.(false);
                  onPostClick?.();
                }}
              >
                <span className="text-xl hammer-sickle">☭</span>
                <span>Post</span>
              </button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Desktop Side Navigation */}
      <div className="hidden sm:flex flex-col h-screen sticky top-0">
        <div className="flex flex-col justify-between h-full py-2">
          <div className="flex flex-col gap-1">
            {/* Logo */}
            <div className="px-3 py-2 mb-1">
              <div
                onClick={() => router.navigate('home')}
                className="w-12 h-12 rounded-full flex items-center justify-center relative group cursor-pointer"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-red-600 to-red-800 rounded-full opacity-20 group-hover:opacity-30 transition-opacity"></div>
                <span className="text-2xl relative z-10 neon-text-red">☭</span>
              </div>
            </div>

            {/* Priority 1: Core Social Features */}
            <NavButton
              icon={<Home size={26} />}
              label="Home"
              active={currentRoute === 'home'}
              onClick={() => router.navigate('home')}
            />
            <NavButton
              icon={<Search size={26} />}
              label="Explore"
              active={currentRoute === 'explore'}
              onClick={() => router.navigate('explore')}
            />
            
            {/* 💎 Промпт 10.10: ФОРМА ПОИСКА */}
            <form onSubmit={handleSearch} className="mx-3 mb-2">
              <div className="relative">
                <Input
                  placeholder="Поиск..."
                  value={localQuery}
                  onChange={(e) => setLocalQuery(e.target.value)}
                  className="pl-10 bg-gray-900 border-gray-700 text-white"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={18} />
              </div>
            </form>
            <NavButton
              icon={<Mail size={26} />}
              label="Messages"
              active={currentRoute === 'messages'}
              onClick={() => router.navigate('messages')}
            />
            <NavButton
              icon={<Users size={26} />}
              label="Communities"
              active={currentRoute === 'communities'}
              onClick={() => router.navigate('communities')}
            />
            
            {/* Priority 2: Entertainment Services */}
            <NavButton
              icon={<Music size={26} />}
              label="Music"
              active={currentRoute === 'music'}
              onClick={() => router.navigate('music')}
            />
            <NavButton
              icon={<Video size={26} />}
              label="Video"
              active={currentRoute === 'video'}
              onClick={() => router.navigate('video')}
            />
            <NavButton
              icon={<ShoppingBag size={26} />}
              label="Marketplace"
              active={currentRoute === 'marketplace'}
              onClick={() => router.navigate('marketplace')}
            />
            <NavButton
              icon={<Crown size={26} />}
              label="Premium"
              active={currentRoute === 'premium'}
              onClick={() => router.navigate('premium')}
            />
            
            {/* Priority 3: Profile & More */}
            <NavButton
              icon={<User size={26} />}
              label="Profile"
              active={currentRoute === 'profile'}
              onClick={() => router.navigate('profile')}
            />
            <MoreDropdownMenu currentRoute={currentRoute} />

            {/* Post Button */}
            <button 
              className="btn-primary mt-4 mx-3 py-3 hidden xl:flex items-center justify-center gap-2"
              onClick={onPostClick}
            >
              <span className="text-xl hammer-sickle">☭</span>
              <span>Post</span>
            </button>
            <button 
              className="btn-primary mt-4 mx-3 w-12 h-12 flex items-center justify-center xl:hidden"
              onClick={onPostClick}
            >
              <span className="text-xl hammer-sickle">☭</span>
            </button>
          </div>

          {/* User Menu */}
          <div className="px-3 py-3 mx-2 mb-2 flex items-center gap-3 rounded-full cursor-pointer hover:bg-white/10 transition-colors">
            <div className="relative">
              <img
                src={currentUser.avatar}
                alt={currentUser.displayName}
                className="w-10 h-10 rounded-full object-cover"
              />
              {currentUser.isOnline && (
                <div className="online-badge absolute bottom-0 right-0"></div>
              )}
            </div>
            <div className="hidden xl:flex flex-col flex-1 min-w-0">
              <span className="font-bold text-sm truncate">{currentUser.displayName}</span>
              <span className="text-gray-500 text-sm truncate">{currentUser.username}</span>
            </div>
            <MoreHorizontal size={18} className="hidden xl:block text-gray-400" />
          </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 bg-black/80 backdrop-blur-xl border-t border-gray-800 px-2 py-2 z-50">
        <div className="flex justify-around items-center">
          <MobileNavButton
            icon={<Menu size={22} />}
            active={false}
            onClick={() => onMobileMenuChange?.(true)}
          />
          <MobileNavButton
            icon={<Home size={22} />}
            active={currentRoute === 'home'}
            onClick={() => router.navigate('home')}
          />
          <MobileNavButton
            icon={<Music size={22} />}
            active={currentRoute === 'music'}
            onClick={() => router.navigate('music')}
          />
          <MobileNavButton
            icon={<Video size={22} />}
            active={currentRoute === 'video'}
            onClick={() => router.navigate('video')}
          />
          <MobileNavButton
            icon={<Bell size={22} />}
            active={currentRoute === 'notifications'}
            onClick={() => router.navigate('notifications')}
          />
        </div>
      </div>
    </>
  );
}

function NavButton({
  icon,
  label,
  active = false,
  badge,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  badge?: number;
  onClick?: () => void;
}) {
  return (
    <div className="sidebar-item mx-2" onClick={onClick}>
      <div className="relative">
        {icon}
        {badge && (
          <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 font-bold">
            {badge}
          </span>
        )}
      </div>
      <span className={`hidden xl:inline ${active ? 'sidebar-item-active' : ''}`}>
        {label}
      </span>
    </div>
  );
}

function MobileNavButton({
  icon,
  active = false,
  badge,
  onClick,
}: {
  icon: React.ReactNode;
  active?: boolean;
  badge?: number;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`p-2 relative transition-colors ${
        active ? 'text-white' : 'text-gray-500'
      }`}
    >
      {icon}
      {badge && (
        <span className="absolute top-0 right-0 bg-red-600 text-white text-xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 font-bold">
          {badge}
        </span>
      )}
    </button>
  );
}

function MobileNavItem({
  icon,
  label,
  active = false,
  badge,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  badge?: number;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-4 px-4 py-3 cursor-pointer transition-colors ${
        active
          ? 'bg-red-600/10 text-white border-l-4 border-red-600'
          : 'text-gray-400 hover:bg-white/5'
      }`}
    >
      <div className="relative">
        {icon}
        {badge && (
          <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 font-bold">
            {badge}
          </span>
        )}
      </div>
      <span className={active ? 'font-bold' : ''}>{label}</span>
    </div>
  );
}

function MoreDropdownMenu({ currentRoute }: { currentRoute: Route }) {
  const menuItems = [
    {
      icon: <Settings size={20} />,
      label: 'Settings',
      route: 'settings' as Route,
    },
    {
      icon: <Trophy size={20} />,
      label: 'Leaderboard',
      route: 'leaderboard' as Route,
    },
    {
      icon: <Award size={20} />,
      label: 'Achievements',
      route: 'achievements' as Route,
    },
    {
      icon: <TrendingUp size={20} />,
      label: 'Analytics',
      route: 'analytics' as Route,
    },
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="sidebar-item mx-2 cursor-pointer w-full text-left">
          <div className="relative">
            <MoreHorizontal size={26} />
          </div>
          <span className={`hidden xl:inline ${currentRoute === 'settings' || currentRoute === 'leaderboard' || currentRoute === 'achievements' || currentRoute === 'analytics' ? 'sidebar-item-active' : ''}`}>
            More
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="w-56 bg-black border-gray-800 text-white"
        sideOffset={5}
      >
        {menuItems.map((item) => (
          <DropdownMenuItem
            key={item.route}
            onClick={() => router.navigate(item.route)}
            className={`flex items-center gap-3 px-3 py-2 cursor-pointer transition-colors ${
              currentRoute === item.route
                ? 'bg-red-600/20 text-red-500'
                : 'text-gray-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            <span className={currentRoute === item.route ? 'text-red-500' : 'text-gray-400'}>
              {item.icon}
            </span>
            <span>{item.label}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
