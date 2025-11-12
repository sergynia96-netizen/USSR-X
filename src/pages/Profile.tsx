import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Link as LinkIcon, Settings, Camera, MoreHorizontal, Mail, Bell, BellOff, Shield, UserPlus, UserMinus, TrendingUp, Award, Zap, Target, Star, FileText, Image as ImageIcon, MessageCircle, Heart, BarChart3, Medal, Repeat2, Eye, Sparkles, Globe, Wifi } from 'lucide-react';
import { User, Post } from '../types';
import { PostCard } from '../components/PostCard';
import { PartyCard } from '../components/PartyCard';
import { ProfileHeader } from '../components/ProfileHeader';
import { calculateLevel, pointsForNextLevel, getRankFromLevel } from '../lib/badges';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../hooks/useStore';
import { useAuthStore } from '../store/authStore';
import { router } from '../lib/router';

export function Profile({ user: userProp, currentUser: currentUserProp, posts: postsProp, users: usersProp }: {
  user?: User;
  currentUser?: User;
  posts?: Post[];
  users?: User[];
}) {
  // 💎 Промпт 4.7: Используем store для загрузки данных профиля
  const { 
    currentProfile, 
    currentProfilePosts, 
    isLoadingProfile, 
    loadProfile 
  } = useStore();
  const authUser = useAuthStore((state) => state.user);
  
  // Извлекаем username из URL
  const getUsernameFromUrl = (): string | null => {
    const pathname = window.location.pathname;
    // Поддерживаем форматы: /profile/:username или /#/profile/:username
    const match = pathname.match(/\/profile\/([^\/]+)/) || 
                  window.location.hash.match(/\/profile\/([^\/]+)/);
    if (match && match[1]) {
      return match[1];
    }
    // Если username не найден в URL, пробуем получить из router params
    const params = router.getParams();
    if (params?.username) {
      return params.username;
    }
    // Fallback: используем username текущего пользователя
    if (authUser?.username) {
      return authUser.username;
    }
    return null;
  };

  const [activeTab, setActiveTab] = useState<'posts' | 'replies' | 'media' | 'likes' | 'party' | 'stats'>('posts');
  const [showEditModal, setShowEditModal] = useState(false);
  const [muteNotifications, setMuteNotifications] = useState(false);

  // 💎 Промпт 4.7: Загружаем профиль при монтировании или изменении username
  useEffect(() => {
    const username = getUsernameFromUrl();
    if (username) {
      console.log(`🏠 [Profile] Загрузка профиля для: @${username}`);
      loadProfile(username);
    }
  }, [loadProfile]);

  // Используем данные из store, если они есть, иначе fallback на пропсы
  const profileUser = currentProfile || userProp;
  const profilePosts = currentProfilePosts.length > 0 ? currentProfilePosts : (postsProp || []);
  const currentUser = authUser ? {
    id: String(authUser.id),
    username: authUser.username,
    displayName: authUser.displayName || authUser.username,
    avatar: authUser.avatarUrl || '',
    email: authUser.email || '',
    bio: '',
    coverUrl: '',
    isOnline: true,
    followersCount: authUser.stats?.followers || 0,
    followingCount: authUser.stats?.following || 0,
    postsCount: authUser.stats?.posts || 0,
    createdAt: new Date().toISOString(),
    verified: false,
  } : (currentUserProp || profileUser);

  if (!profileUser) {
    if (isLoadingProfile) {
      return (
        <div className="min-h-screen pb-20 flex items-center justify-center">
          <div className="text-red-500 text-2xl animate-pulse">🚩 Загрузка профиля...</div>
        </div>
      );
    }
    return (
      <div className="min-h-screen pb-20 flex items-center justify-center">
        <div className="text-red-500 text-xl">Профиль не найден</div>
      </div>
    );
  }

  const isOwnProfile = currentUser && profileUser.id === currentUser.id;

  // Calculate user stats
  const level = profileUser.level || calculateLevel(profileUser.points || 0);
  const nextLevelPoints = pointsForNextLevel(level);
  const currentPoints = profileUser.points || 0;
  const progressToNextLevel = ((currentPoints % nextLevelPoints) / nextLevelPoints) * 100;

  const userPosts = profilePosts.filter(p => p.userId === profileUser.id);
  const mediaPosts = userPosts.filter(p => p.mediaUrls && p.mediaUrls.length > 0);
  const likedPosts = profilePosts.filter(p => p.isLiked);
  const pinnedPost = userPosts[0]; // First post as pinned

  return (
    <div className="min-h-screen pb-20">
      {/* 💎 Промпт 4.10: Используем ProfileHeader компонент */}
      <ProfileHeader 
        user={{
          ...profileUser,
          avatar_url: profileUser.avatar,
          cover_url: profileUser.coverUrl,
          display_name: profileUser.displayName,
          stats: currentProfile ? {
            followers: (currentProfile as any).stats?.followers || profileUser.followersCount || 0,
            following: (currentProfile as any).stats?.following || profileUser.followingCount || 0,
            posts: (currentProfile as any).stats?.posts || profileUser.postsCount || 0,
          } : undefined,
          isFollowing: (currentProfile as any)?.isFollowing,
        }}
      />
      
      {/* Legacy Cover Photo (скрыт, т.к. используется ProfileHeader) */}
      <div className="hidden relative h-48 sm:h-64 bg-gradient-to-br from-red-900/50 via-gray-900 to-black overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDEwIEwgNDAgMTAgTSAxMCAwIEwgMTAgNDAgTSAwIDIwIEwgNDAgMjAgTSAyMCAwIEwgMjAgNDAgTSAwIDMwIEwgNDAgMzAgTSAzMCAwIEwgMzAgNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
        
        {/* Neon stars decoration */}
        <Star className="absolute top-8 left-8 w-8 h-8 text-red-500 opacity-30 star-rotate fill-red-500" />
        <Star className="absolute top-12 right-12 w-6 h-6 text-red-500 opacity-20 star-rotate fill-red-500" style={{animationDelay: '1s'}} />
        
        {isOwnProfile && (
          <button className="absolute bottom-4 right-4 p-2.5 bg-black/70 backdrop-blur-sm rounded-full hover:bg-black/90 transition-all border border-gray-700 hover:border-red-500/50 group">
            <Camera size={20} className="group-hover:text-red-400 transition-colors" />
          </button>
        )}
      </div>

      {/* Profile Info */}
      <div className="max-w-4xl mx-auto px-4 -mt-16 relative z-10">
        <div className="bg-black rounded-t-2xl pt-4 pb-0 border-x border-t border-gray-800 shadow-2xl">
          <div className="px-4">
            {/* Avatar and Actions */}
            <div className="flex justify-between items-start mb-4">
              <div className="relative -mt-20">
                <div className="relative group">
                  <div className="absolute -inset-1 bg-gradient-to-r from-red-600 via-yellow-600 to-red-600 rounded-full opacity-0 group-hover:opacity-75 blur transition duration-500 neon-pulse"></div>
                  <img
                    src={profileUser.avatar}
                    alt={profileUser.displayName}
                    className={`relative w-32 h-32 rounded-full object-cover border-4 border-black transition-all ${
                      profileUser.verified ? 'ring-2 ring-red-500 ring-offset-4 ring-offset-black' : ''
                    }`}
                  />
                  {profileUser.isOnline && (
                    <div className="absolute bottom-2 right-2 flex items-center justify-center">
                      <div className="absolute w-6 h-6 bg-green-500 rounded-full animate-ping opacity-75"></div>
                      <div className="relative w-6 h-6 bg-green-500 rounded-full border-4 border-black flex items-center justify-center">
                        <Wifi className="w-3 h-3 text-white" />
                      </div>
                    </div>
                  )}
                </div>
                {isOwnProfile && (
                  <button className="absolute bottom-0 right-0 p-2.5 bg-gradient-to-br from-red-600 to-red-800 border-4 border-black rounded-full hover:from-red-500 hover:to-red-700 transition-all group shadow-lg neon-glow-red">
                    <Camera size={18} className="text-white" />
                  </button>
                )}
              </div>

              <div className="flex gap-2 flex-wrap justify-end">
                {isOwnProfile ? (
                  <>
                    <button 
                      onClick={() => setShowEditModal(true)}
                      className="px-4 py-2 bg-gradient-to-r from-gray-800 to-gray-900 border border-gray-700 rounded-full hover:border-red-500/50 transition-all flex items-center gap-2 group shadow-lg"
                    >
                      <Settings size={16} className="group-hover:rotate-90 transition-transform duration-300" />
                      <span>Edit profile</span>
                    </button>
                  </>
                ) : (
                  <>
                    <AnimatePresence mode="wait">
                      <motion.button
                        key={isFollowing ? 'following' : 'follow'}
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        onClick={handleFollowToggle}
                        className={`btn-primary px-6 flex items-center gap-2 ${
                          isFollowing ? 'bg-transparent border border-gray-700 hover:border-red-500 hover:bg-red-500/10' : ''
                        }`}
                      >
                        {isFollowing ? (
                          <>
                            <UserMinus size={18} />
                            <span>Following</span>
                          </>
                        ) : (
                          <>
                            <UserPlus size={18} />
                            <span>Follow</span>
                          </>
                        )}
                      </motion.button>
                    </AnimatePresence>
                    
                    <button className="p-2.5 bg-gradient-to-br from-teal-900/30 to-gray-900 border border-teal-700/50 rounded-full hover:border-teal-500 transition-all group shadow-lg">
                      <Mail size={18} className="text-teal-400 group-hover:scale-110 transition-transform" />
                    </button>
                    
                    <button 
                      onClick={() => setMuteNotifications(!muteNotifications)}
                      className="p-2.5 bg-gradient-to-br from-yellow-900/30 to-gray-900 border border-yellow-700/50 rounded-full hover:border-yellow-500 transition-all group shadow-lg"
                    >
                      {muteNotifications ? (
                        <BellOff size={18} className="text-yellow-400 group-hover:scale-110 transition-transform" />
                      ) : (
                        <Bell size={18} className="text-yellow-400 group-hover:scale-110 transition-transform group-hover:animate-pulse" />
                      )}
                    </button>
                    
                    <button className="p-2.5 bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-full hover:border-gray-500 transition-all group shadow-lg">
                      <MoreHorizontal size={18} className="group-hover:scale-110 transition-transform" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* User Info */}
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-2xl">{profileUser.displayName}</h1>
                {profileUser.verified && (
                  <motion.svg 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 15 }}
                    viewBox="0 0 22 22" 
                    width="24" 
                    height="24" 
                    className="text-red-500"
                  >
                    <path fill="currentColor" d="M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816zM9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z"></path>
                  </motion.svg>
                )}
                {profileUser.partyRank && (
                  <span className="px-2 py-0.5 bg-red-500/20 text-red-400 border border-red-500/30 rounded text-xs neon-glow-red">
                    {profileUser.partyRank}
                  </span>
                )}
              </div>
              <p className="text-gray-500 mb-3">@{profileUser.username}</p>
              
              {profileUser.bio && (
                <p className="text-gray-200 mb-3">{profileUser.bio}</p>
              )}

              {/* Metadata */}
              <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-3">
                {profileUser.location && (
                  <div className="flex items-center gap-1.5 group">
                    <MapPin size={16} className="text-red-500 group-hover:scale-110 transition-transform" />
                    <span>{profileUser.location}</span>
                  </div>
                )}
                {profileUser.website && (
                  <a
                    href={profileUser.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-red-500 hover:text-red-400 group transition-all"
                  >
                    <Globe size={16} className="group-hover:rotate-180 transition-transform duration-500" />
                    <span className="group-hover:underline">{profileUser.website}</span>
                  </a>
                )}
                <div className="flex items-center gap-1.5 group">
                  <Calendar size={16} className="text-gray-500 group-hover:text-red-500 transition-colors" />
                  <span>Joined {profileUser.createdAt ? new Date(profileUser.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'January 2024'}</span>
                </div>
              </div>

              {/* Following/Followers */}
              <div className="flex gap-4 text-sm">
                <button className="hover:underline transition-all">
                  <span className="text-white">{profileUser.followingCount?.toLocaleString() || 0}</span>
                  <span className="text-gray-500 ml-1">Following</span>
                </button>
                <button className="hover:underline transition-all">
                  <span className="text-white">{profileUser.followersCount?.toLocaleString() || 0}</span>
                  <span className="text-gray-500 ml-1">Followers</span>
                </button>
              </div>

              {/* Level Progress Bar - Apple Style */}
              {(profileUser.level || profileUser.points) && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-4 bg-gradient-to-br from-red-950/40 via-gray-900/50 to-gray-900/30 rounded-2xl border border-red-900/40 backdrop-blur-sm shadow-xl relative overflow-hidden"
                >
                  {/* Glow effect */}
                  <div className="absolute inset-0 bg-gradient-to-r from-red-600/10 via-yellow-600/10 to-red-600/10 animate-pulse"></div>
                  
                  <div className="relative z-10">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-yellow-500/20 rounded-lg">
                          <Zap size={16} className="text-yellow-400 neon-icon" />
                        </div>
                        <span className="text-sm">Level {level}</span>
                        <Sparkles size={14} className="text-yellow-400 animate-pulse" />
                      </div>
                      <span className="text-xs text-gray-400 font-mono">{currentPoints.toLocaleString()} / {nextLevelPoints.toLocaleString()} pts</span>
                    </div>
                    <div className="w-full bg-gray-800/60 rounded-full h-2.5 overflow-hidden backdrop-blur-sm">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${progressToNextLevel}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="h-full bg-gradient-to-r from-red-500 via-yellow-500 to-red-500 rounded-full relative overflow-hidden shadow-lg"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-pulse"></div>
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] animate-[shimmer_2s_infinite]"></div>
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-800 overflow-x-auto custom-scrollbar">
            <TabButton
              label="Posts"
              count={profileUser.postsCount}
              active={activeTab === 'posts'}
              onClick={() => setActiveTab('posts')}
            />
            <TabButton
              label="Партбилет"
              active={activeTab === 'party'}
              onClick={() => setActiveTab('party')}
              icon={<Star className="w-4 h-4" />}
            />
            <TabButton
              label="Replies"
              active={activeTab === 'replies'}
              onClick={() => setActiveTab('replies')}
            />
            <TabButton
              label="Media"
              count={mediaPosts.length}
              active={activeTab === 'media'}
              onClick={() => setActiveTab('media')}
            />
            <TabButton
              label="Likes"
              active={activeTab === 'likes'}
              onClick={() => setActiveTab('likes')}
            />
            <TabButton
              label="Stats"
              active={activeTab === 'stats'}
              onClick={() => setActiveTab('stats')}
              icon={<BarChart3 className="w-4 h-4" />}
            />
          </div>
        </div>

        {/* Content */}
        <div className={activeTab === 'party' ? 'p-4' : 'border-x border-b border-gray-800'}>
          <AnimatePresence mode="wait">
            {/* Posts Tab */}
            {activeTab === 'posts' && (
              <motion.div
                key="posts"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
              >
                {/* Pinned Post */}
                {pinnedPost && (
                  <div className="border-b border-gray-800">
                    <div className="px-4 py-2 flex items-center gap-2 text-gray-500 text-sm">
                      <Star size={14} className="text-yellow-500" />
                      <span>Pinned post</span>
                    </div>
                    <PostCard
                      post={pinnedPost}
                      user={user}
                      currentUserId={currentUser.id}
                      onLike={() => {}}
                      onComment={() => {}}
                      onRetweet={() => {}}
                      onImpression={() => {}}
                    />
                  </div>
                )}
                
                {userPosts.map(post => (
                  <PostCard
                    key={post.id}
                    post={post}
                    user={user}
                    currentUserId={currentUser.id}
                    onLike={() => {}}
                    onComment={() => {}}
                    onRetweet={() => {}}
                    onImpression={() => {}}
                  />
                ))}

                {userPosts.length === 0 && (
                  <div className="p-12 text-center">
                    <FileText className="w-16 h-16 mx-auto mb-4 opacity-20" />
                    <h3 className="text-xl mb-2">No posts yet</h3>
                    <p className="text-gray-500">
                      {isOwnProfile ? 'Share your first post!' : `${profileUser.displayName} hasn't posted yet`}
                    </p>
                  </div>
                )}
              </motion.div>
            )}

            {/* Party Card Tab */}
            {activeTab === 'party' && (
              <motion.div
                key="party"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
              >
                <PartyCard user={user} />
              </motion.div>
            )}

            {/* Media Tab */}
            {activeTab === 'media' && (
              <motion.div
                key="media"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
                className="p-4"
              >
                {mediaPosts.length > 0 ? (
                  <div className="grid grid-cols-3 gap-1">
                    {mediaPosts.map(post => (
                      post.mediaUrls?.map((url, idx) => (
                        <motion.div
                          key={`${post.id}-${idx}`}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: idx * 0.05 }}
                          className="aspect-square bg-gray-900 rounded-lg overflow-hidden cursor-pointer hover:opacity-80 transition-opacity relative group"
                        >
                          <img 
                            src={url} 
                            alt="" 
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <div className="text-white text-sm">
                              <div className="flex items-center gap-3">
                                <span className="flex items-center gap-1">
                                  <Heart className="w-4 h-4" />
                                  {post.likesCount}
                                </span>
                                <span className="flex items-center gap-1">
                                  <MessageCircle className="w-4 h-4" />
                                  {post.commentsCount}
                                </span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))
                    ))}
                  </div>
                ) : (
                  <div className="p-12 text-center">
                    <ImageIcon className="w-16 h-16 mx-auto mb-4 opacity-20" />
                    <h3 className="text-xl mb-2">No media yet</h3>
                    <p className="text-gray-500">Photos and videos will appear here</p>
                  </div>
                )}
              </motion.div>
            )}

            {/* Replies Tab */}
            {activeTab === 'replies' && (
              <motion.div
                key="replies"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="p-12 text-center">
                  <MessageCircle className="w-16 h-16 mx-auto mb-4 opacity-20" />
                  <h3 className="text-xl mb-2">No replies yet</h3>
                  <p className="text-gray-500">Replies will appear here</p>
                </div>
              </motion.div>
            )}

            {/* Likes Tab */}
            {activeTab === 'likes' && (
              <motion.div
                key="likes"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
              >
                {likedPosts.length > 0 ? (
                  likedPosts.map(post => {
                    const postUser = users.find(u => u.id === post.userId);
                    return postUser ? (
                      <PostCard
                        key={post.id}
                        post={post}
                        user={postUser}
                        currentUserId={currentUser.id}
                        onLike={() => {}}
                        onComment={() => {}}
                        onRetweet={() => {}}
                        onImpression={() => {}}
                      />
                    ) : null;
                  })
                ) : (
                  <div className="p-12 text-center">
                    <Heart className="w-16 h-16 mx-auto mb-4 opacity-20" />
                    <h3 className="text-xl mb-2">No liked posts yet</h3>
                    <p className="text-gray-500">
                      {isOwnProfile ? 'Like posts to see them here' : `${profileUser.displayName} hasn't liked any posts yet`}
                    </p>
                  </div>
                )}
              </motion.div>
            )}

            {/* Stats Tab */}
            {activeTab === 'stats' && (
              <motion.div
                key="stats"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
                className="p-4 space-y-4"
              >
                <ProfileStats user={user} posts={userPosts} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {showEditModal && (
          <EditProfileModal
            user={user}
            onClose={() => setShowEditModal(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// Profile Stats Component
function ProfileStats({ user, posts }: { user: User; posts: Post[] }) {
  const totalLikes = posts.reduce((sum, post) => sum + post.likesCount, 0);
  const totalComments = posts.reduce((sum, post) => sum + post.commentsCount, 0);
  const totalRetweets = posts.reduce((sum, post) => sum + post.retweetsCount, 0);
  const totalViews = posts.reduce((sum, post) => sum + (post.viewsCount || 0), 0);
  const avgEngagement = posts.length > 0 ? ((totalLikes + totalComments + totalRetweets) / posts.length).toFixed(1) : 0;

  const stats = [
    { label: 'Total Likes', value: totalLikes.toLocaleString(), Icon: Heart, color: 'text-pink-400', bg: 'bg-pink-500/10', border: 'border-pink-500/30' },
    { label: 'Total Comments', value: totalComments.toLocaleString(), Icon: MessageCircle, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/30' },
    { label: 'Total Retweets', value: totalRetweets.toLocaleString(), Icon: Repeat2, color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/30' },
    { label: 'Total Views', value: totalViews.toLocaleString(), Icon: Eye, color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/30' },
    { label: 'Avg Engagement', value: avgEngagement, Icon: TrendingUp, color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30' },
    { label: 'Total Posts', value: posts.length.toLocaleString(), Icon: FileText, color: 'text-teal-400', bg: 'bg-teal-500/10', border: 'border-teal-500/30' },
  ];

  return (
    <div className="space-y-4">
      <h3 className="flex items-center gap-2 mb-4">
        <TrendingUp size={20} className="text-red-400" />
        <span>Activity Statistics</span>
      </h3>

      <div className="grid grid-cols-2 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`p-4 rounded-xl border ${stat.bg} ${stat.border} backdrop-blur-sm`}
          >
            <div className="flex items-center justify-between mb-2">
              <stat.Icon className={`w-6 h-6 ${stat.color} neon-icon`} />
              <span className={`text-xs text-gray-400`}>{stat.label}</span>
            </div>
            <div className={`text-2xl ${stat.color}`}>{stat.value}</div>
          </motion.div>
        ))}
      </div>

      {/* Activity Timeline */}
      <div className="mt-6 p-4 bg-gradient-to-r from-gray-900 to-gray-800/50 rounded-xl border border-gray-700">
        <h4 className="flex items-center gap-2 mb-3">
          <Award size={18} className="text-yellow-400" />
          <span className="text-sm">Recent Achievements</span>
        </h4>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-3 p-2 bg-black/30 rounded-lg">
            <Target className="w-5 h-5 text-red-400 neon-icon" />
            <div className="flex-1">
              <p className="text-gray-300">Reached Level {profileUser.level}</p>
              <p className="text-xs text-gray-500">Active member</p>
            </div>
          </div>
          {profileUser.badges && profileUser.badges.length > 0 && (
            <div className="flex items-center gap-3 p-2 bg-black/30 rounded-lg">
              <Medal className="w-5 h-5 text-yellow-400 neon-icon-gold" />
              <div className="flex-1">
                <p className="text-gray-300">Earned {profileUser.badges.length} badges</p>
                <p className="text-xs text-gray-500">Keep achieving!</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Edit Profile Modal
function EditProfileModal({ user, onClose }: { user: User; onClose: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-black border border-gray-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-black border-b border-gray-800 p-4 flex items-center justify-between z-10">
          <h2 className="text-xl">Edit Profile</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-900 rounded-full transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Cover Photo */}
          <div className="relative h-48 bg-gradient-to-br from-red-900/50 to-gray-900 rounded-xl overflow-hidden">
            <button className="absolute top-4 right-4 p-2 bg-black/60 backdrop-blur-sm rounded-full hover:bg-black/80 transition-colors">
              <Camera size={20} />
            </button>
          </div>

          {/* Avatar */}
          <div className="relative -mt-20 ml-4">
            <img
              src={profileUser.avatar}
              alt={profileUser.displayName}
              className="w-24 h-24 rounded-full border-4 border-black"
            />
            <button className="absolute bottom-0 right-0 p-2 bg-black border-4 border-black rounded-full hover:bg-gray-900">
              <Camera size={16} />
            </button>
          </div>

          {/* Form Fields */}
          <div className="space-y-4 mt-6">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Display Name</label>
              <input
                type="text"
                defaultValue={profileUser.displayName}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 focus:border-red-500 focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Bio</label>
              <textarea
                defaultValue={profileUser.bio}
                rows={4}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 focus:border-red-500 focus:outline-none transition-colors resize-none"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Location</label>
              <input
                type="text"
                defaultValue={profileUser.location}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 focus:border-red-500 focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Website</label>
              <input
                type="text"
                defaultValue={profileUser.website}
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 focus:border-red-500 focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-2">Party Motto</label>
              <input
                type="text"
                defaultValue={profileUser.motto}
                placeholder="Your revolutionary motto..."
                className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 focus:border-red-500 focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-gray-800">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-gray-700 rounded-full hover:bg-gray-900 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={onClose}
              className="flex-1 btn-primary"
            >
              Save Changes
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// Tab Button Component
function TabButton({ label, count, active, onClick, icon }: {
  label: string;
  count?: number;
  active: boolean;
  onClick: () => void;
  icon?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 min-w-fit py-4 hover:bg-gray-900/50 transition-all whitespace-nowrap px-4 relative ${
        active ? 'border-b-4 border-red-600' : ''
      }`}
    >
      <span className={`transition-colors ${active ? 'text-white' : 'text-gray-500'}`}>
        {icon && <span className="mr-1">{icon}</span>}
        {label}
        {count !== undefined && count > 0 && ` (${count})`}
      </span>
    </button>
  );
}
