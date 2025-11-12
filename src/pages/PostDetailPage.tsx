// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              PostDetailPage Component                                       ║
// ║              Страница детального просмотра поста с комментариями         ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import React, { useEffect } from 'react';
import { useStore } from '../hooks/useStore';
import { router } from '../lib/router';
import { PostCard } from '../components/PostCard';
import { CommentCard } from '../components/CommentCard';
import { AddComment } from '../components/AddComment'; // 💎 Промпт 6.8
import { PostSkeleton } from '../components/ui/PostSkeleton';
import { FeedError } from '../components/ui/FeedError';
import { useAuthStore } from '../store/authStore';
import { getSocket } from '../lib/websocketClient'; // 💎 Промпт 8.10

export const PostDetailPage: React.FC = () => {
  // Получаем postId из URL
  const getPostIdFromUrl = (): string | null => {
    const pathname = window.location.pathname;
    // Поддерживаем форматы: /post/:id или /#/post/:id
    const match = pathname.match(/\/post\/([^\/]+)/) || 
                  window.location.hash.match(/\/post\/([^\/]+)/);
    if (match && match[1]) {
      return match[1];
    }
    // Если postId не найден в URL, пробуем получить из router params
    const params = router.getParams();
    if (params?.id) {
      return params.id;
    }
    return null;
  };

  const postId = getPostIdFromUrl();

  const {
    loadSinglePost,
    selectedPost: post,
    selectedPostComments: comments,
    isLoadingSelectedPost: isLoading,
    postsError: error
  } = useStore();

  const authUser = useAuthStore((state) => state.user);
  const currentUserId = authUser?.id ? String(authUser.id) : '';

  // 💎 1. ЗАГРУЗКА ПОСТА И КОММЕНТОВ
  useEffect(() => {
    if (postId) {
      console.log(`📄 [PostDetailPage] Загрузка поста: ${postId}`);
      loadSinglePost(postId);
    }
  }, [postId, loadSinglePost]);

  // 💎 Промпт 8.10: ЛОГИКА КОМНАТ WEBSOCKET
  useEffect(() => {
    const socket = getSocket();
    if (socket && postId) {
      // 2a. Входим в комнату
      console.log(`🚪 [PostDetail] Вход в комнату: post_room_${postId}`);
      socket.emit('join_post_room', postId);

      // 2b. Выходим из комнаты при размонтировании
      return () => {
        console.log(`🚪 [PostDetail] Выход из комнаты: post_room_${postId}`);
        socket.emit('leave_post_room', postId);
      };
    }
  }, [postId]);

  // 💎 2. ОБРАБОТКА СОСТОЯНИЙ
  if (isLoading) {
    return (
      <div className="border-t border-gray-700">
        <PostSkeleton />
        <PostSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <FeedError 
        error={error} 
        onRetry={() => postId && loadSinglePost(postId)} 
      />
    );
  }
  
  if (!post) {
    return (
      <div className="text-center p-10 text-gray-400">
        <p className="text-xl mb-2">Пост не найден</p>
        <p className="text-sm">Возможно, он был удален или не существует.</p>
      </div>
    );
  }

  // Преобразуем post.user в формат User для PostCard
  const postUser = post.user ? {
    id: post.user.id || post.userId,
    username: post.user.username,
    displayName: post.user.displayName || post.user.display_name || post.user.username,
    avatar: post.user.avatar_url || post.user.avatar || '/default-avatar.png',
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

  if (!postUser) {
    return (
      <div className="text-center p-10 text-red-500">
        Ошибка: Данные пользователя не загружены
      </div>
    );
  }

  // 💎 3. РЕНДЕРИНГ
  return (
    <div className="border-t border-gray-700">
      {/* 1. Сам пост */}
      <div className="border-b border-gray-700">
        <PostCard
          post={post}
          user={postUser}
          currentUserId={currentUserId}
          onLike={(id) => {
            // TODO: Реализовать в Тема 7
            console.log('Like post:', id);
          }}
          onComment={(id) => {
            // TODO: Реализовать в Тема 7 (навигация на страницу поста)
            console.log('Comment on post:', id);
          }}
          onRetweet={(id) => {
            // TODO: Реализовать в Тема 7
            console.log('Retweet post:', id);
          }}
        />
      </div>
      
      {/* 2. 💎 Промпт 6.8: Форма добавления комментария */}
      <AddComment postId={post.id} />
      
      {/* 3. Список комментариев */}
      <div className="border-b border-gray-700">
        <h3 className="text-xl font-bold p-4 border-b border-gray-700">
          Ответы ({comments.length})
        </h3>
        {comments.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            <p className="text-lg mb-2">Пока нет ответов</p>
            <p className="text-sm">Будьте первым, кто оставит комментарий!</p>
          </div>
        ) : (
          <div>
            {comments.map(comment => (
              <CommentCard key={comment.id} comment={comment} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

