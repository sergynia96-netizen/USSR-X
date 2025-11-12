import { useEffect, useRef, useState } from 'react';
import { PostCard } from './PostCard';
import { Shorts } from './Shorts';
import { Post, User } from '../types';
import { Loader2 } from 'lucide-react';
import type { FC } from 'react';
import { PostSkeleton } from './ui/PostSkeleton'; // 💎 Промпт 2.5
import { FeedError } from './ui/FeedError'; // 💎 Промпт 2.6
import { useStore } from '../hooks/useStore'; // 💎 Промпт 2.7

interface FeedProps {
  posts: Post[];
  users: Record<string, User>;
  currentUserId: string;
  onLike: (postId: string) => void;
  onComment: (postId: string) => void;
  onRetweet: (postId: string) => void;
  onDelete: (postId: string) => void;
  onImpression: (postId: string) => void;
  onLoadMore?: () => void;
  hasMore?: boolean;
  isLoading?: boolean;
  error?: string | null;
}

export function Feed({
  posts,
  users,
  currentUserId,
  onLike,
  onComment,
  onRetweet,
  onDelete,
  onImpression,
  onLoadMore,
  hasMore = false,
  isLoading = false,
  error = null,
}: FeedProps) {
  // 💎 Промпт 2.7: Получаем actions и state для кнопки "Retry" и пагинации
  const { loadPosts, loadMorePosts, pagination } = useStore();

  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const observerTarget = useRef<HTMLDivElement>(null);

  // 💎 Промпт 2.10: Infinite scroll implementation с использованием loadMorePosts
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        // Используем pagination.hasNextPage из store вместо hasMore prop
        const canLoadMore = pagination.hasNextPage && !isLoading && !isLoadingMore;
        if (entries[0].isIntersecting && canLoadMore) {
          console.log('👁️ [Feed] Элемент пагинации виден, загружаем еще...');
          setIsLoadingMore(true);
          loadMorePosts().finally(() => {
            setIsLoadingMore(false);
          });
        }
      },
      { threshold: 0.5 } // 💎 Промпт 2.10: Сработает, когда 50% элемента видно
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [pagination.hasNextPage, isLoading, isLoadingMore, loadMorePosts]);

  // 💎 Промпт 2.7: Обработка ошибки
  if (error) {
    return <FeedError error={error} onRetry={() => loadPosts(1)} />;
  }

  // 💎 Промпт 2.7: Обработка загрузки (первичная)
  if (isLoading && posts.length === 0) {
    // Показываем скелетоны только при *первой* загрузке
    return (
      <div>
        <PostSkeleton />
        <PostSkeleton />
        <PostSkeleton />
      </div>
    );
  }

  // 💎 Промпт 2.7: Обработка пустого состояния
  if (posts.length === 0) {
    return (
      <div className="text-center text-gray-400 p-10 border-b border-gray-800">
        <h2 className="text-2xl mb-2">🚩 Лента пуста 🚩</h2>
        <p>Товарищ, будь первым! Напиши пост.</p>
      </div>
    );
  }

  const usersArray = Array.isArray(users) ? users : Object.values(users);

  return (
    <div>
      {/* Shorts - First in feed */}
      <Shorts users={usersArray} currentUserId={currentUserId} />

      {/* Posts */}
      {posts.map((post) => {
        const user = users[post.userId];
        if (!user) return null;

        return (
          <PostCard
            key={post.id}
            post={post}
            user={user}
            currentUserId={currentUserId}
            onLike={onLike}
            onComment={onComment}
            onRetweet={onRetweet}
            onDelete={onDelete}
            onImpression={onImpression}
          />
        );
      })}

      {/* 💎 Промпт 2.7: Лоадер для пагинации */}
      {isLoading && posts.length > 0 && <PostSkeleton />}

      {/* 💎 Промпт 2.10: Триггер пагинации (Infinite Scroll) */}
      {pagination.hasNextPage && (
        <div ref={observerTarget} className="p-8">
          {/* Показываем скелетон, пока идет загрузка *дополнительных* постов */}
          {isLoadingMore && <PostSkeleton />}
        </div>
      )}

      {/* 💎 Промпт 2.10: Конец ленты */}
      {!pagination.hasNextPage && posts.length > 0 && (
        <div className="text-center text-gray-500 p-10 border-b border-gray-800">
          <p>🚩 Вы достигли конца ленты 🚩</p>
        </div>
      )}
    </div>
  );
}
