/**
 * Колокольчик уведомлений (Discord стиль)
 */

import { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { apiClient } from '@/lib/api/auth-client';
import { on } from '@/lib/socket';
import { formatDistanceToNow } from 'date-fns';
import { ru } from 'date-fns/locale';

interface Notification {
  id: number;
  type: string;
  actor_username: string;
  actor_display_name: string;
  actor_avatar_url?: string;
  post_id?: number;
  comment_id?: number;
  created_at: string;
  is_read: boolean;
}

export function NotificationBell() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    loadNotifications();
    loadUnreadCount();

    // WebSocket слушатель (только если socket инициализирован)
    const unsubscribe = on('notification', handleNewNotification);

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  async function loadNotifications() {
    try {
      const response = await apiClient.get<{
        success: boolean;
        notifications: Notification[];
      }>('/api/notifications');
      setNotifications(response.notifications || []);
    } catch (error) {
      console.error('Ошибка загрузки уведомлений:', error);
    }
  }

  async function loadUnreadCount() {
    try {
      const response = await apiClient.get<{
        success: boolean;
        count: number;
      }>('/api/notifications/unread');
      setUnreadCount(response.count || 0);
    } catch (error) {
      console.error('Ошибка загрузки счетчика:', error);
    }
  }

  function handleNewNotification(notification: any) {
    setNotifications(prev => [notification, ...prev]);
    setUnreadCount(prev => prev + 1);
    // Звуковое уведомление (опционально)
    // new Audio('/notification.mp3').play();
  }

  async function markAsRead() {
    try {
      await apiClient.post('/api/notifications/read');
      setUnreadCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (error) {
      console.error('Ошибка отметки уведомлений:', error);
    }
  }

  function getNotificationText(notification: Notification) {
    switch (notification.type) {
      case 'like':
        return 'поставил(а) лайк вашему посту ❤️';
      case 'repost':
        return 'репостнул(а) ваш пост 🔄';
      case 'comment':
        return 'прокомментировал(а) ваш пост 💬';
      case 'follow':
        return 'подписался на вас 👥';
      case 'mention':
        return 'упомянул(а) вас 📢';
      default:
        return 'новое взаимодействие';
    }
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative text-gray-400 hover:text-soviet-gold-400"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <Badge
              className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 bg-soviet-red-600 text-white text-xs"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-96 p-0 bg-black border-soviet-red-600/30"
        align="end"
      >
        <div className="p-4 border-b border-soviet-red-600/30 flex items-center justify-between">
          <h3 className="font-bold text-soviet-gold-400">Уведомления</h3>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={markAsRead}
              className="text-xs text-gray-400 hover:text-soviet-gold-400"
            >
              Прочитать все
            </Button>
          )}
        </div>
        <ScrollArea className="h-96">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <Bell className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>Уведомлений пока нет</p>
            </div>
          ) : (
            <div className="divide-y divide-soviet-red-600/20">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 hover:bg-soviet-red-600/10 cursor-pointer transition-colors ${
                    !notification.is_read ? 'bg-soviet-red-600/5' : ''
                  }`}
                  onClick={() => {
                    if (notification.post_id) {
                      window.location.href = `/posts/${notification.post_id}`;
                    }
                    setIsOpen(false);
                  }}
                >
                  <div className="flex gap-3">
                    <Avatar className="w-10 h-10 border-2 border-soviet-gold-400">
                      <AvatarImage
                        src={notification.actor_avatar_url || '/default-avatar.png'}
                        alt={notification.actor_display_name}
                      />
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white">
                        <span className="font-semibold text-soviet-gold-400">
                          {notification.actor_display_name}
                        </span>{' '}
                        <span className="text-gray-400">
                          {getNotificationText(notification)}
                        </span>
                      </p>
                      <time className="text-xs text-gray-500">
                        {formatDistanceToNow(new Date(notification.created_at), {
                          addSuffix: true,
                          locale: ru
                        })}
                      </time>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}

