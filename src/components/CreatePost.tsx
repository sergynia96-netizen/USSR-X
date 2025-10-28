import { useState, useEffect } from 'react';
import { Image, Smile, MapPin, BarChart3, AlertCircle, CheckCircle } from 'lucide-react';
import { contentModerator } from '../lib/contentModeration';

interface CreatePostProps {
  currentUser: {
    avatar: string;
    displayName: string;
  };
  onPost: (content: string, mediaUrls?: string[]) => void;
}

export function CreatePost({ currentUser, onPost }: CreatePostProps) {
  const [content, setContent] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [moderationWarning, setModerationWarning] = useState<string | null>(null);

  // Live content moderation
  useEffect(() => {
    if (content.length > 10) {
      const check = contentModerator.liveCheck(content);
      setModerationWarning(check.hasIssues ? check.message || null : null);
    } else {
      setModerationWarning(null);
    }
  }, [content]);

  const handleSubmit = () => {
    if (content.trim()) {
      // Final moderation check
      const modResult = contentModerator.autoModeratePost(content);
      
      if (modResult.action === 'block') {
        alert('Ваш пост содержит нарушения и не может быть опубликован. ' + 
              (modResult.suggestions?.[0] || ''));
        return;
      }
      
      onPost(content);
      setContent('');
      setIsExpanded(false);
      setModerationWarning(null);
    }
  };

  const charLimit = 280;
  const remaining = charLimit - content.length;
  const percentage = (content.length / charLimit) * 100;

  return (
    <div className="create-post-card">
      <div className="flex gap-3 pt-2">
        {/* Avatar */}
        <img
          src={currentUser.avatar}
          alt={currentUser.displayName}
          className="w-10 h-10 rounded-full object-cover flex-shrink-0"
        />

        {/* Input Area */}
        <div className="flex-1 pt-1">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onFocus={() => setIsExpanded(true)}
            placeholder="What is happening?!"
            className={`w-full bg-transparent border-none outline-none resize-none text-xl placeholder-gray-600 text-white ${
              moderationWarning ? 'border-b-2 border-yellow-500' : ''
            }`}
            rows={isExpanded ? 3 : 1}
          />
          
          {/* Moderation Warning */}
          {moderationWarning && (
            <div className="mt-2 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg flex items-start gap-2 text-sm text-yellow-400 animate-fade-in">
              <AlertCircle size={16} className="mt-0.5 flex-shrink-0" />
              <span>{moderationWarning}</span>
            </div>
          )}
          
          {!moderationWarning && content.length > 10 && (
            <div className="mt-2 p-2 flex items-center gap-2 text-xs text-green-500">
              <CheckCircle size={14} />
              <span>Контент выглядит хорошо</span>
            </div>
          )}

          {/* Actions Bar */}
          {isExpanded && (
            <div className="mt-3 pt-3 border-t border-gray-800 animate-fade-in">
              <div className="flex items-center justify-between">
                {/* Media Options */}
                <div className="flex items-center -ml-2">
                  <ActionButton icon={<Image size={20} />} tooltip="Media" />
                  <ActionButton icon={<Smile size={20} />} tooltip="Emoji" />
                  <ActionButton icon={<MapPin size={20} />} tooltip="Location" />
                  <ActionButton icon={<BarChart3 size={20} />} tooltip="Poll" />
                </div>

                {/* Post Button */}
                <div className="flex items-center gap-3">
                  {/* Character Counter */}
                  {content.length > 0 && (
                    <div className="flex items-center gap-2">
                      <svg className="w-7 h-7 transform -rotate-90">
                        <circle
                          cx="14"
                          cy="14"
                          r="12"
                          stroke="rgb(47, 51, 54)"
                          strokeWidth="2"
                          fill="none"
                        />
                        <circle
                          cx="14"
                          cy="14"
                          r="12"
                          stroke={remaining < 20 ? 'rgb(249, 24, 128)' : 'rgb(29, 155, 240)'}
                          strokeWidth="2"
                          fill="none"
                          strokeDasharray={`${2 * Math.PI * 12}`}
                          strokeDashoffset={`${2 * Math.PI * 12 * (1 - percentage / 100)}`}
                          className="transition-all duration-300"
                        />
                      </svg>
                      {remaining < 20 && (
                        <span
                          className={`text-xs ${
                            remaining < 0 ? 'text-red-500' : 'text-yellow-500'
                          }`}
                        >
                          {remaining}
                        </span>
                      )}
                    </div>
                  )}

                  <button
                    onClick={handleSubmit}
                    disabled={!content.trim() || remaining < 0}
                    className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed text-sm px-4 py-1.5 min-h-0 font-bold"
                  >
                    Post
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ActionButton({ icon, tooltip }: { icon: React.ReactNode; tooltip: string }) {
  return (
    <button
      className="p-2 rounded-full hover:bg-blue-500/10 text-blue-500 transition-colors"
      title={tooltip}
    >
      {icon}
    </button>
  );
}
