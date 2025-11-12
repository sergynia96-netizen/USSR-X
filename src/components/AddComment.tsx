// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              AddComment Component                                           ║
// ║              Компонент для добавления комментария к посту                  ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import React, { useState } from 'react';
import { useStore } from '../hooks/useStore';
import { useAuthStore } from '../store/authStore';
import { Button } from './ui/Button';
import { Avatar, AvatarImage, AvatarFallback } from './ui/Avatar';
import toast from 'react-hot-toast';

interface AddCommentProps {
  postId: string;
}

export const AddComment: React.FC<AddCommentProps> = ({ postId }) => {
  // 1. Получаем 'addComment' (Промпт 6.7) и текущего юзера
  const { addComment } = useStore();
  const authUser = useAuthStore((state) => state.user);
  
  const [content, setContent] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  const handleSubmit = async () => {
    if (!content.trim() || isPosting) return;

    setIsPosting(true);
    console.log('📤 [AddComment] Отправка комментария в store...');
    
    try {
      // 💎 2. Вызываем store action (Промпт 6.7)
      await addComment(postId, content);
      
      // 3. Успех: Очищаем поле
      setContent('');
      toast.success('Ответ опубликован!');
    } catch (error: any) {
      // (Ошибка уже обработана в store (Промпт 6.8), 
      // но 'isPosting' нужно сбросить)
      console.error('❌ [AddComment] Ошибка (поймана в UI):', error);
    } finally {
      setIsPosting(false);
    }
  };

  if (!authUser) {
    return <div className="p-4 text-gray-400">Войдите, чтобы ответить</div>;
  }

  const avatarUrl = authUser.avatarUrl || '/default-avatar.png';
  const displayName = authUser.displayName || authUser.username;

  return (
    <div className="flex space-x-4 p-4 border-b border-gray-700">
      <Avatar>
        <AvatarImage src={avatarUrl} />
        <AvatarFallback>{authUser.username.substring(0, 2).toUpperCase()}</AvatarFallback>
      </Avatar>
      
      <div className="flex-1">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Оставить свой ответ..."
          className="w-full bg-gray-900 text-white p-2 outline-none resize-none rounded-lg border border-gray-700 focus:border-red-500"
          rows={3}
          disabled={isPosting}
          maxLength={2000}
        />
        
        <div className="flex justify-between items-center mt-2">
          <span className={`text-sm ${content.length > 2000 ? 'text-red-500' : 'text-gray-400'}`}>
            {2000 - content.length}
          </span>
          <Button 
            onClick={handleSubmit} 
            disabled={isPosting || !content.trim() || content.length > 2000}
          >
            {isPosting ? 'Отправка...' : 'Ответить'}
          </Button>
        </div>
      </div>
    </div>
  );
};

