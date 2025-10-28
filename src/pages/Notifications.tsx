import React, { useState } from 'react';
import { Heart, Repeat2, MessageCircle, UserPlus, Users, AtSign, Settings, Flag } from 'lucide-react';
import { User } from '../types';

interface Notification {
  id: string;
  type: 'like' | 'retweet' | 'comment' | 'follow' | 'mention' | 'community';
  user: User;
  content?: string;
  timestamp: Date;
  read: boolean;
  postId?: string;
}

export function Notifications({ currentUser, users }: { currentUser: User; users: User[] }) {
  const [activeTab, setActiveTab] = useState<'all' | 'mentions'>('all');
  const [notifications] = useState<Notification[]>(generateMockNotifications(users));

  const filteredNotifications = activeTab === 'all'
    ? notifications
    : notifications.filter(n => n.type === 'mention');

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen">
      {/* Header - Mobile Only */}
      <div className="sticky top-0 z-10 backdrop-blur-xl bg-black/80 border-b border-gray-800 sm:hidden">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-4">
            <h1 className="font-bold text-2xl">Notifications</h1>
            <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
              <Settings size={20} />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-800">
            <button
              onClick={() => setActiveTab('all')}
              className={`flex-1 py-3 font-semibold transition-colors ${
                activeTab === 'all'
                  ? 'text-white border-b-4 border-red-600'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              All
              {unreadCount > 0 && (
                <span className="ml-2 bg-red-600 text-white text-xs rounded-full px-2 py-0.5">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('mentions')}
              className={`flex-1 py-3 font-semibold transition-colors ${
                activeTab === 'mentions'
                  ? 'text-white border-b-4 border-red-600'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              Mentions
            </button>
          </div>
        </div>
      </div>

      {/* Notifications List */}
      <div className="max-w-4xl mx-auto">
        {filteredNotifications.map(notification => (
          <NotificationItem
            key={notification.id}
            notification={notification}
          />
        ))}

        {filteredNotifications.length === 0 && (
          <div className="p-12 text-center">
            <h3 className="font-bold text-xl mb-2">No notifications yet</h3>
            <p className="text-gray-500">
              When someone interacts with your posts, you'll see it here
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function NotificationItem({ notification }: { notification: Notification }) {
  const getIcon = () => {
    switch (notification.type) {
      case 'like':
        return <Heart size={20} className="text-pink-500" fill="currentColor" />;
      case 'retweet':
        return <Repeat2 size={20} className="text-green-500" />;
      case 'comment':
        return <MessageCircle size={20} className="text-blue-500" />;
      case 'follow':
        return <UserPlus size={20} className="text-red-500" />;
      case 'mention':
        return <AtSign size={20} className="text-yellow-500" />;
      case 'community':
        return <Users size={20} className="text-purple-500" />;
      default:
        return null;
    }
  };

  const getText = () => {
    switch (notification.type) {
      case 'like':
        return 'liked your post';
      case 'retweet':
        return 'retweeted your post';
      case 'comment':
        return 'commented on your post';
      case 'follow':
        return 'started following you';
      case 'mention':
        return 'mentioned you';
      case 'community':
        return 'invited you to a community';
      default:
        return '';
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    if (days < 7) return `${days}d`;
    return date.toLocaleDateString();
  };

  return (
    <div
      className={`p-4 border-b border-gray-800 hover:bg-white/5 cursor-pointer transition-colors ${
        !notification.read ? 'bg-red-600/5' : ''
      }`}
    >
      <div className="flex gap-3">
        <div className="flex-shrink-0 pt-1">
          {getIcon()}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-3 mb-2">
            <img
              src={notification.user.avatar}
              alt={notification.user.displayName}
              className="w-8 h-8 rounded-full object-cover"
            />
            <div className="flex-1">
              <div className="flex items-baseline gap-1 flex-wrap">
                <span className="font-bold hover:underline">
                  {notification.user.displayName}
                </span>
                <span className="text-gray-500 text-sm">{getText()}</span>
                <span className="text-gray-600 text-sm">· {formatTime(notification.timestamp)}</span>
              </div>
              
              {notification.content && (
                <p className="text-gray-400 text-sm mt-1">
                  {notification.content}
                </p>
              )}
            </div>
          </div>

          {notification.type === 'follow' && (
            <button className="btn-primary text-sm px-4 py-1.5 min-h-0 mt-2">
              Follow back
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function generateMockNotifications(users: User[]): Notification[] {
  return [
    {
      id: '1',
      type: 'like',
      user: users[1] || users[0],
      timestamp: new Date(Date.now() - 1000 * 60 * 5),
      read: false,
    },
    {
      id: '2',
      type: 'retweet',
      user: users[2] || users[0],
      timestamp: new Date(Date.now() - 1000 * 60 * 15),
      read: false,
    },
    {
      id: '3',
      type: 'follow',
      user: users[3] || users[0],
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      read: false,
    },
    {
      id: '4',
      type: 'comment',
      user: users[4] || users[0],
      content: 'Great post, comrade! Love the Soviet aesthetic',
      timestamp: new Date(Date.now() - 1000 * 60 * 60),
      read: true,
    },
    {
      id: '5',
      type: 'mention',
      user: users[1] || users[0],
      content: 'Check out this amazing feature by @you!',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
      read: true,
    },
  ];
}
