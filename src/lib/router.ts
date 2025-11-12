// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              Router with Browser URL Synchronization                        ║
// ║              Синхронизация с браузерным URL                                ║
// ╚════════════════════════════════════════════════════════════════════════════╝

export type Route = 'landing' | 'register' | 'login' | 'home' | 'messages' | 'communities' | 'explore' | 'notifications' | 'profile' | 'settings' | 'analytics' | 'music' | 'video' | 'marketplace' | 'premium' | 'leaderboard' | 'achievements' | 'shorts' | 'admin' | 'export' | 'postDetail' | 'search';

export interface RouterState {
  currentRoute: Route;
  params?: Record<string, string>;
}

// Маппинг маршрутов на URL пути
const routeToPath: Record<Route, string> = {
  landing: '/',
  register: '/register',
  login: '/login',
  home: '/home',
  messages: '/messages',
  communities: '/communities',
  explore: '/explore',
  notifications: '/notifications',
  profile: '/profile',
  settings: '/settings',
  analytics: '/analytics',
  music: '/music',
  video: '/video',
  marketplace: '/marketplace',
  premium: '/premium',
  leaderboard: '/leaderboard',
  achievements: '/achievements',
  shorts: '/shorts',
  admin: '/admin',
  export: '/export',
  postDetail: '/post', // 💎 Промпт 5.10: Базовый путь, id будет в params
  search: '/search', // 💎 Промпт 10.9: Страница поиска
};

// Обратный маппинг: путь -> маршрут
const pathToRoute: Record<string, Route> = Object.entries(routeToPath).reduce(
  (acc, [route, path]) => {
    acc[path] = route as Route;
    return acc;
  },
  {} as Record<string, Route>
);

class Router {
  private listeners: ((route: Route, params?: Record<string, string>) => void)[] = [];
  private currentRoute: Route;
  private params?: Record<string, string>;
  private isInitialized = false;

  constructor() {
    // КРИТИЧНО: Инициализируем маршрут из URL при создании
    // Это гарантирует, что при перезагрузке страницы роутер знает текущий маршрут
    const initialPath = window.location.pathname;
    this.currentRoute = this.getRouteFromPath(initialPath);
    
    // Восстанавливаем параметры из state, если они есть
    const state = window.history.state;
    if (state?.params) {
      this.params = state.params;
    }
    
    if (process.env.NODE_ENV === 'development') {
      console.log(`🔀 [Router] Initialized: path="${initialPath}" -> route="${this.currentRoute}"`);
    }
    
    this.init();
  }

  /**
   * Инициализация роутера: подписка на события браузера
   */
  private init() {
    if (this.isInitialized) return;
    
    // Обработка кнопок Назад/Вперед браузера
    // popstate срабатывает при навигации через историю браузера
    window.addEventListener('popstate', (event) => {
      const path = window.location.pathname;
      
      // Пытаемся восстановить маршрут и параметры из state
      const state = event.state;
      if (state?.route && pathToRoute[path] === state.route) {
        // Используем маршрут из state, если он совпадает с путем
        this.currentRoute = state.route;
        this.params = state.params;
        if (process.env.NODE_ENV === 'development') {
          console.log(`🔙 [Router] Browser navigation: restored route="${this.currentRoute}" from state`);
        }
      } else {
        // Fallback: читаем маршрут из пути
        const route = this.getRouteFromPath(path);
        this.currentRoute = route;
        this.params = undefined;
        if (process.env.NODE_ENV === 'development') {
          console.log(`🔙 [Router] Browser navigation: path="${path}" -> route="${route}"`);
        }
      }
      
      this.notifyListeners();
    });

    this.isInitialized = true;
  }

  /**
   * Преобразует путь браузера в внутренний маршрут
   * КРИТИЧНО: Этот метод используется при инициализации и обработке popstate
   * 
   * Для неизвестных путей (404) возвращает 'landing' как безопасное значение по умолчанию.
   * В production это предотвращает доступ к несуществующим маршрутам.
   * 
   * ПРИМЕЧАНИЕ: Если нужна более умная обработка 404 (например, редирект на 'home' 
   * для аутентифицированных пользователей), это должно обрабатываться в App.tsx guard,
   * а не здесь, так как роутер не знает о состоянии аутентификации.
   */
  private getRouteFromPath(pathname: string): Route {
    // Нормализуем путь (убираем trailing slash, кроме корня)
    const normalizedPath = pathname === '/' ? '/' : pathname.replace(/\/$/, '');
    
    // 💎 Промпт 5.10: Обработка динамических маршрутов /post/:id
    const postMatch = normalizedPath.match(/^\/post\/([^\/]+)$/);
    if (postMatch) {
      this.params = { id: postMatch[1] };
      return 'postDetail';
    }

    // Проверяем точное совпадение в маппинге
    if (pathToRoute[normalizedPath]) {
      return pathToRoute[normalizedPath];
    }

    // Fallback: если путь не найден (404), возвращаем 'landing'
    // Это безопасное значение по умолчанию для неизвестных путей
    // App.tsx guard обработает редирект на 'home' для аутентифицированных пользователей
    if (process.env.NODE_ENV === 'development') {
      console.warn(`⚠️ [Router] Unknown path "${pathname}" (normalized: "${normalizedPath}"), defaulting to 'landing'`);
    }
    return 'landing';
  }

  /**
   * Навигация на новый маршрут с синхронизацией URL
   * КРИТИЧНО: Этот метод является единственным способом навигации в приложении
   * 💎 Промпт 1.8: Добавлена защита роутов
   */
  navigate(route: Route, params?: Record<string, string>) {
    // 💎 Промпт 1.8: Определяем, какие роуты требуют аутентификации
    const protectedRoutes: Route[] = ['home', 'messages', 'communities', 'explore', 'notifications', 'profile', 'settings', 'analytics', 'music', 'video', 'marketplace', 'premium', 'leaderboard', 'achievements', 'shorts', 'admin', 'export'];
    const publicRoutes: Route[] = ['landing', 'login', 'register'];
    
    const isProtected = protectedRoutes.includes(route);
    const isPublic = publicRoutes.includes(route);

    // 💎 Промпт 1.8: Проверка защиты роутов
    if (typeof window !== 'undefined') {
      // Динамический импорт для избежания circular dependencies
      import('../store/authStore').then(({ useAuthStore }) => {
        const { isAuthenticated, isInitialized } = useAuthStore.getState();
        
        // Ждем, пока 'checkAuthStatus' (Промпт 1.9) завершится
        if (!isInitialized) {
          if (process.env.NODE_ENV === 'development') {
            console.log('🔄 [Router] Ожидание инициализации аутентификации...');
          }
          return;
        }

        if (isProtected && !isAuthenticated) {
          // ЗАЩИТА СРАБОТАЛА: Не аутентифицирован, редирект на /login
          if (process.env.NODE_ENV === 'development') {
            console.warn(`[Router] Доступ к ${route} запрещен. Редирект на /login.`);
          }
          this.currentRoute = 'login';
          this.params = undefined;
          const loginPath = routeToPath['login'] || '/login';
          window.history.pushState({ route: 'login' }, '', loginPath);
          this.notifyListeners();
          return;
        }
        
        if (isPublic && isAuthenticated && (route === 'login' || route === 'register')) {
          // Если уже вошел, не пускать на /login или /register
          if (process.env.NODE_ENV === 'development') {
            console.log(`[Router] Уже аутентифицирован. Редирект на home.`);
          }
          this.currentRoute = 'home';
          this.params = undefined;
          const homePath = routeToPath['home'] || '/home';
          window.history.pushState({ route: 'home' }, '', homePath);
          this.notifyListeners();
          return;
        }
      });
    }

    // Получаем путь для этого маршрута
    // 💎 Промпт 5.10: Обработка динамических маршрутов
    let path = routeToPath[route] || '/';
    if (route === 'postDetail' && params?.id) {
      path = `/post/${params.id}`;
    } else if (route === 'profile' && params?.username) {
      path = `/profile/${params.username}`;
    }
    const currentPath = window.location.pathname;

    // Если маршрут не изменился, ничего не делаем (предотвращаем лишние обновления)
    if (this.currentRoute === route && this.params === params && currentPath === path) {
      return;
    }

    // Обновляем внутреннее состояние ПЕРЕД изменением URL
    this.currentRoute = route;
    this.params = params;

    // Обновляем URL браузера БЕЗ перезагрузки страницы
    // Используем pushState для добавления записи в историю
    if (currentPath !== path) {
      window.history.pushState({ route, params }, '', path);
      if (process.env.NODE_ENV === 'development') {
        console.log(`🧭 [Router] Navigate: route="${route}" -> path="${path}"`);
      }
    }

    // Уведомляем подписчиков об изменении маршрута
    this.notifyListeners();
  }

  /**
   * Подписка на изменения маршрута
   */
  subscribe(listener: (route: Route, params?: Record<string, string>) => void) {
    this.listeners.push(listener);
    
    // Сразу вызываем listener с текущим маршрутом
    listener(this.currentRoute, this.params);
    
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /**
   * Уведомление всех подписчиков об изменении маршрута
   */
  private notifyListeners() {
    this.listeners.forEach(listener => listener(this.currentRoute, this.params));
  }

  /**
   * Получить текущий маршрут
   */
  getCurrentRoute(): Route {
    return this.currentRoute;
  }

  /**
   * Получить параметры текущего маршрута
   */
  getParams(): Record<string, string> | undefined {
    return this.params;
  }
}

export const router = new Router();
