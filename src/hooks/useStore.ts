import { useEffect, useState } from 'react';
import { store } from '../lib/store';
import { Post, User } from '../types';

export function useStore() {
  const [state, setState] = useState(store.getState());

  useEffect(() => {
    const unsubscribe = store.subscribe(() => {
      setState(store.getState());
    });

    return unsubscribe;
  }, []);

  return {
    posts: state.posts,
    users: state.users,
    currentUserId: state.currentUserId,
    featureFlags: state.featureFlags,
    neonMode: state.neonMode,
    isLoadingPosts: state.isLoadingPosts,
    postsError: state.postsError,
    pagination: state.pagination, // 💎 Промпт 2.1: Добавлено поле пагинации
    // 💎 Промпт 4.5: Добавлены поля профиля
    currentProfile: state.currentProfile,
    currentProfilePosts: state.currentProfilePosts,
    isLoadingProfile: state.isLoadingProfile,
    // 💎 Промпт 5.5: Добавлены поля страницы поста
    selectedPost: state.selectedPost,
    selectedPostComments: state.selectedPostComments,
    isLoadingSelectedPost: state.isLoadingSelectedPost,
    addPost: async (content: string, mediaUrls?: string[]) => await store.addPost(content, mediaUrls),
    loadPosts: async (page?: number) => await store.loadPosts(page), // 💎 Промпт 2.3: Обновлена сигнатура
    loadMorePosts: async () => await store.loadMorePosts(), // 💎 Промпт 2.9: Новый метод
    loadProfile: async (username: string) => await store.loadProfile(username), // 💎 Промпт 4.7: Новый метод
    toggleFollow: async (username: string) => await store.toggleFollow(username), // 💎 Промпт 4.10: Новый метод
    loadSinglePost: async (postId: string) => await store.loadSinglePost(postId), // 💎 Промпт 5.7: Новый метод
    addComment: async (postId: string, content: string) => await store.addComment(postId, content), // 💎 Промпт 6.7: Обновлен метод
    toggleLike: async (postId: string) => await store.toggleLike(postId), // 💎 Промпт 7.8
    toggleRetweet: async (postId: string) => await store.toggleRetweet(postId), // 💎 Промпт 7.9
    deletePost: (postId: string) => store.deletePost(postId),
    getUser: (id: string) => store.getUser(id),
    getCurrentUser: () => store.getCurrentUser(),
    setCurrentUser: (user: User) => store.setCurrentUser(user),
    setCurrentUserId: (userId: string) => store.setCurrentUserId(userId),
    isFeatureEnabled: (key: string) => store.isFeatureEnabled(key),
    trackImpression: (postId: string) => store.trackImpression(postId),
    trackEngagement: (postId: string) => store.trackEngagement(postId),
    getAnalytics: (postId: string) => store.getAnalytics(postId),
    toggleNeonMode: () => store.toggleNeonMode(),
    getNeonMode: () => store.getNeonMode(),
    // WebSocket sync methods - для внешних обновлений через WebSocket
    syncPostLike: (postId: string, userId: string) => store.syncPostLike(postId, userId),
    incomingNewPost: (post: Post) => store.incomingNewPost(post),
    syncUserStatus: (userId: string, isOnline: boolean) => store.syncUserStatus(userId, isOnline),
    syncPostComment: (postId: string, commentId?: string) => store.syncPostComment(postId, commentId),
    syncPostRetweet: (postId: string, userId: string) => store.syncPostRetweet(postId, userId),
    // 💎 Промпт 10.7, 10.8: Поля и методы поиска
    searchQuery: state.searchQuery,
    searchResults: state.searchResults,
    isSearching: state.isSearching,
    searchError: state.searchError,
    runSearch: async (query: string, type?: 'all' | 'posts' | 'users') => await store.runSearch(query, type),
  };
}
