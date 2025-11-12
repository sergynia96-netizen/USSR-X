/**
 * Список комментариев (threaded как Discord)
 */

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, Send } from 'lucide-react';
import { apiClient } from '@/lib/api/auth-client';
import { useAuthStore } from '@/store/authStore';
import { useToast } from '@/hooks/use-toast';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';

interface Comment {
  id: number;
  content: string;
  author_username: string;
  author_display_name: string;
  author_avatar_url?: string;
  author_rank: string;
  created_at: string;
  replies_count: number;
}

interface CommentsListProps {
  postId: number;
}

export function CommentsList({ postId }: CommentsListProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [expandedComments, setExpandedComments] = useState<Set<number>>(new Set());

  const { user } = useAuthStore();
  const { toast } = useToast();

  useEffect(() => {
    loadComments();
  }, [postId]);

  async function loadComments() {
    try {
      const response = await apiClient.get(`/api/comments/${postId}`);
      setComments(response.comments || []);
    } catch (error: any) {
      console.error('Ошибка загрузки комментариев:', error);
      toast({
        title: 'Ошибка',
        description: 'Не удалось загрузить комментарии',
        variant: 'destructive',
      });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!newComment.trim()) return;

    setIsSubmitting(true);

    try {
      const response = await apiClient.post('/api/comments', {
        postId,
        content: newComment
      });
      
      // Добавляем комментарий в начало списка
      setComments(prev => [response.comment, ...prev]);
      setNewComment('');
      
      toast({
        title: '✅ Успешно',
        description: 'Комментарий добавлен',
      });
      
    } catch (error: any) {
      toast({
        title: 'Ошибка',
        description: error.message || 'Не удалось добавить комментарий',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="glass-card border-soviet-red-600/30 p-4">
      <h3 className="text-lg font-bold text-soviet-gold-400 mb-4">
        💬 Комментарии ({comments.length})
      </h3>

      {/* Форма нового комментария */}
      {user && (
        <form onSubmit={handleSubmit} className="mb-6">
          <div className="flex gap-3">
            <Avatar className="w-10 h-10 border-2 border-soviet-gold-400">
              <AvatarImage 
                src={user.avatarUrl || '/default-avatar.png'}
                alt={user.displayName || user.username}
              />
            </Avatar>
            
            <div className="flex-1">
              <Textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Ваш комментарий..."
                className="bg-black/60 border-soviet-red-600/30 text-white placeholder:text-gray-500 focus:border-soviet-gold-400 resize-none"
                rows={2}
              />
              
              <div className="mt-2 flex justify-end">
                <Button
                  type="submit"
                  disabled={isSubmitting || !newComment.trim()}
                  size="sm"
                  className="soviet-button"
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <span className="animate-spin">⚙️</span>
                      Отправка...
                    </span>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Отправить
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </form>
      )}
      
      {/* Список комментариев */}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-gray-400 text-center py-4">
            Пока нет комментариев. Будьте первым!
          </p>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="flex gap-3 group">
              <Avatar className="w-10 h-10 border-2 border-soviet-gold-400">
                <AvatarImage 
                  src={comment.author_avatar_url || '/default-avatar.png'}
                  alt={comment.author_display_name}
                />
              </Avatar>
              
              <div className="flex-1">
                <div className="bg-black/40 border border-soviet-red-600/20 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-soviet-gold-400">
                      {comment.author_display_name}
                    </span>
                    
                    <Badge 
                      variant="outline" 
                      className="text-xs border-soviet-red-500/30 text-soviet-red-400"
                    >
                      ⭐ {comment.author_rank}
                    </Badge>
                    
                    <span className="text-xs text-gray-500">
                      {formatDistanceToNow(new Date(comment.created_at), { 
                        addSuffix: true,
                        locale: ru 
                      })}
                    </span>
                  </div>
                  
                  <p className="text-white text-sm">{comment.content}</p>
                </div>
                
                {/* Кнопка показать replies */}
                {comment.replies_count > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-2 text-gray-400 hover:text-soviet-gold-400"
                    onClick={() => {
                      const newExpanded = new Set(expandedComments);
                      if (newExpanded.has(comment.id)) {
                        newExpanded.delete(comment.id);
                      } else {
                        newExpanded.add(comment.id);
                      }
                      setExpandedComments(newExpanded);
                    }}
                  >
                    <MessageCircle className="w-4 h-4 mr-1" />
                    {expandedComments.has(comment.id) ? 'Скрыть' : 'Показать'} ответы ({comment.replies_count})
                  </Button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}

