export interface Community {
  id: string;
  name: string;
  slug: string;
  description?: string;
  avatarUrl?: string;
  coverUrl?: string;
  communityType: 'public' | 'private' | 'closed';
  communityCategory: string;
  creatorId: string;
  membersCount: number;
  postsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCommunityInput {
  name: string;
  slug: string;
  description?: string;
  communityType?: 'public' | 'private' | 'closed';
  communityCategory?: string;
}

export interface UpdateCommunityInput {
  name?: string;
  slug?: string;
  description?: string;
  avatarUrl?: string;
  coverUrl?: string;
  communityType?: 'public' | 'private' | 'closed';
  communityCategory?: string;
}

export interface CommunityListParams {
  limit?: number;
  offset?: number;
  category?: string;
  type?: 'public' | 'private' | 'closed';
}

