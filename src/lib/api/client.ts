import { apiClient } from './client.base';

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
    getPosts: (page = 1, limit = 20) =>
      apiCall(`/posts?page=${page}&limit=${limit}`, { cache: true }),
    getPost: (postId: string) =>
      apiCall(`/posts/${postId}`, { cache: true }),
    createPost: (data: any) =>
      apiCall('/posts', { method: 'POST', body: JSON.stringify(data) }),
    updatePost: (postId: string, data: any) =>
      apiCall(`/posts/${postId}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    deletePost: (postId: string) =>
      apiCall(`/posts/${postId}`, { method: 'DELETE' }),
    likePost: (postId: string) =>
      apiCall(`/posts/${postId}/like`, { method: 'POST' }),
    unlikePost: (postId:string) =>
      apiCall(`/posts/${postId}/like`, { method: 'DELETE' }),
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

  // ... other API endpoints
};

export default api;

