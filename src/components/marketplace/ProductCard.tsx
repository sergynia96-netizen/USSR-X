import React from 'react';
import { Card, CardContent } from '../ui/card';
import { 
  MoreHorizontal, 
  MessageCircle, 
  Heart, 
  Repeat2, 
  Share, 
  Wallet,
  ShoppingBag
} from 'lucide-react';
import { MarketplaceListing } from '../../types';
import { Button } from '../ui/button';

interface ProductCardHeaderProps {
  username: string;
  handle: string;
  time: string;
}

const ProductCardHeader = ({ username, handle, time }: ProductCardHeaderProps) => (
  <div className="flex items-center text-muted-foreground space-x-1 leading-tight">
    <span className="font-bold text-foreground truncate">{username}</span>
    <span className="truncate hidden sm:inline">@{handle}</span>
    <span className="hidden sm:inline">·</span>
    <span>{time}</span>
    <MoreHorizontal className="ml-auto w-5 h-5 text-muted-foreground hover:text-primary cursor-pointer" />
  </div>
);

interface ProductCardActionsProps {
  stats: {
    comments: number;
    reposts: number;
    likes: number;
  };
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

const ProductCardActions = ({ stats, isFavorite, onToggleFavorite }: ProductCardActionsProps) => {
  const ActionButton = ({ 
    icon: Icon, 
    value, 
    hoverColor, 
    onClick, 
    active = false 
  }: { 
    icon: React.ElementType; 
    value: number; 
    hoverColor: string; 
    onClick?: () => void;
    active?: boolean;
  }) => (
    <div 
      className={`flex items-center space-x-2 group cursor-pointer ${hoverColor}`}
      onClick={onClick}
    >
      <div className="p-2 rounded-full group-hover:bg-primary/10 transition-colors">
        <Icon 
          className={`w-[18px] h-[18px] ${active ? 'text-primary fill-primary' : ''}`} 
        />
      </div>
      <span className="text-sm">{value}</span>
    </div>
  );
  
  return (
    <div className="flex justify-between mt-3 text-muted-foreground max-w-md">
      <ActionButton 
        icon={MessageCircle} 
        value={stats.comments} 
        hoverColor="hover:text-primary" 
      />
      <ActionButton 
        icon={Repeat2} 
        value={stats.reposts} 
        hoverColor="hover:text-green-500" 
      />
      <ActionButton 
        icon={Heart} 
        value={stats.likes} 
        hoverColor="hover:text-pink-500"
        active={isFavorite}
        onClick={(e) => {
          e?.stopPropagation?.();
          onToggleFavorite();
        }}
      />
      <div className="flex items-center space-x-2 group cursor-pointer hover:text-primary">
        <div className="p-2 rounded-full group-hover:bg-primary/10 transition-colors">
          <Wallet className="w-[18px] h-[18px]" />
        </div>
        <span className="text-sm">Купить</span>
      </div>
    </div>
  );
};

interface ProductCardProps {
  listing: MarketplaceListing & {
    sellerUsername?: string;
    sellerHandle?: string;
    stats?: {
      comments: number;
      reposts: number;
      likes: number;
    };
    imageColor?: string;
  };
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onClick: () => void;
}

export function ProductCard({ listing, isFavorite, onToggleFavorite, onClick }: ProductCardProps) {
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours < 1) return 'только что';
    if (hours < 24) return `${hours}ч`;
    return `${Math.floor(hours / 24)}д`;
  };

  const sellerUsername = listing.sellerUsername || 'Продавец';
  const sellerHandle = listing.sellerHandle || 'seller';
  const stats = listing.stats || { comments: 0, reposts: 0, likes: 0 };
  const imageColor = listing.imageColor || '#4a3b3b';

  return (
    <Card 
      className="border-b border-t-0 border-x-0 rounded-none hover:bg-accent transition-colors cursor-pointer"
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex space-x-3">
          {/* Аватар */}
          <div className="flex-shrink-0">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-bold text-primary">
              {sellerUsername[0]}
            </div>
          </div>
          
          {/* Контент */}
          <div className="flex-grow overflow-hidden">
            <ProductCardHeader 
              username={sellerUsername}
              handle={sellerHandle}
              time={formatTime(listing.createdAt)}
            />
            
            {/* Текст товара */}
            <div className="mt-1 text-foreground text-[15px] whitespace-pre-wrap">
              <span className="font-bold block text-lg mb-1">{listing.title}</span>
              {listing.description}
              <span className="block mt-2 font-bold text-primary text-xl">
                {listing.price.toLocaleString('ru-RU')} ₽
              </span>
            </div>

            {/* Изображение товара */}
            <div 
              className="mt-3 rounded-2xl border border-border overflow-hidden h-64 w-full flex items-center justify-center relative" 
              style={{ backgroundColor: imageColor }}
            >
              {listing.photos && listing.photos.length > 0 ? (
                <img 
                  src={listing.photos[0]} 
                  alt={listing.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <ShoppingBag className="w-16 h-16 text-white/20" />
              )}
              <div className="absolute bottom-3 left-3 bg-black/60 px-2 py-1 rounded-md text-xs font-bold text-white">
                ТОВАР ПРОВЕРЕН ГОСТ
              </div>
            </div>

            {/* Панель действий */}
            <ProductCardActions 
              stats={stats}
              isFavorite={isFavorite}
              onToggleFavorite={onToggleFavorite}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

