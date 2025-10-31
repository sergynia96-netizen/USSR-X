// Русский: Унифицированный WebSocket сервис
export function setupWebSocket(io) {
  console.log('✅ WebSocket service initialized');

  io.on('connection', (socket) => {
    console.log(`👤 User connected: ${socket.id}`);

    // Русский: Базовые события
    socket.on('join_room', (roomId) => {
      socket.join(roomId);
      console.log(`User ${socket.id} joined room ${roomId}`);
    });

    socket.on('leave_room', (roomId) => {
      socket.leave(roomId);
      console.log(`User ${socket.id} left room ${roomId}`);
    });

    socket.on('message', (data) => {
      socket.to(data.roomId).emit('message', {
        ...data,
        timestamp: new Date().toISOString(),
      });
    });

    socket.on('disconnect', () => {
      console.log(`👋 User disconnected: ${socket.id}`);
    });
  });

  return io;
}

