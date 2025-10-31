// Русский: Сервис управления WebSocket подключением через Socket.IO
import { io, Socket } from 'socket.io-client';

const BACKEND_URL = import.meta.env.VITE_WEBSOCKET_URL || 'http://localhost:3000';

let socket: Socket | null = null;

// Русский: Инициализация Socket.IO подключения
export function initializeSocket(userId: string): Socket {
  if (socket?.connected) {
    console.log('✅ Socket already connected, reusing existing connection');
    return socket;
  }

  console.log(`🔌 Connecting to backend WebSocket: ${BACKEND_URL}`);
  
  socket = io(BACKEND_URL, {
    auth: { userId },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
    timeout: 10000,
  });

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

