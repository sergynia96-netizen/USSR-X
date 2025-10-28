import { Plus } from 'lucide-react';
import { useState } from 'react';
import { StoryViewer } from './StoryViewer';

interface Story {
  id: string;
  userId: string;
  userAvatar: string;
  userName: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  caption?: string;
  duration: number;
  timestamp: string;
  views: number;
  reactions: number;
}

interface UserStories {
  userId: string;
  userAvatar: string;
  userName: string;
  stories: Story[];
  hasUnviewed: boolean;
}

interface StoriesBarProps {
  currentUser: {
    avatar: string;
    displayName: string;
  };
  onCreateStory: () => void;
}

export function StoriesBar({ currentUser, onCreateStory }: StoriesBarProps) {
  const [viewerOpen, setViewerOpen] = useState(false);
  const [selectedStoryIndex, setSelectedStoryIndex] = useState(0);
  const [selectedUserStories, setSelectedUserStories] = useState<Story[]>([]);

  // Mock stories data
  const userStories: UserStories[] = [
    {
      userId: '1',
      userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop',
      userName: 'Космическая программа',
      hasUnviewed: true,
      stories: [
        {
          id: '1',
          userId: '1',
          userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop',
          userName: 'Космическая программа',
          mediaUrl: 'https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?w=1080&h=1920&fit=crop',
          mediaType: 'image',
          caption: 'Новый запуск через 3 дня! 🚀',
          duration: 5,
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          views: 1234,
          reactions: 89,
        },
      ],
    },
    {
      userId: '2',
      userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
      userName: 'Советское кино',
      hasUnviewed: true,
      stories: [
        {
          id: '2',
          userId: '2',
          userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
          userName: 'Советское кино',
          mediaUrl: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=1080&h=1920&fit=crop',
          mediaType: 'image',
          caption: 'Классика никогда не стареет',
          duration: 5,
          timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
          views: 2456,
          reactions: 156,
        },
      ],
    },
    {
      userId: '3',
      userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
      userName: 'Культура СССР',
      hasUnviewed: false,
      stories: [
        {
          id: '3',
          userId: '3',
          userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
          userName: 'Культура СССР',
          mediaUrl: 'https://images.unsplash.com/photo-1513326738677-b964603b136d?w=1080&h=1920&fit=crop',
          mediaType: 'image',
          caption: 'Красная площадь сегодня',
          duration: 5,
          timestamp: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
          views: 987,
          reactions: 45,
        },
      ],
    },
    {
      userId: '4',
      userAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
      userName: 'Революция дизайна',
      hasUnviewed: true,
      stories: [
        {
          id: '4',
          userId: '4',
          userAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
          userName: 'Революция дизайна',
          mediaUrl: 'https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=1080&h=1920&fit=crop',
          mediaType: 'image',
          caption: 'Неоновая эстетика в действии',
          duration: 5,
          timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
          views: 3421,
          reactions: 234,
        },
      ],
    },
    {
      userId: '5',
      userAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop',
      userName: 'Техно СССР',
      hasUnviewed: true,
      stories: [
        {
          id: '5',
          userId: '5',
          userAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop',
          userName: 'Техно СССР',
          mediaUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1080&h=1920&fit=crop',
          mediaType: 'image',
          caption: 'Технологии будущего уже здесь',
          duration: 5,
          timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          views: 5678,
          reactions: 432,
        },
      ],
    },
  ];

  const handleStoryClick = (userStory: UserStories, index: number) => {
    setSelectedUserStories(userStory.stories);
    setSelectedStoryIndex(0);
    setViewerOpen(true);
  };

  return (
    <>
      <div className="border-b border-gray-800 px-4 py-3">
        <div className="flex gap-4 overflow-x-auto custom-scrollbar pb-2">
          {/* Create Story Button */}
          <button
            onClick={onCreateStory}
            className="flex-shrink-0 flex flex-col items-center gap-2 group"
          >
            <div className="relative">
              <img
                src={currentUser.avatar}
                alt="Your story"
                className="w-16 h-16 rounded-full object-cover border-2 border-gray-800"
              />
              <div className="absolute bottom-0 right-0 w-5 h-5 bg-red-600 rounded-full flex items-center justify-center border-2 border-black group-hover:scale-110 transition-transform">
                <Plus size={14} className="text-white" />
              </div>
            </div>
            <span className="text-xs text-gray-400 group-hover:text-white transition-colors max-w-[64px] truncate">
              Создать
            </span>
          </button>

          {/* User Stories */}
          {userStories.map((userStory, index) => (
            <button
              key={userStory.userId}
              onClick={() => handleStoryClick(userStory, index)}
              className="flex-shrink-0 flex flex-col items-center gap-2 group"
            >
              <div className="relative">
                {/* Gradient border for unviewed stories */}
                {userStory.hasUnviewed && (
                  <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-red-600 via-pink-500 to-yellow-500 p-[2px] animate-pulse">
                    <div className="w-full h-full rounded-full bg-black"></div>
                  </div>
                )}
                <img
                  src={userStory.userAvatar}
                  alt={userStory.userName}
                  className={`w-16 h-16 rounded-full object-cover border-2 relative z-10 ${
                    userStory.hasUnviewed
                      ? 'border-transparent'
                      : 'border-gray-700'
                  }`}
                  style={userStory.hasUnviewed ? { padding: '2px' } : {}}
                />
              </div>
              <span className={`text-xs max-w-[64px] truncate transition-colors ${
                userStory.hasUnviewed
                  ? 'text-white font-medium'
                  : 'text-gray-500'
              } group-hover:text-red-500`}>
                {userStory.userName}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Story Viewer */}
      {viewerOpen && selectedUserStories.length > 0 && (
        <StoryViewer
          stories={selectedUserStories}
          initialStoryIndex={selectedStoryIndex}
          onClose={() => setViewerOpen(false)}
        />
      )}
    </>
  );
}
