import { apiClient } from './auth-client';
import { Post, Comment, User } from '../types';
import { PaginationState } from '../lib/store';

// Universal API client with:
// ✅ Automatic caching (60s TTL)
// ✅ Automatic retries (3x with exponential backoff)
// ✅ Request deduplication
// ✅ Error handling & recovery
// ✅ Optimistic updates

export async function apiCall<T>(
  endpoint: string,
  options: RequestInit & { cache?: boolean; cacheDuration?: number; retry?: number } = {}
): Promise<T> {
  const {
    cache = false,
    cacheDuration = 60000,
    retry = 3,
    ...fetchOptions
  } = options;

  return apiClient.request<T>(endpoint, {
    ...fetchOptions,
    cache,
    cacheDuration,
    retry,
  });
}

// Specific API calls
export const api = {
  auth: {
    login: (email: string, password: string) =>
      apiCall('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    register: (data: any) =>
      apiCall('/auth/register', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    logout: () => apiCall('/auth/logout', { method: 'POST' }),
  },

  posts: {
    // 💎 Промпт 2.2: Типизированный метод для получения ленты
    getFeed: async (params: { page: number; limit: number }): Promise<{
      success: boolean;
      posts: Post[];
      pagination: PaginationState;
      message?: string;
    }> => {
      console.log(`🚀 [API Client] Запрос GET /api/posts (page: ${params.page})`);
      try {
        // Ожидаемый endpoint: GET /api/posts?page=1&limit=20
        const response = await apiClient.get<{
          success: boolean;
          posts?: Post[];
          data?: Post[];
          pagination?: PaginationState;
          message?: string;
        }>(`/api/posts?page=${params.page}&limit=${params.limit}`);

        // Адаптируем response под структуру с пагинацией
        let posts: Post[] = [];
        if (response.success) {
          posts = response.posts || response.data || [];
        } else if (Array.isArray(response)) {
          posts = response;
        } else if (response.posts) {
          posts = response.posts;
        } else if (response.data) {
          posts = response.data;
        }

        // Вычисляем пагинацию, адаптируя формат backend под наш интерфейс
        let pagination: PaginationState;
        if (response.pagination) {
          // Backend возвращает: { page, limit, hasMore }
          // Нам нужно: { currentPage, pageSize, totalItems, totalPages, hasNextPage }
          pagination = {
            currentPage: response.pagination.page || params.page,
            pageSize: response.pagination.limit || params.limit,
            totalItems: response.pagination.totalItems || (posts.length * params.page),
            totalPages: response.pagination.totalPages || Math.ceil((posts.length * params.page) / params.limit),
            hasNextPage: response.pagination.hasMore !== undefined ? response.pagination.hasMore : (posts.length === params.limit),
          };
        } else {
          // Fallback: вычисляем пагинацию вручную
          pagination = {
            currentPage: params.page,
            pageSize: params.limit,
            totalItems: posts.length * params.page,
            totalPages: Math.ceil((posts.length * params.page) / params.limit),
            hasNextPage: posts.length === params.limit, // Если получили полную страницу, возможно есть еще
          };
        }

        return {
          success: true,
          posts,
          pagination,
        };
      } catch (error: any) {
        console.error('❌ [API Client] Ошибка GET /api/posts:', error);
        throw new Error(error.message || 'Не удалось загрузить ленту');
      }
    },
    getPosts: (page = 1, limit = 20) =>
      apiCall(`/posts?page=${page}&limit=${limit}`, { cache: true }),
    getPost: (postId: string) =>
      apiCall(`/posts/${postId}`, { cache: true }),
    // 💎 Промпт 3.5: Типизированный метод для создания поста
    create: async (data: { content: string; mediaUrls?: string[] }): Promise<{
      success: boolean;
      post: Post;
      message?: string;
    }> => {
      console.log('🚀 [API Client] Запрос POST /api/posts');
      try {
        // Ожидаемый endpoint: POST /api/posts
        const response = await apiClient.post<{
          success: boolean;
          post: Post;
          message?: string;
        }>('/api/posts', data);
        
        // ‼️ Бэкенд (Промпт 3.2) возвращает:
        // { success: true, post: {...} }
        return response; 

      } catch (error: any) {
        console.error('❌ [API Client] Ошибка POST /api/posts:', error);
        // Используй твой парсер ошибок
        throw new Error(error.response?.data?.message || error.message);
      }
    },
    // 💎 Промпт 5.6: НОВЫЙ МЕТОД (для получения одного поста)
    getById: async (postId: string): Promise<{
      success: boolean;
      post: Post;
      message?: string;
    }> => {
      try {
        const response = await apiClient.get<{
          success: boolean;
          post: Post;
          message?: string;
        }>(`/api/posts/${postId}`);
        return response;
      } catch (error: any) {
        console.error('❌ [API Client] Ошибка GET /api/posts/:id:', error);
        throw new Error(error.response?.data?.message || error.message);
      }
    },
    // 💎 Промпт 5.6: НОВЫЙ МЕТОД (для получения комментариев)
    getComments: async (postId: string, page: number = 1): Promise<{
      success: boolean;
      comments: Comment[];
      pagination: PaginationState;
      message?: string;
    }> => {
      try {
        const response = await apiClient.get<{
          success: boolean;
          comments: Comment[];
          pagination: PaginationState;
          message?: string;
        }>(`/api/posts/${postId}/comments`, {
          params: { page, limit: 50 }
        });
        return response;
      } catch (error: any) {
        console.error('❌ [API Client] Ошибка GET /api/posts/:id/comments:', error);
        throw new Error(error.response?.data?.message || error.message);
      }
    },
    // 💎 Промпт 6.5: НОВЫЙ МЕТОД (для создания комментария)
    addComment: async (postId: string, data: { content: string }): Promise<{
      success: boolean;
      comment: Comment;
      message?: string;
    }> => {
      console.log(`🚀 [API Client] Запрос POST /api/posts/${postId}/comments`);
      try {
        const response = await apiClient.post<{
          success: boolean;
          comment: Comment;
          message?: string;
        }>(`/api/posts/${postId}/comments`, data);
        return response;
      } catch (error: any) {
        console.error('❌ [API Client] Ошибка POST /comments:', error);
        throw new Error(error.response?.data?.message || error.message);
      }
    },
    // 💎 Промпт 7.7: НОВЫЕ МЕТОДЫ (для лайков)
    like: async (postId: string): Promise<{success: boolean}> => {
      try {
        const response = await apiClient.post(`/api/posts/${postId}/like`);
        return response.data;
      } catch (error: any) {
        throw new Error(error.response?.data?.message || error.message);
      }
    },
    unlike: async (postId: string): Promise<{success: boolean}> => {
      try {
        const response = await apiClient.delete(`/api/posts/${postId}/like`);
        return response.data;
      } catch (error: any) {
        throw new Error(error.response?.data?.message || error.message);
      }
    },
    // 💎 Промпт 7.7: НОВЫЕ МЕТОДЫ (для репостов)
    repost: async (postId: string): Promise<{success: boolean}> => {
      try {
        const response = await apiClient.post(`/api/posts/${postId}/repost`);
        return response.data;
      } catch (error: any) {
        throw new Error(error.response?.data?.message || error.message);
      }
    },
    unrepost: async (postId: string): Promise<{success: boolean}> => {
      try {
        const response = await apiClient.delete(`/api/posts/${postId}/repost`);
        return response.data;
      } catch (error: any) {
        throw new Error(error.response?.data?.message || error.message);
      }
    },
    // 💎 Промпт 4.3: НОВЫЙ МЕТОД (для получения постов пользователя)
    getByUsername: async (username: string, page: number = 1): Promise<{
      success: boolean;
      posts: Post[];
      pagination: PaginationState;
      message?: string;
    }> => {
      try {
        const response = await apiClient.get<{
          success: boolean;
          posts?: Post[];
          pagination?: PaginationState;
          message?: string;
        }>(`/api/posts/user/${username}`, {
          params: { page, limit: 20 }
        });

        let posts: Post[] = [];
        if (response.success) {
          posts = response.posts || [];
        }

        let pagination: PaginationState;
        if (response.pagination) {
          pagination = {
            currentPage: response.pagination.currentPage || page,
            pageSize: response.pagination.pageSize || 20,
            totalItems: response.pagination.totalItems || 0,
            totalPages: response.pagination.totalPages || 1,
            hasNextPage: response.pagination.hasNextPage !== undefined ? response.pagination.hasNextPage : (posts.length === 20),
          };
        } else {
          pagination = {
            currentPage: page,
            pageSize: 20,
            totalItems: posts.length,
            totalPages: 1,
            hasNextPage: posts.length === 20,
          };
        }

        return { success: true, posts, pagination };
      } catch (error: any) {
        console.error('❌ [API Client] Ошибка GET /api/posts/user/:username:', error);
        throw new Error(error.response?.data?.message || error.message);
      }
    },
    updatePost: (postId: string, data: any) =>
      apiCall(`/posts/${postId}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    deletePost: (postId: string) =>
      apiCall(`/posts/${postId}`, { method: 'DELETE' }),
  },

  users: {
    getUser: (userId: string) =>
      apiCall(`/users/${userId}`, { cache: true, cacheDuration: 300000 }),
    getUserByUsername: (username: string) =>
      apiCall(`/users/username/${username}`, {
        cache: true,
        cacheDuration: 300000,
      }),
    updateProfile: (data: any) =>
      apiCall('/users/me', { method: 'PUT', body: JSON.stringify(data) }),
    followUser: (userId: string) =>
      apiCall(`/users/${userId}/follow`, { method: 'POST' }),
    unfollowUser: (userId: string) =>
      apiCall(`/users/${userId}/follow`, { method: 'DELETE' }),
  },

  // 💎 Промпт 4.6: НОВЫЙ ОБЪЕКТ API для профилей
  profiles: {
    // 💎 Промпт 4.6: НОВЫЙ МЕТОД (для Промпта 4.1)
    get: async (username: string): Promise<{
      success: boolean;
      profile: User;
      message?: string;
    }> => {
      try {
        const response = await apiClient.get<{
          success: boolean;
          profile: User;
          message?: string;
        }>(`/api/profiles/${username}`);
        return response;
      } catch (error: any) {
        console.error('❌ [API Client] Ошибка GET /api/profiles/:username:', error);
        throw new Error(error.response?.data?.message || error.message);
      }
    },
    // 💎 Промпт 4.10: Методы для подписки/отписки
    follow: async (username: string): Promise<{
      success: boolean;
      message?: string;
    }> => {
      try {
        const response = await apiClient.post<{
          success: boolean;
          message?: string;
        }>(`/api/profiles/${username}/follow`);
        return response;
      } catch (error: any) {
        console.error('❌ [API Client] Ошибка POST /api/profiles/:username/follow:', error);
        throw new Error(error.response?.data?.message || error.message);
      }
    },
    unfollow: async (username: string): Promise<{
      success: boolean;
      message?: string;
    }> => {
      try {
        const response = await apiClient.delete<{
          success: boolean;
          message?: string;
        }>(`/api/profiles/${username}/follow`);
        return response;
      } catch (error: any) {
        console.error('❌ [API Client] Ошибка DELETE /api/profiles/:username/follow:', error);
        throw new Error(error.response?.data?.message || error.message);
      }
    },
  },

  messages: {
    getConversations: () => apiCall('/messages/conversations', { cache: true }),
    getMessages: (conversationId: string) =>
      apiCall(`/messages/${conversationId}`, { cache: true }),
    sendMessage: (data: any) =>
      apiCall('/messages', { method: 'POST', body: JSON.stringify(data) }),
  },

  notifications: {
    getNotifications: () =>
      apiCall('/notifications', { cache: true, cacheDuration: 30000 }),
    markAsRead: (notificationId: string) =>
      apiCall(`/notifications/${notificationId}/read`, { method: 'POST' }),
  },

  // 💎 Промпт 9.6: НОВЫЙ ОБЪЕКТ API для медиа
  media: {
    // 💎 Тип ответа
    upload: async (file: File): Promise<{ success: boolean; url: string; message?: string }> => {
      // 1. Создаем FormData
      const formData = new FormData();
      formData.append('media', file); // 👈 'media' (как в Multer, Промпт 9.4)

      console.log(`🚀 [API Client] Запрос POST /api/media/upload...`);
      try {
        // 2. Отправляем POST с 'multipart/form-data'
        const response = await apiClient.post('/media/upload', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        return response.data;
      } catch (error: any) {
        console.error('❌ [API Client] Ошибка POST /media/upload:', error);
        throw new Error(error.response?.data?.message || 'Ошибка загрузки файла');
      }
    },

    // 💎 Промпт 9.9: Загрузка аватара
    uploadAvatar: async (file: File): Promise<{ success: boolean; url: string; message?: string }> => {
      const formData = new FormData();
      formData.append('avatar', file);

      console.log(`🚀 [API Client] Запрос POST /api/media/avatar...`);
      try {
        const response = await apiClient.post('/media/avatar', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        return response.data;
      } catch (error: any) {
        console.error('❌ [API Client] Ошибка POST /media/avatar:', error);
        throw new Error(error.response?.data?.message || 'Ошибка загрузки аватара');
      }
    },
  },

  // 💎 Промпт 10.6: НОВЫЙ ОБЪЕКТ API для поиска
  search: {
    // 💎 Тип ответа
    query: async (params: { q: string; type: 'all' | 'posts' | 'users'; page?: number }): Promise<{
      success: boolean;
      results: {
        posts: Post[];
        users: User[];
      };
      message?: string;
    }> => {
      console.log(`🚀 [API Client] Запрос GET /api/search (q: ${params.q})`);
      try {
        const response = await apiClient.get('/search', { params });
        return response.data;
      } catch (error: any) {
        console.error('❌ [API Client] Ошибка GET /search:', error);
        throw new Error(error.response?.data?.message || 'Ошибка поиска');
      }
    },
  },
};

export default api;

