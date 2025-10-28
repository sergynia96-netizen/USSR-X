import { useState } from 'react';
import { Video as VideoType } from '../types';
import { mockVideos } from '../lib/mockDataEntertainment';
import { Play, ThumbsUp, ThumbsDown, Share2, Eye, Calendar, Film, Star, Sparkles, TrendingUp, Grid3x3, Newspaper, Video as VideoIcon, BookOpen, Trophy, Music, Theater } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';

export default function Video() {
  const [selectedVideo, setSelectedVideo] = useState<VideoType | null>(null);
  const [likedVideos, setLikedVideos] = useState<Set<string>>(new Set());

  const formatViews = (views: number) => {
    if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M`;
    if (views >= 1000) return `${(views / 1000).toFixed(1)}K`;
    return views.toString();
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'вчера';
    if (diffDays < 7) return `${diffDays} дней назад`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} недель назад`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} месяцев назад`;
    return `${Math.floor(diffDays / 365)} лет назад`;
  };

  const handleLike = (videoId: string) => {
    setLikedVideos(prev => {
      const newSet = new Set(prev);
      if (newSet.has(videoId)) {
        newSet.delete(videoId);
      } else {
        newSet.add(videoId);
      }
      return newSet;
    });
  };

  const featuredVideos = mockVideos.filter(v => v.isFeatured);
  const recentVideos = [...mockVideos].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="min-h-screen bg-black">
      {/* Hero Section */}
      <div className="relative h-96 bg-gradient-to-b from-red-900/40 to-black overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=1200')] bg-cover bg-center opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-r from-red-600/10 via-transparent to-red-600/10 animate-pulse" />
        <div className="relative h-full flex items-center px-8">
          <div className="space-y-4 max-w-2xl">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Film className="w-12 h-12 text-red-500" />
                <div className="absolute inset-0 blur-xl bg-red-500/50 animate-pulse" />
              </div>
              <h1 className="text-5xl text-red-50">
                Видео
              </h1>
            </div>
            <p className="text-xl text-red-200/70">
              Смотри. Делись. Вдохновляй.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <Tabs defaultValue="featured" className="space-y-6">
          <TabsList className="bg-zinc-900/50 border border-red-900/30">
            <TabsTrigger value="featured">Избранное</TabsTrigger>
            <TabsTrigger value="recent">Новое</TabsTrigger>
            <TabsTrigger value="popular">Популярное</TabsTrigger>
            <TabsTrigger value="categories">Категории</TabsTrigger>
          </TabsList>

          {/* Featured Tab */}
          <TabsContent value="featured" className="space-y-6">
            <div className="flex items-center gap-3">
              <Star className="w-6 h-6 text-red-500 fill-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.6)]" />
              <h2 className="text-2xl text-red-50">
                Топ подборка
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredVideos.map((video) => (
                <Card
                  key={video.id}
                  className="bg-zinc-900/30 border-red-900/20 hover:bg-zinc-900/50 transition-all cursor-pointer group overflow-hidden"
                  onClick={() => setSelectedVideo(video)}
                >
                  <div className="relative group/video">
                    <img
                      src={video.thumbnailUrl}
                      alt={video.title}
                      className="w-full aspect-video object-cover transition-transform group-hover/video:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover/video:opacity-100 transition-opacity flex items-center justify-center">
                      <div className="relative">
                        <div className="w-16 h-16 rounded-full bg-red-600 flex items-center justify-center transition-transform group-hover/video:scale-110">
                          <Play className="w-8 h-8 text-white ml-1" />
                        </div>
                        <div className="absolute inset-0 rounded-full bg-red-500 blur-xl opacity-60 animate-pulse" />
                      </div>
                    </div>
                    <div className="absolute bottom-2 right-2 bg-black/80 backdrop-blur-sm px-2 py-1 rounded text-xs text-white border border-red-900/30">
                      {formatDuration(video.duration)}
                    </div>
                    <Badge className="absolute top-2 left-2 bg-red-600 border border-red-400/30 shadow-lg shadow-red-500/50">
                      <Star className="w-3 h-3 mr-1 fill-white" />
                      ТОП
                    </Badge>
                  </div>

                  <div className="p-4 space-y-2">
                    <h3 className="text-red-50 line-clamp-2">
                      {video.title}
                    </h3>
                    <p className="text-red-300/70 text-sm line-clamp-2">
                      {video.description}
                    </p>
                    
                    <div className="flex items-center justify-between text-sm text-red-300/50">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <Eye className="w-4 h-4" />
                          {formatViews(video.viewsCount)}
                        </span>
                        <span className="flex items-center gap-1">
                          <ThumbsUp className="w-4 h-4" />
                          {formatViews(video.likesCount)}
                        </span>
                      </div>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {formatDate(video.createdAt)}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {video.tags.slice(0, 3).map((tag) => (
                        <Badge
                          key={tag}
                          variant="outline"
                          className="text-xs border-red-900/50 text-red-300/70"
                        >
                          #{tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Recent Tab */}
          <TabsContent value="recent" className="space-y-6">
            <div className="flex items-center gap-3">
              <Sparkles className="w-6 h-6 text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.6)]" />
              <h2 className="text-2xl text-red-50">
                Новинки
              </h2>
            </div>

            <div className="space-y-4">
              {recentVideos.map((video) => (
                <Card
                  key={video.id}
                  className="bg-zinc-900/30 border-red-900/20 hover:bg-zinc-900/50 transition-all cursor-pointer group"
                  onClick={() => setSelectedVideo(video)}
                >
                  <div className="flex gap-4 p-4">
                    <div className="relative flex-shrink-0 group/thumb">
                      <img
                        src={video.thumbnailUrl}
                        alt={video.title}
                        className="w-48 aspect-video object-cover rounded transition-transform group-hover/thumb:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded">
                        <div className="relative">
                          <Play className="w-8 h-8 text-white ml-1" />
                          <div className="absolute inset-0 blur-lg bg-red-500/50" />
                        </div>
                      </div>
                      <div className="absolute bottom-2 right-2 bg-black/80 backdrop-blur-sm px-2 py-1 rounded text-xs text-white border border-red-900/30">
                        {formatDuration(video.duration)}
                      </div>
                    </div>

                    <div className="flex-1 space-y-2">
                      <h3 className="text-lg text-red-50 line-clamp-2">
                        {video.title}
                      </h3>
                      <p className="text-red-300/70 text-sm line-clamp-2">
                        {video.description}
                      </p>

                      <div className="flex items-center gap-4 text-sm text-red-300/50">
                        <Badge variant="outline" className="border-red-900/50">
                          {video.category}
                        </Badge>
                        <span className="flex items-center gap-1">
                          <Eye className="w-4 h-4" />
                          {formatViews(video.viewsCount)}
                        </span>
                        <span className="flex items-center gap-1">
                          <ThumbsUp className="w-4 h-4" />
                          {formatViews(video.likesCount)}
                        </span>
                        <span>{formatDate(video.createdAt)}</span>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-red-900/50 hover:border-red-600/50 hover:bg-red-600/10 transition-all group/like"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleLike(video.id);
                          }}
                        >
                          <ThumbsUp className={`w-4 h-4 mr-1 transition-all ${likedVideos.has(video.id) ? 'fill-red-500 text-red-500 drop-shadow-[0_0_6px_rgba(239,68,68,0.8)]' : ''}`} />
                          Лайк
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-red-900/50 hover:border-red-600/50 hover:bg-red-600/10 transition-all"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Share2 className="w-4 h-4 mr-1" />
                          Шэр
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Popular Tab */}
          <TabsContent value="popular" className="space-y-6">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-6 h-6 text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.6)]" />
              <h2 className="text-2xl text-red-50">
                Тренды
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...mockVideos]
                .sort((a, b) => b.viewsCount - a.viewsCount)
                .map((video, index) => (
                  <Card
                    key={video.id}
                    className="bg-zinc-900/30 border-red-900/20 hover:bg-zinc-900/50 transition-all cursor-pointer group overflow-hidden"
                    onClick={() => setSelectedVideo(video)}
                  >
                    <div className="relative group/trending">
                      <img
                        src={video.thumbnailUrl}
                        alt={video.title}
                        className="w-full aspect-video object-cover transition-transform group-hover/trending:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover/trending:opacity-100 transition-opacity flex items-center justify-center">
                        <div className="relative">
                          <div className="w-16 h-16 rounded-full bg-red-600 flex items-center justify-center transition-transform group-hover/trending:scale-110">
                            <Play className="w-8 h-8 text-white ml-1" />
                          </div>
                          <div className="absolute inset-0 rounded-full bg-red-500 blur-xl opacity-60 animate-pulse" />
                        </div>
                      </div>
                      <div className="absolute bottom-2 right-2 bg-black/80 backdrop-blur-sm px-2 py-1 rounded text-xs text-white border border-red-900/30">
                        {formatDuration(video.duration)}
                      </div>
                      <Badge className="absolute top-2 left-2 bg-gradient-to-br from-red-600 to-red-700 border border-red-400/30 shadow-lg shadow-red-500/50">
                        <Trophy className="w-3 h-3 mr-1" />
                        #{index + 1}
                      </Badge>
                    </div>

                    <div className="p-4 space-y-2">
                      <h3 className="text-red-50 line-clamp-2">
                        {video.title}
                      </h3>
                      
                      <div className="flex items-center justify-between text-sm text-red-300/50">
                        <span className="flex items-center gap-1">
                          <Eye className="w-4 h-4" />
                          {formatViews(video.viewsCount)}
                        </span>
                        <span className="flex items-center gap-1">
                          <ThumbsUp className="w-4 h-4" />
                          {formatViews(video.likesCount)}
                        </span>
                      </div>
                    </div>
                  </Card>
                ))}
            </div>
          </TabsContent>

          {/* Categories Tab */}
          <TabsContent value="categories" className="space-y-6">
            <div className="flex items-center gap-3">
              <Grid3x3 className="w-6 h-6 text-red-500" />
              <h2 className="text-2xl text-red-50">
                Категории
              </h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {[
                { name: 'Хроника', icon: Newspaper },
                { name: 'Документальное', icon: VideoIcon },
                { name: 'Художественное', icon: Film },
                { name: 'Образование', icon: BookOpen },
                { name: 'Спорт', icon: Trophy },
                { name: 'Музыка', icon: Music },
                { name: 'Развлечения', icon: Theater }
              ].map(({ name: category, icon: Icon }) => {
                const count = mockVideos.filter(v => v.category === category).length;
                return (
                  <Card
                    key={category}
                    className="bg-zinc-900/30 border-red-900/20 hover:bg-zinc-900/50 hover:border-red-600/50 transition-all cursor-pointer p-6 text-center group/cat"
                  >
                    <div className="relative inline-block mb-2">
                      <Icon className="w-8 h-8 text-red-500 transition-transform group-hover/cat:scale-110" />
                      <div className="absolute inset-0 blur-lg bg-red-500/30 opacity-0 group-hover/cat:opacity-100 transition-opacity" />
                    </div>
                    <p className="text-red-50">{category}</p>
                    <p className="text-red-300/50 text-sm">{count} видео</p>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Video Modal would go here */}
      {selectedVideo && (
        <div 
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedVideo(null)}
        >
          <div 
            className="max-w-5xl w-full bg-zinc-900 rounded-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-video bg-black flex items-center justify-center">
              <p className="text-red-300/70">
                Видеоплеер (демо)
              </p>
            </div>
            <div className="p-6 space-y-4">
              <h2 className="text-2xl text-red-50">{selectedVideo.title}</h2>
              <p className="text-red-300/70">{selectedVideo.description}</p>
              <div className="flex items-center gap-4">
                <Button className="bg-red-600 hover:bg-red-500 group/modal-btn relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-red-500/0 via-red-400/30 to-red-500/0 translate-x-[-100%] group-hover/modal-btn:translate-x-[100%] transition-transform duration-1000" />
                  <ThumbsUp className="w-4 h-4 mr-2 relative z-10" />
                  <span className="relative z-10">{formatViews(selectedVideo.likesCount)}</span>
                </Button>
                <Button variant="outline" className="border-red-900/50 hover:border-red-600/50 hover:bg-red-600/10 transition-all">
                  <ThumbsDown className="w-4 h-4 mr-2" />
                  {formatViews(selectedVideo.dislikesCount)}
                </Button>
                <Button variant="outline" className="border-red-900/50 hover:border-red-600/50 hover:bg-red-600/10 transition-all">
                  <Share2 className="w-4 h-4 mr-2" />
                  Шэр
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
