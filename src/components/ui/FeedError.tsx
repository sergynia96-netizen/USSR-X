// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              FeedError Component (Промпт 2.6)                               ║
// ║              Компонент для отображения ошибки загрузки ленты                ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import React from 'react';

interface FeedErrorProps {
  error: string;
  onRetry: () => void; // Функция для повторной попытки
}

export const FeedError: React.FC<FeedErrorProps> = ({ error, onRetry }) => (
  <div className="border border-red-900 bg-red-800/20 text-red-300 p-6 m-4 rounded-lg text-center">
    <h3 className="text-xl font-bold mb-2">🚩 Ошибка Загрузки Ленты 🚩</h3>
    <p className="mb-4 text-gray-300">{error}</p>
    <button
      onClick={onRetry}
      className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors"
    >
      Попробовать снова
    </button>
  </div>
);

