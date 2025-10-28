import React, { useState } from 'react';
import { Search, Plus, Users, TrendingUp, Settings, Globe, Lock, Image as ImageIcon, Calendar, MapPin, ExternalLink, Rocket } from 'lucide-react';
import { User, Post } from '../types';
import { PostCard } from '../components/PostCard';

interface Community {
  id: string;
  name: string;
  description: string;
  avatar: string;
  cover: string;
  type: 'public' | 'private' | 'closed';
  category: string;
  membersCount: number;
  postsCount: number;
  isJoined: boolean;
  isAdmin: boolean;
  createdAt: Date;
  location?: string;
  website?: string;
}

export function Communities({ currentUser, users }: { currentUser: User; users: User[] }) {
  const [view, setView] = useState<'discover' | 'my' | 'detail'>('discover');
  const [selectedCommunity, setSelectedCommunity] = useState<Community | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [communities] = useState<Community[]>(generateMockCommunities());

  const myCommunities = communities.filter(c => c.isJoined);
  const discoverCommunities = communities.filter(c => !c.isJoined);

  const filteredCommunities = (view === 'my' ? myCommunities : discoverCommunities)
    .filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()));

  const handleCommunityClick = (community: Community) => {
    setSelectedCommunity(community);
    setView('detail');
  };

  const handleBack = () => {
    setSelectedCommunity(null);
    setView('discover');
  };

  if (view === 'detail' && selectedCommunity) {
    return (
      <CommunityDetail
        community={selectedCommunity}
        currentUser={currentUser}
        users={users}
        onBack={handleBack}
      />
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header - Mobile Only */}
      <div className="sticky top-0 z-10 backdrop-blur-xl bg-black/80 border-b border-gray-800 sm:hidden">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between mb-4">
            <h1 className="font-bold text-2xl">Communities</h1>
            <button className="btn-primary flex items-center gap-2 text-sm">
              <Plus size={18} />
              Create
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 mb-4">
            <button
              onClick={() => setView('discover')}
              className={`pb-2 font-semibold transition-colors ${
                view === 'discover'
                  ? 'text-white border-b-2 border-red-600'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              Discover
            </button>
            <button
              onClick={() => setView('my')}
              className={`pb-2 font-semibold transition-colors ${
                view === 'my'
                  ? 'text-white border-b-2 border-red-600'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              My Communities
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={18} />
            <input
              type="text"
              placeholder="Search communities..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-900 rounded-full pl-10 pr-4 py-2 text-sm outline-none focus:ring-2 focus:ring-red-600/50"
            />
          </div>
        </div>
      </div>

      {/* Communities Grid */}
      <div className="px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCommunities.map(community => (
            <CommunityCard
              key={community.id}
              community={community}
              onClick={() => handleCommunityClick(community)}
            />
          ))}
        </div>

        {filteredCommunities.length === 0 && (
          <div className="text-center py-12">
            <div className="w-24 h-24 mx-auto mb-4 bg-gray-900 rounded-full flex items-center justify-center">
              <Users size={40} className="text-gray-600" />
            </div>
            <h3 className="font-bold text-xl mb-2">No communities found</h3>
            <p className="text-gray-500">Try a different search or create your own!</p>
          </div>
        )}
      </div>
    </div>
  );
}

function CommunityCard({ community, onClick }: { community: Community; onClick: () => void }) {
  const [isJoined, setIsJoined] = useState(community.isJoined);

  return (
    <div
      onClick={onClick}
      className="bg-gray-900 rounded-2xl overflow-hidden border border-gray-800 hover:border-gray-700 transition-all cursor-pointer"
    >
      {/* Cover Image */}
      <div className="relative h-32 bg-gradient-to-br from-red-900/50 to-gray-900">
        <img
          src={community.cover}
          alt={community.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-2 right-2">
          {community.type === 'public' ? (
            <div className="bg-black/60 backdrop-blur-sm rounded-full px-3 py-1 flex items-center gap-1">
              <Globe size={14} />
              <span className="text-xs">Public</span>
            </div>
          ) : (
            <div className="bg-black/60 backdrop-blur-sm rounded-full px-3 py-1 flex items-center gap-1">
              <Lock size={14} />
              <span className="text-xs">Private</span>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start gap-3 mb-3">
          <img
            src={community.avatar}
            alt={community.name}
            className="w-14 h-14 rounded-xl object-cover border-2 border-gray-800"
          />
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-lg truncate">{community.name}</h3>
            <p className="text-sm text-gray-500">{community.category}</p>
          </div>
        </div>

        <p className="text-sm text-gray-400 mb-3 line-clamp-2">
          {community.description}
        </p>

        <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
          <div className="flex items-center gap-1">
            <Users size={14} />
            <span>{formatNumber(community.membersCount)} members</span>
          </div>
          <div className="flex items-center gap-1">
            <TrendingUp size={14} />
            <span>{formatNumber(community.postsCount)} posts</span>
          </div>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsJoined(!isJoined);
          }}
          className={`w-full py-2 rounded-full font-semibold text-sm transition-colors ${
            isJoined
              ? 'bg-gray-800 text-white hover:bg-gray-700'
              : 'bg-red-600 text-white hover:bg-red-700'
          }`}
        >
          {isJoined ? 'Joined' : 'Join'}
        </button>
      </div>
    </div>
  );
}

function CommunityDetail({ community, currentUser, users, onBack }: {
  community: Community;
  currentUser: User;
  users: User[];
  onBack: () => void;
}) {
  const [activeTab, setActiveTab] = useState<'posts' | 'members' | 'about'>('posts');
  const [posts] = useState<Post[]>(generateMockPosts());

  return (
    <div className="min-h-screen pb-20">
      {/* Cover */}
      <div className="relative h-64 bg-gradient-to-br from-red-900/50 to-gray-900">
        <img
          src={community.cover}
          alt={community.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>

        {/* Back Button */}
        <button
          onClick={onBack}
          className="absolute top-4 left-4 p-2 bg-black/60 backdrop-blur-sm rounded-full hover:bg-black/80 transition-colors"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
          </svg>
        </button>
      </div>

      {/* Community Info */}
      <div className="px-4 -mt-16 relative z-10">
        <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 mb-4">
          <div className="flex items-start gap-4 mb-4">
            <img
              src={community.avatar}
              alt={community.name}
              className="w-20 h-20 rounded-2xl object-cover border-4 border-gray-900"
            />
            <div className="flex-1">
              <h1 className="font-bold text-2xl mb-1">{community.name}</h1>
              <p className="text-gray-500 mb-2">{community.category}</p>
              <div className="flex items-center gap-4 text-sm text-gray-400">
                <span>{formatNumber(community.membersCount)} members</span>
                <span>·</span>
                <span>{formatNumber(community.postsCount)} posts</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="btn-primary px-6">
                {community.isJoined ? 'Joined' : 'Join'}
              </button>
              {community.isAdmin && (
                <button className="p-3 bg-gray-800 hover:bg-gray-700 rounded-full transition-colors">
                  <Settings size={20} />
                </button>
              )}
            </div>
          </div>

          <p className="text-gray-300 mb-4">{community.description}</p>

          {/* Community Stats */}
          <div className="flex gap-4 text-sm">
            {community.location && (
              <div className="flex items-center gap-1 text-gray-400">
                <MapPin size={16} />
                <span>{community.location}</span>
              </div>
            )}
            {community.website && (
              <a
                href={community.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-red-500 hover:text-red-400"
              >
                <ExternalLink size={16} />
                <span>Website</span>
              </a>
            )}
            <div className="flex items-center gap-1 text-gray-400">
              <Calendar size={16} />
              <span>Created {community.createdAt.toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 mb-4">
          <div className="flex border-b border-gray-800">
            <button
              onClick={() => setActiveTab('posts')}
              className={`flex-1 py-3 font-semibold transition-colors ${
                activeTab === 'posts'
                  ? 'text-white border-b-2 border-red-600'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              Posts
            </button>
            <button
              onClick={() => setActiveTab('members')}
              className={`flex-1 py-3 font-semibold transition-colors ${
                activeTab === 'members'
                  ? 'text-white border-b-2 border-red-600'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              Members
            </button>
            <button
              onClick={() => setActiveTab('about')}
              className={`flex-1 py-3 font-semibold transition-colors ${
                activeTab === 'about'
                  ? 'text-white border-b-2 border-red-600'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              About
            </button>
          </div>
        </div>

        {/* Content */}
        {activeTab === 'posts' && (
          <div className="space-y-4">
            {/* Create Post in Community */}
            <div className="bg-gray-900 rounded-2xl p-4 border border-gray-800">
              <div className="flex gap-3">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.displayName}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <input
                  type="text"
                  placeholder={`Share something in ${community.name}...`}
                  className="flex-1 bg-gray-800 rounded-full px-4 py-2 outline-none"
                />
                <button className="p-2 hover:bg-gray-800 rounded-full transition-colors">
                  <ImageIcon size={20} className="text-gray-500" />
                </button>
              </div>
            </div>

            {/* Posts */}
            {posts.map(post => (
              <div key={post.id} className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
                <PostCard
                  post={post}
                  user={users.find(u => u.id === post.userId)!}
                  currentUserId={currentUser.id}
                  onLike={() => {}}
                  onComment={() => {}}
                  onRetweet={() => {}}
                  onImpression={() => {}}
                />
              </div>
            ))}
          </div>
        )}

        {activeTab === 'members' && (
          <div className="bg-gray-900 rounded-2xl p-4 border border-gray-800">
            <div className="space-y-3">
              {users.slice(0, 10).map(user => (
                <div key={user.id} className="flex items-center gap-3 p-3 hover:bg-gray-800 rounded-xl transition-colors">
                  <img
                    src={user.avatar}
                    alt={user.displayName}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div className="flex-1">
                    <h4 className="font-bold">{user.displayName}</h4>
                    <p className="text-sm text-gray-500">{user.username}</p>
                  </div>
                  <button className="btn-primary text-sm px-4 py-1.5 min-h-0">
                    Follow
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'about' && (
          <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
            <h3 className="font-bold text-xl mb-4">About {community.name}</h3>
            <div className="space-y-4 text-gray-300">
              <p>{community.description}</p>
              
              <div className="pt-4 border-t border-gray-800">
                <h4 className="font-bold mb-3">Community Info</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Type</span>
                    <span className="capitalize">{community.type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Category</span>
                    <span>{community.category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Created</span>
                    <span>{community.createdAt.toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function formatNumber(num: number): string {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}

function generateMockCommunities(): Community[] {
  return [
    {
      id: '1',
      name: 'USSR X Developers',
      description: 'Community for USSR X platform developers. Share code, discuss features, and collaborate on projects.',
      avatar: 'https://i.pravatar.cc/150?img=50',
      cover: 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=800&h=300&fit=crop',
      type: 'public',
      category: 'Technology',
      membersCount: 15420,
      postsCount: 3421,
      isJoined: true,
      isAdmin: true,
      createdAt: new Date('2024-01-15'),
      location: 'Moscow, Russia',
      website: 'https://ussrx.dev',
    },
    {
      id: '2',
      name: 'Soviet Aesthetics',
      description: 'Appreciate and discuss Soviet-era design, architecture, and art. Neon, brutalism, and revolution!',
      avatar: 'https://i.pravatar.cc/150?img=51',
      cover: 'https://images.unsplash.com/photo-1513828583688-c52646db42da?w=800&h=300&fit=crop',
      type: 'public',
      category: 'Art & Design',
      membersCount: 8900,
      postsCount: 12567,
      isJoined: true,
      isAdmin: false,
      createdAt: new Date('2024-02-01'),
    },
    {
      id: '3',
      name: 'Comrades United',
      description: 'Private community for verified USSR X members. Exclusive discussions and events.',
      avatar: 'https://i.pravatar.cc/150?img=52',
      cover: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&h=300&fit=crop',
      type: 'private',
      category: 'Community',
      membersCount: 2340,
      postsCount: 8901,
      isJoined: false,
      isAdmin: false,
      createdAt: new Date('2024-03-10'),
    },
  ];
}

function generateMockPosts(): Post[] {
  return [
    {
      id: '1',
      userId: '2',
      content: 'Excited to announce our new feature! What do you think, comrades?',
      createdAt: new Date(Date.now() - 1000 * 60 * 30),
      likesCount: 142,
      commentsCount: 23,
      retweetsCount: 15,
      viewsCount: 1520,
      mediaUrls: [],
    },
    {
      id: '2',
      userId: '3',
      content: 'Check out this amazing Soviet-era poster I found!',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
      likesCount: 89,
      commentsCount: 12,
      retweetsCount: 8,
      viewsCount: 890,
      mediaUrls: ['https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=600&h=600&fit=crop'],
    },
  ];
}
