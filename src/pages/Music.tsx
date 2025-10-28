import { useState } from 'react';
import { Track, Playlist, RadioStation } from '../types';
import { mockTracks, mockPlaylists, mockRadioStations } from '../lib/mockDataEntertainment';
import { MusicPlayer } from '../components/MusicPlayer';
import { Play, Plus, Radio, Heart, MoreVertical, Music, Trophy, Library, Users, Volume2, Disc3, ListMusic } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';

export default function Music() {
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [playlist, setPlaylist] = useState<Track[]>(mockTracks);
  const [likedTracks, setLikedTracks] = useState<Set<string>>(new Set());

  const handlePlayTrack = (track: Track) => {
    setCurrentTrack(track);
  };

  const handleLikeTrack = (trackId: string) => {
    setLikedTracks(prev => {
      const newSet = new Set(prev);
      if (newSet.has(trackId)) {
        newSet.delete(trackId);
      } else {
        newSet.add(trackId);
      }
      return newSet;
    });
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-black pb-32">
      {/* Hero Section */}
      <div className="relative h-72 bg-gradient-to-b from-red-900/40 to-black overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=1200')] bg-cover bg-center opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-r from-red-600/10 via-transparent to-red-600/10 animate-pulse" />
        <div className="relative h-full flex items-center px-8">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Disc3 className="w-12 h-12 text-red-500 animate-spin" style={{ animationDuration: '10s' }} />
                <div className="absolute inset-0 blur-xl bg-red-500/50 animate-pulse" />
              </div>
              <h1 className="text-5xl text-red-50">
                Музыка
              </h1>
            </div>
            <p className="text-xl text-red-200/70">
              Слушай. Качай. Создавай.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <Tabs defaultValue="tracks" className="space-y-6">
          <TabsList className="bg-zinc-900/50 border border-red-900/30">
            <TabsTrigger value="tracks">Треки</TabsTrigger>
            <TabsTrigger value="playlists">Плейлисты</TabsTrigger>
            <TabsTrigger value="radio">Радио СССР</TabsTrigger>
            <TabsTrigger value="library">Моя библиотека</TabsTrigger>
          </TabsList>

          {/* Tracks Tab */}
          <TabsContent value="tracks" className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Trophy className="w-6 h-6 text-red-500 fill-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.6)]" />
                <h2 className="text-2xl text-red-50">
                  Топ треки
                </h2>
              </div>
              <Button variant="outline" className="border-red-900/50 hover:border-red-600/50 hover:bg-red-600/10 transition-all group/create">
                <Plus className="w-4 h-4 mr-2 transition-transform group-hover/create:rotate-90" />
                Создать плейлист
              </Button>
            </div>

            <div className="space-y-2">
              {mockTracks.map((track, index) => (
                <Card
                  key={track.id}
                  className="bg-zinc-900/30 border-red-900/20 hover:bg-zinc-900/50 transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-4 p-4">
                    <span className="text-red-300/50 w-6 text-center">
                      {index + 1}
                    </span>

                    <button
                      onClick={() => handlePlayTrack(track)}
                      className="relative group/play"
                    >
                      <img
                        src={track.coverUrl}
                        alt={track.title}
                        className="w-14 h-14 rounded object-cover transition-transform group-hover/play:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded">
                        <div className="relative">
                          <Play className="w-6 h-6 text-white" />
                          <div className="absolute inset-0 blur-lg bg-red-500/50" />
                        </div>
                      </div>
                    </button>

                    <div className="flex-1 min-w-0">
                      <p className="text-red-50 truncate">
                        {track.title}
                      </p>
                      <p className="text-red-300/70 text-sm truncate">
                        {track.artist}
                      </p>
                    </div>

                    <div className="hidden md:block text-red-300/50 text-sm">
                      {track.album}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleLikeTrack(track.id)}
                        className="text-red-300/70 hover:text-red-400 transition-all hover:scale-110"
                      >
                        <Heart
                          className={`w-5 h-5 transition-all ${likedTracks.has(track.id) ? 'fill-red-500 text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]' : ''}`}
                        />
                      </button>

                      <span className="text-red-300/50 text-sm w-12 text-right">
                        {formatDuration(track.duration)}
                      </span>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="opacity-0 group-hover:opacity-100"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="bg-zinc-900 border-red-900/50">
                          <DropdownMenuItem>Добавить в плейлист</DropdownMenuItem>
                          <DropdownMenuItem>Поделиться</DropdownMenuItem>
                          <DropdownMenuItem>Перейти к исполнителю</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Playlists Tab */}
          <TabsContent value="playlists" className="space-y-6">
            <div className="flex items-center gap-3">
              <ListMusic className="w-6 h-6 text-red-500" />
              <h2 className="text-2xl text-red-50">
                Плейлисты
              </h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {mockPlaylists.map((playlist) => (
                <Card
                  key={playlist.id}
                  className="bg-zinc-900/30 border-red-900/20 hover:bg-zinc-900/50 transition-all cursor-pointer group overflow-hidden"
                >
                  <div className="relative group/playlist">
                    <img
                      src={playlist.coverUrl}
                      alt={playlist.name}
                      className="w-full aspect-square object-cover transition-transform group-hover/playlist:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover/playlist:opacity-100 transition-opacity flex items-center justify-center">
                      <Button
                        size="lg"
                        className="bg-red-600 hover:bg-red-500 rounded-full w-14 h-14 p-0 relative group/play-btn transition-transform group-hover/playlist:scale-110"
                      >
                        <div className="absolute inset-0 rounded-full bg-red-500 blur-xl opacity-60 animate-pulse" />
                        <Play className="w-6 h-6 ml-0.5 relative z-10" />
                      </Button>
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="text-red-50 truncate">
                      {playlist.name}
                    </p>
                    <p className="text-red-300/70 text-sm truncate">
                      {playlist.trackIds.length} треков
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Radio Tab */}
          <TabsContent value="radio" className="space-y-6">
            <div className="flex items-center gap-3">
              <Radio className="w-6 h-6 text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.6)]" />
              <h2 className="text-2xl text-red-50">
                Радио
              </h2>
            </div>

            <div className="grid gap-4">
              {mockRadioStations.map((station) => (
                <Card
                  key={station.id}
                  className="bg-zinc-900/30 border-red-900/20 hover:bg-zinc-900/50 transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-4 p-6">
                    <div className="relative group/radio">
                      <img
                        src={station.logoUrl}
                        alt={station.name}
                        className="w-24 h-24 rounded-lg object-cover transition-transform group-hover/radio:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
                        <div className="relative">
                          <Radio className="w-8 h-8 text-red-400 animate-pulse" />
                          <div className="absolute inset-0 blur-xl bg-red-500/50" />
                        </div>
                      </div>
                    </div>

                    <div className="flex-1">
                      <h3 className="text-xl text-red-50 mb-1">
                        {station.name}
                      </h3>
                      <p className="text-red-300/70 mb-2">
                        {station.description}
                      </p>
                      <div className="flex items-center gap-4 text-sm text-red-300/50">
                        <span className="flex items-center gap-1">
                          <Music className="w-4 h-4" />
                          {station.genre}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {station.listenersCount.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <Button className="bg-red-600 hover:bg-red-500 group/listen relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-red-500/0 via-red-400/30 to-red-500/0 translate-x-[-100%] group-hover/listen:translate-x-[100%] transition-transform duration-1000" />
                      <Play className="w-4 h-4 mr-2 relative z-10" />
                      <span className="relative z-10">Слушать</span>
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Library Tab */}
          <TabsContent value="library" className="space-y-6">
            <div className="flex items-center gap-3">
              <Heart className="w-6 h-6 text-red-500 fill-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.6)]" />
              <h2 className="text-2xl text-red-50">
                Избранное
              </h2>
            </div>

            {likedTracks.size === 0 ? (
              <Card className="bg-zinc-900/30 border-red-900/20 p-12 text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-red-900/5 via-transparent to-red-900/5" />
                <div className="relative">
                  <div className="relative inline-block mb-4">
                    <Heart className="w-16 h-16 text-red-300/30 mx-auto" />
                    <div className="absolute inset-0 blur-xl bg-red-500/10" />
                  </div>
                  <p className="text-red-300/70 text-lg">
                    Пока пусто
                  </p>
                  <p className="text-red-300/50 text-sm mt-2">
                    Сохраняй любимые треки
                  </p>
                </div>
              </Card>
            ) : (
              <div className="space-y-2">
                {mockTracks
                  .filter(track => likedTracks.has(track.id))
                  .map((track, index) => (
                    <Card
                      key={track.id}
                      className="bg-zinc-900/30 border-red-900/20 hover:bg-zinc-900/50 transition-all cursor-pointer group"
                    >
                      <div className="flex items-center gap-4 p-4">
                        <span className="text-red-300/50 w-6 text-center">
                          {index + 1}
                        </span>

                        <button onClick={() => handlePlayTrack(track)}>
                          <img
                            src={track.coverUrl}
                            alt={track.title}
                            className="w-14 h-14 rounded object-cover"
                          />
                        </button>

                        <div className="flex-1 min-w-0">
                          <p className="text-red-50 truncate">{track.title}</p>
                          <p className="text-red-300/70 text-sm truncate">{track.artist}</p>
                        </div>

                        <span className="text-red-300/50 text-sm">
                          {formatDuration(track.duration)}
                        </span>
                      </div>
                    </Card>
                  ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Music Player */}
      <MusicPlayer
        track={currentTrack}
        playlist={playlist}
        onTrackChange={setCurrentTrack}
      />
    </div>
  );
}
