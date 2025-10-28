import { useState, useEffect, useRef } from 'react';
import { X, ChevronLeft, ChevronRight, Heart, Send, MoreVertical, Volume2, VolumeX, Pause, Play } from 'lucide-react';
import { Input } from './ui/input';
import { Button } from './ui/button';

interface Story {
  id: string;
  userId: string;
  userAvatar: string;
  userName: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  caption?: string;
  duration: number; // seconds
  timestamp: string;
  views: number;
  reactions: number;
}

interface StoryViewerProps {
  stories: Story[];
  initialStoryIndex?: number;
  onClose: () => void;
}

export function StoryViewer({ stories, initialStoryIndex = 0, onClose }: StoryViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(initialStoryIndex);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [replyText, setReplyText] = useState('');
  const [showQuickReactions, setShowQuickReactions] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const touchStartRef = useRef<number | null>(null);

  const currentStory = stories[currentIndex];
  const isLastStory = currentIndex === stories.length - 1;
  const isFirstStory = currentIndex === 0;

  // Quick reactions
  const quickReactions = ['❤️', '🔥', '👏', '😂', '😮', '💯'];

  useEffect(() => {
    if (!currentStory) return;

    setProgress(0);
    
    if (currentStory.mediaType === 'video' && videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play();
    }

    startProgress();

    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    };
  }, [currentIndex]);

  useEffect(() => {
    if (isPaused) {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
      if (currentStory.mediaType === 'video' && videoRef.current) {
        videoRef.current.pause();
      }
    } else {
      if (currentStory.mediaType === 'video' && videoRef.current) {
        videoRef.current.play();
      }
      startProgress();
    }
  }, [isPaused]);

  const startProgress = () => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
    }

    const duration = currentStory.mediaType === 'image' ? 5000 : (currentStory.duration * 1000);
    const interval = 50; // Update every 50ms
    const increment = (interval / duration) * 100;

    progressIntervalRef.current = setInterval(() => {
      setProgress(prev => {
        const next = prev + increment;
        if (next >= 100) {
          handleNext();
          return 0;
        }
        return next;
      });
    }, interval);
  };

  const handleNext = () => {
    if (isLastStory) {
      onClose();
    } else {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (isFirstStory) {
      setProgress(0);
    } else {
      setCurrentIndex(prev => prev - 1);
    }
  };

  const handleTap = (e: React.MouseEvent | React.TouchEvent) => {
    const element = e.currentTarget as HTMLElement;
    const rect = element.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clickX = x - rect.left;
    const width = rect.width;

    if (clickX < width / 3) {
      handlePrev();
    } else if (clickX > (2 * width) / 3) {
      handleNext();
    } else {
      setIsPaused(!isPaused);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartRef.current === null) return;
    
    const touchEnd = e.changedTouches[0].clientY;
    const diff = touchStartRef.current - touchEnd;

    // Swipe down to close (threshold: 100px)
    if (diff < -100) {
      onClose();
    }

    touchStartRef.current = null;
  };

  const handleReaction = (emoji: string) => {
    console.log('Reaction:', emoji);
    setShowQuickReactions(false);
    // Here you would send the reaction to the backend
  };

  const handleReply = () => {
    if (!replyText.trim()) return;
    console.log('Reply:', replyText);
    setReplyText('');
    // Here you would send the reply to the backend
  };

  if (!currentStory) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black">
      {/* Progress Bars */}
      <div className="absolute top-0 left-0 right-0 z-20 flex gap-1 p-2">
        {stories.map((story, index) => (
          <div key={story.id} className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden">
            <div
              className="h-full bg-white transition-all duration-100"
              style={{
                width: index < currentIndex ? '100%' : index === currentIndex ? `${progress}%` : '0%'
              }}
            />
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="absolute top-4 left-0 right-0 z-20 px-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src={currentStory.userAvatar}
            alt={currentStory.userName}
            className="w-10 h-10 rounded-full border-2 border-white object-cover"
          />
          <div>
            <div className="font-bold text-white text-sm">{currentStory.userName}</div>
            <div className="text-xs text-white/70">{formatTimestamp(currentStory.timestamp)}</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Pause/Play */}
          <button
            onClick={() => setIsPaused(!isPaused)}
            className="p-2 hover:bg-white/10 rounded-full transition-colors text-white"
          >
            {isPaused ? <Play size={20} /> : <Pause size={20} />}
          </button>

          {/* Mute/Unmute (for videos) */}
          {currentStory.mediaType === 'video' && (
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-2 hover:bg-white/10 rounded-full transition-colors text-white"
            >
              {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>
          )}

          {/* More Options */}
          <button className="p-2 hover:bg-white/10 rounded-full transition-colors text-white">
            <MoreVertical size={20} />
          </button>

          {/* Close */}
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition-colors text-white"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div
        className="w-full h-full flex items-center justify-center relative cursor-pointer"
        onClick={handleTap}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Navigation Zones (visual feedback) */}
        <div className="absolute inset-0 flex">
          <div className="w-1/3 h-full" />
          <div className="w-1/3 h-full" />
          <div className="w-1/3 h-full" />
        </div>

        {/* Media */}
        {currentStory.mediaType === 'image' ? (
          <img
            src={currentStory.mediaUrl}
            alt="Story"
            className="max-w-full max-h-full object-contain"
          />
        ) : (
          <video
            ref={videoRef}
            src={currentStory.mediaUrl}
            className="max-w-full max-h-full object-contain"
            muted={isMuted}
            loop={false}
            playsInline
          />
        )}

        {/* Caption */}
        {currentStory.caption && (
          <div className="absolute bottom-24 left-0 right-0 px-6">
            <div className="bg-black/50 backdrop-blur-sm rounded-lg p-4">
              <p className="text-white text-sm">{currentStory.caption}</p>
            </div>
          </div>
        )}
      </div>

      {/* Quick Reactions Popup */}
      {showQuickReactions && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 bg-black/90 backdrop-blur-xl rounded-full px-4 py-3 flex items-center gap-3 animate-fade-in">
          {quickReactions.map((emoji) => (
            <button
              key={emoji}
              onClick={(e) => {
                e.stopPropagation();
                handleReaction(emoji);
              }}
              className="text-3xl hover:scale-125 transition-transform"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      {/* Reply Bar */}
      <div className="absolute bottom-0 left-0 right-0 z-20 p-4 bg-gradient-to-t from-black/80 to-transparent">
        <div className="flex items-center gap-2">
          {/* Quick Reaction Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowQuickReactions(!showQuickReactions);
            }}
            className="p-3 hover:bg-white/10 rounded-full transition-colors text-white"
          >
            <Heart size={24} />
          </button>

          {/* Reply Input */}
          <div className="flex-1 relative">
            <Input
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Отправить сообщение..."
              className="bg-white/10 border-white/20 text-white placeholder:text-white/50 pr-12 h-12 rounded-full"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.stopPropagation();
                  handleReply();
                }
              }}
              onClick={(e) => e.stopPropagation()}
            />
            {replyText && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleReply();
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-red-600 hover:bg-red-700 rounded-full transition-colors text-white"
              >
                <Send size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Story Stats */}
        <div className="flex items-center gap-4 mt-2 text-xs text-white/70">
          <span>{formatNumber(currentStory.views)} просмотров</span>
          <span>{formatNumber(currentStory.reactions)} реакций</span>
        </div>
      </div>

      {/* Navigation Arrows (Desktop) */}
      <div className="hidden md:block">
        {!isFirstStory && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-black/50 hover:bg-black/70 rounded-full transition-colors text-white z-20"
          >
            <ChevronLeft size={24} />
          </button>
        )}
        {!isLastStory && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-black/50 hover:bg-black/70 rounded-full transition-colors text-white z-20"
          >
            <ChevronRight size={24} />
          </button>
        )}
      </div>
    </div>
  );
}

// Helper functions
function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);

  if (diffMins < 1) return 'только что';
  if (diffMins < 60) return `${diffMins}м назад`;
  if (diffHours < 24) return `${diffHours}ч назад`;
  return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
}

function formatNumber(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
}
