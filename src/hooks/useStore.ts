import { useEffect, useState } from 'react';
import { store } from '../lib/store';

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
    addPost: (content: string, mediaUrls?: string[]) => store.addPost(content, mediaUrls),
    toggleLike: (postId: string) => store.toggleLike(postId),
    deletePost: (postId: string) => store.deletePost(postId),
    addComment: (postId: string) => store.addComment(postId),
    retweet: (postId: string) => store.retweet(postId),
    getUser: (id: string) => store.getUser(id),
    getCurrentUser: () => store.getCurrentUser(),
    isFeatureEnabled: (key: string) => store.isFeatureEnabled(key),
    trackImpression: (postId: string) => store.trackImpression(postId),
    trackEngagement: (postId: string) => store.trackEngagement(postId),
    getAnalytics: (postId: string) => store.getAnalytics(postId),
    toggleNeonMode: () => store.toggleNeonMode(),
    getNeonMode: () => store.getNeonMode(),
  };
}
