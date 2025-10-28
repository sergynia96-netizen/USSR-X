import { useState, useRef, useEffect } from 'react';
import { Search, X, TrendingUp, Clock, Hash, User as UserIcon, Video, Music, ShoppingBag } from 'lucide-react';
import { Input } from './ui/input';
import type { User, Post } from '../types';

interface SearchBarProps {
  onSearch: (query: string, filter: SearchFilter) => void;
  users?: User[];
  posts?: Post[];
}

type SearchFilter = 'all' | 'users' | 'posts' | 'hashtags' | 'videos' | 'music' | 'marketplace';

interface SearchSuggestion {
  type: 'user' | 'hashtag' | 'trend' | 'recent';
  value: string;
  label: string;
  meta?: string;
  avatar?: string;
}

export function SearchBar({ onSearch, users = [], posts = [] }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [activeFilter, setActiveFilter] = useState<SearchFilter>('all');
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Mock trending searches
  const trendingSearches: SearchSuggestion[] = [
    { type: 'trend', value: 'ссср', label: '#СССР', meta: '12.5K постов' },
    { type: 'trend', value: 'космос', label: '#Космос', meta: '8.3K постов' },
    { type: 'trend', value: 'победа', label: '#Победа', meta: '5.1K постов' },
  ];

  useEffect(() => {
    // Load recent searches from localStorage
    const stored = localStorage.getItem('ussr_x_recent_searches');
    if (stored) {
      setRecentSearches(JSON.parse(stored));
    }
  }, []);

  useEffect(() => {
    // Click outside to close suggestions
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsFocused(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }

    // Generate suggestions based on query
    const newSuggestions: SearchSuggestion[] = [];

    // User suggestions
    const matchingUsers = users
      .filter(u => 
        u.displayName.toLowerCase().includes(query.toLowerCase()) ||
        u.username.toLowerCase().includes(query.toLowerCase())
      )
      .slice(0, 3);

    matchingUsers.forEach(user => {
      newSuggestions.push({
        type: 'user',
        value: user.username,
        label: user.displayName,
        meta: user.username,
        avatar: user.avatar,
      });
    });

    // Hashtag suggestions
    if (query.startsWith('#')) {
      const hashtagQuery = query.substring(1).toLowerCase();
      const matchingHashtags = ['СССР', 'Революция', 'Космос', 'Победа', 'Культура']
        .filter(tag => tag.toLowerCase().includes(hashtagQuery))
        .slice(0, 3);

      matchingHashtags.forEach(tag => {
        newSuggestions.push({
          type: 'hashtag',
          value: tag,
          label: `#${tag}`,
          meta: `${Math.floor(Math.random() * 10)}K постов`,
        });
      });
    }

    setSuggestions(newSuggestions);
  }, [query, users]);

  const handleSearch = (searchQuery: string = query) => {
    if (!searchQuery.trim()) return;

    // Add to recent searches
    const updated = [searchQuery, ...recentSearches.filter(s => s !== searchQuery)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('ussr_x_recent_searches', JSON.stringify(updated));

    onSearch(searchQuery, activeFilter);
    setIsFocused(false);
  };

  const handleClear = () => {
    setQuery('');
    inputRef.current?.focus();
  };

  const filters: { value: SearchFilter; label: string; icon: React.ReactNode }[] = [
    { value: 'all', label: 'Все', icon: <Search size={16} /> },
    { value: 'users', label: 'Пользователи', icon: <UserIcon size={16} /> },
    { value: 'posts', label: 'Посты', icon: <Hash size={16} /> },
    { value: 'hashtags', label: 'Хэштеги', icon: <Hash size={16} /> },
    { value: 'videos', label: 'Видео', icon: <Video size={16} /> },
    { value: 'music', label: 'Музыка', icon: <Music size={16} /> },
    { value: 'marketplace', label: 'Маркетплейс', icon: <ShoppingBag size={16} /> },
  ];

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Search Input */}
      <div className={`relative bg-gray-900 rounded-full transition-all ${
        isFocused ? 'ring-2 ring-red-600' : ''
      }`}>
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
        <Input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onKeyPress={(e) => {
            if (e.key === 'Enter') {
              handleSearch();
            }
          }}
          placeholder="Поиск в USSR X..."
          className="pl-12 pr-12 bg-transparent border-none h-12 rounded-full focus-visible:ring-0"
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-800 rounded-full transition-colors text-gray-500 hover:text-white"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      {isFocused && (
        <div className="mt-2 flex items-center gap-2 overflow-x-auto custom-scrollbar pb-2">
          {filters.map((filter) => (
            <button
              key={filter.value}
              onClick={() => setActiveFilter(filter.value)}
              className={`px-4 py-2 rounded-full flex items-center gap-2 whitespace-nowrap transition-all ${
                activeFilter === filter.value
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-900 text-gray-400 hover:bg-gray-800'
              }`}
            >
              {filter.icon}
              <span className="text-sm">{filter.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Suggestions Dropdown */}
      {isFocused && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-black border border-gray-800 rounded-2xl shadow-2xl overflow-hidden z-50 max-h-[500px] overflow-y-auto custom-scrollbar">
          {/* Query Suggestions */}
          {suggestions.length > 0 && (
            <div className="border-b border-gray-800">
              <div className="px-4 py-2 text-xs text-gray-500 font-bold">Предложения</div>
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setQuery(suggestion.value);
                    handleSearch(suggestion.value);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-900 transition-colors text-left"
                >
                  {suggestion.avatar ? (
                    <img
                      src={suggestion.avatar}
                      alt={suggestion.label}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : suggestion.type === 'hashtag' ? (
                    <div className="w-10 h-10 rounded-full bg-red-600/20 flex items-center justify-center">
                      <Hash size={20} className="text-red-500" />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center">
                      <Search size={20} className="text-gray-500" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{suggestion.label}</div>
                    {suggestion.meta && (
                      <div className="text-sm text-gray-500 truncate">{suggestion.meta}</div>
                    )}
                  </div>
                  {suggestion.type === 'user' && (
                    <UserIcon size={16} className="text-gray-600" />
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Recent Searches */}
          {!query && recentSearches.length > 0 && (
            <div className="border-b border-gray-800">
              <div className="px-4 py-2 text-xs text-gray-500 font-bold flex items-center justify-between">
                <span>Недавние</span>
                <button
                  onClick={() => {
                    setRecentSearches([]);
                    localStorage.removeItem('ussr_x_recent_searches');
                  }}
                  className="text-red-500 hover:text-red-400"
                >
                  Очистить
                </button>
              </div>
              {recentSearches.map((recent, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setQuery(recent);
                    handleSearch(recent);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-900 transition-colors text-left group"
                >
                  <Clock size={20} className="text-gray-600" />
                  <span className="flex-1 truncate">{recent}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setRecentSearches(recentSearches.filter(s => s !== recent));
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-800 rounded-full transition-all"
                  >
                    <X size={16} className="text-gray-500" />
                  </button>
                </button>
              ))}
            </div>
          )}

          {/* Trending */}
          {!query && (
            <div>
              <div className="px-4 py-2 text-xs text-gray-500 font-bold flex items-center gap-2">
                <TrendingUp size={14} className="text-red-500" />
                Тренды для вас
              </div>
              {trendingSearches.map((trend, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setQuery(trend.value);
                    handleSearch(trend.value);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-900 transition-colors text-left"
                >
                  <div className="w-10 h-10 rounded-full bg-red-600/20 flex items-center justify-center">
                    <TrendingUp size={20} className="text-red-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{trend.label}</div>
                    {trend.meta && (
                      <div className="text-sm text-gray-500 truncate">{trend.meta}</div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Empty State */}
          {query && suggestions.length === 0 && (
            <div className="px-4 py-8 text-center text-gray-500">
              <Search size={48} className="mx-auto mb-2 opacity-30" />
              <p>Нет результатов для "{query}"</p>
              <p className="text-sm mt-1">Попробуйте другой запрос</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
