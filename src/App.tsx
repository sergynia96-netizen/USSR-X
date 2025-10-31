import { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { MobileHeader } from './components/MobileHeader';
import { WebHeader } from './components/WebHeader';
import { CreatePost } from './components/CreatePost';
import { Feed } from './components/Feed';
import { Sidebar } from './components/Sidebar';
import { InstallPrompt } from './components/InstallPrompt';
import { Recommendations } from './components/Recommendations';
import { StoriesBar } from './components/StoriesBar';
import { EnhancedPostCreator } from './components/EnhancedPostCreator';
import { Messages } from './pages/Messages';
import { Communities } from './pages/Communities';
import { Profile } from './pages/Profile';
import { Explore } from './pages/Explore';
import { Notifications } from './pages/Notifications';
import { Analytics } from './pages/Analytics';
import { Leaderboard } from './pages/Leaderboard';
import { Achievements } from './pages/Achievements';
import { Settings } from './pages/Settings';
import Music from './pages/Music';
import Video from './pages/Video';
import Marketplace from './pages/Marketplace';
import Premium from './pages/Premium';
import { useStore } from './hooks/useStore';
import { useSwipeDetector } from './hooks/useSwipe';
import { mockTrends } from './lib/mockData';
import { router, Route } from './lib/router';
import { initializeSocket, disconnectSocket } from './lib/socket';
import { recommendationEngine } from './lib/aiRecommendations';

export default function App() {
  const {
    posts,
    users,
    currentUserId,
    addPost,
    toggleLike,
    deletePost,
    addComment,
    retweet,
    getCurrentUser,
    trackImpression,
    neonMode,
  } = useStore();

  const [currentRoute, setCurrentRoute] = useState<Route>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showEnhancedPostCreator, setShowEnhancedPostCreator] = useState(false);

  const currentUser = getCurrentUser();

  // Apply neon mode class to body
  useEffect(() => {
    if (neonMode) {
      document.body.classList.add('neon-mode');
    } else {
      document.body.classList.remove('neon-mode');
    }
  }, [neonMode]);

  // Subscribe to router changes
  useEffect(() => {
    const unsubscribe = router.subscribe((route) => {
      setCurrentRoute(route);
    });
    return unsubscribe;
  }, []);

  // Русский: Инициализация WebSocket подключения
  useEffect(() => {
    if (currentUser?.id) {
      console.log('🔌 Initializing WebSocket for user:', currentUser.id);
      const socket = initializeSocket(currentUser.id);

      // Русский: Подписка на события от backend
      socket.on('new_message', (data) => {
        console.log('📩 New message received:', data);
        // TODO: Dispatch to store or update UI
      });

      socket.on('user_online', (data) => {
        console.log('🟢 User went online:', data);
        // TODO: Update user online status
      });

      socket.on('user_offline', (data) => {
        console.log('⚫ User went offline:', data);
        // TODO: Update user offline status
      });

      socket.on('notification', (data) => {
        console.log('🔔 New notification:', data);
        // TODO: Show notification toast
      });

      socket.on('post_liked', (data) => {
        console.log('❤️ Post liked:', data);
        // TODO: Update post like count
      });

      socket.on('post_commented', (data) => {
        console.log('💬 New comment:', data);
        // TODO: Update post comment count
      });

      return () => {
        console.log('👋 Cleaning up WebSocket connection...');
        disconnectSocket();
      };
    }
  }, [currentUser?.id]);

  // Swipe gesture detection for mobile menu
  useSwipeDetector({
    onSwipeRight: () => {
      // Only open menu on swipe from left edge on mobile
      if (window.innerWidth < 640 && !mobileMenuOpen) {
        setMobileMenuOpen(true);
      }
    },
    onSwipeLeft: () => {
      // Close menu on swipe left when open
      if (mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    },
    minSwipeDistance: 60,
    edgeThreshold: 50, // Swipe must start within 50px from left edge
  });

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-center">
          <div className="text-6xl mb-4">☭</div>
          <h1 className="text-2xl font-bold mb-2">USSR X</h1>
          <p className="text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  // Calculate stats
  const onlineUsers = Object.values(users).filter((u) => u.isOnline);
  const stats = {
    totalPosts: Object.values(users).reduce((sum, u) => sum + u.postsCount, 0),
    totalUsers: Object.keys(users).length,
    activeNow: onlineUsers.length,
  };

  const usersArray = Object.values(users);
  const postsArray = Object.values(posts);

  // Render page based on route
  const renderPage = () => {
    switch (currentRoute) {
      case 'messages':
        return (
          <div className="flex-1 border-l border-gray-800 h-screen">
            {/* Desktop Header */}
            <div className="hidden sm:block">
              <WebHeader currentRoute={currentRoute} notificationCount={3} />
            </div>
            <Messages currentUser={currentUser} users={usersArray} />
          </div>
        );
      
      case 'communities':
        return (
          <div className="twitter-main flex-1">
            {/* Desktop Header */}
            <div className="hidden sm:block">
              <WebHeader currentRoute={currentRoute} notificationCount={3} />
            </div>
            <Communities currentUser={currentUser} users={usersArray} />
          </div>
        );
      
      case 'explore':
        return (
          <div className="twitter-main flex-1">
            {/* Desktop Header */}
            <div className="hidden sm:block">
              <WebHeader currentRoute={currentRoute} notificationCount={3} />
            </div>
            <Explore users={usersArray} posts={postsArray} currentUserId={currentUserId} />
          </div>
        );
      
      case 'notifications':
        return (
          <div className="twitter-main">
            {/* Desktop Header */}
            <div className="hidden sm:block">
              <WebHeader currentRoute={currentRoute} notificationCount={3} />
            </div>
            <Notifications currentUser={currentUser} users={usersArray} />
          </div>
        );
      
      case 'profile':
        return (
          <div className="twitter-main">
            {/* Desktop Header */}
            <div className="hidden sm:block">
              <WebHeader currentRoute={currentRoute} notificationCount={3} />
            </div>
            <Profile
              user={currentUser}
              currentUser={currentUser}
              posts={postsArray}
              users={usersArray}
            />
          </div>
        );
      
      case 'analytics':
        return (
          <div className="twitter-main">
            {/* Desktop Header */}
            <div className="hidden sm:block">
              <WebHeader currentRoute={currentRoute} notificationCount={3} />
            </div>
            <Analytics />
          </div>
        );
      
      case 'leaderboard':
        return (
          <div className="twitter-main">
            {/* Desktop Header */}
            <div className="hidden sm:block">
              <WebHeader currentRoute={currentRoute} notificationCount={3} />
            </div>
            <Leaderboard users={usersArray} posts={postsArray} currentUserId={currentUserId} />
          </div>
        );
      
      case 'achievements':
        return (
          <div className="twitter-main">
            {/* Desktop Header */}
            <div className="hidden sm:block">
              <WebHeader currentRoute={currentRoute} notificationCount={3} />
            </div>
            <Achievements currentUser={currentUser} posts={postsArray} />
          </div>
        );
      
      case 'music':
        return <Music />;
      
      case 'video':
        return <Video />;
      
      case 'marketplace':
        return <Marketplace />;
      
      case 'premium':
        return <Premium />;
      
      case 'settings':
        return (
          <div className="twitter-main">
            {/* Desktop Header */}
            <div className="hidden sm:block">
              <WebHeader currentRoute={currentRoute} notificationCount={3} />
            </div>
            <Settings currentUser={currentUser} />
          </div>
        );
      
      case 'home':
      default:
        return (
          <>
            {/* Main Content Feed */}
            <main className="twitter-main">
              {/* Desktop Header */}
              <div className="hidden sm:block">
                <WebHeader currentRoute={currentRoute} notificationCount={3} />
              </div>

              {/* Stories Bar */}
              <StoriesBar
                currentUser={{
                  avatar: currentUser.avatar,
                  displayName: currentUser.displayName,
                }}
                onCreateStory={() => setShowEnhancedPostCreator(true)}
              />

              {/* Create Post - Click to open Enhanced Modal */}
              <div 
                className="border-b border-gray-800 cursor-pointer hover:bg-white/5 transition-colors"
                onClick={() => setShowEnhancedPostCreator(true)}
              >
                <CreatePost
                  currentUser={{
                    avatar: currentUser.avatar,
                    displayName: currentUser.displayName,
                  }}
                  onPost={addPost}
                />
              </div>

              <Feed
                posts={postsArray}
                users={users}
                currentUserId={currentUserId}
                onLike={toggleLike}
                onComment={addComment}
                onRetweet={retweet}
                onDelete={deletePost}
                onImpression={trackImpression}
                hasMore={false}
              />
            </main>

            {/* Right Sidebar */}
            <div className="twitter-right-sidebar">
              <div className="sticky top-0 pt-2">
                {/* Search */}
                <div className="mb-4 bg-gray-900 rounded-full px-4 py-3 flex items-center gap-3">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" className="text-gray-500">
                    <path d="M10.25 3.75c-3.59 0-6.5 2.91-6.5 6.5s2.91 6.5 6.5 6.5c1.795 0 3.419-.726 4.596-1.904 1.178-1.177 1.904-2.801 1.904-4.596 0-3.59-2.91-6.5-6.5-6.5zm-8.5 6.5c0-4.694 3.806-8.5 8.5-8.5s8.5 3.806 8.5 8.5c0 1.986-.682 3.815-1.824 5.262l4.781 4.781-1.414 1.414-4.781-4.781c-1.447 1.142-3.276 1.824-5.262 1.824-4.694 0-8.5-3.806-8.5-8.5z"></path>
                  </svg>
                  <input
                    type="text"
                    placeholder="Search"
                    className="bg-transparent outline-none text-sm flex-1"
                  />
                </div>

                <Sidebar
                  trends={mockTrends}
                  onlineUsers={onlineUsers}
                  stats={stats}
                />
                
                {/* AI Recommendations */}
                {(() => {
                  try {
                    const recommendedUsers = recommendationEngine.recommendUsers(
                      currentUser,
                      usersArray,
                      postsArray,
                      3
                    );
                    if (recommendedUsers && recommendedUsers.length > 0) {
                      return (
                        <div className="mt-4">
                          <Recommendations users={recommendedUsers} />
                        </div>
                      );
                    }
                  } catch (error) {
                    console.warn('[AI] Recommendations error:', error);
                  }
                  return null;
                })()}
              </div>
            </div>
          </>
        );
    }
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Background Effects - Subtle */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none opacity-30">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-red-600/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-teal-600/5 rounded-full blur-3xl"></div>
      </div>

      {/* Mobile Swipe Indicator - Only show when menu is closed */}
      {!mobileMenuOpen && (
        <div className="swipe-indicator sm:hidden"></div>
      )}

      {/* Main App */}
      {['music', 'video', 'marketplace', 'premium'].includes(currentRoute) ? (
        // Full-width layout for entertainment/marketplace pages
        <div className="relative z-10">
          {/* Mobile Header for entertainment pages */}
          <div className="lg:hidden">
            <MobileHeader 
              onMenuClick={() => setMobileMenuOpen(true)}
              currentRoute={currentRoute}
              notificationCount={3}
            />
          </div>

          {/* Fixed Sidebar for large screens */}
          <div className="hidden lg:block fixed left-0 top-0 h-screen w-20 xl:w-64">
            <Navbar
              currentUser={{
                avatar: currentUser.avatar,
                displayName: currentUser.displayName,
                username: currentUser.username,
                isOnline: currentUser.isOnline,
              }}
              currentRoute={currentRoute}
              mobileMenuOpen={mobileMenuOpen}
              onMobileMenuChange={setMobileMenuOpen}
            />
          </div>
          
          {/* Main content with left margin for sidebar and top padding for mobile */}
          <div className="lg:ml-20 xl:ml-64 pt-14 lg:pt-0">
            {renderPage()}
          </div>
        </div>
      ) : (
        // Twitter-style layout for social features
        <div className="relative z-10 twitter-layout max-w-screen-xl mx-auto">
          {/* Mobile Header */}
          <div className="sm:hidden">
            <MobileHeader 
              onMenuClick={() => setMobileMenuOpen(true)}
              currentRoute={currentRoute}
              notificationCount={3}
            />
          </div>

          {/* Left Sidebar - Navigation */}
          <div className="twitter-sidebar">
            <Navbar
              currentUser={{
                avatar: currentUser.avatar,
                displayName: currentUser.displayName,
                username: currentUser.username,
                isOnline: currentUser.isOnline,
              }}
              currentRoute={currentRoute}
              mobileMenuOpen={mobileMenuOpen}
              onMobileMenuChange={setMobileMenuOpen}
            />
          </div>

          {/* Page Content */}
          {renderPage()}
        </div>
      )}

      {/* Mobile Bottom Spacing */}
      <div className="h-16 sm:hidden"></div>
      
      {/* PWA Install Prompt */}
      <InstallPrompt />

      {/* Enhanced Post Creator Modal */}
      <EnhancedPostCreator
        open={showEnhancedPostCreator}
        onClose={() => setShowEnhancedPostCreator(false)}
        currentUser={{
          avatar: currentUser.avatar,
          displayName: currentUser.displayName,
          username: currentUser.username,
        }}
        onPost={(content, mediaUrls) => {
          addPost(content);
          setShowEnhancedPostCreator(false);
        }}
      />
    </div>
  );
}
