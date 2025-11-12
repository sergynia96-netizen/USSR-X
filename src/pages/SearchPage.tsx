// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              SearchPage Component                                            ║
// ║              Страница результатов поиска                                    ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import React, { useState, useEffect } from 'react';
import { useStore } from '../hooks/useStore';
import { PostCard } from '../components/PostCard';
import { PostSkeleton } from '../components/ui/PostSkeleton';
import { UserCard } from '../components/UserCard';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/tabs';
import { useAuthStore } from '../store/authStore';
import { router } from '../lib/router';

export const SearchPage: React.FC = () => {
  const { searchResults, isSearching, searchError, searchQuery, runSearch } = useStore();
  const authUser = useAuthStore((state) => state.user);
  const currentUserId = authUser?.id ? String(authUser.id) : '';
  const [activeTab, setActiveTab] = useState<'all' | 'posts' | 'users'>('all');

  // 💎 Выполняем поиск при изменении запроса из URL или state
  useEffect(() => {
    if (searchQuery && searchQuery.trim().length >= 2) {
      runSearch(searchQuery, activeTab);
    }
  }, [searchQuery, activeTab, runSearch]);

  if (isSearching && searchResults.posts.length === 0 && searchResults.users.length === 0) {
    return (
      <div className="border-t border-gray-700">
        <PostSkeleton />
        <PostSkeleton />
      </div>
    );
  }

  if (searchError) {
    return (
      <div className="border-t border-gray-700 p-4">
        <div className="text-red-500">{searchError}</div>
      </div>
    );
  }

  return (
    <div className="border-t border-gray-700">
      <h2 className="p-4 text-2xl font-bold">
        {searchQuery ? `Результаты по запросу: "${searchQuery}"` : 'Поиск'}
      </h2>

      {!searchQuery || searchQuery.trim().length < 2 ? (
        <div className="p-4 text-gray-400 text-center">
          Введите минимум 2 символа для поиска
        </div>
      ) : (
        <Tabs defaultValue="all" value={activeTab} onValueChange={(v) => setActiveTab(v as 'all' | 'posts' | 'users')} className="w-full">
          <TabsList className="mx-4 mb-4">
            <TabsTrigger value="all">Все</TabsTrigger>
            <TabsTrigger value="posts">Посты</TabsTrigger>
            <TabsTrigger value="users">Пользователи</TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            <div>
              <h3 className="p-4 text-lg font-bold border-b border-gray-700">Пользователи</h3>
              {searchResults.users.length === 0 ? (
                <p className="px-4 py-8 text-gray-400 text-center">Пользователи не найдены</p>
              ) : (
                searchResults.users.map((user) => (
                  <UserCard key={user.id} user={user} />
                ))
              )}

              <h3 className="p-4 text-lg font-bold border-b border-gray-700 mt-4">Посты</h3>
              {searchResults.posts.length === 0 ? (
                <p className="px-4 py-8 text-gray-400 text-center">Посты не найдены</p>
              ) : (
                searchResults.posts.map((post) => {
                  // Преобразуем post.user в формат User для PostCard
                  const postUser = post.user ? {
                    id: post.user.id || post.userId,
                    username: post.user.username,
                    displayName: post.user.displayName || post.user.display_name || post.user.username,
                    avatar: post.user.avatarUrl || post.user.avatar_url || '/default-avatar.png',
                    email: '',
                    bio: '',
                    coverUrl: '',
                    isOnline: false,
                    followersCount: 0,
                    followingCount: 0,
                    postsCount: 0,
                    createdAt: new Date().toISOString(),
                    verified: false,
                  } : null;

                  if (!postUser) return null;

                  return (
                    <PostCard
                      key={post.id}
                      post={post}
                      user={postUser}
                      currentUserId={currentUserId}
                      onLike={(id) => {
                        // TODO: Реализовать
                        console.log('Like post:', id);
                      }}
                      onComment={(id) => {
                        router.navigate('postDetail', { id });
                      }}
                      onRetweet={(id) => {
                        // TODO: Реализовать
                        console.log('Retweet post:', id);
                      }}
                    />
                  );
                })
              )}
            </div>
          </TabsContent>

          <TabsContent value="posts">
            {searchResults.posts.length === 0 ? (
              <p className="px-4 py-8 text-gray-400 text-center">Посты не найдены</p>
            ) : (
              searchResults.posts.map((post) => {
                const postUser = post.user ? {
                  id: post.user.id || post.userId,
                  username: post.user.username,
                  displayName: post.user.displayName || post.user.display_name || post.user.username,
                  avatar: post.user.avatarUrl || post.user.avatar_url || '/default-avatar.png',
                  email: '',
                  bio: '',
                  coverUrl: '',
                  isOnline: false,
                  followersCount: 0,
                  followingCount: 0,
                  postsCount: 0,
                  createdAt: new Date().toISOString(),
                  verified: false,
                } : null;

                if (!postUser) return null;

                return (
                  <PostCard
                    key={post.id}
                    post={post}
                    user={postUser}
                    currentUserId={currentUserId}
                    onLike={(id) => console.log('Like post:', id)}
                    onComment={(id) => router.navigate('postDetail', { id })}
                    onRetweet={(id) => console.log('Retweet post:', id)}
                  />
                );
              })
            )}
          </TabsContent>

          <TabsContent value="users">
            {searchResults.users.length === 0 ? (
              <p className="px-4 py-8 text-gray-400 text-center">Пользователи не найдены</p>
            ) : (
              searchResults.users.map((user) => (
                <UserCard key={user.id} user={user} />
              ))
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
};

