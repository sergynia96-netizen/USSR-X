/**
 * AI-Powered Recommendations Component
 * Умные рекомендации пользователей, постов и сообществ
 */

import React from 'react';
import { Users, Sparkles, UserPlus } from 'lucide-react';
import { User } from '../types';
import { motion } from 'motion/react';

interface RecommendationsProps {
  users: User[];
  onFollow?: (userId: string) => void;
}

export function Recommendations({ users, onFollow }: RecommendationsProps) {
  return (
    <div className="bg-gray-900 rounded-2xl overflow-hidden border border-gray-800">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <Sparkles size={20} className="text-yellow-400" />
          <h2 className="text-xl">Рекомендации для вас</h2>
        </div>
      </div>

      {/* User Recommendations */}
      <div className="divide-y divide-gray-800">
        {users.slice(0, 3).map((user, index) => (
          <motion.div
            key={user.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="px-4 py-3 hover:bg-gray-800/50 transition-colors"
          >
            <div className="flex items-start gap-3">
              {/* Avatar */}
              <div className="relative">
                <img
                  src={user.avatar}
                  alt={user.displayName}
                  className="w-12 h-12 rounded-full object-cover"
                />
                {user.verified && (
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-red-600 rounded-full flex items-center justify-center border-2 border-gray-900">
                    <svg viewBox="0 0 24 24" width="12" height="12" fill="white">
                      <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                    </svg>
                  </div>
                )}
              </div>

              {/* User Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1 mb-0.5">
                  <span className="truncate">{user.displayName}</span>
                  {user.partyRank && (
                    <span className="px-1.5 py-0.5 bg-red-500/20 text-red-400 border border-red-500/30 rounded text-xs flex-shrink-0">
                      {user.partyRank}
                    </span>
                  )}
                </div>
                <p className="text-gray-500 text-sm mb-2">{user.username}</p>
                
                {/* Stats */}
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <span>{user.followersCount?.toLocaleString()} подписчиков</span>
                  <span>•</span>
                  <span>{user.postsCount} постов</span>
                </div>

                {/* Reason */}
                <div className="mt-2 text-xs text-gray-600 flex items-center gap-1">
                  <Sparkles size={12} className="text-yellow-500/50" />
                  <span>Похожие интересы</span>
                </div>
              </div>

              {/* Follow Button */}
              <button
                onClick={() => onFollow?.(user.id)}
                className="px-4 py-1.5 bg-white text-black rounded-full hover:bg-gray-200 transition-colors flex-shrink-0 text-sm flex items-center gap-1.5"
              >
                <UserPlus size={14} />
                Follow
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Show More */}
      <button className="w-full text-red-500 hover:bg-white/5 px-4 py-3 text-left text-sm transition-colors">
        Показать больше
      </button>
    </div>
  );
}
