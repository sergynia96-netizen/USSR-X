// 💎 Промпт 3.6: Обновленный CreatePost.tsx
import React, { useState } from 'react';
import { useStore } from '../hooks/useStore'; // 💎 Используем хук из hooks/useStore
import { useAuthStore } from '../store/authStore'; // 💎 Получаем user из authStore
import { Button } from './ui/Button';
import { Avatar, AvatarImage, AvatarFallback } from './ui/Avatar';
import { api } from '../lib/api/client'; // 💎 Промпт 9.7: Импорт API
import { Plus, X } from 'lucide-react';
import toast from 'react-hot-toast'; // 💎 Добавляем toast для уведомлений

export const CreatePost: React.FC = () => {
  // 1. Получаем 'addPost' (Промпт 3.7) и состояние загрузки
  const { addPost, isLoadingPosts } = useStore();
  // 💎 Получаем user из authStore
  const user = useAuthStore((state) => state.user);
  
  const [content, setContent] = useState('');
  const [isPosting, setIsPosting] = useState(false); // Локальный лоадер

  // 💎 Промпт 9.7: НОВЫЙ STATE
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // 💎 Промпт 3.9: Счетчик символов
  const MAX_CHARS = 5000;
  const charsLeft = MAX_CHARS - content.length;
  const isOverLimit = charsLeft < 0;

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
  };

  // 💎 Промпт 9.7: HANDLER ВЫБОРА ФАЙЛА
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files || event.target.files.length === 0) return;

    const file = event.target.files[0];
    if (mediaUrls.length >= 4) { // (Лимит на 4 фото)
      setUploadError('Можно загрузить не более 4 изображений');
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    try {
      // 💎 ВЫЗОВ API (Промпт 9.6)
      const response = await api.media.upload(file);
      if (response.success) {
        // 💎 Сохраняем URL
        setMediaUrls((prev) => [...prev, response.url]);
      } else {
        throw new Error(response.message);
      }
    } catch (error: any) {
      console.error('❌ [CreatePost] Ошибка загрузки:', error.message);
      setUploadError(error.message);
    } finally {
      setIsUploading(false);
      // Очищаем <input>
      event.target.value = '';
    }
  };

  // 💎 Промпт 9.7: HANDLER ОТПРАВКИ ПОСТА (ОБНОВЛЕНИЕ)
  const handleSubmit = async () => {
    // ‼️ Отправляем 'mediaUrls' в 'addPost'
    if (!content.trim() && mediaUrls.length === 0) {
      console.warn('⚠️ [CreatePost] Пустой пост, отправка отменена');
      return;
    }
    if (isPosting || isOverLimit) {
      console.warn('⚠️ [CreatePost] Пост уже отправляется или превышен лимит символов');
      return;
    }

    setIsPosting(true);
    console.log('📤 [CreatePost] Начало отправки поста...', {
      contentLength: content.length,
      mediaCount: mediaUrls.length,
      hasUser: !!user
    });

    try {
      // 💎 ПЕРЕДАЕМ URL В STORE (Промпт 3.7)
      console.log('📤 [CreatePost] Вызов addPost...');
      await addPost(content.trim(), mediaUrls);
      console.log('✅ [CreatePost] addPost завершен успешно');

      // Успех: Очищаем поля
      setContent('');
      setMediaUrls([]); // 👈 Очищаем медиа
      console.log('✅ [CreatePost] Поля очищены, пост опубликован');
      
      // 💎 Показываем уведомление об успехе
      toast.success('Пост успешно опубликован!');
    } catch (error: any) {
      // 💎 УЛУЧШЕННАЯ ОБРАБОТКА ОШИБОК
      console.error('❌ [CreatePost] КРИТИЧЕСКАЯ ОШИБКА при создании поста:', error);
      console.error('   [CreatePost] Детали ошибки:', {
        message: error?.message,
        stack: error?.stack,
        name: error?.name
      });
      
      // Показываем пользователю ошибку
      alert(`Ошибка публикации: ${error?.message || 'Неизвестная ошибка'}`);
    } finally {
      setIsPosting(false);
      console.log('🔄 [CreatePost] handleSubmit завершен, isPosting = false');
    }
  };

  // 💎 Промпт 9.7: HANDLER УДАЛЕНИЯ МЕДИА
  const removeMedia = (urlToRemove: string) => {
    setMediaUrls((prev) => prev.filter(url => url !== urlToRemove));
  };

  if (!user) {
    return null; // Не показывать, если юзер не вошел
  }

  const isDisabled = isLoadingPosts || isPosting || isUploading;

  return (
    <div className="flex space-x-4 p-4 border-b border-gray-700">
      <Avatar>
        <AvatarImage src={user.avatarUrl} />
        <AvatarFallback>{user.username.substring(0, 2).toUpperCase()}</AvatarFallback>
      </Avatar>
      
      <div className="flex-1">
        <textarea
          value={content}
          onChange={handleContentChange} // 👈 Используем новый handler
          placeholder="Товарищ, что нового?"
          className={`w-full bg-black text-white p-2 text-xl outline-none resize-none ${
            isOverLimit ? 'outline-red-500' : 'outline-none'
          }`} // 👈 Подсветка
          rows={3}
          disabled={isDisabled}
        />

        {/* 💎 Промпт 9.7: РЕНДЕРИНГ ПРЕВЬЮ */}
        {mediaUrls.length > 0 && (
          <div className="mt-2 grid grid-cols-2 gap-2">
            {mediaUrls.map((url) => (
              <div key={url} className="relative">
                <img src={url} alt="Preview" className="w-full h-40 object-cover rounded-lg" />
                <button
                  type="button"
                  onClick={() => removeMedia(url)}
                  className="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white rounded-full p-1 h-6 w-6 flex items-center justify-center"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* 💎 Промпт 9.7: ОШИБКА ЗАГРУЗКИ */}
        {uploadError && <p className="text-red-500 text-sm mt-2">{uploadError}</p>}

        <div className="flex justify-between items-center mt-2">
          <div className="flex items-center gap-2">
            {/* 💎 Промпт 9.7: КНОПКА ЗАГРУЗКИ */}
            <label className={`cursor-pointer ${isUploading ? 'opacity-50' : ''}`}>
              <Plus className="text-red-500" size={20} />
              <input
                type="file"
                className="hidden"
                accept="image/jpeg, image/png, image/webp"
                onChange={handleFileChange}
                disabled={isUploading || mediaUrls.length >= 4}
              />
            </label>

            {/* 💎 Промпт 3.9: СЧЕТЧИК СИМВОЛОВ */}
            <span className={`text-sm ${isOverLimit ? 'text-red-500' : 'text-gray-400'}`}>
              {charsLeft}
            </span>
          </div>

          {/* 💎 Промпт 3.9: КНОПКА (блокируем, если превышен лимит) */}
          <Button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleSubmit();
            }}
            disabled={isDisabled || (!content.trim() && mediaUrls.length === 0) || isOverLimit}
            type="button"
          >
            {isPosting ? 'Публикация...' : 'Опубликовать'}
          </Button>
        </div>
      </div>
    </div>
  );
};
