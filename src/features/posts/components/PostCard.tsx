/**
 * Карточка поста в советском стиле
 * UI вдохновлен OpenVK + modern interactions
 */

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Heart,
  Repeat2,
  MessageCircle,
  Share2,
  MoreHorizontal,
  Trash2
} from 'lucide-react';
import { apiClient } from '@/lib/api/auth-client';
import { useAuthStore } from '@/store/authStore';
import { useToast } from '@/hooks/use-toast';

interface PostCardProps {
  post: {
    id: number;
    content: string;
    content_html?: string;
    created_at: string;
    visibility: string;
    // Автор
    author_id: number;
    author_username: string;
    author_display_name: string;
    author_avatar_url?: string;
    author_rank: string;
    author_is_verified: boolean;
    // Счетчики
    likes_count: number;
    reposts_count: number;
    replies_count: number;
    views_count: number;
    // Взаимодействия текущего пользователя
    is_liked: boolean;
    is_reposted: boolean;
    // Медиа
    media_urls?: string[];
  };
  onDelete?: () => void;
}

export function PostCard({ post, onDelete }: PostCardProps) {
  const [isLiked, setIsLiked] = useState(post.is_liked || false);
  const [likesCount, setLikesCount] = useState(post.likes_count || 0);
  const [isProcessing, setIsProcessing] = useState(false);

  const { user } = useAuthStore();
  const { toast } = useToast();

  const isOwnPost = user?.id === post.author_id;

  async function handleLike() {
    if (isProcessing) return;

    setIsProcessing(true);

    try {
      if (isLiked) {
        await apiClient.delete(`/api/likes/${post.id}`);
        setIsLiked(false);
        setLikesCount(prev => prev - 1);
      } else {
        await apiClient.post('/api/likes', { postId: post.id });
        setIsLiked(true);
        setLikesCount(prev => prev + 1);
      }
    } catch (error: any) {
      toast({
        title: 'Ошибка',
        description: error.message || 'Не удалось поставить лайк',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  }

  async function handleRepost() {
    toast({
      title: 'Скоро',
      description: 'Репосты будут добавлены в следующем обновлении',
    });
  }

  async function handleDelete() {
    if (!confirm('Удалить пост?')) return;

    try {
      await apiClient.delete(`/api/posts/${post.id}`);

      toast({
        title: 'Успешно',
        description: 'Пост удален',
        variant: 'success',
      });

      if (onDelete) onDelete();
    } catch (error: any) {
      toast({
        title: 'Ошибка',
        description: error.message || 'Не удалось удалить пост',
        variant: 'destructive',
      });
    }
  }

  function formatDate(dateString: string) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'только что';
    if (minutes < 60) return `${minutes} мин. назад`;
    if (hours < 24) return `${hours} ч. назад`;
    if (days < 7) return `${days} дн. назад`;
    return date.toLocaleDateString('ru-RU');
  }

  return (
    <Card className="glass-card border-soviet-red-600/30 hover:border-soviet-red-500/50 transition-all">
      {/* Заголовок поста */}
      <div className="p-4 flex items-start gap-3">
        <Avatar className="w-12 h-12 border-2 border-soviet-gold-400">
          <AvatarImage
            src={post.author_avatar_url || post.authorAvatarUrl || '/default-avatar.png'}
            alt={post.author_display_name || post.authorDisplayName}
          />
        </Avatar>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <a
              href={`/profile/${post.author_username || post.authorUsername}`}
              className="font-bold text-soviet-gold-400 hover:text-soviet-gold-300 hover:underline"
            >
              {post.author_display_name || post.authorDisplayName}
            </a>

            {(post.author_is_verified || post.authorIsVerified) && (
              <span className="text-soviet-gold-400">✓</span>
            )}

            <Badge
              variant="outline"
              className="text-xs border-soviet-red-500/30 text-soviet-red-400"
            >
              ⭐ {post.author_rank || post.authorRank}
            </Badge>

            <span className="text-gray-500 text-sm">
              @{post.author_username || post.authorUsername}
            </span>

            <span className="text-gray-600">·</span>

            <time className="text-gray-500 text-sm">
              {formatDate(post.created_at)}
            </time>
          </div>
        </div>

        {/* Меню действий */}
        <div className="flex items-center gap-2">
          {isOwnPost && (
            <Button
              variant="ghost"
              size="icon"
              className="text-gray-400 hover:text-red-400"
              onClick={handleDelete}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="text-gray-400 hover:text-soviet-gold-400"
          >
            <MoreHorizontal className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Содержимое поста */}
      <CardContent className="px-4 pb-3">
        <div
          className="text-white prose prose-invert max-w-none"
          dangerouslySetInnerHTML={{ __html: post.content_html || post.content }}
        />

        {/* Медиа вложения */}
        {post.media_urls && post.media_urls.length > 0 && (
          <div className="mt-3 grid grid-cols-2 gap-2">
            {post.media_urls.map((url, index) => (
              <img
                key={index}
                src={url}
                alt={`Медиа ${index + 1}`}
                className="rounded border border-soviet-red-600/30 hover:border-soviet-gold-400/50 transition-colors cursor-pointer"
              />
            ))}
          </div>
        )}
      </CardContent>

      {/* Статистика просмотров */}
      {post.views_count > 0 && (
        <div className="px-4 pb-2">
          <span className="text-xs text-gray-500">
            👁️ {post.views_count.toLocaleString()} просмотров
          </span>
        </div>
      )}

      {/* Панель взаимодействий */}
      <div className="px-4 py-2 border-t border-soviet-red-600/20 flex items-center gap-1">
        {/* Лайк */}
        <Button
          variant="ghost"
          size="sm"
          className={`gap-2 transition-all ${
            isLiked
              ? 'text-red-500 hover:text-red-400'
              : 'text-gray-400 hover:text-red-400'
          }`}
          onClick={handleLike}
          disabled={isProcessing}
        >
          <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
          <span className="text-xs">{likesCount}</span>
        </Button>

        {/* Репост */}
        <Button
          variant="ghost"
          size="sm"
          className="gap-2 text-gray-400 hover:text-soviet-gold-400 transition-all"
          onClick={handleRepost}
        >
          <Repeat2 className="w-4 h-4" />
          <span className="text-xs">{post.reposts_count || 0}</span>
        </Button>

        {/* Комментарии */}
        <Button
          variant="ghost"
          size="sm"
          className="gap-2 text-gray-400 hover:text-blue-400 transition-all"
          onClick={() => window.location.href = `/posts/${post.id}`}
        >
          <MessageCircle className="w-4 h-4" />
          <span className="text-xs">{post.replies_count || 0}</span>
        </Button>

        {/* Поделиться */}
        <Button
          variant="ghost"
          size="sm"
          className="gap-2 text-gray-400 hover:text-gray-300 ml-auto transition-all"
        >
          <Share2 className="w-4 h-4" />
        </Button>
      </div>
    </Card>
  );
}

