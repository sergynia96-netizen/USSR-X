/**
 * Страница профиля пользователя
 * UI в стиле OpenVK + Soviet Cyberpunk
 */

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  MapPin, Calendar, Link as LinkIcon,
  UserPlus, UserMinus, MessageCircle, Settings
} from 'lucide-react';
import { apiClient } from '@/lib/api/auth-client';
import { useAuthStore } from '@/store/authStore';
import { useToast } from '@/hooks/use-toast';

interface Profile {
  id: number;
  username: string;
  displayName: string;
  avatarUrl?: string;
  headerUrl?: string;
  bio?: string;
  location?: string;
  website?: string;
  rank: string;
  propagandaLevel: number;
  achievements: string[];
  isVerified: boolean;
  stats: {
    posts: number;
    following: number;
    followers: number;
  };
  relationship: {
    isFollowing: boolean;
    isFollowedBy: boolean;
  };
  createdAt: string;
}

export function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { user: currentUser } = useAuthStore();
  const { toast } = useToast();

  const isOwnProfile = currentUser?.username === username;

  useEffect(() => {
    loadProfile();
  }, [username]);

  async function loadProfile() {
    try {
      const response = await apiClient.get<{ success: boolean; profile: Profile }>(`/api/profiles/${username}`);
      setProfile(response.profile);

      // Загружаем посты
      const postsResponse = await apiClient.get<{ success: boolean; posts: any[] }>(`/api/profiles/${username}/posts`);
      setPosts(postsResponse.posts);
    } catch (error: any) {
      toast({
        title: 'Ошибка',
        description: error.message || 'Не удалось загрузить профиль',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleFollow() {
    try {
      await apiClient.post(`/api/profiles/${username}/follow`);

      setProfile(prev => prev ? {
        ...prev,
        relationship: { ...prev.relationship, isFollowing: true },
        stats: { ...prev.stats, followers: prev.stats.followers + 1 }
      } : null);

      toast({
        title: '✅ Успешно',
        description: `Вы подписались на ${profile?.displayName}`,
        variant: 'success',
      });
    } catch (error: any) {
      toast({
        title: 'Ошибка',
        description: error.message || 'Не удалось подписаться',
        variant: 'destructive',
      });
    }
  }

  async function handleUnfollow() {
    try {
      await apiClient.delete(`/api/profiles/${username}/follow`);

      setProfile(prev => prev ? {
        ...prev,
        relationship: { ...prev.relationship, isFollowing: false },
        stats: { ...prev.stats, followers: prev.stats.followers - 1 }
      } : null);

      toast({
        title: '✅ Успешно',
        description: `Вы отписались от ${profile?.displayName}`,
        variant: 'success',
      });
    } catch (error: any) {
      toast({
        title: 'Ошибка',
        description: error.message || 'Не удалось отписаться',
        variant: 'destructive',
      });
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin text-6xl">⚙️</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="glass-card p-8 text-center">
          <h2 className="text-2xl font-bold text-soviet-gold-400 mb-2">
            Пользователь не найден
          </h2>
          <p className="text-gray-400">@{username}</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-4 space-y-4">
      {/* Header Card - OpenVK стиль */}
      <Card className="glass-card border-soviet-red-600/30 overflow-hidden">
        {/* Header изображение */}
        <div className="h-48 bg-gradient-to-br from-soviet-red-900/50 via-black to-soviet-red-900/50 relative">
          {profile.headerUrl && (
            <img src={profile.headerUrl} alt="Header" className="w-full h-full object-cover opacity-60" />
          )}

          {/* Советский оверлей */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />

          {/* Серп и молот watermark */}
          <div className="absolute top-4 right-4 text-6xl opacity-20 hammer-sickle">
            ☭
          </div>
        </div>

        <CardContent className="p-6">
          <div className="flex items-start gap-6">
            {/* Аватар */}
            <Avatar className="w-32 h-32 border-4 border-soviet-gold-400 -mt-20 relative z-10">
              <AvatarImage
                src={profile.avatarUrl || '/default-avatar.png'}
                alt={profile.displayName}
              />
            </Avatar>

            <div className="flex-1 pt-2">
              {/* Имя и ранг */}
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-soviet-gold-400 flex items-center gap-2">
                    {profile.displayName}
                    {profile.isVerified && (
                      <span className="text-xl">✓</span>
                    )}
                  </h1>
                  <p className="text-gray-400">@{profile.username}</p>

                  {/* СССР ранг */}
                  <Badge className="mt-2 bg-soviet-red-600/20 text-soviet-red-400 border-soviet-red-500/30">
                    ⭐ {profile.rank}
                  </Badge>

                  {/* Уровень пропаганды */}
                  <div className="mt-2 flex items-center gap-2">
                    <span className="text-sm text-gray-400">Уровень пропаганды:</span>
                    <div className="flex-1 h-2 bg-black/60 rounded-full overflow-hidden border border-soviet-red-600/30">
                      <div
                        className="h-full bg-gradient-to-r from-soviet-red-600 to-soviet-gold-400"
                        style={{ width: `${profile.propagandaLevel}%` }}
                      />
                    </div>
                    <span className="text-sm text-soviet-gold-400 font-bold">
                      {profile.propagandaLevel}%
                    </span>
                  </div>
                </div>

                {/* Кнопки действий */}
                <div className="flex gap-2">
                  {isOwnProfile ? (
                    <Button
                      variant="outline"
                      className="border-soviet-gold-400 text-soviet-gold-400 hover:bg-soviet-gold-400/10"
                      onClick={() => navigate('/settings/profile')}
                    >
                      <Settings className="w-4 h-4 mr-2" />
                      Настройки
                    </Button>
                  ) : (
                    <>
                      {profile.relationship.isFollowing ? (
                        <Button
                          variant="outline"
                          className="border-soviet-gold-400 text-soviet-gold-400 hover:bg-soviet-gold-400/10"
                          onClick={handleUnfollow}
                        >
                          <UserMinus className="w-4 h-4 mr-2" />
                          Отписаться
                        </Button>
                      ) : (
                        <Button
                          className="soviet-button"
                          onClick={handleFollow}
                        >
                          <UserPlus className="w-4 h-4 mr-2" />
                          Подписаться
                        </Button>
                      )}

                      <Button
                        variant="outline"
                        className="border-soviet-red-600/30 hover:border-soviet-red-500/50"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </Button>
                    </>
                  )}
                </div>
              </div>

              {/* Био */}
              {profile.bio && (
                <p className="mt-4 text-white leading-relaxed">
                  {profile.bio}
                </p>
              )}

              {/* Метаданные */}
              <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-400">
                {profile.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {profile.location}
                  </span>
                )}

                {profile.website && (
                  <a
                    href={profile.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 hover:text-soviet-gold-400"
                  >
                    <LinkIcon className="w-4 h-4" />
                    {profile.website}
                  </a>
                )}

                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  Регистрация: {new Date(profile.createdAt).toLocaleDateString('ru-RU')}
                </span>
              </div>

              {/* Достижения СССР */}
              {profile.achievements.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm text-gray-400 mb-2">Достижения:</p>
                  <div className="flex flex-wrap gap-2">
                    {profile.achievements.map((achievement, index) => (
                      <Badge
                        key={index}
                        variant="outline"
                        className="border-soviet-gold-400/50 text-soviet-gold-400"
                      >
                        🏆 {achievement}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Статистика */}
              <div className="mt-6 flex gap-6">
                <div className="cursor-pointer hover:text-soviet-gold-400 transition-colors">
                  <span className="text-white font-bold text-lg">{profile.stats.posts}</span>
                  <span className="text-gray-400 text-sm ml-1">Постов</span>
                </div>

                <div className="cursor-pointer hover:text-soviet-gold-400 transition-colors">
                  <span className="text-white font-bold text-lg">{profile.stats.following}</span>
                  <span className="text-gray-400 text-sm ml-1">Подписок</span>
                </div>

                <div className="cursor-pointer hover:text-soviet-gold-400 transition-colors">
                  <span className="text-white font-bold text-lg">{profile.stats.followers}</span>
                  <span className="text-gray-400 text-sm ml-1">Подписчиков</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Табы контента */}
      <Tabs defaultValue="posts" className="space-y-4">
        <TabsList className="bg-black/80 border border-soviet-red-600/30">
          <TabsTrigger
            value="posts"
            className="data-[state=active]:bg-soviet-red-600/20 data-[state=active]:text-soviet-gold-400"
          >
            📝 Посты
          </TabsTrigger>
          <TabsTrigger
            value="media"
            className="data-[state=active]:bg-soviet-red-600/20 data-[state=active]:text-soviet-gold-400"
          >
            🖼️ Медиа
          </TabsTrigger>
          <TabsTrigger
            value="likes"
            className="data-[state=active]:bg-soviet-red-600/20 data-[state=active]:text-soviet-gold-400"
          >
            ❤️ Понравилось
          </TabsTrigger>
        </TabsList>

        <TabsContent value="posts" className="space-y-4">
          {posts.length === 0 ? (
            <Card className="glass-card p-8 text-center border-soviet-red-600/30">
              <p className="text-gray-400">Постов пока нет</p>
            </Card>
          ) : (
            posts.map((post: any) => (
              <Card key={post.id} className="glass-card p-4 border-soviet-red-600/30">
                <p className="text-white">{post.content}</p>
                <p className="text-xs text-gray-500 mt-2">
                  {new Date(post.created_at).toLocaleString('ru-RU')}
                </p>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="media">
          <Card className="glass-card p-8 text-center border-soviet-red-600/30">
            <p className="text-gray-400">Медиа контент скоро появится</p>
          </Card>
        </TabsContent>

        <TabsContent value="likes">
          <Card className="glass-card p-8 text-center border-soviet-red-600/30">
            <p className="text-gray-400">Понравившиеся посты скоро появятся</p>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

