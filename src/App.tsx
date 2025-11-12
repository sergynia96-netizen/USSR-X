import React, { useState, useEffect, useRef } from 'react';
import { Toaster } from 'react-hot-toast'; // 💎 Промпт 3.8
import { Navbar } from './components/Navbar';
import { MobileHeader } from './components/MobileHeader';
import { WebHeader } from './components/WebHeader';
import { CreatePost } from './components/CreatePost';
import { Feed } from './components/Feed';
import { Sidebar } from './components/Sidebar';
import { InstallPrompt } from './components/InstallPrompt';
import { Recommendations } from './components/Recommendations';
import { StoriesBar } from './components/StoriesBar';
import { EnhancedPostCreator } from './components/EnhancedPostCreator';
import { Messages } from './pages/Messages';
import { Communities } from './pages/Communities';
import { Profile } from './pages/Profile';
import { PostDetailPage } from './pages/PostDetailPage';
import { Explore } from './pages/Explore';
import { Notifications } from './pages/Notifications';
import { SearchPage } from './pages/SearchPage';
import { Analytics } from './pages/Analytics';
import { Leaderboard } from './pages/Leaderboard';
import { Achievements } from './pages/Achievements';
import { Settings } from './pages/Settings';
import { LandingPage } from './pages/LandingPage';
import { Register } from './pages/Register';
import { LoginPage } from './pages/LoginPage';
import Music from './pages/Music';
import Video from './pages/Video';
import Marketplace from './pages/Marketplace';
import Premium from './pages/Premium';
import { AdminDashboard } from './features/admin/components/AdminDashboard';
import { useStore } from './hooks/useStore';
import { useSwipeDetector } from './hooks/useSwipe';
import { mockTrends } from './lib/mockData';
import { router, Route } from './lib/router';
import { initializeSocket, disconnectSocket } from './lib/socket';
import { recommendationEngine } from './lib/aiRecommendations';
import { useAuthStore } from './store/authStore';
import { PartyRank, Post } from './types';
import { ErrorBoundary } from './components/ErrorBoundary';

// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              ROUTE GUARD CONFIGURATION                                      ║
// ║              Конфигурация защиты маршрутов                                 ║
// ╚════════════════════════════════════════════════════════════════════════════╝

// Публичные маршруты (доступны без аутентификации)
const PUBLIC_ROUTES: Route[] = ['landing', 'register', 'login'];

// Защищенные маршруты (требуют аутентификации)
// Все остальные маршруты автоматически считаются защищенными
const isPublicRoute = (route: Route): boolean => PUBLIC_ROUTES.includes(route);
const isProtectedRoute = (route: Route): boolean => !PUBLIC_ROUTES.includes(route);

// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              CONTAINER COMPONENT - ALL HOOKS ONLY                          ║
// ║              No conditional returns, only hook calls                      ║
// ╚════════════════════════════════════════════════════════════════════════════╝
export default function App() {
  // === ВСЕ ХУКИ ВЫЗЫВАЮТСЯ БЕЗУСЛОВНО ===
  
  const {
    posts,
    users,
    addPost,
    toggleLike,
    deletePost,
    addComment,
    toggleRetweet, // 💎 Промпт 7.9: Обновлено с retweet на toggleRetweet
    trackImpression,
    neonMode,
    // WebSocket sync methods - для внешних обновлений через WebSocket
    syncPostLike,
    incomingNewPost,
    syncUserStatus,
    syncPostComment,
    syncPostRetweet,
  } = useStore();

  const [currentRoute, setCurrentRoute] = useState<Route>('landing');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showEnhancedPostCreator, setShowEnhancedPostCreator] = useState(false);

  const authUser = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hasHydrated = useAuthStore((state) => state._hasHydrated);
  const accessToken = useAuthStore((state) => state.accessToken);

  // ╔════════════════════════════════════════════════════════════════════════════╗
  // ║              HYDRATION LOCK - НЕ ВМЕШИВАЕМСЯ                                ║
  // ║              Zustand persist сам управляет флагом через onRehydrateStorage ║
  // ║              Мы только читаем hasHydrated, но НЕ устанавливаем его         ║
  // ╚════════════════════════════════════════════════════════════════════════════╝
  // ПРИМЕЧАНИЕ: Флаг _hasHydrated устанавливается ТОЛЬКО в authStore.onRehydrateStorage
  // Любые попытки установить его вручную создают гонки состояний и циклы редиректов

  // 💎 Промпт 1.9: Проверка статуса аутентификации при загрузке приложения
  const checkAuthStatus = useAuthStore((state) => state.checkAuthStatus);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const didCheckAuth = useRef(false);

  useEffect(() => {
    if (!didCheckAuth.current && hasHydrated) {
      didCheckAuth.current = true;
      console.log('🚀 [App] Запуск первичной проверки аутентификации...');
      checkAuthStatus();
    }
  }, [hasHydrated, checkAuthStatus]);

  // Apply neon mode class to body
  useEffect(() => {
    if (neonMode) {
      document.body.classList.add('neon-mode');
    } else {
      document.body.classList.remove('neon-mode');
    }
  }, [neonMode]);

  // Subscribe to router changes
  useEffect(() => {
    const unsubscribe = router.subscribe((route) => {
      setCurrentRoute(route);
    });
    return unsubscribe;
  }, []);

  // Получаем методы store для синхронизации пользователя
  const { setCurrentUser, setCurrentUserId } = useStore();

  // Инициализация WebSocket подключения
  const currentUserId = authUser ? String(authUser.id) : '';
  const currentUser = authUser ? {
    id: String(authUser.id),
    username: authUser.username,
    displayName: authUser.displayName,
    avatar: authUser.avatarUrl || '',
    email: authUser.email,
    bio: '',
    coverUrl: '',
    isOnline: true,
    followersCount: authUser.stats?.followers || 0,
    followingCount: authUser.stats?.following || 0,
    postsCount: authUser.stats?.posts || 0,
    createdAt: new Date().toISOString(),
    verified: false,
    location: '',
    website: '',
    partyRank: authUser.rank as PartyRank | undefined,
    partyNumber: '',
    registrationDate: new Date().toISOString(),
    motto: '',
    points: authUser.propagandaLevel || 0,
    level: Math.floor((authUser.propagandaLevel || 0) / 1000),
    badges: authUser.achievements || [],
  } : null;

  // 💎 Синхронизация authUser с store при изменении
  useEffect(() => {
    if (authUser && currentUser) {
      console.log('🔄 [App] Синхронизация пользователя с store...');
      setCurrentUser(currentUser);
    } else if (!authUser) {
      // Очищаем currentUserId при выходе
      setCurrentUserId('');
    }
  }, [authUser?.id, currentUser?.id, setCurrentUser, setCurrentUserId]);

  // ╔════════════════════════════════════════════════════════════════════════════╗
  // ║              REACTIVE WEBSOCKET CONNECTION WITH JWT                        ║
  // ║              Подключение автоматически переподключается при изменении токена║
  // ║              События WebSocket синхронизируются с Zustand store            ║
  // ╚════════════════════════════════════════════════════════════════════════════╝
  
  // Используем useRef для отслеживания инициализации и предотвращения циклов переподключения
  const socketInitializedRef = useRef<string | null>(null);
  
  useEffect(() => {
    // Подключаемся только если есть пользователь И токен
    if (currentUser?.id && accessToken) {
      // Проверяем, не инициализирован ли уже socket для этого пользователя и токена
      const connectionKey = `${currentUser.id}:${accessToken}`;
      
      if (socketInitializedRef.current === connectionKey) {
        // Socket уже инициализирован для этого пользователя и токена, пропускаем
        return;
      }
      
      if (process.env.NODE_ENV === 'development') {
        console.log('🔌 [WebSocket] Initializing connection for user:', currentUser.id);
      }
      
      const socket = initializeSocket(currentUser.id, accessToken);
      socketInitializedRef.current = connectionKey;

      // ═══════════════════════════════════════════════════════════════════════
      // ║              WEBSOCKET EVENT HANDLERS → ZUSTAND STORE                    ║
      // ║              Все события обновляют глобальное состояние в реальном времени║
      // ═══════════════════════════════════════════════════════════════════════

      // Новое сообщение (пока только логируем, можно добавить store для сообщений)
      socket.on('new_message', (data: { messageId: string; fromUserId: string; content: string; timestamp: string }) => {
        if (process.env.NODE_ENV === 'development') {
          console.log('📩 [WebSocket] New message received');
        }
        // TODO: Добавить store для сообщений, если нужна синхронизация
      });

      // Пользователь онлайн
      socket.on('user_online', (data: { userId: string }) => {
        if (process.env.NODE_ENV === 'development') {
          console.log('🟢 [WebSocket] User online:', data.userId);
        }
        if (data.userId) {
          syncUserStatus(data.userId, true);
        }
      });

      // Пользователь оффлайн
      socket.on('user_offline', (data: { userId: string }) => {
        if (process.env.NODE_ENV === 'development') {
          console.log('⚫ [WebSocket] User offline:', data.userId);
        }
        if (data.userId) {
          syncUserStatus(data.userId, false);
        }
      });

      // Уведомление (пока только логируем, можно добавить store для уведомлений)
      socket.on('notification', (data: { type: string; message: string; timestamp: string }) => {
        if (process.env.NODE_ENV === 'development') {
          console.log('🔔 [WebSocket] Notification:', data.type);
        }
        // TODO: Добавить store для уведомлений, если нужна синхронизация
      });

      // Лайк поста от другого пользователя
      socket.on('post_liked', (data: { postId: string; userId: string; likesCount?: number }) => {
        if (process.env.NODE_ENV === 'development') {
          console.log('❤️ [WebSocket] Post liked:', data.postId);
        }
        if (data.postId && data.userId) {
          syncPostLike(data.postId, data.userId);
        }
      });

      // Новый комментарий к посту
      socket.on('post_commented', (data: { postId: string; commentId?: string; userId: string }) => {
        if (process.env.NODE_ENV === 'development') {
          console.log('💬 [WebSocket] Post commented:', data.postId);
        }
        if (data.postId) {
          syncPostComment(data.postId, data.commentId);
        }
      });

      // Новый пост от другого пользователя
      socket.on('new_post', (data: Post) => {
        if (process.env.NODE_ENV === 'development') {
          console.log('📝 [WebSocket] New post received:', data.id);
        }
        if (data && data.id) {
          incomingNewPost(data);
        }
      });

      // Ретвит поста от другого пользователя
      socket.on('post_retweeted', (data: { postId: string; userId: string; retweetsCount?: number }) => {
        if (process.env.NODE_ENV === 'development') {
          console.log('🔄 [WebSocket] Post retweeted:', data.postId);
        }
        if (data.postId && data.userId) {
          syncPostRetweet(data.postId, data.userId);
        }
      });

      return () => {
        // Очищаем только если пользователь или токен изменились
        if (socketInitializedRef.current === connectionKey) {
          if (process.env.NODE_ENV === 'development') {
            console.log('👋 [WebSocket] Cleaning up connection...');
          }
          socketInitializedRef.current = null;
          disconnectSocket();
        }
      };
    } else if (!accessToken && currentUser?.id) {
      // Если токен отсутствует, но пользователь есть - проверяем еще раз через небольшую задержку
      // Это нужно для случая, когда токены только что были установлены, но store еще не обновился
      const checkToken = setTimeout(() => {
        const latestToken = useAuthStore.getState().accessToken;
        if (!latestToken) {
          if (process.env.NODE_ENV === 'development') {
            console.log('⚠️ [WebSocket] No access token available after delay, disconnecting');
          }
          socketInitializedRef.current = null;
          disconnectSocket();
        } else {
          // Токен появился, инициализируем подключение
          if (process.env.NODE_ENV === 'development') {
            console.log('✅ [WebSocket] Token found after delay, initializing connection');
          }
          const connectionKey = `${currentUser.id}:${latestToken}`;
          socketInitializedRef.current = connectionKey;
          initializeSocket(currentUser.id, latestToken);
        }
      }, 100);
      
      return () => clearTimeout(checkToken);
    } else {
      // Нет пользователя или токена - сбрасываем ref
      socketInitializedRef.current = null;
    }
  }, [currentUser?.id, accessToken]); // КРИТИЧНО: Реагируем ТОЛЬКО на изменения пользователя и токена, не на функции store

  // Swipe gesture detection for mobile menu
  useSwipeDetector({
    onSwipeRight: () => {
      if (window.innerWidth < 640 && !mobileMenuOpen) {
        setMobileMenuOpen(true);
      }
    },
    onSwipeLeft: () => {
      if (mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    },
    minSwipeDistance: 60,
    edgeThreshold: 50,
  });

  // ╔════════════════════════════════════════════════════════════════════════════╗
  // ║              CENTRAL ROUTE GUARD DISABLED                                  ║
  // ║              Децентрализованная защита маршрутов                           ║
  // ║              Каждая защищенная страница сама проверяет аутентификацию      ║
  // ╚════════════════════════════════════════════════════════════════════════════╝
  // ПРИМЕЧАНИЕ: Централизованный guard удален из-за гонок состояний.
  // Защита маршрутов теперь выполняется на уровне отдельных компонентов страниц.

  // ╔════════════════════════════════════════════════════════════════════════════╗
  // ║              HYDRATION GATE - БЛОКИРУЕМ РЕНДЕРИНГ ДО ГИДРАТАЦИИ             ║
  // ║              Показываем loading screen, предотвращаем монтирование роутов ║
  // ╚════════════════════════════════════════════════════════════════════════════╝
  // 💎 Промпт 1.9: Показываем лоадер, пока идет первичная проверка аутентификации
  if (!hasHydrated || !isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-gray-900 to-black">
        <div className="text-center">
          {/* Анимированный серп и молот */}
          <div className="text-8xl mb-6 animate-spin" style={{ animationDuration: '2s' }}>
            ☭
          </div>
          {/* Заголовок */}
          <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-red-500 to-yellow-500 bg-clip-text text-transparent">
            USSR X
          </h1>
          {/* Подзаголовок */}
          <p className="text-gray-400 text-lg mb-2">Инициализация системы...</p>
          {/* Прогресс-бар */}
          <div className="w-64 h-1 bg-gray-800 rounded-full overflow-hidden mx-auto">
            <div className="h-full bg-gradient-to-r from-red-500 to-yellow-500 animate-pulse" style={{ width: '60%' }}></div>
          </div>
          <p className="text-gray-500 text-sm mt-4">
            {!hasHydrated ? 'Загрузка состояния аутентификации' : 'Проверка сессии...'}
          </p>
        </div>
      </div>
    );
  }

  // === ЕДИНСТВЕННЫЙ БЕЗУСЛОВНЫЙ ВОЗВРАТ ПОСЛЕ ГИДРАТАЦИИ ===
  // Обернуто в ErrorBoundary для перехвата критических ошибок
  return (
    <>
      <Toaster // 💎 Промпт 3.8: Добавляем Toaster
        position="bottom-center"
        toastOptions={{
          className: '',
          style: {
            margin: '40px',
            background: '#333',
            color: '#fff',
            border: '1px solid #DC2626',
          },
        }}
      />
      <ErrorBoundary>
        <AppContent
        hasHydrated={hasHydrated}
      isPublicRoute={isPublicRoute(currentRoute)}
      currentRoute={currentRoute}
      currentUser={currentUser}
      currentUserId={currentUserId}
      mobileMenuOpen={mobileMenuOpen}
      showEnhancedPostCreator={showEnhancedPostCreator}
      setMobileMenuOpen={setMobileMenuOpen}
      setShowEnhancedPostCreator={setShowEnhancedPostCreator}
      posts={posts}
      users={users}
      addPost={addPost}
      toggleLike={toggleLike}
      deletePost={deletePost}
      addComment={addComment}
      retweet={toggleRetweet} // 💎 Промпт 7.9: Обновлено на toggleRetweet
      trackImpression={trackImpression}
      />
      </ErrorBoundary>
    </>
  );
}

// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              PRESENTER COMPONENT - CONDITIONAL RENDERING                   ║
// ║              All conditional returns are safe here                        ║
// ╚════════════════════════════════════════════════════════════════════════════╝
interface AppContentProps {
  hasHydrated: boolean;
  isPublicRoute: boolean;
  currentRoute: Route;
  currentUser: any;
  currentUserId: string;
  mobileMenuOpen: boolean;
  showEnhancedPostCreator: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  setShowEnhancedPostCreator: (show: boolean) => void;
  posts: any[];
  users: Record<string, any>;
  addPost: (content: string, mediaUrls?: string[]) => void;
  toggleLike: (postId: string) => Promise<void>;
  deletePost: (postId: string) => void;
  addComment: (postId: string) => void;
  retweet: (postId: string) => Promise<void>;
  trackImpression: (postId: string) => void;
}

function AppContent({
  hasHydrated,
  isPublicRoute,
  currentRoute,
  currentUser,
  currentUserId,
  mobileMenuOpen,
  showEnhancedPostCreator,
  setMobileMenuOpen,
  setShowEnhancedPostCreator,
  posts,
  users,
  addPost,
  toggleLike,
  deletePost,
  addComment,
  retweet,
  trackImpression,
}: AppContentProps) {
  // === ВСЕ ХУКИ ВЫЗЫВАЮТСЯ ПЕРВЫМИ ===
  
  // Получаем loadPosts и pagination из store
  const { loadPosts, isLoadingPosts, postsError, pagination } = useStore();
  
  // ╔════════════════════════════════════════════════════════════════════════════╗
  // ║              DECENTRALIZED ROUTE PROTECTION                                 ║
  // ║              Защита маршрутов на уровне компонента                         ║
  // ╚════════════════════════════════════════════════════════════════════════════╝
  // КРИТИЧНО: Используем requestAnimationFrame для гарантии синхронизации React-Zustand
  // Это предотвращает гонки состояний: проверка выполняется ПОСЛЕ завершения render цикла
  useEffect(() => {
    // Используем requestAnimationFrame для гарантии, что React завершил render цикл
    // и синхронизировался с Zustand store перед проверкой состояния
    const checkAuth = () => {
      const storeState = useAuthStore.getState();
      // 💎 УЛУЧШЕННАЯ ПРОВЕРКА: Учитываем наличие и пользователя, и токенов
      const isAuthenticated = storeState.isAuthenticated || (storeState.user && (storeState.accessToken || storeState.refreshToken));

      // Правило 1: Аутентифицированные пользователи на публичных маршрутах -> home
      // ИСКЛЮЧЕНИЕ: Не редиректим с register/login сразу после регистрации (даем время на навигацию)
      if (isAuthenticated && isPublicRoute && currentRoute !== 'register' && currentRoute !== 'login') {
        if (process.env.NODE_ENV === 'development') {
          console.log(`🚩 [Route Protection] Authenticated user on public route "${currentRoute}" -> redirecting to home`);
        }
        // Добавляем небольшую задержку, чтобы не конфликтовать с навигацией после регистрации
        setTimeout(() => {
          router.navigate('home');
        }, 100);
        return;
      }

      // Правило 2: Неаутентифицированные пользователи на защищенных маршрутах -> landing
      // ИСКЛЮЧЕНИЕ: Не блокируем 'home' если пользователь только что зарегистрировался
      if (!isAuthenticated && !isPublicRoute && currentRoute !== 'home') {
        if (process.env.NODE_ENV === 'development') {
          console.log(`🔒 [Route Protection] Unauthenticated user on protected route "${currentRoute}" -> redirecting to landing`);
        }
        router.navigate('landing');
        return;
      }
    };

    // КРИТИЧНО: Откладываем проверку до следующего кадра анимации
    // Это гарантирует, что все синхронные обновления Zustand уже применены в React
    requestAnimationFrame(checkAuth);
  }, [currentRoute, isPublicRoute]);

  // 💎 Промпт 2.4: Загрузка постов при переходе на главную страницу
  useEffect(() => {
    if (currentRoute === 'home' && currentUser && !isPublicRoute) {
      // Вызываем loadPosts(1) только если посты еще не загружены
      // (loadPosts сам имеет защиту от двойной загрузки)
      if (posts.length === 0) {
        console.log('🏠 [App] Монтирование HomePage. Запрос на загрузку постов...');
        loadPosts(1);
      }
    }
  }, [currentRoute, currentUser, isPublicRoute, loadPosts]); // 'posts.length' убран, чтобы избежать повторных вызовов

  // === УСЛОВНЫЕ ВОЗВРАТЫ ТЕПЕРЬ БЕЗОПАСНЫ ===

  // Показываем loading пока гидратация не завершена
  if (!hasHydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-spin">☭</div>
          <h1 className="text-2xl font-bold mb-2">USSR X</h1>
          <p className="text-gray-500">Загрузка...</p>
        </div>
      </div>
    );
  }

  // === ПУБЛИЧНЫЕ МАРШРУТЫ ===
  // ПРИМЕЧАНИЕ: Редиректы обрабатываются централизованно в App контейнере
  // Здесь только рендеринг соответствующих компонентов
  if (isPublicRoute) {
    if (currentRoute === 'landing') {
      return <LandingPage />;
    }
    
    if (currentRoute === 'register') {
      return (
        <Register
          onRegister={() => router.navigate('home')}
          onSwitchToLogin={() => router.navigate('login')}
        />
      );
    }
    
    if (currentRoute === 'login') {
      return <LoginPage />;
    }
    
    // Landing page (fallback для публичных маршрутов)
    return <LandingPage />;
  }

  // === ЗАЩИЩЕННЫЕ МАРШРУТЫ ===
  // ПРИМЕЧАНИЕ: Редиректы для неаутентифицированных пользователей обрабатываются
  // централизованно в App контейнере. Если мы дошли сюда на защищенном маршруте,
  // значит пользователь аутентифицирован (или guard выполнит редирект)

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-center">
          <div className="text-6xl mb-4">☭</div>
          <h1 className="text-2xl font-bold mb-2">USSR X</h1>
          <p className="text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  // Calculate stats
  const onlineUsers = Object.values(users).filter((u) => u.isOnline);
  const stats = {
    totalPosts: Object.values(users).reduce((sum, u) => sum + u.postsCount, 0),
    totalUsers: Object.keys(users).length,
    activeNow: onlineUsers.length,
  };

  const usersArray = Object.values(users);
  const postsArray = Object.values(posts);

  // Render page based on route
  const renderPage = () => {
    switch (currentRoute) {
      case 'messages':
        return (
          <div className="flex-1 border-l border-gray-800 h-screen">
            <div className="hidden sm:block">
              <WebHeader currentRoute={currentRoute} notificationCount={0} />
            </div>
            <Messages currentUser={currentUser} users={usersArray} />
          </div>
        );
      
      case 'communities':
        return (
          <div className="twitter-main flex-1">
            <div className="hidden sm:block">
              <WebHeader currentRoute={currentRoute} notificationCount={0} />
            </div>
            <Communities currentUser={currentUser} users={usersArray} />
          </div>
        );
      
      case 'explore':
        return (
          <div className="twitter-main flex-1">
            <div className="hidden sm:block">
              <WebHeader currentRoute={currentRoute} notificationCount={0} />
            </div>
            <Explore users={usersArray} posts={postsArray} currentUserId={currentUserId} />
          </div>
        );
      
      case 'search':
        return (
          <div className="twitter-main flex-1">
            <div className="hidden sm:block">
              <WebHeader currentRoute={currentRoute} notificationCount={0} />
            </div>
            <SearchPage />
          </div>
        );
      
      case 'notifications':
        return (
          <div className="twitter-main">
            <div className="hidden sm:block">
              <WebHeader currentRoute={currentRoute} notificationCount={0} />
            </div>
            <Notifications currentUser={currentUser} users={usersArray} />
          </div>
        );
      
      case 'profile':
        return (
          <div className="twitter-main">
            <div className="hidden sm:block">
              <WebHeader currentRoute={currentRoute} notificationCount={0} />
            </div>
            <Profile
              user={currentUser}
              currentUser={currentUser}
              posts={postsArray}
              users={usersArray}
            />
          </div>
        );
      
      case 'postDetail':
        return (
          <div className="twitter-main">
            <div className="hidden sm:block">
              <WebHeader currentRoute={currentRoute} notificationCount={0} />
            </div>
            <PostDetailPage />
          </div>
        );
      
      case 'analytics':
        return (
          <div className="twitter-main">
            <div className="hidden sm:block">
              <WebHeader currentRoute={currentRoute} notificationCount={0} />
            </div>
            <Analytics />
          </div>
        );
      
      case 'leaderboard':
        return (
          <div className="twitter-main">
            <div className="hidden sm:block">
              <WebHeader currentRoute={currentRoute} notificationCount={0} />
            </div>
            <Leaderboard users={usersArray} posts={postsArray} currentUserId={currentUserId} />
          </div>
        );
      
      case 'achievements':
        return (
          <div className="twitter-main">
            <div className="hidden sm:block">
              <WebHeader currentRoute={currentRoute} notificationCount={0} />
            </div>
            <Achievements currentUser={currentUser} posts={postsArray} />
          </div>
        );
      
      case 'music':
        return <Music />;
      
      case 'video':
        return <Video />;
      
      case 'marketplace':
        return <Marketplace />;
      
      case 'premium':
        return <Premium />;
      
      case 'settings':
        return (
          <div className="twitter-main">
            <div className="hidden sm:block">
              <WebHeader currentRoute={currentRoute} notificationCount={0} />
            </div>
            <Settings currentUser={currentUser} />
          </div>
        );
      
      case 'admin':
        return (
          <div className="twitter-main">
            <div className="hidden sm:block">
              <WebHeader currentRoute={currentRoute} notificationCount={0} />
            </div>
            <AdminDashboard />
          </div>
        );
      
      case 'export':
        return (
          <div className="twitter-main">
            <div className="hidden sm:block">
              <WebHeader currentRoute={currentRoute} notificationCount={0} />
            </div>
            <div className="p-4 text-center text-gray-500">
              Export Project - Coming Soon
            </div>
          </div>
        );

      case 'home':
      default:
        return (
          <>
            <main className="twitter-main">
              <div className="hidden sm:block">
                <WebHeader currentRoute={currentRoute} notificationCount={0} />
              </div>

              <StoriesBar
                currentUser={{
                  avatar: currentUser.avatar,
                  displayName: currentUser.displayName,
                }}
                onCreateStory={() => setShowEnhancedPostCreator(true)}
              />

              <div 
                className="border-b border-gray-800 cursor-pointer hover:bg-white/5 transition-colors"
                onClick={() => setShowEnhancedPostCreator(true)}
              >
                <CreatePost
                  currentUser={{
                    avatar: currentUser.avatar,
                    displayName: currentUser.displayName,
                  }}
                  onPost={addPost}
                />
              </div>

              <Feed
                posts={postsArray}
                users={users}
                currentUserId={currentUserId}
                onLike={toggleLike}
                onComment={addComment}
                onRetweet={retweet}
                onDelete={deletePost}
                onImpression={trackImpression}
                hasMore={pagination.hasNextPage} // 💎 Промпт 2.10: Используем pagination из store
                isLoading={isLoadingPosts}
                error={postsError}
              />
            </main>

            <div className="twitter-right-sidebar">
              <div className="sticky top-0 pt-2">
                <div className="mb-4 bg-gray-900 rounded-full px-4 py-3 flex items-center gap-3">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" className="text-gray-500">
                    <path d="M10.25 3.75c-3.59 0-6.5 2.91-6.5 6.5s2.91 6.5 6.5 6.5c1.795 0 3.419-.726 4.596-1.904 1.178-1.177 1.904-2.801 1.904-4.596 0-3.59-2.91-6.5-6.5-6.5zm-8.5 6.5c0-4.694 3.806-8.5 8.5-8.5s8.5 3.806 8.5 8.5c0 1.986-.682 3.815-1.824 5.262l4.781 4.781-1.414 1.414-4.781-4.781c-1.447 1.142-3.276 1.824-5.262 1.824-4.694 0-8.5-3.806-8.5-8.5z"></path>
                  </svg>
                  <input
                    type="text"
                    placeholder="Search"
                    className="bg-transparent outline-none text-sm flex-1"
                  />
                </div>

                <Sidebar
                  trends={mockTrends}
                  onlineUsers={onlineUsers}
                  stats={stats}
                />
                
                {(() => {
                  try {
                    const recommendedUsers = recommendationEngine.recommendUsers(
                      currentUser,
                      usersArray,
                      postsArray,
                      3
                    );
                    if (recommendedUsers && recommendedUsers.length > 0) {
                      return (
                        <div className="mt-4">
                          <Recommendations users={recommendedUsers} />
                        </div>
                      );
                    }
                  } catch (error) {
                    console.warn('[AI] Recommendations error:', error);
                  }
                  return null;
                })()}
              </div>
            </div>
          </>
        );
    }
  };

  return (
    <div className="min-h-screen bg-black">
      <div className="fixed inset-0 overflow-hidden pointer-events-none opacity-30">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-red-600/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-teal-600/5 rounded-full blur-3xl"></div>
      </div>

      {!mobileMenuOpen && (
        <div className="swipe-indicator sm:hidden"></div>
      )}

      {['music', 'video', 'marketplace', 'premium'].includes(currentRoute) ? (
        <div className="relative z-10">
          <div className="lg:hidden">
            <MobileHeader 
              onMenuClick={() => setMobileMenuOpen(true)}
              currentRoute={currentRoute}
              notificationCount={0}
            />
          </div>

          <div className="hidden lg:block fixed left-0 top-0 h-screen w-20 xl:w-64">
            <Navbar
              currentUser={{
                avatar: currentUser.avatar,
                displayName: currentUser.displayName,
                username: currentUser.username,
                isOnline: currentUser.isOnline,
              }}
              currentRoute={currentRoute}
              mobileMenuOpen={mobileMenuOpen}
              onMobileMenuChange={setMobileMenuOpen}
              onPostClick={() => setShowEnhancedPostCreator(true)}
            />
          </div>
          
          <div className="lg:ml-20 xl:ml-64 pt-14 lg:pt-0">
            {renderPage()}
          </div>
        </div>
      ) : (
        <div className="relative z-10 twitter-layout max-w-screen-xl mx-auto">
          <div className="sm:hidden">
            <MobileHeader 
              onMenuClick={() => setMobileMenuOpen(true)}
              currentRoute={currentRoute}
              notificationCount={0}
            />
          </div>

          <div className="twitter-sidebar">
            <Navbar
              currentUser={{
                avatar: currentUser.avatar,
                displayName: currentUser.displayName,
                username: currentUser.username,
                isOnline: currentUser.isOnline,
              }}
              currentRoute={currentRoute}
              mobileMenuOpen={mobileMenuOpen}
              onMobileMenuChange={setMobileMenuOpen}
              onPostClick={() => setShowEnhancedPostCreator(true)}
            />
          </div>

          {renderPage()}
        </div>
      )}

      <div className="h-16 sm:hidden"></div>
      
      <InstallPrompt />

      <EnhancedPostCreator
        open={showEnhancedPostCreator}
        onClose={() => setShowEnhancedPostCreator(false)}
        currentUser={{
          avatar: currentUser.avatar,
          displayName: currentUser.displayName,
          username: currentUser.username,
        }}
        onPost={(content) => {
          addPost(content);
          setShowEnhancedPostCreator(false);
        }}
      />
    </div>
  );
}
