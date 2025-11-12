// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              WebSocket Client (Socket.IO)                                  ║
// ║              Real-time обновления для USSR X                                ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';
import { Post, Comment, Notification } from '../types';
import { store } from './store';

let socket: Socket | null = null;

const VITE_WEBSOCKET_URL = import.meta.env.VITE_WEBSOCKET_URL || 'http://localhost:3000';

/**
 * 💎 Промпт 8.5: Инициализация WebSocket клиента
 */
export const initWebSocket = () => {
  // 1. Предотвращаем двойное подключение
  if (socket) {
    console.warn('[WS Client] WebSocket уже инициализирован.');
    return;
  }

  console.log('🔌 [WS Client] Инициализация WebSocket...');

  // 2. ‼️ Получаем токен из Zustand (authStore)
  const token = useAuthStore.getState().accessToken;

  if (!token) {
    console.error('❌ [WS Client] Не удалось подключиться: нет токена в store.');
    return;
  }

  socket = io(VITE_WEBSOCKET_URL, {
    transports: ['websocket'],
    // 💎 3. Отправляем токен для Middleware (Промпт 8.1)
    auth: { token }
  });

  socket.on('connect', () => {
    console.log('✅ [WS Client] Успешно подключено, ID:', socket?.id);
  });

  socket.on('disconnect', (reason) => {
    console.warn('❌ [WS Client] Отключено:', reason);
  });

  socket.on('connect_error', (err) => {
    console.error('❌ [WS Client] Ошибка подключения:', err.message);
    // (Здесь можно вызвать 'logout', если ошибка 'Authentication error')
    if (err.message.includes('Authentication error')) {
      useAuthStore.getState().logout();
    }
  });

  // 💎 4. Регистрируем обработчики (Промпты 8.7, 8.8, 8.9, 8.10)
  registerSocketListeners(socket);
};

/**
 * 💎 Хелпер для доступа к сокету
 */
export const getSocket = (): Socket | null => {
  return socket;
};

/**
 * 💎 Хелпер для отключения
 */
export const disconnectWebSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    console.log('🛑 [WS Client] Соединение принудительно разорвано.');
  }
};

/**
 * 💎 Промпт 8.7, 8.8, 8.9, 8.10: Регистрация обработчиков WebSocket событий
 */
const registerSocketListeners = (socket: Socket) => {
  // 💎 1. Обработка статуса "Онлайн" (Промпт 8.3)
  socket.on('user_online', (data: { userId: string }) => {
    console.log(`🟢 [WS Client] ${data.userId} в сети`);
    store.setUserOnlineStatus(data.userId, true);
  });

  // 💎 2. Обработка статуса "Офлайн" (Промпт 8.4)
  socket.on('user_offline', (data: { userId: string }) => {
    console.log(`⚪️ [WS Client] ${data.userId} не в сети`);
    store.setUserOnlineStatus(data.userId, false);
  });

  // 💎 3. Обработка "Новый Пост" (Промпт 8.8)
  socket.on('new_post', (data: Post | { post: Post }) => {
    // Обрабатываем оба формата: прямой Post или { post: Post }
    const post = 'post' in data ? data.post : data;
    store.prependPost(post);
  });

  // 💎 4. Обработка "Уведомление" (Промпт 8.9)
  socket.on('notification', (notification: Notification) => {
    store.addNotification(notification);
  });

  // 💎 5. Обработка "Новый Комментарий" (Промпт 8.10)
  socket.on('new_comment', (comment: Comment) => {
    store.prependComment(comment);
  });
};

