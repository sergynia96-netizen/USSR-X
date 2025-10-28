import { Home, Search, Bell, Mail, User, Bookmark, MoreHorizontal, Users, TrendingUp, Music, Video, ShoppingBag, Crown, Menu, Trophy, Award } from 'lucide-react';
import { router, Route } from '../lib/router';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from './ui/sheet';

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
}

export function Navbar({ currentUser, currentRoute = 'home', mobileMenuOpen = false, onMobileMenuChange }: NavbarProps) {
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
                badge={5}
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
              <button className="btn-primary w-full py-3">
                Post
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
            <NavButton
              icon={<Mail size={26} />}
              label="Messages"
              badge={5}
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
            <NavButton
              icon={<MoreHorizontal size={26} />}
              label="More"
              onClick={() => router.navigate('settings')}
            />

            {/* Post Button */}
            <button className="btn-primary mt-4 mx-3 py-3 hidden xl:block">
              Post
            </button>
            <button className="btn-primary mt-4 mx-3 w-12 h-12 flex items-center justify-center xl:hidden">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                <path d="M23 3c-6.62-.1-10.38 2.421-13.05 6.03C7.29 12.61 6 17.331 6 22h2c0-1.007.07-2.012.19-3H12c4.1 0 7.48-3.082 7.94-7.054C22.79 10.147 23.17 6.359 23 3zm-7 8h-1.5v2H16c.63-.016 1.2-.08 1.72-.188C16.95 15.24 14.68 17 12 17H8.55c.57-2.512 1.57-4.851 3-6.78 2.16-2.912 5.29-4.911 9.45-5.187C20.95 8.079 19.9 11 16 11zM4 9V6H1V4h3V1h2v3h3v2H6v3H4z"></path>
              </svg>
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
            badge={3}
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
