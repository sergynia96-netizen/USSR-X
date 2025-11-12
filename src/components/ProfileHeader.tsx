import React from 'react';
import { User } from '../types';
import { Button } from './ui/Button';
import { useStore } from '../hooks/useStore';
import { useAuthStore } from '../store/authStore';

interface ProfileHeaderProps {
  user: User & {
    stats?: {
      followers: number;
      following: number;
      posts: number;
    };
    isFollowing?: boolean;
    avatar_url?: string;
    cover_url?: string;
  };
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({ user }) => {
  const { toggleFollow } = useStore();
  const currentUser = useAuthStore((state) => state.user);
  
  const isMyProfile = currentUser?.id === user.id;

  // Адаптируем данные под разные форматы
  const avatarUrl = user.avatar_url || user.avatar;
  const coverUrl = user.cover_url || user.coverUrl;
  const displayName = user.displayName || user.display_name || user.username;
  const stats = user.stats || {
    followers: user.followersCount || 0,
    following: user.followingCount || 0,
    posts: user.postsCount || 0,
  };
  const isFollowing = user.isFollowing || false;

  return (
    <div className="border-b border-gray-700">
      {/* Cover Image */}
      <div className="relative h-48 bg-gray-800 overflow-hidden">
        {coverUrl ? (
          <img 
            src={coverUrl} 
            alt={`${displayName} cover`}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-red-900/50 via-gray-900 to-black" />
        )}
      </div>
      
      {/* Profile Info */}
      <div className="flex justify-between items-end -mt-16 px-4 pb-4">
        {/* Avatar */}
        <div className="relative">
          <img 
            src={avatarUrl || '/default-avatar.png'} 
            alt={displayName}
            className="w-32 h-32 rounded-full border-4 border-black bg-black object-cover"
          />
        </div>
        
        {/* Action Button */}
        <div className="mt-16">
          {isMyProfile ? (
            <Button variant="outline">Редактировать</Button>
          ) : (
            <Button 
              onClick={() => toggleFollow(user.username)}
              variant={isFollowing ? 'destructive' : 'default'}
            >
              {isFollowing ? 'Отписаться' : 'Подписаться'}
            </Button>
          )}
        </div>
      </div>

      {/* User Info */}
      <div className="px-4 pb-4">
        <h2 className="text-2xl font-bold">{displayName}</h2>
        <p className="text-gray-400">@{user.username}</p>
        {user.bio && (
          <p className="mt-2 text-gray-300">{user.bio}</p>
        )}
        <div className="flex space-x-4 mt-4">
          <span className="text-gray-400">
            <span className="font-bold text-white">{stats.following}</span> Подписки
          </span>
          <span className="text-gray-400">
            <span className="font-bold text-white">{stats.followers}</span> Подписчики
          </span>
          <span className="text-gray-400">
            <span className="font-bold text-white">{stats.posts}</span> Посты
          </span>
        </div>
      </div>
    </div>
  );
};

