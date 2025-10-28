import { useState, useRef, useEffect } from 'react';
import { Heart, MessageCircle, Share2, Music, Volume2, VolumeX, Play, Pause, ChevronRight } from 'lucide-react';
import { mockShorts } from '../lib/mockDataShorts';
import { User, Short } from '../types';

interface ShortsProps {
  users: User[];
  currentUserId: string;
}

export function Shorts({ users, currentUserId }: ShortsProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentShort = mockShorts[currentIndex];
  const author = users.find(u => u.id === currentShort.userId);

  useEffect(() => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.play();
      } else {
        videoRef.current.pause();
      }
    }
  }, [isPlaying, currentIndex]);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % mockShorts.length);
    setIsPlaying(true);
  };

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + mockShorts.length) % mockShorts.length);
    setIsPlaying(true);
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
    }
  };

  const formatCount = (count: number): string => {
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`;
    }
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  };

  if (isExpanded) {
    return (
      <div className="fixed inset-0 bg-black z-50">
        <ExpandedShorts
          shorts={mockShorts}
          initialIndex={currentIndex}
          users={users}
          onClose={() => setIsExpanded(false)}
          currentUserId={currentUserId}
        />
      </div>
    );
  }

  return (
    <div className="mb-4">
      {/* Shorts Header */}
      <div className="px-4 py-3 flex items-center justify-between bg-gradient-to-r from-red-950/30 to-gray-900/50 border-y border-red-900/30">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-600 to-red-800 flex items-center justify-center">
            <Play size={16} className="text-white ml-0.5" />
          </div>
          <span className="font-bold">Shorts</span>
        </div>
        <button
          onClick={() => setIsExpanded(true)}
          className="text-red-500 hover:text-red-400 transition-colors flex items-center gap-1 text-sm"
        >
          Смотреть всё
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Shorts Carousel */}
      <div className="relative">
        <div 
          ref={containerRef}
          className="flex gap-3 overflow-x-auto custom-scrollbar px-4 py-4"
        >
          {mockShorts.slice(0, 8).map((short, index) => {
            const shortAuthor = users.find(u => u.id === short.userId);
            
            return (
              <div
                key={short.id}
                onClick={() => {
                  setCurrentIndex(index);
                  setIsExpanded(true);
                }}
                className="flex-shrink-0 w-32 sm:w-40 cursor-pointer group"
              >
                <div className="relative aspect-[9/16] rounded-xl overflow-hidden border-2 border-gray-800 group-hover:border-red-600 transition-all">
                  <img
                    src={short.thumbnail}
                    alt={short.caption}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  
                  {/* Overlay gradient */}
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/80"></div>
                  
                  {/* Play icon */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-12 h-12 rounded-full bg-red-600/80 flex items-center justify-center backdrop-blur-sm">
                      <Play size={24} className="text-white ml-1" />
                    </div>
                  </div>

                  {/* Views count */}
                  <div className="absolute bottom-2 left-2 right-2">
                    <div className="flex items-center gap-1 text-white text-xs mb-1">
                      <Play size={12} />
                      <span>{formatCount(short.views)}</span>
                    </div>
                  </div>

                  {/* Duration */}
                  <div className="absolute top-2 right-2 bg-black/60 px-1.5 py-0.5 rounded text-xs">
                    {short.duration}s
                  </div>
                </div>

                {/* Caption */}
                <div className="mt-2">
                  <p className="text-xs line-clamp-2 text-gray-300">{short.caption}</p>
                  {shortAuthor && (
                    <div className="flex items-center gap-1 mt-1">
                      <img
                        src={shortAuthor.avatar}
                        alt={shortAuthor.displayName}
                        className="w-4 h-4 rounded-full"
                      />
                      <span className="text-xs text-gray-500">{shortAuthor.displayName}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface ExpandedShortsProps {
  shorts: Short[];
  initialIndex: number;
  users: User[];
  onClose: () => void;
  currentUserId: string;
}

function ExpandedShorts({ shorts, initialIndex, users, onClose, currentUserId }: ExpandedShortsProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [liked, setLiked] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef(0);

  const currentShort = shorts[currentIndex];
  const author = users.find(u => u.id === currentShort.userId);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = isMuted;
      if (isPlaying) {
        videoRef.current.play();
      } else {
        videoRef.current.pause();
      }
    }
  }, [isPlaying, isMuted, currentIndex]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndY = e.changedTouches[0].clientY;
    const diff = touchStartY.current - touchEndY;

    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        // Swipe up - next video
        handleNext();
      } else {
        // Swipe down - previous video
        handlePrevious();
      }
    }
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % shorts.length);
    setIsPlaying(true);
  };

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + shorts.length) % shorts.length);
    setIsPlaying(true);
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const toggleLike = () => {
    setLiked(!liked);
  };

  const formatCount = (count: number): string => {
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`;
    }
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  };

  return (
    <div 
      ref={containerRef}
      className="w-full h-full bg-black relative overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 left-4 z-20 w-10 h-10 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center hover:bg-black/80 transition-all"
      >
        <svg viewBox="0 0 24 24" width="24" height="24" fill="white">
          <path d="M7.414 6l5.586 5.586L18.586 6 20 7.414 14.414 13 20 18.586 18.586 20 13 14.414 7.414 20 6 18.586 11.586 13 6 7.414z"></path>
        </svg>
      </button>

      {/* Video */}
      <div className="w-full h-full flex items-center justify-center bg-black">
        <video
          ref={videoRef}
          src={currentShort.videoUrl}
          className="w-full h-full object-contain"
          loop
          playsInline
          onClick={togglePlay}
        />
      </div>

      {/* Controls overlay */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Top gradient */}
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-black/60 to-transparent"></div>
        
        {/* Bottom gradient */}
        <div className="absolute bottom-0 left-0 right-0 h-64 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
      </div>

      {/* Bottom info */}
      <div className="absolute bottom-0 left-0 right-0 p-4 pb-6 pointer-events-auto">
        <div className="flex gap-4">
          {/* Left side - Info */}
          <div className="flex-1 min-w-0">
            {/* Author */}
            {author && (
              <div className="flex items-center gap-2 mb-3">
                <img
                  src={author.avatar}
                  alt={author.displayName}
                  className="w-10 h-10 rounded-full border-2 border-white"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{author.displayName}</span>
                    {author.verified && (
                      <svg viewBox="0 0 22 22" width="16" height="16" className="text-red-500">
                        <path fill="currentColor" d="M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816zM9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z"></path>
                      </svg>
                    )}
                  </div>
                  <div className="text-sm text-gray-400">@{author.username}</div>
                </div>
                <button className="btn-primary px-4 py-1 text-sm">
                  Подписаться
                </button>
              </div>
            )}

            {/* Caption */}
            <p className="text-white mb-2 line-clamp-3">{currentShort.caption}</p>

            {/* Hashtags */}
            <div className="flex flex-wrap gap-2 mb-3">
              {currentShort.hashtags.map((tag, i) => (
                <span key={i} className="text-red-500 text-sm">
                  {tag}
                </span>
              ))}
            </div>

            {/* Music */}
            {currentShort.music && (
              <div className="flex items-center gap-2 text-white text-sm">
                <Music size={16} />
                <span className="truncate">
                  {currentShort.music.title} - {currentShort.music.artist}
                </span>
              </div>
            )}
          </div>

          {/* Right side - Actions */}
          <div className="flex flex-col gap-6 items-center">
            {/* Like */}
            <button
              onClick={toggleLike}
              className="flex flex-col items-center gap-1 transition-transform active:scale-90"
            >
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                liked ? 'bg-red-600' : 'bg-gray-800/60 backdrop-blur-sm'
              }`}>
                <Heart
                  size={24}
                  className={liked ? 'text-white fill-white' : 'text-white'}
                />
              </div>
              <span className="text-white text-xs">
                {formatCount(currentShort.likes + (liked ? 1 : 0))}
              </span>
            </button>

            {/* Comment */}
            <button className="flex flex-col items-center gap-1 transition-transform active:scale-90">
              <div className="w-12 h-12 rounded-full bg-gray-800/60 backdrop-blur-sm flex items-center justify-center">
                <MessageCircle size={24} className="text-white" />
              </div>
              <span className="text-white text-xs">
                {formatCount(currentShort.comments)}
              </span>
            </button>

            {/* Share */}
            <button className="flex flex-col items-center gap-1 transition-transform active:scale-90">
              <div className="w-12 h-12 rounded-full bg-gray-800/60 backdrop-blur-sm flex items-center justify-center">
                <Share2 size={24} className="text-white" />
              </div>
              <span className="text-white text-xs">
                {formatCount(currentShort.shares)}
              </span>
            </button>

            {/* Mute */}
            <button
              onClick={toggleMute}
              className="flex flex-col items-center gap-1 transition-transform active:scale-90"
            >
              <div className="w-12 h-12 rounded-full bg-gray-800/60 backdrop-blur-sm flex items-center justify-center">
                {isMuted ? (
                  <VolumeX size={24} className="text-white" />
                ) : (
                  <Volume2 size={24} className="text-white" />
                )}
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Play/Pause overlay */}
      {!isPlaying && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-20 h-20 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center">
            <Play size={40} className="text-white ml-2" />
          </div>
        </div>
      )}

      {/* Navigation hints */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 flex flex-col gap-4 text-white/50 text-xs pointer-events-none">
        {currentIndex > 0 && (
          <div className="flex items-center gap-1">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z"></path>
            </svg>
          </div>
        )}
        {currentIndex < shorts.length - 1 && (
          <div className="flex items-center gap-1">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
              <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z"></path>
            </svg>
          </div>
        )}
      </div>

      {/* Progress indicator */}
      <div className="absolute top-20 right-4 flex flex-col gap-1">
        {shorts.map((_, index) => (
          <div
            key={index}
            className={`w-1 h-8 rounded-full transition-all ${
              index === currentIndex
                ? 'bg-red-600'
                : index < currentIndex
                ? 'bg-gray-600'
                : 'bg-gray-800'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
