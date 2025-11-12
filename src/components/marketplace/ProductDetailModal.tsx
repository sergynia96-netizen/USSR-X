import { MarketplaceListing } from '../../types';
import { X, Heart, Share, Wallet } from 'lucide-react';
import { Button } from '../ui/button';

interface ProductDetailModalProps {
  listing: MarketplaceListing & {
    sellerUsername?: string;
    sellerHandle?: string;
    imageColor?: string;
  } | null;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export function ProductDetailModal({ 
  listing, 
  onClose, 
  isFavorite, 
  onToggleFavorite 
}: ProductDetailModalProps) {
  if (!listing) return null;

  const sellerUsername = listing.sellerUsername || 'Продавец';
  const sellerHandle = listing.sellerHandle || 'seller';
  const imageColor = listing.imageColor || '#4a3b3b';

  return (
    <div 
      className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className="bg-background rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-border flex items-center sticky top-0 bg-background/80 backdrop-blur-md z-10">
          <Button variant="ghost" size="icon" className="rounded-full" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
          <h2 className="text-xl font-bold ml-4">Лот</h2>
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Image */}
          <div 
            className="rounded-2xl border border-border h-80 w-full flex items-center justify-center overflow-hidden"
            style={{ backgroundColor: imageColor }}
          >
            {listing.photos && listing.photos.length > 0 ? (
              <img 
                src={listing.photos[0]} 
                alt={listing.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-muted-foreground">Нет изображения</div>
            )}
          </div>

          {/* Gallery */}
          {listing.photos && listing.photos.length > 1 && (
            <div className="grid grid-cols-4 gap-2 mt-2">
              {listing.photos.slice(1, 5).map((photo, i) => (
                <img
                  key={i}
                  src={photo}
                  alt=""
                  className="w-full aspect-square object-cover rounded border border-border"
                />
              ))}
            </div>
          )}

          {/* Details */}
          <div className="mt-4">
            <span className="font-bold block text-2xl mb-2 text-primary">
              {listing.price.toLocaleString('ru-RU')} ₽
            </span>
            <h3 className="font-bold text-xl mb-2">{listing.title}</h3>
            <p className="text-muted-foreground whitespace-pre-wrap">
              {listing.description}
            </p>
          </div>

          {/* Seller Info */}
          <div className="mt-6 flex items-center space-x-3 p-3 rounded-lg border border-border bg-muted">
            <div className="w-10 h-10 rounded-full bg-muted-foreground flex items-center justify-center font-bold text-background">
              {sellerUsername[0]}
            </div>
            <div>
              <div className="font-bold text-foreground">{sellerUsername}</div>
              <div className="text-muted-foreground text-sm">@{sellerHandle}</div>
            </div>
          </div>

          {/* Location & Info */}
          <div className="mt-4 space-y-2 text-sm text-muted-foreground">
            <div>📍 {listing.locationCity}</div>
            <div>Просмотров: {listing.viewsCount}</div>
            <div>
              Тип: {listing.listingType === 'sale' ? 'Продажа' : 
                    listing.listingType === 'rent' ? 'Аренда' : 'Услуга'}
            </div>
            <div>
              Состояние: {listing.condition === 'new' ? 'Новое' : 
                          listing.condition === 'used' ? 'Б/у' : 'Восстановленное'}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 flex gap-2">
            <Button className="flex-1" size="lg">
              <Wallet className="w-4 h-4 mr-2" />
              Купить
            </Button>
            <Button 
              variant={isFavorite ? 'default' : 'outline'} 
              size="lg" 
              onClick={onToggleFavorite}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            </Button>
            <Button variant="outline" size="lg">
              <Share className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

