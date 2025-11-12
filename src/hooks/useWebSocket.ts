// ╔════════════════════════════════════════════════════════════════════════════╗
// ║              USSR X - WebSocket React Hooks                                ║
// ║              React hooks для работы с WebSocket клиентом                   ║
// ╚════════════════════════════════════════════════════════════════════════════╝

import { useEffect, useState } from 'react';
import { wsClient } from '../lib/services/websocket-client';
import { useAuthStore } from '../store/authStore';

export function useWebSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    // Connect on mount
    wsClient.connect();

    // Listen to connection status
    const unsubscribe = wsClient.on('connection_status', (data: any) => {
      setIsConnected(data.connected);
    });

    // Cleanup
    return () => {
      unsubscribe();
      wsClient.disconnect();
    };
  }, [isAuthenticated]);

  return { isConnected, wsClient };
}

export function useNotifications() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const unsubscribeNotif = wsClient.on('notification', (notification: any) => {
      setNotifications(prev => [notification, ...prev]);
      setUnreadCount(prev => prev + 1);
    });

    const unsubscribeCount = wsClient.on('unread_count', (data: any) => {
      setUnreadCount(data.count);
    });

    return () => {
      unsubscribeNotif();
      unsubscribeCount();
    };
  }, []);

  const markAsRead = (notificationId: string) => {
    wsClient.markNotificationRead(notificationId);
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  return { notifications, unreadCount, markAsRead };
}

export function useTypingIndicator(chatId: string) {
  const [typingUsers, setTypingUsers] = useState<string[]>([]);

  useEffect(() => {
    const unsubscribeTyping = wsClient.on('user_typing', (data: any) => {
      if (data.chatId === chatId) {
        setTypingUsers(prev => {
          if (!prev.includes(data.username)) {
            return [...prev, data.username];
          }
          return prev;
        });
      }
    });

    const unsubscribeStopTyping = wsClient.on('user_stopped_typing', (data: any) => {
      if (data.chatId === chatId) {
        setTypingUsers(prev => prev.filter(u => u !== data.username));
      }
    });

    return () => {
      unsubscribeTyping();
      unsubscribeStopTyping();
    };
  }, [chatId]);

  const startTyping = () => wsClient.startTyping(chatId);
  const stopTyping = () => wsClient.stopTyping(chatId);

  return { typingUsers, startTyping, stopTyping };
}

export function useChat(chatId: string) {
  const [messages, setMessages] = useState<any[]>([]);

  useEffect(() => {
    if (!chatId) return;

    // Join chat room
    wsClient.joinChats([chatId]);

    const unsubscribe = wsClient.on('new_message', (message: any) => {
      if (message.chatId === chatId) {
        setMessages(prev => [...prev, message]);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [chatId]);

  const sendMessage = (content: string, mediaUrl?: string) => {
    wsClient.sendMessage(chatId, content, mediaUrl);
  };

  const markAsRead = (messageIds: string[]) => {
    wsClient.markMessagesRead(chatId, messageIds);
  };

  return { messages, sendMessage, markAsRead };
}

export function useFeed() {
  const [newPosts, setNewPosts] = useState<any[]>([]);

  useEffect(() => {
    const unsubscribe = wsClient.on('new_post', (post: any) => {
      setNewPosts(prev => [post, ...prev]);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const subscribeToPost = (postId: string) => {
    wsClient.subscribeToPost(postId);
  };

  const unsubscribeFromPost = (postId: string) => {
    wsClient.unsubscribeFromPost(postId);
  };

  return { newPosts, subscribeToPost, unsubscribeFromPost };
}

