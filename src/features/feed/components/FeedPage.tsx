/**
 * Главная страница с лентой постов
 */

import { useEffect, useState } from 'react';
import { CreatePostForm } from '@/features/posts/components/CreatePostForm';
import { PostCard } from '@/features/posts/components/PostCard';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { apiClient } from '@/lib/api/auth-client';
import { useToast } from '@/hooks/use-toast';

export function FeedPage() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadFeed();
  }, [page]);

  async function loadFeed() {
    try {
      setLoading(true);
      const url = `/api/posts?page=${page}&limit=20`;
      const response = await apiClient.get<{
        success: boolean;
        posts: any[];
        pagination: { hasMore: boolean };
      }>(url);

      if (page === 1) {
        setPosts(response.posts);
      } else {
        setPosts(prev => [...prev, ...response.posts]);
      }

      setHasMore(response.pagination.hasMore);
    } catch (error: any) {
      toast({
        title: 'Ошибка',
        description: error.message || 'Не удалось загрузить ленту',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }

  function handlePostCreated(post: any) {
    // Добавляем новый пост в начало ленты
    setPosts(prev => [post, ...prev]);
    // Перезагружаем ленту для получения полных данных
    setPage(1);
    loadFeed();
  }

  function handlePostDeleted(postId: number) {
    setPosts(prev => prev.filter(p => p.id !== postId));
  }

  if (loading && page === 1) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin text-6xl">⚙️</div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4">
      {/* Заголовок */}
      <Card className="glass-card border-soviet-red-600/30 p-6">
        <h1 className="text-3xl font-bold text-soviet-gold-400 neon-text flex items-center gap-2">
          🚩 Лента СССР X
        </h1>
        <p className="text-gray-400 mt-2">
          Посты от ваших товарищей
        </p>
      </Card>

      {/* Форма создания поста */}
      <CreatePostForm onPostCreated={handlePostCreated} />

      {/* Лента постов */}
      {posts.length === 0 ? (
        <Card className="glass-card border-soviet-red-600/30 p-8 text-center">
          <p className="text-gray-400">
            Постов пока нет. Создайте первый!
          </p>
        </Card>
      ) : (
        <>
          {posts.map((post: any) => (
            <PostCard
              key={post.id}
              post={post}
              onDelete={() => handlePostDeleted(post.id)}
            />
          ))}

          {/* Кнопка загрузить еще */}
          {hasMore && (
            <div className="text-center">
              <Button
                onClick={() => setPage(prev => prev + 1)}
                className="soviet-button"
                disabled={loading}
              >
                {loading ? 'Загрузка...' : 'Загрузить еще'}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

