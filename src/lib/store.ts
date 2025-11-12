import { Post, User, FeatureFlag, Comment, Notification } from '../types';
import { apiClient } from './api/auth-client';
import toast from 'react-hot-toast'; // 💎 Промпт 3.8

type Listener = () => void;

// 💎 Промпт 2.1: Интерфейс для пагинации
export interface PaginationState {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
}

interface StoreState {
  posts: Post[];
  users: Record<string, User>;
  currentUserId: string;
  featureFlags: Record<string, FeatureFlag>;
  analytics: Record<string, { impressions: number; engagement: number }>;
  neonMode: boolean;
  isLoading: boolean;
  isLoadingPosts: boolean;
  postsError: string | null;
  pagination: PaginationState; // 💎 Промпт 2.1: Добавлено поле пагинации
  // 💎 Промпт 4.5: НОВЫЕ ПОЛЯ ДЛЯ ПРОФИЛЯ
  currentProfile: User | null; // 👈 Профиль, который мы смотрим
  currentProfilePosts: Post[]; // 👈 Посты этого профиля
  isLoadingProfile: boolean; // 👈 Лоадер для страницы профиля
  // 💎 Промпт 5.5: НОВЫЕ ПОЛЯ ДЛЯ СТРАНИЦЫ ПОСТА
  selectedPost: Post | null; // 👈 Пост, который мы смотрим
  selectedPostComments: Comment[]; // 👈 Комментарии этого поста
  isLoadingSelectedPost: boolean; // 👈 Лоадер для страницы поста
  // 💎 Промпт 8.7: НОВЫЕ ПОЛЯ ДЛЯ WEBSOCKET
  onlineUsers: Set<string>; // 👈 Множество ID пользователей онлайн
  notifications: Notification[]; // 👈 Уведомления
  unreadNotificationCount: number; // 👈 Количество непрочитанных уведомлений
  // 💎 Промпт 10.7: НОВЫЕ ПОЛЯ ДЛЯ ПОИСКА
  searchQuery: string;
  searchResults: {
    posts: Post[];
    users: User[];
  };
  isSearching: boolean;
  searchError: string | null;
}

class Store {
  private state: StoreState;
  private listeners: Listener[] = [];

  constructor() {
    this.state = {
      posts: [], // Чистое начальное состояние для новых пользователей
      users: {}, // Чистое начальное состояние
      currentUserId: '',
      featureFlags: {
        realTimeNotifications: { key: 'realTimeNotifications', enabled: true },
        darkMode: { key: 'darkMode', enabled: true },
        analytics: { key: 'analytics', enabled: true },
        infiniteScroll: { key: 'infiniteScroll', enabled: true },
      },
      analytics: {},
      neonMode: false,
      isLoading: false,
      isLoadingPosts: false,
      postsError: null,
      // 💎 Промпт 2.1: Инициализация пагинации
      pagination: {
        currentPage: 1,
        pageSize: 20,
        totalItems: 0,
        totalPages: 1,
        hasNextPage: true, // Изначально предполагаем, что есть что грузить
      },
      // 💎 Промпт 4.5: Инициализация полей профиля
      currentProfile: null,
      currentProfilePosts: [],
      isLoadingProfile: false, // 👈 'false' по умолчанию (будет true при загрузке)
      // 💎 Промпт 5.5: Инициализация полей страницы поста
      selectedPost: null,
      selectedPostComments: [],
      isLoadingSelectedPost: false, // 👈 'false' по умолчанию (будет true при загрузке)
      // 💎 Промпт 8.7: Инициализация полей WebSocket
      onlineUsers: new Set(),
      notifications: [],
      unreadNotificationCount: 0,
      // 💎 Промпт 10.7: Инициализация полей поиска
      searchQuery: '',
      searchResults: { posts: [], users: [] },
      isSearching: false,
      searchError: null,
    };
  }

  getState(): StoreState {
    return this.state;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify(): void {
    this.listeners.forEach((listener) => listener());
  }

  // Posts
  getPosts(): Post[] {
    return this.state.posts;
  }

  getPost(id: string): Post | undefined {
    return this.state.posts.find((p) => p.id === id);
  }

  /**
   * 💎 Промпт 2.3: Загрузка постов с пагинацией
   * Загружает посты через GET /api/posts и обновляет состояние store
   */
  async loadPosts(page: number = 1): Promise<void> {
    // 1. Предотвращаем двойную загрузку
    if (this.state.isLoadingPosts) {
      console.log('⚠️ [Store] Загрузка уже идет, пропускаем...');
      return;
    }

    console.log(`🔄 [Store] Загрузка постов (Страница: ${page})...`);
    this.state.isLoadingPosts = true;
    this.state.postsError = null;
    this.notify();

    try {
      const limit = this.state.pagination.pageSize;
      
      // 2. Вызываем API-клиент (Промпт 2.2)
      const { api } = await import('./api/client');
      const response = await api.posts.getFeed({ page, limit });

      if (response.success && response.posts) {
        // 💎 3. Обновляем State
        // Если page=1, заменяем посты. Если >1, добавляем в конец (пагинация).
        this.state.posts = page === 1 ? response.posts : [...this.state.posts, ...response.posts];
        
        // 💎 Сохраняем пагинацию от API
        if (response.pagination) {
          this.state.pagination = response.pagination;
        } else {
          // Fallback: вычисляем пагинацию вручную
          this.state.pagination = {
            currentPage: page,
            pageSize: limit,
            totalItems: response.posts.length * page,
            totalPages: Math.ceil((response.posts.length * page) / limit),
            hasNextPage: response.posts.length === limit, // Если получили полную страницу, возможно есть еще
          };
        }
        
        this.state.isLoadingPosts = false;
        console.log(`✅ [Store] Загружено ${response.posts.length} постов. Страница ${page}.`);
      } else {
        throw new Error(response.message || 'Не удалось загрузить ленту');
      }
    } catch (error: any) {
      console.error('❌ [Store] Ошибка загрузки постов:', error.message);
      this.state.isLoadingPosts = false;
      this.state.postsError = error.message || 'Не удалось загрузить посты';
      
      // При ошибке на первой странице очищаем посты
      if (page === 1) {
        this.state.posts = [];
      }
    } finally {
      this.notify();
    }
  }

  /**
   * 💎 Промпт 2.9: Загрузка следующей страницы
   */
  async loadMorePosts(): Promise<void> {
    const { pagination, isLoadingPosts } = this.state;

    // 1. Проверяем, есть ли что грузить и не идет ли уже загрузка
    if (pagination.hasNextPage && !isLoadingPosts) {
      console.log(`🔄 [Store] Загрузка ДОПОЛНИТЕЛЬНЫХ постов...`);
      // 2. Вызываем 'loadPosts' со следующей страницей
      await this.loadPosts(pagination.currentPage + 1);
    } else {
      console.log('🏁 [Store] Достигнут конец ленты или уже идет загрузка.');
    }
  }

  /**
   * 💎 Промпт 4.7: НОВЫЙ МЕТОД (Action): Загрузка профиля
   * Загружает данные профиля и посты ПАРАЛЛЕЛЬНО
   */
  async loadProfile(username: string): Promise<void> {
    console.log(`🔄 [Store] Загрузка профиля: @${username}`);
    
    // 1. Включаем лоадер
    this.state.isLoadingProfile = true;
    this.state.currentProfile = null;
    this.state.currentProfilePosts = [];
    this.notify();

    try {
      // 2. 💎 Загружаем данные профиля и посты ПАРАЛЛЕЛЬНО
      const { api } = await import('./api/client');
      const [profileResponse, postsResponse] = await Promise.all([
        api.profiles.get(username), // (Промпт 4.6)
        api.posts.getByUsername(username, 1) // (Промпт 4.6)
      ]);

      if (!profileResponse.success || !postsResponse.success) {
        throw new Error(profileResponse.message || postsResponse.message || 'Ошибка загрузки профиля');
      }

      // 3. Сохраняем в state
      console.log('✅ [Store] Профиль и посты загружены.');
      this.state.currentProfile = profileResponse.profile;
      this.state.currentProfilePosts = postsResponse.posts;
      this.state.isLoadingProfile = false;
      this.notify();

    } catch (error: any) {
      console.error('❌ [Store] Ошибка загрузки профиля:', error.message);
      this.state.isLoadingProfile = false;
      this.state.postsError = error.message; // (Используем postsError)
      this.notify();
    }
  }

  /**
   * 💎 Промпт 5.7: НОВЫЙ МЕТОД (Action): Загрузка поста и комментов
   * Загружает данные поста и комментарии ПАРАЛЛЕЛЬНО
   */
  async loadSinglePost(postId: string): Promise<void> {
    console.log(`🔄 [Store] Загрузка поста: ${postId}`);
    
    // 1. Включаем лоадер и очищаем старые данные
    this.state.isLoadingSelectedPost = true;
    this.state.selectedPost = null;
    this.state.selectedPostComments = [];
    this.notify();

    try {
      // 2. 💎 Загружаем пост и комменты ПАРАЛЛЕЛЬНО
      const { api } = await import('./api/client');
      const [postResponse, commentsResponse] = await Promise.all([
        api.posts.getById(postId), // (Промпт 5.6)
        api.posts.getComments(postId) // (Промпт 5.6)
      ]);

      if (!postResponse.success || !commentsResponse.success) {
        throw new Error(postResponse.message || commentsResponse.message || 'Ошибка загрузки поста');
      }

      // 3. Сохраняем в state
      console.log('✅ [Store] Пост и комментарии загружены.');
      this.state.selectedPost = postResponse.post;
      this.state.selectedPostComments = commentsResponse.comments;
      this.state.isLoadingSelectedPost = false;
      this.notify();

    } catch (error: any) {
      console.error('❌ [Store] Ошибка загрузки поста:', error.message);
      this.state.isLoadingSelectedPost = false;
      this.state.postsError = error.message;
      this.notify();
    }
  }

  /**
   * 💎 Промпт 6.7: НОВЫЙ МЕТОД (Action): Добавление комментария
   * С Optimistic Update для selectedPostComments
   */
  async addComment(postId: string, content: string): Promise<void> {
    console.log(`🚀 [Store] 1. Попытка создания комментария (Optimistic Update)...`);
    
    // Получаем текущего пользователя из authStore
    const { useAuthStore } = await import('../store/authStore');
    const authUser = useAuthStore.getState().user;
    
    if (!authUser) {
      console.error('❌ [Store] Не удалось добавить комментарий: нет юзера.');
      throw new Error('Пользователь не аутентифицирован');
    }

    // 1. Создаем временный комментарий
    const tempId = `temp_comment_${Date.now()}`;
    const optimisticComment: Comment = {
      id: tempId,
      content: content,
      createdAt: new Date().toISOString(),
      userId: String(authUser.id),
      postId: postId,
      likesCount: 0,
      user: {
        id: String(authUser.id),
        username: authUser.username,
        displayName: authUser.displayName || authUser.username,
        display_name: authUser.displayName || authUser.username,
        avatar_url: authUser.avatarUrl || '',
        avatar: authUser.avatarUrl || '',
      },
    };

    // 2. Optimistic Update: Немедленно добавляем в UI (в 'selectedPostComments')
    const originalComments = [...this.state.selectedPostComments];
    this.state.selectedPostComments = [optimisticComment, ...originalComments];

    // 3. 💎 Промпт 6.9: Обновляем счетчики (в ленте 'posts' И в 'selectedPost')
    const updateCounters = (post: Post) => {
      if (post.id === postId) {
        return { ...post, commentsCount: (post.commentsCount || 0) + 1 };
      }
      return post;
    };
    
    this.state.posts = this.state.posts.map(updateCounters);
    if (this.state.selectedPost) {
      this.state.selectedPost = updateCounters(this.state.selectedPost);
    }
    
    this.notify();

    try {
      // 4. API-вызов (Промпт 6.5)
      console.log('🚀 [Store] 2. Отправка комментария на API...');
      const { api } = await import('./api/client');
      const response = await api.posts.addComment(postId, { content });
      
      if (!response.success || !response.comment) {
        throw new Error(response.message || 'Сервер вернул ошибку');
      }

      // 5. Reconciliation (Успех): Заменяем временный коммент на реальный
      console.log('✅ [Store] 3. Сервер сохранил комментарий.');
      this.state.selectedPostComments = this.state.selectedPostComments.map(c => 
        c.id === tempId ? response.comment : c
      );
      this.notify();

    } catch (error: any) {
      // 6. Rollback (Ошибка)
      console.error('❌ [Store] 3. Ошибка API при комментировании! Откат.', error.message);
      toast.error(`Ошибка ответа: ${error.message}`);
      
      // 💎 Промпт 6.9: Откат счетчиков
      const rollbackCounters = (post: Post) => {
        if (post.id === postId) {
          return { ...post, commentsCount: Math.max(0, (post.commentsCount || 0) - 1) };
        }
        return post;
      };
      
      this.state.selectedPostComments = originalComments;
      this.state.posts = this.state.posts.map(rollbackCounters);
      if (this.state.selectedPost) {
        this.state.selectedPost = rollbackCounters(this.state.selectedPost);
      }
      this.notify();
      
      throw error; // Пробрасываем, чтобы 'AddComment.tsx' сбросил 'isPosting'
    }
  }

  /**
   * 💎 Промпт 4.10: НОВЫЙ МЕТОД: Подписка/Отписка
   * С Optimistic Update
   */
  async toggleFollow(username: string): Promise<void> {
    const profile = this.state.currentProfile;

    // 1. Работаем только на странице профиля
    if (!profile || profile.username !== username) {
      console.warn('⚠️ [Store] toggleFollow вызван, но профиль не загружен или не совпадает');
      return;
    }

    const originalProfile = { ...profile };
    const isFollowing = profile.isFollowing || false;

    // 2. Optimistic Update: Немедленно меняем UI
    const optimisticProfile = {
      ...profile,
      isFollowing: !isFollowing,
      stats: {
        ...profile.stats,
        followers: isFollowing 
          ? Math.max(0, (profile.stats?.followers || 0) - 1) 
          : (profile.stats?.followers || 0) + 1,
      }
    };
    
    this.state.currentProfile = optimisticProfile as User;
    this.notify();

    try {
      // 3. Вызов API
      const { api } = await import('./api/client');
      if (isFollowing) {
        // 💎 (Промпт 4.10) Отписка
        await api.profiles.unfollow(username);
      } else {
        // 💎 (Промпт 4.10) Подписка
        await api.profiles.follow(username);
      }
      console.log(`✅ [Store] Подписка на @${username} обновлена.`);
      
    } catch (error: any) {
      // 4. Rollback (Ошибка)
      console.error('❌ [Store] Ошибка подписки! Откат.', error.message);
      this.state.currentProfile = originalProfile;
      this.notify();
      toast.error(`Ошибка подписки: ${error.message}`);
    }
  }

  /**
   * 💎 ПЕРЕПИСАННЫЙ МЕТОД: Создание поста с Optimistic Update
   * Сначала добавляет пост локально, затем отправляет на сервер
   * При ошибке откатывает изменения
   */
  // 💎‼️ Промпт 3.7: ЗАМЕНИТЬ 'addPost' (из Темы 2) НА ЭТУ ВЕРСИЮ
  async addPost(content: string, mediaUrls?: string[]): Promise<void> {
    const state = this.getState();

    console.log('🚀 [Store] 1. Попытка создания поста (Optimistic Update)...');

    // 1. Проверка аутентификации - используем user из authStore
    const { useAuthStore } = await import('../store/authStore');
    const authUser = useAuthStore.getState().user;
    if (!authUser) {
      console.error('❌ [Store] Не удалось создать пост: пользователь не аутентифицирован.');
      throw new Error('Пользователь не аутентифицирован');
    }

    // 2. Создаем временный пост
    const tempId = `temp_${Date.now()}`;
    const optimisticPost: Post = {
      id: tempId,
      content: content.trim(),
      media_urls: mediaUrls || [],
      created_at: new Date().toISOString(),
      user: {
        id: authUser.id,
        username: authUser.username,
        displayName: authUser.displayName,
        avatarUrl: authUser.avatarUrl,
        rank: authUser.rank,
        propagandaLevel: authUser.propagandaLevel || 0,
        achievements: authUser.achievements || [],
        stats: authUser.stats || { posts: 0, following: 0, followers: 0 }
      }, // 👈 Вставляем данные текущего пользователя
      likes_count: 0,
      comments_count: 0,
      retweets_count: 0,
      is_liked: false,
      is_retweeted: false,
    };

    // 3. Optimistic Update: Немедленно добавляем в UI
    const originalPosts = [...this.state.posts];
    this.state.posts = [optimisticPost, ...originalPosts];
    this.notify();

    try {
      // 4. API-вызов: Отправляем на сервер (Промпт 3.5)
      console.log('🚀 [Store] 2. Отправка на API /api/posts...');
      const { api } = await import('./api/client');
      const response = await api.posts.create({ content, mediaUrls }); 
      
      if (!response.success || !response.post) {
        throw new Error(response.message || 'Сервер вернул ошибку при создании поста');
      }

      // 5. Reconciliation (Успех): Заменяем временный пост на реальный
      console.log('✅ [Store] 3. Сервер сохранил пост, ID:', response.post.id);
      this.state.posts = this.state.posts.map(p => 
        p.id === tempId ? response.post : p // 👈 Заменяем пост с 'tempId' на 'response.post'
      );
      this.notify();

    } catch (error: any) {
      // 6. Rollback (Ошибка): Возвращаем посты в исходное состояние
      console.error('❌ [Store] 3. Ошибка API при создании поста! Откат.', error);
      console.error('   [Store] Детали ошибки:', {
        message: error?.message,
        response: error?.response?.data,
        status: error?.response?.status,
        stack: error?.stack
      });
      
      this.state.posts = originalPosts;
      this.state.postsError = `Ошибка публикации: ${error?.message || 'Неизвестная ошибка'}`;
      this.notify();
      
      // 💎 7. Промпт 3.8: ПОКАЗЫВАЕМ УВЕДОМЛЕНИЕ
      toast.error(`Ошибка публикации: ${error?.message || 'Неизвестная ошибка'}`);
      
      // 💎 КРИТИЧНО: Пробрасываем ошибку, чтобы UI мог ее обработать
      throw error;
    }
  }

  /**
   * 💎 Промпт 7.8: НОВЫЙ МЕТОД (Optimistic Update): Лайк/Отмена лайка
   * С Optimistic Update для posts и selectedPost
   */
  async toggleLike(postId: string): Promise<void> {
    // 1. Находим пост (в ленте ИЛИ на странице поста)
    const findAndUpdate = (p: Post) => {
      if (p.id === postId) {
        // 2. 💎 Optimistic Update (меняем локально ДО API)
        const isLiked = p.is_liked;
        return {
          ...p,
          is_liked: !isLiked,
          likes_count: isLiked ? (p.likes_count || 0) - 1 : (p.likes_count || 0) + 1,
        };
      }
      return p;
    };
    
    const originalPosts = [...this.state.posts];
    const originalSelectedPost = this.state.selectedPost ? { ...this.state.selectedPost } : null;

    // Optimistic update
    this.state.posts = this.state.posts.map(findAndUpdate);
    if (this.state.selectedPost) {
      this.state.selectedPost = findAndUpdate(this.state.selectedPost);
    }
    this.notify();

    // 3. Определяем, какое API вызывать
    const postWasLiked = originalPosts.find(p => p.id === postId)?.is_liked;

    try {
      // 4. API-вызов
      const { api } = await import('./api/client');
      if (postWasLiked) {
        await api.posts.unlike(postId);
      } else {
        await api.posts.like(postId);
      }
      console.log(`✅ [Store] Лайк ${postWasLiked ? 'снят' : 'поставлен'} для ${postId}`);
      
    } catch (error: any) {
      // 5. 💎 Rollback (Ошибка)
      console.error('❌ [Store] Ошибка API при лайке! Откат.', error.message);
      toast.error(`Ошибка лайка: ${error.message}`);
      this.state.posts = originalPosts;
      this.state.selectedPost = originalSelectedPost;
      this.notify();
    }
  }

  deletePost(postId: string): void {
    const post = this.state.posts.find((p) => p.id === postId);
    if (post && post.userId === this.state.currentUserId) {
      this.state.posts = this.state.posts.filter((p) => p.id !== postId);
      const user = this.state.users[this.state.currentUserId];
      if (user) {
        user.postsCount -= 1;
      }
      this.notify();
    }
  }

  addComment(postId: string): void {
    // Navigate to post detail page or open comment modal
    // For now, we'll navigate to post detail page
    const post = this.state.posts.find((p) => p.id === postId);
    if (post) {
      // Track engagement
      this.trackEngagement(postId);
      this.notify();
      
      // Navigate to post detail (will be handled by router)
      // This is a placeholder - actual navigation should be handled by component
      if (typeof window !== 'undefined') {
        // Try to navigate to post detail page
        const router = (window as any).router;
        if (router && router.navigate) {
          router.navigate(`post/${postId}`);
        } else {
          // Fallback: scroll to post or show comment section
          const postElement = document.querySelector(`[data-post-id="${postId}"]`);
          if (postElement) {
            postElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }
      }
    }
  }

  /**
   * 💎 Промпт 7.9: НОВЫЙ МЕТОД (Optimistic Update): Репост/Отмена репоста
   * С Optimistic Update для posts и selectedPost
   */
  async toggleRetweet(postId: string): Promise<void> {
    // 1. Находим пост
    const findAndUpdate = (p: Post) => {
      if (p.id === postId) {
        // 2. 💎 Optimistic Update
        const isRetweeted = p.is_retweeted;
        return {
          ...p,
          is_retweeted: !isRetweeted,
          retweets_count: isRetweeted ? (p.retweets_count || 0) - 1 : (p.retweets_count || 0) + 1,
        };
      }
      return p;
    };
    
    const originalPosts = [...this.state.posts];
    const originalSelectedPost = this.state.selectedPost ? { ...this.state.selectedPost } : null;

    // Optimistic update
    this.state.posts = this.state.posts.map(findAndUpdate);
    if (this.state.selectedPost) {
      this.state.selectedPost = findAndUpdate(this.state.selectedPost);
    }
    this.notify();

    // 3. Определяем, какое API вызывать
    const postWasRetweeted = originalPosts.find(p => p.id === postId)?.is_retweeted;

    try {
      // 4. API-вызов
      const { api } = await import('./api/client');
      if (postWasRetweeted) {
        await api.posts.unrepost(postId);
      } else {
        await api.posts.repost(postId);
      }
      console.log(`✅ [Store] Репост ${postWasRetweeted ? 'отменен' : 'сделан'} для ${postId}`);
      
    } catch (error: any) {
      // 5. 💎 Rollback (Ошибка)
      console.error('❌ [Store] Ошибка API при репосте! Откат.', error.message);
      toast.error(`Ошибка репоста: ${error.message}`);
      this.state.posts = originalPosts;
      this.state.selectedPost = originalSelectedPost;
      this.notify();
    }
  }

  // Users
  getUser(id: string): User | undefined {
    return this.state.users[id];
  }

  getCurrentUser(): User | undefined {
    return this.state.users[this.state.currentUserId];
  }

  /**
   * Установка текущего пользователя и его ID
   * Вызывается после регистрации/входа для синхронизации состояния
   */
  setCurrentUser(user: User): void {
    this.state.currentUserId = user.id;
    this.state.users[user.id] = user;
    this.notify();
  }

  /**
   * Установка только ID текущего пользователя
   * Используется когда пользователь уже есть в store
   */
  setCurrentUserId(userId: string): void {
    this.state.currentUserId = userId;
    this.notify();
  }

  // Feature Flags
  isFeatureEnabled(key: string): boolean {
    return this.state.featureFlags[key]?.enabled ?? false;
  }

  // Analytics
  trackImpression(postId: string): void {
    if (!this.state.analytics[postId]) {
      this.state.analytics[postId] = { impressions: 0, engagement: 0 };
    }
    this.state.analytics[postId].impressions += 1;
  }

  trackEngagement(postId: string): void {
    if (!this.state.analytics[postId]) {
      this.state.analytics[postId] = { impressions: 0, engagement: 0 };
    }
    this.state.analytics[postId].engagement += 1;
  }

  getAnalytics(postId: string): { impressions: number; engagement: number } {
    return this.state.analytics[postId] || { impressions: 0, engagement: 0 };
  }

  // Neon Mode
  toggleNeonMode(): void {
    this.state.neonMode = !this.state.neonMode;
    this.notify();
  }

  getNeonMode(): boolean {
    return this.state.neonMode;
  }

  // ╔════════════════════════════════════════════════════════════════════════════╗
  // ║              WEBSOCKET SYNC METHODS - EXTERNAL UPDATES                      ║
  // ║              Методы для синхронизации состояния из WebSocket событий       ║
  // ╚════════════════════════════════════════════════════════════════════════════╝

  /**
   * Синхронизация лайка поста от другого пользователя
   * Увеличивает счетчик лайков, если пост существует
   */
  syncPostLike(postId: string, userId: string): void {
    const post = this.state.posts.find((p) => p.id === postId);
    if (!post) {
      console.warn(`⚠️ [WS Sync] Post ${postId} not found for like sync`);
      return;
    }

    // Увеличиваем счетчик лайков (не меняем isLiked, так как это лайк другого пользователя)
    post.likesCount += 1;
    this.trackEngagement(postId);
    this.notify();
    console.log(`❤️ [WS Sync] Post ${postId} liked by user ${userId}, likes: ${post.likesCount}`);
  }

  /**
   * Добавление нового поста от другого пользователя через WebSocket
   */
  incomingNewPost(post: Post): void {
    // Проверяем, не существует ли уже такой пост
    const existingPost = this.state.posts.find((p) => p.id === post.id);
    if (existingPost) {
      console.warn(`⚠️ [WS Sync] Post ${post.id} already exists, skipping`);
      return;
    }

    // Добавляем пост в начало списка
    this.state.posts = [post, ...this.state.posts];
    
    // Обновляем счетчик постов пользователя
    const user = this.state.users[post.userId];
    if (user) {
      user.postsCount += 1;
    } else {
      console.warn(`⚠️ [WS Sync] User ${post.userId} not found for post count update`);
    }

    this.notify();
    console.log(`📝 [WS Sync] New post received: ${post.id} from user ${post.userId}`);
  }

  /**
   * Синхронизация статуса онлайн/оффлайн пользователя
   */
  syncUserStatus(userId: string, isOnline: boolean): void {
    const user = this.state.users[userId];
    if (!user) {
      console.warn(`⚠️ [WS Sync] User ${userId} not found for status update`);
      return;
    }

    user.isOnline = isOnline;
    this.notify();
    console.log(`🟢 [WS Sync] User ${userId} is now ${isOnline ? 'online' : 'offline'}`);
  }

  /**
   * Синхронизация нового комментария к посту
   */
  syncPostComment(postId: string, commentId?: string): void {
    const post = this.state.posts.find((p) => p.id === postId);
    if (!post) {
      console.warn(`⚠️ [WS Sync] Post ${postId} not found for comment sync`);
      return;
    }

    post.commentsCount += 1;
    this.trackEngagement(postId);
    this.notify();
    console.log(`💬 [WS Sync] New comment on post ${postId}, comments: ${post.commentsCount}`);
  }

  /**
   * Синхронизация ретвита поста от другого пользователя
   */
  syncPostRetweet(postId: string, userId: string): void {
    const post = this.state.posts.find((p) => p.id === postId);
    if (!post) {
      console.warn(`⚠️ [WS Sync] Post ${postId} not found for retweet sync`);
      return;
    }

    post.retweetsCount += 1;
    this.trackEngagement(postId);
    this.notify();
    console.log(`🔄 [WS Sync] Post ${postId} retweeted by user ${userId}, retweets: ${post.retweetsCount}`);
  }

  /**
   * 💎 Промпт 8.7: НОВЫЙ МЕТОД (Action): Обновление статуса онлайн/офлайн
   */
  setUserOnlineStatus(userId: string, isOnline: boolean): void {
    const newOnlineUsers = new Set(this.state.onlineUsers);
    if (isOnline) {
      newOnlineUsers.add(userId);
    } else {
      newOnlineUsers.delete(userId);
    }
    this.state.onlineUsers = newOnlineUsers;
    this.notify();
  }

  /**
   * 💎 Промпт 8.8: НОВЫЙ МЕТОД (Action): Добавление поста из WS
   */
  prependPost(post: Post): void {
    // 1. Предотвращаем дублирование (если мы сами создали пост, он уже есть как optimistic)
    if (this.state.posts.find(p => p.id === post.id)) {
      return;
    }

    console.log('📰 [Store] WS: Получен новый пост, добавляем в ленту:', post.id);

    this.state.posts = [post, ...this.state.posts];
    this.notify();
  }

  /**
   * 💎 Промпт 8.9: НОВЫЙ МЕТОД (Action): Добавление уведомления
   */
  addNotification(notification: Notification): void {
    console.log('🔔 [Store] WS: Получено уведомление:', notification.message);

    // 1. Показываем Toast
    toast.success(notification.message, {
      icon: '🚩', // Советский флаг
      duration: 5000,
    });

    // 2. Обновляем state
    this.state.notifications = [notification, ...this.state.notifications];
    this.state.unreadNotificationCount += 1;
    this.notify();
  }

  /**
   * 💎 Промпт 8.10: НОВЫЙ МЕТОД (Action): Добавление комментария из WS
   */
  prependComment(comment: Comment): void {
    // 1. Добавляем, только если мы на странице этого поста
    if (this.state.selectedPost?.id === comment.postId) {
      // 2. Предотвращаем дублирование (если мы сами создали)
      if (this.state.selectedPostComments.find(c => c.id === comment.id)) {
        return;
      }

      console.log('💬 [Store] WS: Получен новый коммент, добавляем в selectedPostComments');
      this.state.selectedPostComments = [comment, ...this.state.selectedPostComments];
      this.notify();
    }
  }

  /**
   * 💎 Промпт 10.8: НОВЫЙ МЕТОД (Action): Выполнение поиска
   */
  async runSearch(query: string, type: 'all' | 'posts' | 'users' = 'all'): Promise<void> {
    if (!query || query.trim().length < 2) {
      // 1. Очищаем, если запрос < 2 символов
      this.state.searchQuery = query;
      this.state.searchResults = { posts: [], users: [] };
      this.state.searchError = null;
      this.notify();
      return;
    }

    console.log(`🔄 [Store] Поиск: ${query} (Тип: ${type})`);
    this.state.isSearching = true;
    this.state.searchError = null;
    this.state.searchQuery = query;
    this.notify();

    try {
      // 2. Вызываем API
      const { api } = await import('./api/client');
      const response = await api.search.query({ q: query, type, page: 1 });

      if (response.success) {
        // 3. Сохраняем в state
        console.log(`✅ [Store] Найдено: ${response.results.users.length} юзеров, ${response.results.posts.length} постов.`);
        this.state.searchResults = response.results;
        this.state.isSearching = false;
        this.notify();
      } else {
        throw new Error(response.message || 'Не удалось выполнить поиск');
      }

    } catch (error: any) {
      console.error('❌ [Store] Ошибка поиска:', error.message);
      this.state.isSearching = false;
      this.state.searchError = error.message;
      this.notify();
    }
  }
}

export const store = new Store();
