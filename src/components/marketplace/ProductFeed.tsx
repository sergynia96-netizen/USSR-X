import { useState, useMemo } from 'react';
import { ProductCard } from './ProductCard';
import { ProductDetailModal } from './ProductDetailModal';
import { MarketplaceFilters } from '../../types/marketplace';
import { MarketplaceListing } from '../../types';
import { mockMarketplaceListings } from '../../lib/mockDataEntertainment';

interface ProductFeedProps {
  filters: MarketplaceFilters;
}

const TabButton = ({ 
  name, 
  activeTab, 
  onClick 
}: { 
  name: string; 
  activeTab: string; 
  onClick: (name: string) => void;
}) => (
  <div 
    className={`flex-1 p-4 hover:bg-accent cursor-pointer transition-colors relative ${
      activeTab === name ? 'text-foreground font-bold' : ''
    }`}
    onClick={() => onClick(name)}
  >
    {name}
    {activeTab === name && (
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[4px] w-[56px] bg-primary rounded-full"></div>
    )}
  </div>
);

export function ProductFeed({ filters }: ProductFeedProps) {
  const [activeTab, setActiveTab] = useState('Для вас');
  const [favoriteListings, setFavoriteListings] = useState<Set<string>>(new Set(['1']));
  const [selectedListing, setSelectedListing] = useState<MarketplaceListing | null>(null);

  // Расширяем listings с дополнительными данными для компонентов
  const enrichedListings = useMemo(() => {
    return mockMarketplaceListings.map(listing => ({
      ...listing,
      sellerUsername: `Продавец ${listing.id}`,
      sellerHandle: `seller_${listing.id}`,
      stats: {
        comments: Math.floor(Math.random() * 50),
        reposts: Math.floor(Math.random() * 20),
        likes: Math.floor(Math.random() * 200),
      },
      imageColor: `#${Math.floor(Math.random() * 16777215).toString(16)}`,
    }));
  }, []);

  // Логика фильтрации
  const filteredListings = useMemo(() => {
    return enrichedListings.filter(listing => {
      // Фильтр по поиску
      const matchesSearch = !filters.searchQuery ||
        listing.title.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
        listing.description.toLowerCase().includes(filters.searchQuery.toLowerCase());
      
      // Фильтр по категории
      const matchesCategory = !filters.category || listing.categoryId === filters.category;

      // Фильтр по цене
      const matchesPrice = !filters.price ||
        (filters.price === 'low' && listing.price < 5000) ||
        (filters.price === 'medium' && listing.price >= 5000 && listing.price <= 20000) ||
        (filters.price === 'high' && listing.price > 20000);

      return matchesSearch && matchesCategory && matchesPrice;
    });
  }, [filters, enrichedListings]);

  const favoriteItems = useMemo(() => {
    return filteredListings.filter(listing => favoriteListings.has(listing.id));
  }, [filteredListings, favoriteListings]);

  const handleToggleFavorite = (listingId: string) => {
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

  const listingsToShow = activeTab === 'Для вас' ? filteredListings : favoriteItems;

  return (
    <>
      {/* Sticky Header */}
      <div className="sticky top-0 z-10 bg-background/60 backdrop-blur-md border-b border-border">
        <div className="px-4 h-[53px] flex items-center">
          <h2 className="text-xl font-bold">Маркетплейс</h2>
        </div>
        <div className="flex text-center font-medium text-muted-foreground">
          <TabButton 
            name="Для вас" 
            activeTab={activeTab} 
            onClick={setActiveTab} 
          />
          <TabButton 
            name="Избранное" 
            activeTab={activeTab} 
            onClick={setActiveTab} 
          />
        </div>
      </div>

      {/* Лента */}
      <section>
        {listingsToShow.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            <p>Товары не найдены</p>
            <p className="text-sm mt-2">Попробуйте изменить фильтры</p>
          </div>
        ) : (
          listingsToShow.map(listing => (
            <ProductCard
              key={listing.id}
              listing={listing}
              isFavorite={favoriteListings.has(listing.id)}
              onToggleFavorite={() => handleToggleFavorite(listing.id)}
              onClick={() => setSelectedListing(listing)}
            />
          ))
        )}
      </section>

      {/* Модальное окно */}
      <ProductDetailModal 
        listing={selectedListing}
        onClose={() => setSelectedListing(null)}
        isFavorite={selectedListing ? favoriteListings.has(selectedListing.id) : false}
        onToggleFavorite={() => selectedListing && handleToggleFavorite(selectedListing.id)}
      />
    </>
  );
}

