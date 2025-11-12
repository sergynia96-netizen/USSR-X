// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              WebSocket Server (Socket.IO) - Production-Ready                ║
// ║              Real-time обновления для USSR X с Redis Pub/Sub                ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import WebSocketServer from './server.js';

let wsServer;
let io;

/**
 * Инициализация production-ready WebSocket сервера
 * @param {http.Server} httpServer - HTTP сервер Express
 * @returns {Server} Socket.IO сервер
 */
export const initWebSocket = (httpServer) => {
  wsServer = new WebSocketServer(httpServer);
  io = wsServer.getIO();
  
  console.log('✅ [WebSocket] Production-ready Socket.IO server initialized with Redis adapter');
  return io;
};

/**
 * Хелпер для доступа к 'io' из других сервисов
 */
export const getSocketIOServer = () => {
  if (!io) {
    throw new Error('Socket.IO не инициализирован!');
  }
  return io;
};

/**
 * Хелпер для доступа к WebSocket server instance
 */
export const getWebSocketServer = () => {
  if (!wsServer) {
    throw new Error('WebSocket server не инициализирован!');
  }
  return wsServer;
};

