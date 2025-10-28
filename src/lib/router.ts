// Simple router for USSR X
export type Route = 'home' | 'messages' | 'communities' | 'explore' | 'notifications' | 'profile' | 'settings' | 'analytics' | 'music' | 'video' | 'marketplace' | 'premium' | 'leaderboard' | 'achievements' | 'shorts';

export interface RouterState {
  currentRoute: Route;
  params?: Record<string, string>;
}

class Router {
  private listeners: ((route: Route, params?: Record<string, string>) => void)[] = [];
  private currentRoute: Route = 'home';
  private params?: Record<string, string>;

  navigate(route: Route, params?: Record<string, string>) {
    this.currentRoute = route;
    this.params = params;
    this.notifyListeners();
  }

  subscribe(listener: (route: Route, params?: Record<string, string>) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener(this.currentRoute, this.params));
  }

  getCurrentRoute(): Route {
    return this.currentRoute;
  }

  getParams(): Record<string, string> | undefined {
    return this.params;
  }
}

export const router = new Router();
