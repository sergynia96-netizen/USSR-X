import React, { useState } from 'react';
import { Search, TrendingUp, Users, Zap, Globe, Hash, Sparkles, Film, Flame } from 'lucide-react';
import { User, Post } from '../types';
import { PostCard } from '../components/PostCard';
import { SearchBar } from '../components/SearchBar';

interface Trend {
  id: string;
  tag: string;
  category: string;
  postsCount: number;
  trendingScore: number;
}

export function Explore({ users, posts, currentUserId }: {
  users: User[];
  posts: Post[];
  currentUserId: string;
}) {
  const [activeTab, setActiveTab] = useState<'trending' | 'news' | 'sports' | 'entertainment'>('trending');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFilter, setSearchFilter] = useState<'all' | 'users' | 'posts' | 'hashtags' | 'videos' | 'music' | 'marketplace'>('all');
  const [searchResults, setSearchResults] = useState<Post[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const trends: Trend[] = [
    { id: '1', tag: '#USSRX', category: 'Technology', postsCount: 45200, trendingScore: 98 },
    { id: '2', tag: '#Revolution2024', category: 'Politics', postsCount: 32100, trendingScore: 95 },
    { id: '3', tag: '#SovietAesthetics', category: 'Art & Design', postsCount: 28900, trendingScore: 92 },
    { id: '4', tag: '#Comrades', category: 'Community', postsCount: 19800, trendingScore: 88 },
    { id: '5', tag: '#NeonDreams', category: 'Technology', postsCount: 15600, trendingScore: 85 },
  ];

  const trendingPosts = [...posts].sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0)).slice(0, 10);

  const handleSearch = (query: string, filter: typeof searchFilter) => {
    setSearchQuery(query);
    setSearchFilter(filter);
    setIsSearching(true);

    // Simple search implementation - filter posts by content
    const results = posts.filter(post => 
      post.content.toLowerCase().includes(query.toLowerCase())
    );
    setSearchResults(results);
  };

  const displayPosts = isSearching && searchQuery ? searchResults : trendingPosts;

  return (
    <div className="min-h-screen">
      {/* Header with Enhanced Search */}
      <div className="sticky top-0 z-10 backdrop-blur-xl bg-black/80 border-b border-gray-800">
        <div className="px-4 py-3">
          {/* Enhanced Search Bar */}
          <div className="mb-4">
            <SearchBar onSearch={handleSearch} users={users} posts={posts} />
          </div>

          {/* Category Tabs */}
          <div className="flex gap-2 overflow-x-auto custom-scrollbar pb-2">
            <TabButton
              icon={<Flame size={18} />}
              label="Trending"
              active={activeTab === 'trending'}
              onClick={() => {
                setActiveTab('trending');
                setIsSearching(false);
              }}
            />
            <TabButton
              icon={<Globe size={18} />}
              label="News"
              active={activeTab === 'news'}
              onClick={() => setActiveTab('news')}
            />
            <TabButton
              icon={<Zap size={18} />}
              label="Sports"
              active={activeTab === 'sports'}
              onClick={() => setActiveTab('sports')}
            />
            <TabButton
              icon={<Film size={18} />}
              label="Entertainment"
              active={activeTab === 'entertainment'}
              onClick={() => setActiveTab('entertainment')}
            />
          </div>
        </div>
      </div>

      {/* Trending Topics Banner */}
      {!isSearching && (
        <div className="p-4 border-b border-gray-800">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="text-red-500" size={20} />
            <h3 className="font-bold">Тренды сейчас</h3>
          </div>
          <div className="flex gap-2 overflow-x-auto custom-scrollbar pb-2">
            {trends.map((trend) => (
              <button
                key={trend.id}
                onClick={() => handleSearch(trend.tag, 'hashtags')}
                className="flex-shrink-0 px-4 py-2 bg-gradient-to-br from-red-950/50 to-gray-900 border border-red-900/50 rounded-full hover:border-red-600 transition-all group"
              >
                <div className="flex items-center gap-2">
                  <Hash size={14} className="text-red-500" />
                  <span className="font-medium group-hover:text-red-500 transition-colors">
                    {trend.tag}
                  </span>
                </div>
                <div className="text-xs text-gray-500 mt-0.5">
                  {formatNumber(trend.postsCount)} постов
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results Header */}
      <div className="p-4">
        {isSearching && searchQuery && (
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-bold text-xl">
              Результаты для "{searchQuery}"
            </h2>
            <span className="text-sm text-gray-500">
              {displayPosts.length} {displayPosts.length === 1 ? 'пост' : 'постов'}
            </span>
          </div>
        )}
        
        {!isSearching && (
          <h2 className="font-bold text-xl mb-4 flex items-center gap-2">
            <Sparkles size={20} className="text-red-500" />
            Популярные посты
          </h2>
        )}

        {/* Posts Grid */}
        <div className="space-y-4">
          {displayPosts.length > 0 ? (
            displayPosts.map(post => {
              const user = users.find(u => u.id === post.userId);
              if (!user) return null;
              return (
                <div key={post.id} className="bg-gray-900/50 rounded-2xl border border-gray-800 overflow-hidden hover:border-red-900/50 transition-colors">
                  <PostCard
                    post={post}
                    user={user}
                    currentUserId={currentUserId}
                    onLike={() => {}}
                    onComment={() => {}}
                    onRetweet={() => {}}
                    onImpression={() => {}}
                  />
                </div>
              );
            })
          ) : (
            <div className="text-center py-12">
              <Search size={48} className="mx-auto mb-4 text-gray-700" />
              <p className="text-gray-500 text-lg mb-2">Нет результатов</p>
              <p className="text-gray-600 text-sm">
                Попробуйте изменить поисковый запрос
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TabButton({ icon, label, active, onClick }: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-full font-semibold transition-colors whitespace-nowrap ${
        active
          ? 'bg-red-600 text-white'
          : 'bg-gray-900 text-gray-400 hover:bg-gray-800'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function formatNumber(num: number): string {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}
