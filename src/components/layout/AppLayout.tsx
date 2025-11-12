import React, { useEffect, useState } from 'react';
import { Home, ShoppingBag, PlusSquare, User, MoreHorizontal, Search, MessageCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { router, Route } from '../../lib/router';

const SovietSymbol = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12,2A10,10 0 1,0 22,12A10,10 0 0,0 12,2M12,4A8,8 0 1,1 4,12A8,8 0 0,1 12,4M10.59,7.41L8.5,9.5L10.59,11.59L12,13L13.41,11.59L15.5,9.5L13.41,7.41L12,6L10.59,7.41M7,11H9V13H7V11M15,11H17V13H15V11Z" transform="rotate(45 12 12)" />
  </svg>
);

const NavItem = ({ 
  icon: Icon, 
  text, 
  active, 
  route 
}: { 
  icon: React.ElementType; 
  text: string; 
  active?: boolean;
  route?: Route;
}) => (
  <div 
    className={`flex items-center space-x-4 p-3 rounded-full transition-colors cursor-pointer group w-max xl:w-auto ${
      active ? 'font-bold bg-accent' : 'hover:bg-accent'
    }`}
    onClick={() => route && router.navigate(route)}
  >
    <Icon className={`w-7 h-7 ${active ? 'text-primary' : 'text-foreground'} group-hover:text-primary transition-colors`} />
    <span className={`hidden xl:block text-xl ${active ? 'text-primary' : 'text-foreground'} group-hover:text-primary transition-colors`}>
      {text}
    </span>
  </div>
);

interface AppLayoutProps {
  children: React.ReactNode;
  rightSidebar?: React.ReactNode;
  currentRoute?: Route;
}

export function AppLayout({ children, rightSidebar, currentRoute }: AppLayoutProps) {
  const [activeRoute, setActiveRoute] = useState<Route>(currentRoute || router.getCurrentRoute());

  useEffect(() => {
    const unsubscribe = router.subscribe((route) => {
      setActiveRoute(route);
    });
    return unsubscribe;
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground font-sans flex justify-center">
      {/* ЛЕВЫЙ САЙДБАР */}
      <header className="hidden sm:flex flex-col w-[88px] xl:w-[275px] h-screen sticky top-0 px-2 xl:px-6 border-r border-border">
        <div className="py-4 xl:py-[2px] flex justify-center xl:justify-start">
          <div 
            className="p-3 rounded-full hover:bg-accent transition-colors cursor-pointer w-max"
            onClick={() => router.navigate('home')}
          >
            <SovietSymbol className="w-8 h-8 text-primary" />
          </div>
        </div>
        
        <nav className="mt-2 mb-4 flex flex-col items-center xl:items-start space-y-1">
          <NavItem icon={Home} text="Главная" route="home" active={activeRoute === 'home'} />
          <NavItem icon={ShoppingBag} text="Маркет" route="marketplace" active={activeRoute === 'marketplace'} />
          <NavItem icon={User} text="Профиль" route="profile" active={activeRoute === 'profile'} />
          <NavItem icon={MoreHorizontal} text="Ещё" />
        </nav>

        <Button 
          className="font-bold rounded-full py-3 xl:py-4 w-full mt-4 text-lg shadow-[0_0_15px_rgba(192,21,48,0.4)]" 
          size="lg"
          onClick={() => router.navigate('marketplace')}
        >
          <PlusSquare className="w-6 h-6 xl:hidden" />
          <span className="hidden xl:block">Создать лот</span>
        </Button>

        <div className="mt-auto mb-6 flex items-center space-x-3 p-3 rounded-full hover:bg-accent cursor-pointer transition-colors">
          <div className="w-10 h-10 rounded-full bg-muted-foreground flex items-center justify-center font-bold text-background">
            Т
          </div>
          <div className="hidden xl:block overflow-hidden">
            <div className="font-bold truncate">Товарищ</div>
            <div className="text-muted-foreground text-sm truncate">@comrade_user</div>
          </div>
          <MoreHorizontal className="hidden xl:block ml-auto w-5 h-5 text-muted-foreground" />
        </div>
      </header>

      {/* ЦЕНТРАЛЬНАЯ КОЛОНКА */}
      <main className="w-full max-w-[600px] border-r border-border min-h-screen">
        {children}
      </main>

      {/* ПРАВЫЙ САЙДБАР */}
      {rightSidebar && (
        <aside className="hidden lg:block w-[350px] pl-8 py-3 sticky top-0 h-screen overflow-y-auto">
          {rightSidebar}
        </aside>
      )}

      {/* МОБИЛЬНАЯ НАВИГАЦИЯ */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 bg-background border-t border-border flex justify-around items-center h-[53px] z-50">
        <button onClick={() => router.navigate('home')}>
          <Home className={`w-7 h-7 ${activeRoute === 'home' ? 'text-primary' : 'text-muted-foreground'}`} />
        </button>
        <button onClick={() => router.navigate('explore')}>
          <Search className={`w-7 h-7 ${activeRoute === 'explore' ? 'text-primary' : 'text-muted-foreground'}`} />
        </button>
        <button onClick={() => router.navigate('marketplace')}>
          <ShoppingBag className={`w-7 h-7 ${activeRoute === 'marketplace' ? 'text-primary' : 'text-muted-foreground'}`} />
        </button>
        <button onClick={() => router.navigate('messages')}>
          <MessageCircle className={`w-7 h-7 ${activeRoute === 'messages' ? 'text-primary' : 'text-muted-foreground'}`} />
        </button>
      </nav>
    </div>
  );
}

