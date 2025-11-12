// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              WebSocket Service with JWT Authentication                      ║
// ║              Сервис управления WebSocket подключением через Socket.IO     ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/store/authStore';

const BACKEND_URL = import.meta.env.VITE_WEBSOCKET_URL || 'http://localhost:3000';

let socket: Socket | null = null;
let currentToken: string | null = null;

// Русский: Инициализация Socket.IO подключения с JWT токеном
export function initializeSocket(userId: string, accessToken?: string | null): Socket {
  // Получаем актуальный токен из store, если не передан явно
  const token = accessToken ?? useAuthStore.getState().accessToken;
  
  // Если токен изменился или сокет не подключен - переподключаемся
  const shouldReconnect = !socket?.connected || currentToken !== token;
  
  if (socket?.connected && !shouldReconnect) {
    console.log('✅ Socket already connected with same token, reusing existing connection');
    return socket;
  }

  // Если есть старое подключение с другим токеном - отключаем его
  if (socket && shouldReconnect) {
    console.log('🔄 Token changed or socket disconnected, reconnecting...');
    socket.disconnect();
    socket = null;
  }

  console.log(`🔌 Connecting to backend WebSocket: ${BACKEND_URL}`);
  console.log(`🔌 Connecting to WebSocket with token: ${token ? 'Yes' : 'No'}`);
  
  // КРИТИЧНО: Передаем JWT токен в auth для безопасного подключения
  socket = io(BACKEND_URL, {
    auth: {
      userId,
      token: token || undefined, // Передаем токен, если он есть
    },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
    timeout: 10000,
  });

  // Сохраняем текущий токен для проверки изменений
  currentToken = token;

  // Connection events
  socket.on('connect', () => {
    console.log('✅ WebSocket connected to backend:', socket?.id);
  });

  socket.on('disconnect', (reason) => {
    console.log('❌ WebSocket disconnected:', reason);
  });

  socket.on('connect_error', (error) => {
    console.error('WebSocket connection error:', error.message);
  });

  socket.on('reconnect', (attemptNumber) => {
    console.log(`🔄 WebSocket reconnected after ${attemptNumber} attempts`);
  });

  socket.on('reconnect_attempt', (attemptNumber) => {
    console.log(`🔄 Reconnection attempt ${attemptNumber}...`);
  });

  socket.on('reconnect_failed', () => {
    console.error('❌ WebSocket reconnection failed after all attempts');
  });

  return socket;
}

// Русский: Получить текущее Socket.IO подключение
export function getSocket(): Socket | null {
  return socket;
}

// Русский: Отключить Socket.IO
export function disconnectSocket(): void {
  if (socket) {
    console.log('👋 Disconnecting WebSocket...');
    socket.disconnect();
    socket = null;
    currentToken = null; // Сбрасываем токен при отключении
  }
}

// Русский: Emit событие в backend
export function emit(event: string, data?: any): void {
  if (socket?.connected) {
    socket.emit(event, data);
  } else {
    console.warn(`⚠️ Cannot emit "${event}": Socket not connected`);
  }
}

// Русский: Подписка на событие
export function on(event: string, callback: (data: any) => void): () => void {
  if (!socket) {
    console.warn(`⚠️ Cannot listen to "${event}": Socket not initialized`);
    return () => {};
  }

  socket.on(event, callback);
  
  // Return unsubscribe function
  return () => {
    socket?.off(event, callback);
  };
}

// Русский: Проверка статуса подключения
export function isConnected(): boolean {
  return socket?.connected ?? false;
}

export default {
  initialize: initializeSocket,
  get: getSocket,
  disconnect: disconnectSocket,
  emit,
  on,
  isConnected,
};

