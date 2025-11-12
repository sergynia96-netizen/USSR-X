// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              CommentCard Component                                           ║
// ║              Компонент для отображения одного комментария                  ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import React from 'react';
import { Comment } from '../types';
import { Avatar, AvatarImage, AvatarFallback } from './ui/Avatar';
import { router } from '../lib/router';

interface CommentCardProps {
  comment: Comment & {
    user?: {
      id: string;
      username: string;
      displayName?: string;
      display_name?: string;
      avatar_url?: string;
      avatar?: string;
    };
  };
}

export const CommentCard: React.FC<CommentCardProps> = ({ comment }) => {
  const user = comment.user; // Бэкенд (Промпт 5.4) должен возвращать 'user'

  if (!user) {
    return <div className="text-red-500 p-4">Ошибка: Автор комментария не загружен</div>;
  }
  
  const navigateToProfile = (e: React.MouseEvent) => {
    e.stopPropagation();
    router.navigate('profile', { username: user.username });
  };

  const displayTime = new Date(comment.createdAt).toLocaleString('ru-RU');
  const displayName = user.displayName || user.display_name || user.username;
  const avatarUrl = user.avatar_url || user.avatar || '/default-avatar.png';
  
  // Обработка клика по карточке (предотвращаем навигацию)
  const handleCardClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <article 
      className="flex space-x-4 p-4 border-b border-gray-700 hover:bg-gray-900/50"
      onClick={handleCardClick}
    >
      <Avatar onClick={navigateToProfile} className="cursor-pointer">
        <AvatarImage src={avatarUrl} />
        <AvatarFallback>{user.username.substring(0, 2).toUpperCase()}</AvatarFallback>
      </Avatar>

      <div className="flex flex-col w-full">
        {/* Заголовок */}
        <div className="flex items-center space-x-2">
          <span 
            onClick={navigateToProfile}
            className="font-bold hover:underline cursor-pointer"
          >
            {displayName}
          </span>
          <span className="text-gray-400">@{user.username}</span>
          <span className="text-gray-400">· {displayTime}</span>
        </div>

        {/* Контент */}
        <p className="text-white whitespace-pre-wrap mt-1">{comment.content}</p>
        
        {/* (Кнопки Лайк/Ответ для комментариев - TODO, Тема 7) */}
      </div>
    </article>
  );
};

