import { useEffect, useRef, useState } from 'react';
import { PostCard } from './PostCard';
import { Shorts } from './Shorts';
import { Post, User } from '../types';
import { Loader2 } from 'lucide-react';
import type { FC } from 'react';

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
}: FeedProps) {
  const [isLoading, setIsLoading] = useState(false);
  const observerTarget = useRef<HTMLDivElement>(null);

  // Infinite scroll implementation
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading && onLoadMore) {
          setIsLoading(true);
          setTimeout(() => {
            onLoadMore();
            setIsLoading(false);
          }, 1000);
        }
      },
      { threshold: 0.1 }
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
  }, [hasMore, isLoading, onLoadMore]);

  // Если нет постов, показываем сообщение пользователю
  if (posts.length === 0) {
    return (
      <div className="p-8 text-center border-b border-gray-800">
        <p className="text-gray-500 mb-2">Постов пока нет</p>
        <p className="text-sm text-gray-600">Станьте первым, кто поделится чем-то!</p>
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

      {/* Loading indicator for infinite scroll */}
      {hasMore && (
        <div ref={observerTarget} className="py-8 flex justify-center border-b border-gray-800">
          {isLoading && (
            <div className="flex items-center gap-2 text-gray-500">
              <Loader2 size={20} className="animate-spin" />
              <span>Loading more posts...</span>
            </div>
          )}
        </div>
      )}

      {/* End of feed */}
      {!hasMore && posts.length > 5 && (
        <div className="p-8 text-center border-b border-gray-800">
          <p className="text-gray-500">You've seen all recent posts</p>
          <p className="text-sm text-gray-600 mt-2">Check back later for more</p>
        </div>
      )}
    </div>
  );
}
