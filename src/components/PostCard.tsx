import { useState, useEffect } from 'react';
import { Heart, MessageCircle, Repeat2, Share, MoreHorizontal, Trash2, Eye } from 'lucide-react';
import { Post, User } from '../types';
import { linkifyText } from '../lib/hashtags';
import { router } from '../lib/router';

interface PostCardProps {
  post: Post;
  user: User;
  currentUserId: string;
  onLike: (postId: string) => void;
  onComment: (postId: string) => void;
  onRetweet: (postId: string) => void;
  onDelete?: (postId: string) => void;
  onImpression?: (postId: string) => void;
}

export function PostCard({
  post,
  user,
  currentUserId,
  onLike,
  onComment,
  onRetweet,
  onDelete,
  onImpression,
}: PostCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    // Track impression when post is viewed
    if (onImpression && !hasAnimated) {
      onImpression(post.id);
      setHasAnimated(true);
    }
  }, [post.id, onImpression, hasAnimated]);

  const timeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
    return `${Math.floor(seconds / 86400)}d`;
  };

  const isOwnPost = post.userId === currentUserId;

  // 💎 Промпт 5.10: Навигация на страницу поста
  const navigateToPost = () => {
    router.navigate('postDetail', { id: post.id });
  };

  return (
    <article 
      className="post-card animate-fade-in retro-effect cursor-pointer hover:bg-gray-900/30 transition-colors" 
      data-post-id={post.id}
      onClick={navigateToPost}
    >
      <div className="flex gap-3">
        {/* Avatar */}
        <div className="relative flex-shrink-0">
          <img
            src={user.avatar}
            alt={user.displayName}
            className="w-10 h-10 rounded-full object-cover cursor-pointer hover:opacity-90 transition-opacity"
          />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-start justify-between mb-1">
            <div className="flex items-center gap-1 flex-wrap min-w-0">
              <span className="font-bold hover:underline cursor-pointer text-sm sm:text-base truncate">
                {user.displayName}
              </span>
              {user.verified && (
                <svg viewBox="0 0 22 22" width="18" height="18" className="text-red-500 flex-shrink-0">
                  <path fill="currentColor" d="M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816zM9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z"></path>
                </svg>
              )}
              <span className="text-gray-500 text-sm truncate">{user.username}</span>
              <span className="text-gray-500">·</span>
              <span className="text-gray-500 text-sm flex-shrink-0">{timeAgo(post.createdAt)}</span>
            </div>

            {/* Menu */}
            <div className="relative flex-shrink-0">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-2 -mr-2 rounded-full hover:bg-red-600/10 text-gray-500 hover:text-red-500 transition-colors"
              >
                <MoreHorizontal size={18} />
              </button>

              {showMenu && (
                <div className="absolute right-0 mt-2 bg-black border border-gray-700 rounded-xl shadow-2xl z-10 min-w-[300px] overflow-hidden animate-fade-in">
                  {isOwnPost && onDelete && (
                    <button
                      onClick={() => {
                        onDelete(post.id);
                        setShowMenu(false);
                      }}
                      className="w-full px-4 py-3 text-left hover:bg-white/10 text-red-500 flex items-center gap-3 transition-colors font-bold"
                    >
                      <Trash2 size={18} />
                      Delete
                    </button>
                  )}
                  <button className="w-full px-4 py-3 text-left hover:bg-white/10 flex items-center gap-3 transition-colors">
                    <Share size={18} />
                    Copy link
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Post Content */}
          <div 
            className="text-gray-200 mb-3 whitespace-pre-wrap break-words text-sm sm:text-base"
            dangerouslySetInnerHTML={{ __html: linkifyText(post.content) }}
          />
          
          {/* Views Count */}
          {post.viewsCount !== undefined && post.viewsCount > 0 && (
            <div className="text-xs text-gray-500 mb-2 flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" />
              {formatCount(post.viewsCount)} views
            </div>
          )}

          {/* 💎 Промпт 9.8: ОБНОВЛЕННЫЙ РЕНДЕРИНГ МЕДИА */}
          {post.mediaUrls && post.mediaUrls.length > 0 && (
            <div className={`mb-3 grid gap-1 rounded-lg border border-gray-700 overflow-hidden ${
              post.mediaUrls.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
            }`}>
              {post.mediaUrls.map((url, index) => (
                <img
                  key={url}
                  src={url}
                  alt={`Post media ${index + 1}`}
                  className="w-full h-48 object-cover"
                  // (TODO: Добавить Lightbox/Modal onClick)
                />
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between max-w-md -ml-2 mt-3" onClick={(e) => e.stopPropagation()}>
            <ActionButton
              icon={<MessageCircle size={18} />}
              count={post.commentsCount}
              onClick={() => onComment(post.id)}
              color="blue"
            />

            <ActionButton
              icon={<Repeat2 size={18} />}
              count={post.retweetsCount}
              onClick={() => onRetweet(post.id)}
              active={post.isRetweeted}
              color="green"
            />

            <ActionButton
              icon={<Heart size={18} />}
              count={post.likesCount}
              onClick={() => onLike(post.id)}
              active={post.isLiked}
              color="red"
            />

            <ActionButton
              icon={<Share size={18} />}
              onClick={() => {}}
              color="gray"
            />
          </div>
        </div>
      </div>
    </article>
  );
}

function ActionButton({
  icon,
  count,
  onClick,
  active = false,
  color = 'gray',
}: {
  icon: React.ReactNode;
  count?: number;
  onClick: () => void;
  active?: boolean;
  color?: 'blue' | 'green' | 'red' | 'gray';
}) {
  const buttonClass = active 
    ? color === 'red' ? 'post-action-btn liked' 
    : color === 'green' ? 'post-action-btn retweeted' 
    : 'post-action-btn' 
    : 'post-action-btn';

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`${buttonClass} group`}
    >
      <div className="post-action-btn-inner">
        {icon}
      </div>
      {count !== undefined && count > 0 && (
        <span className="text-xs sm:text-sm">{formatCount(count)}</span>
      )}
    </button>
  );
}

function formatCount(count: number): string {
  if (count >= 1000000) {
    return `${(count / 1000000).toFixed(1)}M`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}K`;
  }
  return count.toString();
}
