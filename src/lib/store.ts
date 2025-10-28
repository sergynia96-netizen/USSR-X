import { Post, User, FeatureFlag } from '../types';
import { mockPosts, mockUsers } from './mockData';

type Listener = () => void;

interface StoreState {
  posts: Post[];
  users: Record<string, User>;
  currentUserId: string;
  featureFlags: Record<string, FeatureFlag>;
  analytics: Record<string, { impressions: number; engagement: number }>;
  neonMode: boolean;
}

class Store {
  private state: StoreState;
  private listeners: Listener[] = [];

  constructor() {
    this.state = {
      posts: [...mockPosts],
      users: mockUsers.reduce((acc, user) => {
        acc[user.id] = user;
        return acc;
      }, {} as Record<string, User>),
      currentUserId: '1',
      featureFlags: {
        realTimeNotifications: { key: 'realTimeNotifications', enabled: true },
        darkMode: { key: 'darkMode', enabled: true },
        analytics: { key: 'analytics', enabled: true },
        infiniteScroll: { key: 'infiniteScroll', enabled: true },
      },
      analytics: {},
      neonMode: false,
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

  addPost(content: string, mediaUrls?: string[]): void {
    const newPost: Post = {
      id: Date.now().toString(),
      userId: this.state.currentUserId,
      content,
      mediaUrls,
      likesCount: 0,
      commentsCount: 0,
      retweetsCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isLiked: false,
    };

    this.state.posts = [newPost, ...this.state.posts];
    const user = this.state.users[this.state.currentUserId];
    if (user) {
      user.postsCount += 1;
    }
    this.notify();
  }

  toggleLike(postId: string): void {
    const post = this.state.posts.find((p) => p.id === postId);
    if (post) {
      post.isLiked = !post.isLiked;
      post.likesCount += post.isLiked ? 1 : -1;
      
      // Track analytics
      this.trackEngagement(postId);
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
    const post = this.state.posts.find((p) => p.id === postId);
    if (post) {
      post.commentsCount += 1;
      this.trackEngagement(postId);
      this.notify();
    }
  }

  retweet(postId: string): void {
    const post = this.state.posts.find((p) => p.id === postId);
    if (post) {
      post.isRetweeted = !post.isRetweeted;
      post.retweetsCount += post.isRetweeted ? 1 : -1;
      this.trackEngagement(postId);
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
}

export const store = new Store();
