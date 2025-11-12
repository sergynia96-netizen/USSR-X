import { useState, useRef } from 'react';
import { X, Image, Video, Smile, MapPin, BarChart3, Calendar, Globe, Users, Lock, Bold, Italic, Link as LinkIcon, Hash, AtSign, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { apiClient } from '@/lib/api/auth-client';
import { useToast } from '@/hooks/use-toast';

interface EnhancedPostCreatorProps {
  open: boolean;
  onClose: () => void;
  currentUser: {
    avatar: string;
    displayName: string;
    username: string;
  };
  onPost: (content: string, mediaUrls?: string[]) => void;
}

type Privacy = 'public' | 'followers' | 'private';
type PostType = 'regular' | 'poll' | 'scheduled';

export function EnhancedPostCreator({ open, onClose, currentUser, onPost }: EnhancedPostCreatorProps) {
  const [content, setContent] = useState('');
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [mediaPreviews, setMediaPreviews] = useState<string[]>([]);
  const [postType, setPostType] = useState<PostType>('regular');
  const [privacy, setPrivacy] = useState<Privacy>('public');
  const [location, setLocation] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  const [showLocationInput, setShowLocationInput] = useState(false);
  const [showPollCreator, setShowPollCreator] = useState(false);
  const { toast } = useToast();
  
  // Poll state
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);
  const [pollDuration, setPollDuration] = useState('24');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const maxChars = 2000;
  const remainingChars = maxChars - content.length;

  const handleMediaUpload = (files: FileList | null, type: 'image' | 'video') => {
    if (!files) return;
    
    const newFiles = Array.from(files);
    setMediaFiles(prev => [...prev, ...newFiles]);

    // Create previews
    newFiles.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setMediaPreviews(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeMedia = (index: number) => {
    setMediaFiles(prev => prev.filter((_, i) => i !== index));
    setMediaPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handlePost = async () => {
    if (!content.trim() && mediaFiles.length === 0) return;
    
    setIsPosting(true);
    
    try {
      // Извлекаем хэштеги из контента
      const hashtagRegex = /#(\w+)/g;
      const hashtags: string[] = [];
      let match;
      while ((match = hashtagRegex.exec(content)) !== null) {
        hashtags.push(match[1]);
      }
      
      // 💎 ЗАГРУЗКА МЕДИА НА СЕРВЕР
      let uploadedMediaUrls: string[] = [];
      
      if (mediaFiles.length > 0) {
        try {
          // Создаем FormData для загрузки файлов
          const formData = new FormData();
          mediaFiles.forEach((file) => {
            formData.append('files', file);
          });
          
          // Загружаем медиа на сервер
          const mediaResponse = await apiClient.post<{
            success: boolean;
            media?: Array<{ url: string; blurhash?: string; width?: number; height?: number }>;
            message?: string;
          }>('/api/media/upload', formData);
          
          if (mediaResponse.success && mediaResponse.media) {
            uploadedMediaUrls = mediaResponse.media.map(m => m.url);
            console.log('✅ Медиа загружено:', uploadedMediaUrls.length, 'файлов');
          } else {
            throw new Error(mediaResponse.message || 'Ошибка загрузки медиа');
          }
        } catch (mediaError: any) {
          console.error('❌ Ошибка загрузки медиа:', mediaError);
          toast({
            title: '⚠️ Ошибка загрузки медиа',
            description: mediaError.message || 'Не удалось загрузить медиа файлы',
            variant: 'destructive',
          });
          // Продолжаем без медиа, если это не критично
        }
      }
      
      // Отправляем пост с загруженными URL медиа
      const response = await apiClient.post<{
        success: boolean;
        post: any;
        message?: string;
      }>('/api/posts', {
        content,
        visibility: privacy,
        hashtags,
        mediaUrls: uploadedMediaUrls.length > 0 ? uploadedMediaUrls : undefined,
      });
      
      if (response.success) {
        // Вызываем callback для обновления UI
        onPost(content, uploadedMediaUrls);
        
        // Очищаем форму
        setContent('');
        setMediaFiles([]);
        setMediaPreviews([]);
        setPrivacy('public');
        setPostType('regular');
        
        toast({
          title: '✅ Пост опубликован!',
          description: 'Ваш пост успешно добавлен в ленту',
          variant: 'success',
        });
        
        handleClose();
      } else {
        throw new Error(response.message || 'Ошибка при создании поста');
      }
    } catch (error: any) {
      console.error('❌ Ошибка создания поста:', error);
      toast({
        title: '❌ Ошибка',
        description: error.message || 'Не удалось опубликовать пост. Попробуйте еще раз.',
        variant: 'destructive',
      });
    } finally {
      setIsPosting(false);
    }
  };

  const handleClose = () => {
    setContent('');
    setMediaFiles([]);
    setMediaPreviews([]);
    setLocation('');
    setShowLocationInput(false);
    setShowPollCreator(false);
    setPollQuestion('');
    setPollOptions(['', '']);
    onClose();
  };

  const insertFormatting = (format: 'bold' | 'italic' | 'link' | 'hashtag' | 'mention') => {
    const textarea = document.querySelector('textarea');
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);

    let formattedText = '';
    switch (format) {
      case 'bold':
        formattedText = `**${selectedText || 'текст'}**`;
        break;
      case 'italic':
        formattedText = `*${selectedText || 'текст'}*`;
        break;
      case 'link':
        formattedText = `[${selectedText || 'текст'}](url)`;
        break;
      case 'hashtag':
        formattedText = `#${selectedText || 'тег'}`;
        break;
      case 'mention':
        formattedText = `@${selectedText || 'username'}`;
        break;
    }

    const newContent = content.substring(0, start) + formattedText + content.substring(end);
    setContent(newContent);
  };

  const addPollOption = () => {
    if (pollOptions.length < 4) {
      setPollOptions([...pollOptions, '']);
    }
  };

  const removePollOption = (index: number) => {
    if (pollOptions.length > 2) {
      setPollOptions(pollOptions.filter((_, i) => i !== index));
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="max-w-2xl bg-black border-gray-800 p-0 max-h-[90vh] overflow-hidden">
          {/* Header */}
          <DialogHeader className="px-4 py-3 border-b border-gray-800 flex flex-row items-center justify-between bg-red-600">
            <DialogTitle className="text-white font-bold">Создать пост</DialogTitle>
            <DialogDescription className="sr-only">
              Форма создания нового поста с возможностью добавления текста, медиа, местоположения и опросов
            </DialogDescription>
            <button
              onClick={handleClose}
              className="text-white hover:bg-white/10 rounded-full p-1 transition-colors"
            >
              <X size={20} />
            </button>
          </DialogHeader>

          {/* Scrollable Content */}
          <div className="overflow-y-auto max-h-[calc(90vh-140px)] custom-scrollbar">
            <div className="p-4">
              {/* User Info & Privacy */}
              <div className="flex items-start gap-3 mb-4">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.displayName}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div className="flex-1">
                  <div className="font-bold">{currentUser.displayName}</div>
                  <div className="text-sm text-gray-500">{currentUser.username}</div>
                  
                  {/* Privacy Selector */}
                  <Select value={privacy} onValueChange={(value: Privacy) => setPrivacy(value)}>
                    <SelectTrigger className="w-40 h-8 mt-2 bg-gray-900 border-gray-700 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-900 border-gray-700">
                      <SelectItem value="public">
                        <div className="flex items-center gap-2">
                          <Globe size={14} />
                          <span>Публичный</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="followers">
                        <div className="flex items-center gap-2">
                          <Users size={14} />
                          <span>Подписчики</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="private">
                        <div className="flex items-center gap-2">
                          <Lock size={14} />
                          <span>Только я</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Text Editor */}
              <div className="mb-4">
                {/* Formatting Toolbar */}
                <div className="flex items-center gap-1 mb-2 pb-2 border-b border-gray-800">
                  <button
                    type="button"
                    onClick={() => insertFormatting('bold')}
                    className="p-2 hover:bg-gray-800 rounded transition-colors text-gray-400 hover:text-white"
                    title="Жирный"
                  >
                    <Bold size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting('italic')}
                    className="p-2 hover:bg-gray-800 rounded transition-colors text-gray-400 hover:text-white"
                    title="Курсив"
                  >
                    <Italic size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting('link')}
                    className="p-2 hover:bg-gray-800 rounded transition-colors text-gray-400 hover:text-white"
                    title="Ссылка"
                  >
                    <LinkIcon size={16} />
                  </button>
                  <div className="w-px h-6 bg-gray-700 mx-1"></div>
                  <button
                    type="button"
                    onClick={() => insertFormatting('hashtag')}
                    className="p-2 hover:bg-gray-800 rounded transition-colors text-gray-400 hover:text-white"
                    title="Хэштег"
                  >
                    <Hash size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => insertFormatting('mention')}
                    className="p-2 hover:bg-gray-800 rounded transition-colors text-gray-400 hover:text-white"
                    title="Упоминание"
                  >
                    <AtSign size={16} />
                  </button>
                </div>

                <Textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Что нового, товарищ? (Markdown поддерживается)"
                  className="min-h-[150px] bg-transparent border-none resize-none focus-visible:ring-0 text-lg p-0"
                  maxLength={maxChars}
                />

                {/* Character Counter */}
                <div className={`text-sm text-right mt-2 ${
                  remainingChars < 100 ? 'text-yellow-500' : 
                  remainingChars < 0 ? 'text-red-500' : 
                  'text-gray-500'
                }`}>
                  {remainingChars} / {maxChars}
                </div>
              </div>

              {/* Media Preview Grid */}
              {mediaPreviews.length > 0 && (
                <div className={`grid gap-2 mb-4 ${
                  mediaPreviews.length === 1 ? 'grid-cols-1' :
                  mediaPreviews.length === 2 ? 'grid-cols-2' :
                  'grid-cols-2'
                }`}>
                  {mediaPreviews.map((preview, index) => (
                    <div key={index} className="relative rounded-lg overflow-hidden bg-gray-900 aspect-video">
                      <img
                        src={preview}
                        alt={`Upload ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        onClick={() => removeMedia(index)}
                        className="absolute top-2 right-2 bg-black/70 hover:bg-black/90 text-white rounded-full p-1.5 transition-colors"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Location Input */}
              {showLocationInput && (
                <div className="mb-4">
                  <div className="flex items-center gap-2 bg-gray-900 rounded-lg p-3 border border-gray-800">
                    <MapPin size={18} className="text-gray-500" />
                    <Input
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Добавить местоположение"
                      className="bg-transparent border-none p-0 h-auto focus-visible:ring-0"
                    />
                    <button
                      onClick={() => {
                        setShowLocationInput(false);
                        setLocation('');
                      }}
                      className="text-gray-500 hover:text-white transition-colors"
                    >
                      <X size={18} />
                    </button>
                  </div>
                </div>
              )}

              {/* Poll Creator */}
              {showPollCreator && (
                <div className="mb-4 p-4 bg-gray-900 rounded-lg border border-gray-800">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold">Создать опрос</h3>
                    <button
                      onClick={() => {
                        setShowPollCreator(false);
                        setPollQuestion('');
                        setPollOptions(['', '']);
                      }}
                      className="text-gray-500 hover:text-white transition-colors"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <Input
                    value={pollQuestion}
                    onChange={(e) => setPollQuestion(e.target.value)}
                    placeholder="Вопрос опроса"
                    className="mb-3 bg-black/50 border-gray-700"
                  />

                  <div className="space-y-2 mb-3">
                    {pollOptions.map((option, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <Input
                          value={option}
                          onChange={(e) => {
                            const newOptions = [...pollOptions];
                            newOptions[index] = e.target.value;
                            setPollOptions(newOptions);
                          }}
                          placeholder={`Вариант ${index + 1}`}
                          className="bg-black/50 border-gray-700"
                        />
                        {pollOptions.length > 2 && (
                          <button
                            onClick={() => removePollOption(index)}
                            className="text-gray-500 hover:text-red-500 transition-colors"
                          >
                            <X size={18} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  {pollOptions.length < 4 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={addPollOption}
                      className="w-full mb-3 border-gray-700 hover:bg-gray-800"
                    >
                      + Добавить вариант
                    </Button>
                  )}

                  <Select value={pollDuration} onValueChange={setPollDuration}>
                    <SelectTrigger className="bg-black/50 border-gray-700">
                      <SelectValue placeholder="Длительность опроса" />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-900 border-gray-700">
                      <SelectItem value="1">1 час</SelectItem>
                      <SelectItem value="6">6 часов</SelectItem>
                      <SelectItem value="24">1 день</SelectItem>
                      <SelectItem value="72">3 дня</SelectItem>
                      <SelectItem value="168">7 дней</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          </div>

          {/* Footer Toolbar */}
          <div className="border-t border-gray-800 p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1">
                {/* Image Upload */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 hover:bg-red-600/10 text-red-500 rounded-full transition-colors"
                  title="Добавить фото"
                >
                  <Image size={20} />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => handleMediaUpload(e.target.files, 'image')}
                  className="hidden"
                />

                {/* Video Upload */}
                <button
                  type="button"
                  onClick={() => videoInputRef.current?.click()}
                  className="p-2 hover:bg-red-600/10 text-red-500 rounded-full transition-colors"
                  title="Добавить видео"
                >
                  <Video size={20} />
                </button>
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/*"
                  onChange={(e) => handleMediaUpload(e.target.files, 'video')}
                  className="hidden"
                />

                {/* Poll */}
                <button
                  type="button"
                  onClick={() => setShowPollCreator(!showPollCreator)}
                  className={`p-2 hover:bg-red-600/10 rounded-full transition-colors ${
                    showPollCreator ? 'text-red-500 bg-red-600/10' : 'text-red-500'
                  }`}
                  title="Создать опрос"
                >
                  <BarChart3 size={20} />
                </button>

                {/* Location */}
                <button
                  type="button"
                  onClick={() => setShowLocationInput(!showLocationInput)}
                  className={`p-2 hover:bg-red-600/10 rounded-full transition-colors ${
                    showLocationInput ? 'text-red-500 bg-red-600/10' : 'text-red-500'
                  }`}
                  title="Добавить местоположение"
                >
                  <MapPin size={20} />
                </button>

                {/* Emoji Picker */}
                <button
                  type="button"
                  className="p-2 hover:bg-red-600/10 text-red-500 rounded-full transition-colors"
                  title="Добавить эмодзи"
                >
                  <Smile size={20} />
                </button>

                {/* Schedule */}
                <button
                  type="button"
                  className="p-2 hover:bg-red-600/10 text-red-500 rounded-full transition-colors"
                  title="Запланировать"
                >
                  <Calendar size={20} />
                </button>
              </div>

              {/* Post Button */}
              <Button
                onClick={handlePost}
                disabled={(!content.trim() && mediaFiles.length === 0) || remainingChars < 0 || isPosting}
                className="bg-red-600 hover:bg-red-700 font-bold px-6"
              >
                {isPosting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Публикация...
                  </>
                ) : (
                  'Опубликовать'
                )}
              </Button>
            </div>

            {/* Post Stats Preview */}
            <div className="flex items-center gap-4 text-xs text-gray-500">
              {mediaPreviews.length > 0 && (
                <span>{mediaPreviews.length} медиа</span>
              )}
              {location && (
                <span className="flex items-center gap-1">
                  <MapPin size={12} />
                  {location}
                </span>
              )}
              {showPollCreator && (
                <span className="flex items-center gap-1">
                  <BarChart3 size={12} />
                  Опрос
                </span>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
