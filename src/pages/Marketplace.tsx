import { useState } from 'react';
import { MarketplaceListing, MarketplaceCategory } from '../types';
import { mockMarketplaceListings, mockMarketplaceCategories } from '../lib/mockDataEntertainment';
import { Search, MapPin, Heart, Share2, MessageCircle, Filter, ShoppingBag, Grid3x3, Plus, Image, Star, Sparkles, TrendingUp } from 'lucide-react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';

export default function Marketplace() {
  const [selectedListing, setSelectedListing] = useState<MarketplaceListing | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [priceFilter, setPriceFilter] = useState<string>('all');
  const [favoriteListings, setFavoriteListings] = useState<Set<string>>(new Set());

  const handleFavorite = (listingId: string) => {
    setFavoriteListings(prev => {
      const newSet = new Set(prev);
      if (newSet.has(listingId)) {
        newSet.delete(listingId);
      } else {
        newSet.add(listingId);
      }
      return newSet;
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ru-RU').format(price);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'вчера';
    if (diffDays < 7) return `${diffDays} дней назад`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} недель назад`;
    return `${Math.floor(diffDays / 30)} месяцев назад`;
  };

  const filteredListings = mockMarketplaceListings.filter(listing => {
    const matchesSearch = listing.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         listing.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || listing.categoryId === selectedCategory;
    
    let matchesPrice = true;
    if (priceFilter === 'low') matchesPrice = listing.price < 10000;
    else if (priceFilter === 'medium') matchesPrice = listing.price >= 10000 && listing.price < 50000;
    else if (priceFilter === 'high') matchesPrice = listing.price >= 50000;
    
    return matchesSearch && matchesCategory && matchesPrice;
  });

  const featuredListings = mockMarketplaceListings.filter(l => l.isFeatured);

  return (
    <div className="min-h-screen bg-black">
      {/* Hero Section */}
      <div className="relative h-64 bg-gradient-to-b from-red-900/40 to-black overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1556740758-90de374c12ad?w=1200')] bg-cover bg-center opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-r from-red-600/10 via-transparent to-red-600/10 animate-pulse" />
        <div className="relative h-full flex items-center px-8">
          <div className="space-y-4 max-w-2xl">
            <div className="flex items-center gap-4">
              <div className="relative">
                <ShoppingBag className="w-12 h-12 text-red-500" />
                <div className="absolute inset-0 blur-xl bg-red-500/50 animate-pulse" />
              </div>
              <h1 className="text-5xl text-red-50">
                Маркетплейс
              </h1>
            </div>
            <p className="text-xl text-red-200/70">
              Покупай. Продавай. Обменивай.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Search and Filters */}
        <Card className="bg-zinc-900/30 border-red-900/20 p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-red-300/50 w-5 h-5" />
                <Input
                  placeholder="Поиск товаров..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-zinc-900/50 border-red-900/50"
                />
              </div>
            </div>

            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="bg-zinc-900/50 border-red-900/50">
                <SelectValue placeholder="Категория" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-red-900/50">
                <SelectItem value="all">Все категории</SelectItem>
                {mockMarketplaceCategories.map(cat => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.icon} {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={priceFilter} onValueChange={setPriceFilter}>
              <SelectTrigger className="bg-zinc-900/50 border-red-900/50">
                <SelectValue placeholder="Цена" />
              </SelectTrigger>
              <SelectContent className="bg-zinc-900 border-red-900/50">
                <SelectItem value="all">Любая цена</SelectItem>
                <SelectItem value="low">До 10 000 ₽</SelectItem>
                <SelectItem value="medium">10 000 - 50 000 ₽</SelectItem>
                <SelectItem value="high">От 50 000 ₽</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </Card>

        {/* Categories Grid */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Grid3x3 className="w-6 h-6 text-red-500" />
            <h2 className="text-2xl text-red-50">Категории</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
            {mockMarketplaceCategories.map(category => (
              <Card
                key={category.id}
                className={`bg-zinc-900/30 border-red-900/20 hover:bg-zinc-900/50 hover:border-red-600/50 transition-all cursor-pointer p-4 text-center group ${
                  selectedCategory === category.id ? 'border-red-600 bg-red-900/20' : ''
                }`}
                onClick={() => setSelectedCategory(category.id === selectedCategory ? 'all' : category.id)}
              >
                <div className="relative">
                  <p className="text-3xl mb-2 transition-transform group-hover:scale-110">{category.icon}</p>
                  {selectedCategory === category.id && (
                    <div className="absolute inset-0 blur-xl bg-red-500/30 -z-10" />
                  )}
                </div>
                <p className="text-red-50 text-sm">{category.name}</p>
                <p className="text-red-300/50 text-xs">{category.listingsCount}</p>
              </Card>
            ))}
          </div>
        </div>

        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="bg-zinc-900/50 border border-red-900/30">
            <TabsTrigger value="all">Все объявления</TabsTrigger>
            <TabsTrigger value="featured">Избранное</TabsTrigger>
            <TabsTrigger value="favorites">Мое избранное</TabsTrigger>
          </TabsList>

          {/* All Listings */}
          <TabsContent value="all" className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-red-500" />
                <p className="text-red-300/70">
                  {filteredListings.length} объявлений
                </p>
              </div>
              <Button className="bg-red-600 hover:bg-red-500 group relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-red-500/0 via-red-400/50 to-red-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                <Plus className="w-4 h-4 mr-2 relative z-10" />
                <span className="relative z-10">Разместить</span>
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredListings.map(listing => (
                <Card
                  key={listing.id}
                  className="bg-zinc-900/30 border-red-900/20 hover:bg-zinc-900/50 transition-all cursor-pointer group overflow-hidden"
                  onClick={() => setSelectedListing(listing)}
                >
                  <div className="relative group/image">
                    <img
                      src={listing.photos[0]}
                      alt={listing.title}
                      className="w-full aspect-[4/3] object-cover transition-transform group-hover/image:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover/image:opacity-100 transition-opacity" />
                    
                    {listing.photos.length > 1 && (
                      <Badge className="absolute bottom-2 right-2 bg-black/80 backdrop-blur-sm border border-red-900/30">
                        <Image className="w-3 h-3 mr-1" />
                        {listing.photos.length}
                      </Badge>
                    )}
                    {listing.condition === 'new' && (
                      <Badge className="absolute top-2 left-2 bg-green-600 border border-green-400/30 shadow-lg shadow-green-500/50">
                        <Sparkles className="w-3 h-3 mr-1" />
                        NEW
                      </Badge>
                    )}
                    {listing.isFeatured && (
                      <Badge className="absolute top-2 right-2 bg-red-600 border border-red-400/30 shadow-lg shadow-red-500/50 animate-pulse">
                        <Star className="w-3 h-3" />
                      </Badge>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFavorite(listing.id);
                      }}
                      className="absolute top-2 right-2 p-2 rounded-full bg-black/60 backdrop-blur-sm hover:bg-black/80 transition-all hover:scale-110 border border-red-900/30"
                    >
                      <Heart
                        className={`w-5 h-5 transition-all ${
                          favoriteListings.has(listing.id)
                            ? 'fill-red-500 text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]'
                            : 'text-white'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="p-4 space-y-3">
                    <div>
                      <p className="text-2xl text-red-50 mb-1">
                        {formatPrice(listing.price)} ₽
                      </p>
                      <h3 className="text-red-50 line-clamp-2">
                        {listing.title}
                      </h3>
                      <p className="text-red-300/70 text-sm line-clamp-2 mt-1">
                        {listing.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-sm text-red-300/50">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {listing.locationCity}
                      </span>
                      <span>{formatDate(listing.createdAt)}</span>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <Button
                        size="sm"
                        className="flex-1 bg-red-600 hover:bg-red-500 group/btn relative overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-red-500/0 via-red-400/30 to-red-500/0 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700" />
                        <MessageCircle className="w-4 h-4 mr-1 relative z-10" />
                        <span className="relative z-10">Написать</span>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-red-900/50 hover:border-red-600/50 hover:bg-red-600/10 transition-all"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Share2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Featured Listings */}
          <TabsContent value="featured" className="space-y-6">
            <div className="flex items-center gap-3">
              <Star className="w-6 h-6 text-red-500 fill-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.6)]" />
              <h2 className="text-2xl text-red-50">Топ объявления</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredListings.map(listing => (
                <Card
                  key={listing.id}
                  className="bg-zinc-900/30 border-red-900/20 hover:bg-zinc-900/50 transition-all cursor-pointer overflow-hidden"
                  onClick={() => setSelectedListing(listing)}
                >
                  <div className="relative group/featured">
                    <img
                      src={listing.photos[0]}
                      alt={listing.title}
                      className="w-full aspect-[4/3] object-cover transition-transform group-hover/featured:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover/featured:opacity-100 transition-opacity" />
                    <Badge className="absolute top-2 left-2 bg-red-600 border border-red-400/30 shadow-lg shadow-red-500/50">
                      <Star className="w-3 h-3 mr-1 fill-white" />
                      ТОП
                    </Badge>
                  </div>

                  <div className="p-4 space-y-3">
                    <p className="text-2xl text-red-50">
                      {formatPrice(listing.price)} ₽
                    </p>
                    <h3 className="text-red-50 line-clamp-2">{listing.title}</h3>
                    <div className="flex items-center justify-between text-sm text-red-300/50">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {listing.locationCity}
                      </span>
                      <span>{formatDate(listing.createdAt)}</span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Favorites */}
          <TabsContent value="favorites" className="space-y-6">
            <div className="flex items-center gap-3">
              <Heart className="w-6 h-6 text-red-500 fill-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.6)]" />
              <h2 className="text-2xl text-red-50">Избранное</h2>
            </div>

            {favoriteListings.size === 0 ? (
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
                    Сохраняй понравившиеся объявления
                  </p>
                </div>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {mockMarketplaceListings
                  .filter(listing => favoriteListings.has(listing.id))
                  .map(listing => (
                    <Card
                      key={listing.id}
                      className="bg-zinc-900/30 border-red-900/20 hover:bg-zinc-900/50 transition-all cursor-pointer overflow-hidden"
                      onClick={() => setSelectedListing(listing)}
                    >
                      <div className="relative">
                        <img
                          src={listing.photos[0]}
                          alt={listing.title}
                          className="w-full aspect-[4/3] object-cover"
                        />
                      </div>
                      <div className="p-4 space-y-3">
                        <p className="text-2xl text-red-50">
                          {formatPrice(listing.price)} ₽
                        </p>
                        <h3 className="text-red-50 line-clamp-2">{listing.title}</h3>
                      </div>
                    </Card>
                  ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Listing Detail Modal */}
      {selectedListing && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedListing(null)}
        >
          <div
            className="max-w-4xl w-full bg-zinc-900 rounded-lg overflow-hidden my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="grid md:grid-cols-2 gap-6 p-6">
              <div>
                <img
                  src={selectedListing.photos[0]}
                  alt={selectedListing.title}
                  className="w-full rounded-lg"
                />
                {selectedListing.photos.length > 1 && (
                  <div className="grid grid-cols-4 gap-2 mt-2">
                    {selectedListing.photos.slice(1).map((photo, i) => (
                      <img
                        key={i}
                        src={photo}
                        alt=""
                        className="w-full aspect-square object-cover rounded"
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-3xl text-red-50 mb-2">
                    {formatPrice(selectedListing.price)} ₽
                  </p>
                  <h2 className="text-2xl text-red-50">{selectedListing.title}</h2>
                </div>

                <div className="flex gap-2">
                  {selectedListing.condition === 'new' && (
                    <Badge className="bg-green-600">НОВОЕ</Badge>
                  )}
                  <Badge variant="outline" className="border-red-900/50">
                    {selectedListing.listingType === 'sale' ? 'Продажа' : 
                     selectedListing.listingType === 'rent' ? 'Аренда' : 'Услуга'}
                  </Badge>
                </div>

                <p className="text-red-300/70">{selectedListing.description}</p>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-red-300/70">
                    <MapPin className="w-4 h-4" />
                    <span>{selectedListing.locationCity}</span>
                  </div>
                  <div className="text-red-300/50">
                    Опубликовано: {formatDate(selectedListing.createdAt)}
                  </div>
                  <div className="text-red-300/50">
                    Просмотров: {selectedListing.viewsCount}
                  </div>
                </div>

                <div className="flex gap-2 pt-4">
                  <Button className="flex-1 bg-red-600 hover:bg-red-500 group/contact relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-red-500/0 via-red-400/30 to-red-500/0 translate-x-[-100%] group-hover/contact:translate-x-[100%] transition-transform duration-1000" />
                    <MessageCircle className="w-4 h-4 mr-2 relative z-10" />
                    <span className="relative z-10">Написать продавцу</span>
                  </Button>
                  <Button variant="outline" className="border-red-900/50 hover:border-red-600/50 hover:bg-red-600/10 transition-all">
                    <Share2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
