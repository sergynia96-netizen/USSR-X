export interface User {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  bio: string;
  coverUrl: string;
  isOnline: boolean;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  createdAt: string;
  verified?: boolean;
  location?: string;
  website?: string;
  // USSR X Extended Profile
  partyRank?: PartyRank;
  partyNumber?: string;
  registrationDate?: string;
  motto?: string;
  points?: number;
  level?: number;
  badges?: string[]; // Array of badge IDs
}

export interface Post {
  id: string;
  userId: string;
  content: string;
  mediaUrls?: string[];
  likesCount: number;
  commentsCount: number;
  retweetsCount: number;
  viewsCount?: number;
  createdAt: string;
  updatedAt: string;
  isLiked?: boolean;
  isRetweeted?: boolean;
  communityId?: string;
  hashtags?: string[];
  linkPreview?: LinkPreview;
}

export interface Comment {
  id: string;
  userId: string;
  postId: string;
  parentCommentId?: string;
  content: string;
  likesCount: number;
  createdAt: string;
  stickerId?: string;
  user?: {
    id: string;
    username: string;
    displayName?: string;
    display_name?: string;
    avatar_url?: string;
    avatar?: string;
  };
}

export interface Notification {
  id?: string;
  type: string;
  message: string;
  userId?: string;
  actor?: User;
  post?: { id: string };
  createdAt?: string;
  isRead?: boolean;
}

export interface Trend {
  id: string;
  tag: string;
  postsCount: number;
  category: string;
  growth?: number; // Percentage growth
}

export interface FeatureFlag {
  key: string;
  enabled: boolean;
  variant?: string;
}

export interface UserSegment {
  id: string;
  name: string;
  criteria: Record<string, any>;
}

export interface Analytics {
  postId: string;
  impressions: number;
  engagement: number;
  clicks: number;
}

// USSR X Extended Types

export interface Community {
  id: string;
  name: string;
  description: string;
  avatar: string;
  cover: string;
  type: 'public' | 'private' | 'closed';
  category: CommunityCategory;
  membersCount: number;
  postsCount: number;
  isJoined: boolean;
  isAdmin: boolean;
  createdAt: Date;
  creatorId: string;
  location?: string;
  website?: string;
  inviteCode?: string; // For private communities
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: BadgeRarity;
  pointsRequired: number;
  category: BadgeCategory;
}

export interface UserBadge {
  badgeId: string;
  earnedAt: string;
}

export interface ScheduledPost {
  id: string;
  userId: string;
  content: string;
  mediaUrls?: string[];
  scheduledFor: string;
  posted: boolean;
  createdAt: string;
}

export interface Hashtag {
  id: string;
  tag: string;
  usageCount: number;
  lastUsed: string;
  trending?: boolean;
}

export interface LinkPreview {
  url: string;
  title: string;
  description: string;
  image?: string;
  domain: string;
}

export interface Sticker {
  id: string;
  name: string;
  packName: StickerPack;
  url: string;
}

// Enums & Constants

export type PartyRank = 
  | 'Рядовой' 
  | 'Активист' 
  | 'Ударник' 
  | 'Комиссар' 
  | 'Секретарь' 
  | 'Генсек';

export type BadgeRarity = 'common' | 'rare' | 'epic' | 'legendary';

export type BadgeCategory = 
  | 'posts' 
  | 'engagement' 
  | 'community' 
  | 'special' 
  | 'veteran';

export type CommunityCategory = 
  | 'Technology' 
  | 'Space' 
  | 'Culture' 
  | 'Sport' 
  | 'Science' 
  | 'Art & Design' 
  | 'Community' 
  | 'Politics';

export type StickerPack = 
  | 'Космос' 
  | 'Пионеры' 
  | 'Строители' 
  | 'Культура' 
  | 'Агитация';

// Music Player Types

export interface Track {
  id: string;
  title: string;
  artist: string;
  album?: string;
  duration: number; // seconds
  coverUrl: string;
  audioUrl: string;
  genre?: string;
  releaseYear?: number;
  playsCount: number;
  sovietClassification?: 'Народная' | 'Военная' | 'Комсомольская' | 'Революционная';
  uploaderId: string;
  createdAt: string;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  coverUrl: string;
  isPublic: boolean;
  userId: string;
  trackIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface RadioStation {
  id: string;
  name: string;
  description: string;
  streamUrl: string;
  logoUrl: string;
  genre: string;
  listenersCount: number;
}

// Video Platform Types

export interface Video {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  videoUrl: string;
  duration: number; // seconds
  viewsCount: number;
  likesCount: number;
  dislikesCount: number;
  category: VideoCategory;
  tags: string[];
  isFeatured: boolean;
  uploaderId: string;
  createdAt: string;
}

export interface Short {
  id: string;
  userId: string;
  videoUrl: string;
  thumbnail: string;
  caption: string;
  hashtags: string[];
  likes: number;
  comments: number;
  shares: number;
  views: number;
  duration: number; // in seconds
  createdAt: string;
  music?: {
    title: string;
    artist: string;
  };
}

export interface VideoComment {
  id: string;
  videoId: string;
  userId: string;
  text: string;
  likesCount: number;
  createdAt: string;
}

export type VideoCategory = 
  | 'Хроника' 
  | 'Документальное' 
  | 'Художественное' 
  | 'Образование' 
  | 'Спорт' 
  | 'Музыка' 
  | 'Развлечения';

// Marketplace Types

export interface MarketplaceCategory {
  id: string;
  name: string;
  icon: string;
  parentId?: string;
  listingsCount: number;
}

export interface MarketplaceListing {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  categoryId: string;
  listingType: 'sale' | 'service' | 'rent';
  condition: 'new' | 'used' | 'refurbished';
  photos: string[];
  videoUrl?: string;
  locationCity: string;
  locationAddress?: string;
  status: 'active' | 'sold' | 'archived';
  isFeatured: boolean;
  viewsCount: number;
  sellerId: string;
  createdAt: string;
  updatedAt: string;
}

export interface MarketplaceMessage {
  id: string;
  listingId: string;
  senderId: string;
  receiverId: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

// Subscription Types

export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  priceMonthly: number;
  priceYearly?: number;
  features: string[];
  maxStorageGB?: number;
  maxPlaylists?: number;
  canUploadVideo: boolean;
  noAds: boolean;
  prioritySupport: boolean;
  isActive: boolean;
}

export interface UserSubscription {
  id: string;
  userId: string;
  planId: string;
  status: 'active' | 'cancelled' | 'expired';
  billingCycle: 'monthly' | 'yearly';
  startedAt: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelledAt?: string;
}

export interface Payment {
  id: string;
  userId: string;
  subscriptionId?: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed';
  paymentMethod: string;
  transactionId?: string;
  createdAt: string;
  completedAt?: string;
}
