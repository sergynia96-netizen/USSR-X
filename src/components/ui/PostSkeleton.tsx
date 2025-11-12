// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              PostSkeleton Component (Промпт 2.5)                             ║
// ║              Скелетон для отображения во время загрузки постов              ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import React from 'react';

export const PostSkeleton: React.FC = () => (
  <div className="border-b border-gray-700 p-4 w-full animate-pulse">
    <div className="flex space-x-3">
      {/* Аватар */}
      <div className="w-12 h-12 bg-gray-700 rounded-full flex-shrink-0"></div>
      <div className="flex-1 space-y-3 py-1">
        {/* Имя пользователя и время */}
        <div className="flex items-center space-x-2">
          <div className="h-4 bg-gray-700 rounded w-1/4"></div>
          <div className="h-3 bg-gray-700 rounded w-1/6"></div>
        </div>
        {/* Текст поста */}
        <div className="space-y-2">
          <div className="h-4 bg-gray-700 rounded w-full"></div>
          <div className="h-4 bg-gray-700 rounded w-5/6"></div>
          <div className="h-4 bg-gray-700 rounded w-4/6"></div>
        </div>
        {/* Медиа placeholder (опционально) */}
        <div className="h-48 bg-gray-700 rounded-lg"></div>
        {/* Кнопки действий */}
        <div className="flex justify-between max-w-xs pt-2">
          <div className="h-6 bg-gray-700 rounded w-16"></div>
          <div className="h-6 bg-gray-700 rounded w-16"></div>
          <div className="h-6 bg-gray-700 rounded w-16"></div>
        </div>
      </div>
    </div>
  </div>
);

