/**
 * Форма создания поста в советском стиле
 */

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarImage } from '@/components/ui/avatar';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Image, MapPin, Smile, Lock, Globe } from 'lucide-react';
import { apiClient } from '@/lib/api/auth-client';
import { useAuthStore } from '@/store/authStore';
import { useToast } from '@/hooks/use-toast';

interface CreatePostFormProps {
  onPostCreated?: (post: any) => void;
}

export function CreatePostForm({ onPostCreated }: CreatePostFormProps) {
  const [content, setContent] = useState('');
  const [visibility, setVisibility] = useState('public');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedMedia, setUploadedMedia] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const { user } = useAuthStore();
  const { toast } = useToast();

  const charsLeft = 5000 - content.length;
  const isOverLimit = charsLeft < 0;

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);

    if (files.length === 0) return;
    if (files.length + uploadedMedia.length > 4) {
      toast({
        title: 'Ошибка',
        description: 'Максимум 4 изображения',
        variant: 'destructive',
      });
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      files.forEach(file => formData.append('files', file));

      const response = await apiClient.post<{
        success: boolean;
        media: Array<{ url: string; blurhash?: string; width?: number; height?: number }>;
      }>('/api/media/upload', formData);

      const urls = (response as any).media?.map((m: any) => m.url) || [];
      setUploadedMedia(prev => [...prev, ...urls]);

      toast({
        title: '✅ Успешно',
        description: `${files.length} изображений загружено`,
      });
    } catch (error: any) {
      toast({
        title: 'Ошибка',
        description: error.message || 'Не удалось загрузить изображения',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!content.trim()) {
      toast({
        title: 'Ошибка',
        description: 'Напишите что-нибудь',
        variant: 'destructive',
      });
      return;
    }

    if (isOverLimit) {
      toast({
        title: 'Ошибка',
        description: 'Превышен лимит символов',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await apiClient.post<{
        success: boolean;
        post: any;
      }>('/api/posts', {
        content,
        visibility,
        mediaUrls: uploadedMedia,
      });

      toast({
        title: '🚩 Успешно!',
        description: 'Пост опубликован',
        variant: 'success',
      });

      setContent('');
      setVisibility('public');
      setUploadedMedia([]);

      if (onPostCreated) {
        onPostCreated(response.post);
      }
    } catch (error: any) {
      toast({
        title: 'Ошибка',
        description: error.message || 'Не удалось создать пост',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="glass-card border-soviet-red-600/30 p-4">
      <form onSubmit={handleSubmit}>
        <div className="flex gap-3">
          <Avatar className="w-12 h-12 border-2 border-soviet-gold-400">
            <AvatarImage
              src={user?.avatarUrl || '/default-avatar.png'}
              alt={user?.displayName || 'User'}
            />
          </Avatar>

          <div className="flex-1">
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Что нового, товарищ? 🚩"
              className="bg-black/60 border-soviet-red-600/30 text-white placeholder:text-gray-500 focus:border-soviet-gold-400 min-h-[120px] resize-none"
            />

            {/* Превью загруженных изображений */}
            {uploadedMedia.length > 0 && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                {uploadedMedia.map((url, index) => (
                  <div key={index} className="relative group">
                    <img 
                      src={url} 
                      alt={`Upload ${index + 1}`} 
                      className="rounded border border-soviet-red-600/30 w-full h-32 object-cover" 
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute top-1 right-1 bg-black/80 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => setUploadedMedia(prev => prev.filter((_, i) => i !== index))}
                    >
                      ✕
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {/* Счетчик символов */}
            <div className="mt-2 flex items-center justify-between">
              <span
                className={`text-xs ${
                  isOverLimit
                    ? 'text-red-400'
                    : charsLeft < 100
                      ? 'text-yellow-400'
                      : 'text-gray-500'
                }`}
              >
                {charsLeft} символов осталось
              </span>
            </div>

            {/* Панель инструментов */}
            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-gray-400 hover:text-soviet-gold-400"
                  onClick={() => document.getElementById('image-upload')?.click()}
                  disabled={isUploading || uploadedMedia.length >= 4}
                >
                  <Image className="w-5 h-5" />
                </Button>
                <input 
                  id="image-upload" 
                  type="file" 
                  accept="image/*" 
                  multiple 
                  className="hidden" 
                  onChange={handleImageUpload} 
                />

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-gray-400 hover:text-soviet-gold-400"
                  disabled
                >
                  <Smile className="w-5 h-5" />
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-gray-400 hover:text-soviet-gold-400"
                  disabled
                >
                  <MapPin className="w-5 h-5" />
                </Button>

                {/* Видимость */}
                <Select value={visibility} onValueChange={setVisibility}>
                  <SelectTrigger className="w-[140px] bg-black/60 border-soviet-red-600/30 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-black border-soviet-red-600/30">
                    <SelectItem value="public" className="text-white hover:bg-soviet-red-600/20">
                      <div className="flex items-center gap-2">
                        <Globe className="w-4 h-4" />
                        Публичный
                      </div>
                    </SelectItem>
                    <SelectItem value="unlisted" className="text-white hover:bg-soviet-red-600/20">
                      <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4" />
                        Скрытый
                      </div>
                    </SelectItem>
                    <SelectItem value="followers" className="text-white hover:bg-soviet-red-600/20">
                      <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4" />
                        Подписчики
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting || !content.trim() || isOverLimit}
                className="soviet-button"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="animate-spin">⚙️</span>
                    Публикация...
                  </span>
                ) : (
                  '🚩 ОПУБЛИКОВАТЬ'
                )}
              </Button>
            </div>
          </div>
        </div>
      </form>
    </Card>
  );
}

